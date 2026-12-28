import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
  getSupabaseConfigStatus,
} from "@/lib/supabase/server";

const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(120),
    email: z.string().trim().email("Please enter a valid email address."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128),
    confirmPassword: z.string(),
    department: z.string().trim().min(2, "Department is required.").max(120),
    sportTeam: z.string().trim().max(120).optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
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
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please complete all required registration fields.",
        },
        { status: 400 }
      );
    }

    const admin = createSupabaseAdminClient();
    const supabase = await createSupabaseServerClient();
    if (!admin || !supabase) {
      return NextResponse.json(
        { error: "Supabase clients unavailable." },
        { status: 503 }
      );
    }

    const email = parsed.data.email.toLowerCase();

    const { data: existingProfile } = await admin
      .from("profiles")
      .select("id, status")
      .eq("email", email)
      .maybeSingle();

    if (existingProfile) {
      return NextResponse.json(
        {
          error:
            existingProfile.status === "PENDING"
              ? "An account with this email is already registered and awaiting admin approval."
              : "An account with this email already exists. Please sign in.",
        },
        { status: 409 }
      );
    }

    const origin =
      process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;

    // Never trust role or status from client; DB trigger & server enforce CLUB_MEMBER + PENDING
    const { data: signUpData, error: signUpError } =
      await supabase.auth.signUp({
        email,
        password: parsed.data.password,
        options: {
          emailRedirectTo: `${origin}/auth/callback?next=/pending-approval`,
          data: {
            full_name: parsed.data.fullName,
            department: parsed.data.department,
            sport_team: parsed.data.sportTeam || null,
          },
        },
      });

    if (signUpError || !signUpData.user) {
      return NextResponse.json(
        { error: signUpError?.message || "Registration failed." },
        { status: 400 }
      );
    }

    await admin.from("profiles").upsert(
      {
        id: signUpData.user.id,
        email,
        full_name: parsed.data.fullName,
        role: "CLUB_MEMBER",
        status: "PENDING",
        department: parsed.data.department,
        sport_team: parsed.data.sportTeam || null,
        can_manage_members: false,
      },
      { onConflict: "id", ignoreDuplicates: true }
    );

    return NextResponse.json(
      {
        ok: true,
        message:
          "Account created! Please check your email for the verification link. Your account will remain pending until approved by a Super Admin.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid registration payload." },
      { status: 400 }
    );
  }
}

