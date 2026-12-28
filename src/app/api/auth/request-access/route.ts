import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createSupabaseAdminClient,
  getSupabaseConfigStatus,
} from "@/lib/supabase/server";

const requestSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(2).max(120),
  studentOrStaffId: z.string().min(3).max(40),
  department: z.string().min(2).max(120),
  reason: z.string().min(10).max(1000),
  requestedRole: z.enum(["MEDIA_MEMBER", "CLUB_MEMBER"]).default("CLUB_MEMBER"),
});

export async function POST(req: NextRequest) {
  const config = getSupabaseConfigStatus();
  if (!config.configured) {
    return NextResponse.json(
      {
        error: `Supabase is not configured. Missing: ${config.missing.join(", ")}.`,
        missingConfig: config.missing,
      },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required fields accurately." },
        { status: 400 }
      );
    }

    const admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json(
        { error: "Supabase admin client unavailable." },
        { status: 503 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();

    const { data: existingProfile } = await admin
      .from("profiles")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (existingProfile) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 409 }
      );
    }

    const { data: existingPending } = await admin
      .from("access_requests")
      .select("id")
      .eq("email", email)
      .eq("status", "PENDING")
      .maybeSingle();

    if (existingPending) {
      return NextResponse.json(
        { error: "You already have a pending access request." },
        { status: 409 }
      );
    }

    const { data: inserted, error } = await admin
      .from("access_requests")
      .insert({
        email,
        full_name: parsed.data.fullName.trim(),
        student_or_staff_id: parsed.data.studentOrStaffId.trim().toUpperCase(),
        department: parsed.data.department.trim(),
        reason: parsed.data.reason.trim(),
        requested_role: parsed.data.requestedRole,
        status: "PENDING",
      })
      .select("id, email, full_name, status, created_at")
      .single();

    if (error || !inserted) {
      return NextResponse.json(
        { error: "Failed to submit access request." },
        { status: 500 }
      );
    }

    return NextResponse.json({ request: inserted }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
