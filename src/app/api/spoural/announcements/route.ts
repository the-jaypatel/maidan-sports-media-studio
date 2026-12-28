import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth } from "@/lib/auth";
import { canManageSpouralContent } from "@/lib/rbac";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const announcementSchema = z.object({
  title: z.string().min(2),
  body: z.string().min(2),
  kind: z
    .enum(["NOTICE", "SCHEDULE_CHANGE", "MATCH_UPDATE", "EVENT", "RESULT"])
    .default("NOTICE"),
  isPinned: z.boolean().default(false),
});

export async function GET() {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ announcements: [], needsMigration: true });
  }

  const { data, error } = await admin
    .from("spoural_announcements")
    .select("*")
    .eq("is_published", true)
    .order("is_pinned", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ announcements: [], needsMigration: true });
  }

  return NextResponse.json({
    announcements: (data || []).map((r) => ({
      id: r.id,
      title: r.title,
      body: r.body,
      kind: r.kind,
      isPublished: r.is_published,
      isPinned: r.is_pinned,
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
    const parsed = announcementSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid announcement payload." },
        { status: 400 }
      );
    }

    const admin = createSupabaseAdminClient();
    if (!admin) return NextResponse.json({ error: "Unavailable." }, { status: 503 });

    const { data, error } = await admin
      .from("spoural_announcements")
      .insert({
        title: parsed.data.title.trim(),
        body: parsed.data.body.trim(),
        kind: parsed.data.kind,
        is_pinned: parsed.data.isPinned,
        is_published: true,
        created_by: user.id,
      })
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Failed to publish announcement." },
        { status: 500 }
      );
    }

    return NextResponse.json({ announcement: data }, { status: 201 });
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
    .from("spoural_announcements")
    .delete()
    .eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ deleted: true });
}
