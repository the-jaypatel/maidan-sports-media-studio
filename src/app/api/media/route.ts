import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth, writeSupabaseAuditLog } from "@/lib/auth";
import {
  getClubStorageQuotaFromDb,
  getMediaFromDb,
  getStorageSettingsFromDb,
} from "@/lib/db";
import {
  deleteFileFromDrive,
  getGoogleDriveConfigStatus,
  uploadBufferToDrive,
} from "@/lib/google-drive";
import { processImageWithSharp } from "@/lib/image-processor";
import { canUploadMedia } from "@/lib/rbac";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { MediaItem, MediaType } from "@/types";

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  const limitRaw = req.nextUrl.searchParams.get("limit");
  const offsetRaw = req.nextUrl.searchParams.get("offset");
  const limit = limitRaw ? Math.min(200, Math.max(1, Number(limitRaw) || 50)) : undefined;
  const offset = offsetRaw ? Math.max(0, Number(offsetRaw) || 0) : 0;

  const allItems = await getMediaFromDb({
    type: req.nextUrl.searchParams.get("type"),
    eventId: req.nextUrl.searchParams.get("eventId"),
    sport: req.nextUrl.searchParams.get("sport"),
    dateFrom: req.nextUrl.searchParams.get("dateFrom"),
    dateTo: req.nextUrl.searchParams.get("dateTo"),
    search: req.nextUrl.searchParams.get("search"),
    sort: req.nextUrl.searchParams.get("sort"),
    limit,
    offset,
  });

  // Enforce curated publishing visibility server-side:
  // Admins see all; Media Members see PUBLISHED or their own uploads; Club Members see only PUBLISHED.
  const items = allItems.filter((item) => {
    if (user.role === "SUPER_ADMIN" || user.role === "MEDIA_ADMIN") return true;
    if (item.publishStatus === "PUBLISHED") return true;
    if (user.role === "MEDIA_MEMBER" && item.uploadedBy === user.id) return true;
    return false;
  });

  return NextResponse.json({
    items,
    total: items.length,
  });
}

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canUploadMedia(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: Club Members cannot upload media." },
      { status: 403 }
    );
  }

  const driveConfig = getGoogleDriveConfigStatus();
  if (!driveConfig.configured) {
    return NextResponse.json(
      {
        error: `Google Drive is not configured. Missing: ${driveConfig.missing.join(", ")}.`,
        missingConfig: driveConfig.missing,
      },
      { status: 503 }
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Supabase admin client unavailable." },
      { status: 503 }
    );
  }

  const [quota, settings] = await Promise.all([
    getClubStorageQuotaFromDb(),
    getStorageSettingsFromDb(),
  ]);

  if (
    quota.warningLevel === "EXHAUSTED" ||
    (quota.availableBytes !== null && quota.availableBytes <= 0)
  ) {
    return NextResponse.json(
      {
        error:
          "Storage quota exhausted. Uploads are blocked until a Super Admin or Media Admin frees space.",
        quota,
      },
      { status: 507 }
    );
  }

  try {
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const body = await req.json();
      const { title, description, eventId, tags, dataUrl, type } = body as {
        title: string;
        description?: string;
        eventId?: string;
        tags?: string[];
        dataUrl: string;
        type?: MediaType;
      };

      if (!title || !dataUrl) {
        return NextResponse.json(
          { error: "Title and design image data are required." },
          { status: 400 }
        );
      }

      const base64Part = dataUrl.split(",")[1] || dataUrl;
      const buffer = Buffer.from(base64Part, "base64");
      const fileSizeBytes = buffer.byteLength;

      if (
        quota.availableBytes !== null &&
        fileSizeBytes > quota.availableBytes
      ) {
        return NextResponse.json(
          { error: "Insufficient club Google Drive storage remaining for this export." },
          { status: 507 }
        );
      }

      const maxPhotoBytes = settings.singlePhotoLimitMb * 1024 * 1024;
      if (fileSizeBytes > maxPhotoBytes) {
        return NextResponse.json(
          {
            error: `Export exceeds configured single image limit of ${settings.singlePhotoLimitMb} MB.`,
          },
          { status: 413 }
        );
      }

      const processed = await processImageWithSharp(buffer, "image/png");
      const driveRes = await uploadBufferToDrive({
        buffer,
        fileName: `${title.replace(/[^a-z0-9-_]/gi, "_")}.png`,
        mimeType: "image/png",
      });

      const { data: inserted, error } = await admin
        .from("media_items")
        .insert({
          title: title.trim(),
          description: description?.trim() || null,
          type: type || "DESIGN",
          mime_type: "image/png",
          file_size_bytes: fileSizeBytes,
          width: processed.width ?? null,
          height: processed.height ?? null,
          drive_file_id: driveRes.driveFileId,
          thumbnail_url: processed.thumbnailDataUrl,
          preview_url: processed.previewDataUrl,
          download_url: processed.previewDataUrl,
          event_id: eventId || null,
          uploaded_by: user.id,
          tags: tags ?? ["studio", "design"],
          is_featured: false,
        })
        .select("*")
        .single();

      if (error || !inserted) {
        await deleteFileFromDrive(driveRes.driveFileId).catch(() => undefined);
        return NextResponse.json(
          { error: "Failed to save exported design." },
          { status: 500 }
        );
      }

      await writeSupabaseAuditLog({
        actor: user,
        action: "EXPORT_DESIGN",
        targetType: "MEDIA",
        targetId: inserted.id,
        targetName: inserted.title,
        details: { fileSizeBytes, driveFileId: inserted.drive_file_id },
      });

      const updatedQuota = await getClubStorageQuotaFromDb();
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
            driveFileId: inserted.drive_file_id,
            thumbnailUrl: inserted.thumbnail_url,
            previewUrl: inserted.preview_url,
            downloadUrl: `/api/media/${inserted.id}/download`,
            eventId: inserted.event_id ?? undefined,
            uploadedBy: user.id,
            uploadedByName: user.fullName,
            tags: inserted.tags || [],
            isFeatured: Boolean(inserted.is_featured),
            createdAt: inserted.created_at,
          },
          quota: updatedQuota,
        },
        { status: 201 }
      );
    }

    const formData = await req.formData();
    const files = formData.getAll("files") as File[];
    const eventId = (formData.get("eventId") as string) || "";
    const tagsRaw = (formData.get("tags") as string) || "";
    const batchDescription = (formData.get("description") as string) || "";

    if (!files.length) {
      return NextResponse.json({ error: "No files provided." }, { status: 400 });
    }

    const totalBatchBytes = files.reduce((sum, f) => sum + f.size, 0);
    if (
      quota.availableBytes !== null &&
      totalBatchBytes > quota.availableBytes
    ) {
      return NextResponse.json(
        {
          error:
            "Upload batch exceeds remaining club Google Drive storage capacity.",
        },
        { status: 507 }
      );
    }

    const hasVideo = files.some((f) => f.type.startsWith("video/"));
    const batchLimitMb = hasVideo
      ? settings.videoBatchLimitMb
      : settings.photoBatchLimitMb;
    if (totalBatchBytes > batchLimitMb * 1024 * 1024) {
      return NextResponse.json(
        {
          error: `Batch size exceeds the configured ${hasVideo ? "video" : "photo"} batch limit of ${batchLimitMb} MB.`,
        },
        { status: 413 }
      );
    }

    const tags = tagsRaw
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const createdItems: MediaItem[] = [];
    const uploadedDriveIds: string[] = [];

    try {
      for (const file of files) {
        const isVideo = file.type.startsWith("video/");
        const singleLimitMb = isVideo
          ? settings.singleVideoLimitMb
          : settings.singlePhotoLimitMb;

        if (file.size > singleLimitMb * 1024 * 1024) {
          throw new Error(
            `"${file.name}" exceeds the ${singleLimitMb} MB single ${isVideo ? "video" : "photo"} limit.`
          );
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const driveRes = await uploadBufferToDrive({
          buffer,
          fileName: file.name,
          mimeType: file.type || "application/octet-stream",
        });
        uploadedDriveIds.push(driveRes.driveFileId);

        let width: number | undefined;
        let height: number | undefined;
        let thumbnailUrl = "/samples/video-reel.svg";
        let previewUrl = "/samples/video-reel.svg";

        if (!isVideo) {
          const processed = await processImageWithSharp(
            buffer,
            file.type || "image/jpeg"
          );
          width = processed.width;
          height = processed.height;
          thumbnailUrl = processed.thumbnailDataUrl;
          previewUrl = processed.previewDataUrl;
        }

        const { data: inserted, error } = await admin
          .from("media_items")
          .insert({
            title: file.name.replace(/\.[^.]+$/, ""),
            description: batchDescription || null,
            type: isVideo ? "VIDEO" : "PHOTO",
            mime_type: file.type || (isVideo ? "video/mp4" : "image/jpeg"),
            file_size_bytes: file.size,
            width: width ?? null,
            height: height ?? null,
            drive_file_id: driveRes.driveFileId,
            thumbnail_url: thumbnailUrl,
            preview_url: previewUrl,
            download_url: `/api/media/pending/download`,
            event_id: eventId || null,
            uploaded_by: user.id,
            tags,
            is_featured: false,
          })
          .select("*")
          .single();

        if (error || !inserted) {
          throw new Error(error?.message || "Failed to persist media metadata.");
        }

        const downloadUrl = `/api/media/${inserted.id}/download`;
        await admin
          .from("media_items")
          .update({ download_url: downloadUrl })
          .eq("id", inserted.id);

        const item: MediaItem = {
          id: inserted.id,
          title: inserted.title,
          description: inserted.description ?? undefined,
          type: inserted.type,
          mimeType: inserted.mime_type,
          fileSizeBytes: Number(inserted.file_size_bytes),
          width: inserted.width ?? undefined,
          height: inserted.height ?? undefined,
          driveFileId: inserted.drive_file_id,
          thumbnailUrl: inserted.thumbnail_url,
          previewUrl: inserted.preview_url,
          downloadUrl,
          eventId: inserted.event_id ?? undefined,
          uploadedBy: user.id,
          uploadedByName: user.fullName,
          tags: inserted.tags || [],
          isFeatured: Boolean(inserted.is_featured),
          createdAt: inserted.created_at,
        };
        createdItems.push(item);

        await writeSupabaseAuditLog({
          actor: user,
          action: "UPLOAD",
          targetType: "MEDIA",
          targetId: item.id,
          targetName: item.title,
          details: {
            fileSizeBytes: item.fileSizeBytes,
            type: item.type,
            driveFileId: item.driveFileId,
          },
        });
      }
    } catch (uploadErr) {
      for (const id of uploadedDriveIds) {
        await deleteFileFromDrive(id).catch(() => undefined);
      }
      return NextResponse.json(
        {
          error:
            uploadErr instanceof Error ? uploadErr.message : "Upload failed.",
        },
        { status: 413 }
      );
    }

    const updatedQuota = await getClubStorageQuotaFromDb();
    return NextResponse.json(
      { items: createdItems, quota: updatedQuota },
      { status: 201 }
    );
  } catch (err) {
    console.error("Media upload error:", err);
    return NextResponse.json(
      { error: "Failed to process media upload." },
      { status: 500 }
    );
  }
}
