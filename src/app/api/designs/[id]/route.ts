import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { canUseStudio } from "@/lib/rbac";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canUseStudio(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: Studio access is restricted." },
      { status: 403 }
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Supabase admin client unavailable." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const { data: row } = await admin
    .from("studio_designs")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!row) {
    return NextResponse.json({ error: "Design not found." }, { status: 404 });
  }

  if (
    row.owner_id !== user.id &&
    user.role !== "SUPER_ADMIN" &&
    user.role !== "MEDIA_ADMIN"
  ) {
    return NextResponse.json(
      { error: "Forbidden: You do not own this design." },
      { status: 403 }
    );
  }

  return NextResponse.json({
    design: {
      id: row.id,
      title: row.title,
      ownerId: row.owner_id,
      width: row.width,
      height: row.height,
      aspectRatio: row.aspect_ratio,
      backgroundColor: row.background_color,
      fabricJson: row.fabric_json,
      thumbnailUrl: row.thumbnail_url ?? undefined,
      templateId: row.template_id ?? undefined,
      eventId: row.event_id ?? undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    },
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canUseStudio(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: Studio access is restricted." },
      { status: 403 }
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Supabase admin client unavailable." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const { data: existing } = await admin
    .from("studio_designs")
    .select("id, owner_id")
    .eq("id", id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "Design not found." }, { status: 404 });
  }

  if (
    existing.owner_id !== user.id &&
    user.role !== "SUPER_ADMIN" &&
    user.role !== "MEDIA_ADMIN"
  ) {
    return NextResponse.json(
      { error: "Forbidden: You cannot modify this design." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (typeof body.title === "string" && body.title.trim()) {
    updates.title = body.title.trim();
  }
  if (typeof body.width === "number") updates.width = body.width;
  if (typeof body.height === "number") updates.height = body.height;
  if (typeof body.aspectRatio === "string") {
    updates.aspect_ratio = body.aspectRatio;
  }
  if (typeof body.backgroundColor === "string") {
    updates.background_color = body.backgroundColor;
  }
  if (body.fabricJson && typeof body.fabricJson === "object") {
    updates.fabric_json = body.fabricJson;
  }
  if (typeof body.thumbnailUrl === "string") {
    updates.thumbnail_url = body.thumbnailUrl;
  }
  if (typeof body.eventId === "string") {
    updates.event_id = body.eventId || null;
  }

  const { data: updated, error } = await admin
    .from("studio_designs")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { error: "Failed to update design." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    design: {
      id: updated.id,
      title: updated.title,
      ownerId: updated.owner_id,
      width: updated.width,
      height: updated.height,
      aspectRatio: updated.aspect_ratio,
      backgroundColor: updated.background_color,
      fabricJson: updated.fabric_json,
      thumbnailUrl: updated.thumbnail_url ?? undefined,
      templateId: updated.template_id ?? undefined,
      eventId: updated.event_id ?? undefined,
      createdAt: updated.created_at,
      updatedAt: updated.updated_at,
    },
  });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Supabase admin client unavailable." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const { data: existing } = await admin
    .from("studio_designs")
    .select("id, owner_id")
    .eq("id", id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "Design not found." }, { status: 404 });
  }

  if (
    existing.owner_id !== user.id &&
    user.role !== "SUPER_ADMIN" &&
    user.role !== "MEDIA_ADMIN"
  ) {
    return NextResponse.json(
      { error: "Forbidden: You cannot delete this design." },
      { status: 403 }
    );
  }

  await admin.from("studio_designs").delete().eq("id", id);
  return NextResponse.json({ ok: true });
}
