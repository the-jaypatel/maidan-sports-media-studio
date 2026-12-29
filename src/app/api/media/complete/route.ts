import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth, writeSupabaseAuditLog } from "@/lib/auth";
import { invalidateClubStorageQuotaCache } from "@/lib/db";
import { verifyDriveFile } from "@/lib/google-drive";
import { canUploadMedia } from "@/lib/rbac";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const completeSchema = z.object({
  driveFileId: z.string().min(4),
  driveFolderId: z.string().optional(),
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  eventId: z.string().optional(),
  fixtureId: z.string().optional(),
  sport: z.string().optional(),
  sportId: z.string().optional(),
  tags: z.array(z.string()).optional(),
  fileHash: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canUploadMedia(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: Club Members cannot upload media." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = completeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid upload completion payload." },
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

    // Check duplicate drive_file_id
    const { data: existingDrive } = await admin
      .from("media_items")
      .select("id")
      .eq("drive_file_id", parsed.data.driveFileId)
      .maybeSingle();

    if (existingDrive) {
      return NextResponse.json(
        { error: "This Google Drive file is already registered." },
        { status: 409 }
      );
    }

    // Verify file actually exists on Google Drive and read authoritative metadata
    const driveFile = await verifyDriveFile(parsed.data.driveFileId);
    const isVideo = driveFile.mimeType.startsWith("video/");

    const baseMediaPayload = {
      title: (
        parsed.data.title || driveFile.name.replace(/\.[^.]+$/, "")
      ).trim(),
      description: parsed.data.description?.trim() || null,
      type: isVideo ? "VIDEO" : "PHOTO",
      mime_type: driveFile.mimeType,
      file_size_bytes: driveFile.sizeBytes,
      width: driveFile.width ?? null,
      height: driveFile.height ?? null,
      duration_seconds: driveFile.durationSeconds ?? null,
      drive_file_id: driveFile.id,
      file_hash: parsed.data.fileHash ?? null,
      thumbnail_url: `/api/media/pending/stream`,
      preview_url: `/api/media/pending/stream`,
      download_url: `/api/media/pending/download`,
      event_id: parsed.data.eventId || null,
      sport: parsed.data.sport || null,
      sport_id: parsed.data.sportId || null,
      uploaded_by: user.id,
      tags: parsed.data.tags ?? [],
      is_featured: false,
    };

    let { data: inserted, error } = await admin
      .from("media_items")
      .insert({
        ...baseMediaPayload,
        drive_folder_id: parsed.data.driveFolderId ?? null,
        fixture_id: parsed.data.fixtureId || null,
      })
      .select("*")
      .single();

    // Schema-resilient fallback if Phase 11 columns are not yet applied in Supabase
    if (
      error &&
      (error.message.includes("fixture_id") ||
        error.message.includes("drive_folder_id"))
    ) {
      const retry = await admin
        .from("media_items")
        .insert(baseMediaPayload)
        .select("*")
        .single();
      inserted = retry.data;
      error = retry.error;
    }

    if (error || !inserted) {
      return NextResponse.json(
        { error: error?.message || "Failed to save media metadata." },
        { status: 500 }
      );
    }

    const streamUrl = `/api/media/${inserted.id}/stream`;
    const downloadUrl = `/api/media/${inserted.id}/download`;

    await admin
      .from("media_items")
      .update({
        thumbnail_url: streamUrl,
        preview_url: streamUrl,
        download_url: downloadUrl,
      })
      .eq("id", inserted.id);

    await writeSupabaseAuditLog({
      actor: user,
      action: "UPLOAD",
      targetType: "MEDIA",
      targetId: inserted.id,
      targetName: inserted.title,
      details: {
        fileSizeBytes: driveFile.sizeBytes,
        type: inserted.type,
        driveFileId: driveFile.id,
      },
    });

    invalidateClubStorageQuotaCache();

    return NextResponse.json(
      {
        item: {
          id: inserted.id,
          title: inserted.title,
          description: inserted.description ?? undefined,
          type: inserted.type,
          mimeType: inserted.mime_type,
          fileSizeBytes: Number(inserted.file_size_bytes),
          width: inserted.width ?? undefined,
          height: inserted.height ?? undefined,
          durationSeconds: inserted.duration_seconds ?? undefined,
          driveFileId: inserted.drive_file_id,
          thumbnailUrl: streamUrl,
          previewUrl: streamUrl,
          downloadUrl,
          eventId: inserted.event_id ?? undefined,
          sport: inserted.sport ?? undefined,
          sportId: inserted.sport_id ?? undefined,
          uploadedBy: user.id,
          uploadedByName: user.fullName,
          tags: inserted.tags || [],
          isFeatured: false,
          createdAt: inserted.created_at,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to complete media registration.",
      },
      { status: 500 }
    );
  }
}
