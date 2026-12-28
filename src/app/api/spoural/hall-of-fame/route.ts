import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth } from "@/lib/auth";
import { canManageSpouralContent } from "@/lib/rbac";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const hofSchema = z.object({
  title: z.string().min(2),
  sport: z.string().min(2),
  category: z.enum(["BOYS", "GIRLS", "FACULTY", "MIXED"]),
  placement: z.enum([
    "CHAMPION",
    "RUNNER_UP",
    "THIRD_PLACE",
    "OUTSTANDING_PERFORMER",
  ]),
  winnerName: z.string().min(2),
  teamOrDept: z.string().optional(),
  notes: z.string().optional(),
  mediaId: z.string().uuid().optional(),
});

export async function GET() {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ entries: [], needsMigration: true });

  const { data, error } = await admin
    .from("spoural_hall_of_fame")
    .select("*")
    .eq("is_verified", true)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ entries: [], needsMigration: true });

  return NextResponse.json({
    entries: (data || []).map((r) => ({
      id: r.id,
      title: r.title,
      sport: r.sport,
      category: r.category,
      placement: r.placement,
      winnerName: r.winner_name,
      teamOrDept: r.team_or_dept ?? undefined,
      notes: r.notes ?? undefined,
      mediaId: r.media_id ?? undefined,
      isVerified: r.is_verified,
      createdAt: r.created_at,
    })),
    needsMigration: false,
  });
}

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canManageSpouralContent(user.role)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = hofSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid achievement payload." },
        { status: 400 }
      );
    }

    const admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json({ error: "Unavailable." }, { status: 503 });
    }

    const d = parsed.data;
    const { data, error } = await admin
      .from("spoural_hall_of_fame")
      .insert({
        title: d.title.trim(),
        sport: d.sport.trim(),
        category: d.category,
        placement: d.placement,
        winner_name: d.winnerName.trim(),
        team_or_dept: d.teamOrDept?.trim() || null,
        notes: d.notes?.trim() || null,
        media_id: d.mediaId || null,
        is_verified: true,
        created_by: user.id,
      })
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Failed to add achievement." },
        { status: 500 }
      );
    }

    return NextResponse.json({ entry: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canManageSpouralContent(user.role)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required." }, { status: 400 });

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "Unavailable." }, { status: 503 });

  const { error } = await admin
    .from("spoural_hall_of_fame")
    .delete()
    .eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ deleted: true });
}
