import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth, writeSupabaseAuditLog } from "@/lib/auth";
import { canManageSpouralContent } from "@/lib/rbac";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const standingSchema = z.object({
  id: z.string().uuid().optional(),
  teamName: z.string().min(2),
  category: z.enum(["OVERALL", "BOYS", "GIRLS", "FACULTY", "MIXED"]),
  sport: z.string().min(2).default("Overall"),
  gold: z.number().int().min(0).default(0),
  silver: z.number().int().min(0).default(0),
  bronze: z.number().int().min(0).default(0),
  totalPoints: z.number().int().min(0).default(0),
});

export async function GET() {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ standings: [], needsMigration: true });
  }

  const { data, error } = await admin
    .from("spoural_standings")
    .select("*")
    .order("total_points", { ascending: false })
    .order("gold", { ascending: false })
    .order("silver", { ascending: false });

  if (error) {
    return NextResponse.json({ standings: [], needsMigration: true });
  }

  return NextResponse.json({
    standings: (data || []).map((r) => ({
      id: r.id,
      teamName: r.team_name,
      category: r.category,
      sport: r.sport,
      gold: r.gold,
      silver: r.silver,
      bronze: r.bronze,
      totalPoints: r.total_points,
      updatedAt: r.updated_at,
    })),
    needsMigration: false,
  });
}

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canManageSpouralContent(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: Only Super Admin and Media Admin can update standings." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = standingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid standing payload." },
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

    const d = parsed.data;
    const payload = {
      team_name: d.teamName.trim(),
      category: d.category,
      sport: d.sport.trim(),
      gold: d.gold,
      silver: d.silver,
      bronze: d.bronze,
      total_points: d.totalPoints,
      updated_by: user.id,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = d.id
      ? await admin
          .from("spoural_standings")
          .update(payload)
          .eq("id", d.id)
          .select("*")
          .single()
      : await admin
          .from("spoural_standings")
          .insert(payload)
          .select("*")
          .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Failed to save standing." },
        { status: 500 }
      );
    }

    await writeSupabaseAuditLog({
      actor: user,
      action: "EVENT_CREATE",
      targetType: "SPOURAL_STANDING",
      targetId: data.id,
      targetName: `${data.team_name} (${data.category} • ${data.sport})`,
      details: payload,
    });

    return NextResponse.json({ standing: data }, { status: d.id ? 200 : 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid standing payload." },
      { status: 400 }
    );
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
  if (!admin) {
    return NextResponse.json({ error: "Unavailable." }, { status: 503 });
  }

  const { error } = await admin.from("spoural_standings").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ deleted: true });
}
