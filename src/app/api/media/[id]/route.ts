import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth, writeSupabaseAuditLog } from "@/lib/auth";
import { getClubStorageQuotaFromDb } from "@/lib/db";
import { deleteFileFromDrive } from "@/lib/google-drive";
import { canDeleteMedia, canOrganiseEvents } from "@/lib/rbac";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canOrganiseEvents(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: you cannot organise media items." },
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
  const body = await req.json();
  const updates: Record<string, unknown> = {};

  if (typeof body.title === "string" && body.title.trim()) {
    updates.title = body.title.trim();
  }
  if (typeof body.description === "string") {
    updates.description = body.description.trim();
  }
  if (typeof body.isFeatured === "boolean") {
    updates.is_featured = body.isFeatured;
  }
  if (Array.isArray(body.tags)) {
    updates.tags = body.tags.map((t: unknown) => String(t).trim()).filter(Boolean);
  }
  if (typeof body.eventId === "string") {
    updates.event_id = body.eventId || null;
  }

  const { data: updated, error } = await admin
    .from("media_items")
    .update(updates)
    .eq("id", id)
    .select("*, event:events(title), uploader:profiles!uploaded_by(full_name)")
    .maybeSingle();

  if (error || !updated) {
    return NextResponse.json({ error: "Media item not found." }, { status: 404 });
  }

  const evtRel = updated.event as { title?: string } | { title?: string }[] | null;
  const upRel = updated.uploader as
    | { full_name?: string }
    | { full_name?: string }[]
    | null;

  return NextResponse.json({
    item: {
      id: updated.id,
      title: updated.title,
      description: updated.description ?? undefined,
      type: updated.type,
      mimeType: updated.mime_type,
      fileSizeBytes: Number(updated.file_size_bytes),
      width: updated.width ?? undefined,
      height: updated.height ?? undefined,
      driveFileId: updated.drive_file_id,
      thumbnailUrl: updated.thumbnail_url,
      previewUrl: updated.preview_url,
      downloadUrl: updated.download_url,
      eventId: updated.event_id ?? undefined,
      eventTitle: Array.isArray(evtRel) ? evtRel[0]?.title : evtRel?.title,
      uploadedBy: updated.uploaded_by || "",
      uploadedByName:
        (Array.isArray(upRel) ? upRel[0]?.full_name : upRel?.full_name) ||
        "Club Member",
      tags: updated.tags || [],
      isFeatured: Boolean(updated.is_featured),
      createdAt: updated.created_at,
    },
  });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canDeleteMedia(user.role)) {
    return NextResponse.json(
      {
        error:
          "Forbidden: Only Super Admin and Media Admin can permanently delete media.",
      },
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
  const { data: removed, error } = await admin
    .from("media_items")
    .delete()
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error || !removed) {
    return NextResponse.json({ error: "Media item not found." }, { status: 404 });
  }

  await deleteFileFromDrive(removed.drive_file_id).catch((err) => {
    console.warn("Google Drive delete warning:", err);
  });

  await writeSupabaseAuditLog({
    actor: user,
    action: "DELETE",
    targetType: "MEDIA",
    targetId: removed.id,
    targetName: removed.title,
    details: {
      fileSizeBytes: Number(removed.file_size_bytes),
      driveFileId: removed.drive_file_id,
    },
  });

  const quota = await getClubStorageQuotaFromDb();
  return NextResponse.json({ ok: true, deletedId: removed.id, quota });
}
