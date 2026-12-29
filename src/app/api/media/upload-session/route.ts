import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth } from "@/lib/auth";
import {
  getClubStorageQuotaFromDb,
  getStorageSettingsFromDb,
} from "@/lib/db";
import { resolveUploadTargetFolder } from "@/lib/drive-folders";
import {
  createResumableUploadSession,
  getGoogleDriveConfigStatus,
} from "@/lib/google-drive";
import { canUploadMedia } from "@/lib/rbac";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const sessionSchema = z.object({
  fileName: z.string().min(1).optional(),
  mimeType: z.string().min(3),
  fileSizeBytes: z.number().int().positive().optional(),
  fileHash: z.string().optional(),
  batchTotalBytes: z.number().int().positive().optional(),
  batchHasVideo: z.boolean().optional(),
  eventId: z.string().optional(),
  sport: z.string().optional(),
  fixtureId: z.string().optional(),
  cachedTargetFolderId: z.string().optional(),
  resolveFolderOnly: z.boolean().optional(),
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

  try {
    const body = await req.json();
    const parsed = sessionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid upload session request." },
        { status: 400 }
      );
    }

    const {
      fileName,
      mimeType,
      fileSizeBytes,
      fileHash,
      batchTotalBytes,
      batchHasVideo,
      eventId,
      sport,
      fixtureId,
      cachedTargetFolderId,
      resolveFolderOnly,
    } = parsed.data;

    if (resolveFolderOnly) {
      const targetFolderId =
        cachedTargetFolderId ||
        (await resolveUploadTargetFolder({
          eventId,
          sport,
          fixtureId,
          mimeType,
        }));
      return NextResponse.json({ targetFolderId });
    }

    if (!fileName || !fileSizeBytes) {
      return NextResponse.json(
        { error: "Invalid upload session request." },
        { status: 400 }
      );
    }

    const isVideo = mimeType.startsWith("video/");
    const isImage = mimeType.startsWith("image/");
    if (!isVideo && !isImage) {
      return NextResponse.json(
        { error: `Unsupported file type "${mimeType}". Only photos and videos are allowed.` },
        { status: 400 }
      );
    }

    const [quota, settings] = await Promise.all([
      getClubStorageQuotaFromDb(),
      getStorageSettingsFromDb(),
    ]);

    if (quota.warningLevel === "EXHAUSTED") {
      return NextResponse.json(
        {
          error:
            "Club Google Drive storage quota is exhausted. Uploads are blocked.",
        },
        { status: 507 }
      );
    }

    if (quota.availableBytes !== null && fileSizeBytes > quota.availableBytes) {
      return NextResponse.json(
        {
          error: "File exceeds remaining available Google Drive storage.",
        },
        { status: 507 }
      );
    }

    const singleLimitMb = isVideo
      ? settings.singleVideoLimitMb
      : settings.singlePhotoLimitMb;
    if (fileSizeBytes > singleLimitMb * 1024 * 1024) {
      return NextResponse.json(
        {
          error: `"${fileName}" exceeds the ${singleLimitMb} MB single ${isVideo ? "video" : "photo"} limit.`,
        },
        { status: 413 }
      );
    }

    if (batchTotalBytes) {
      const batchLimitMb = batchHasVideo
        ? settings.videoBatchLimitMb
        : settings.photoBatchLimitMb;
      if (batchTotalBytes > batchLimitMb * 1024 * 1024) {
        return NextResponse.json(
          {
            error: `Batch exceeds the configured ${batchHasVideo ? "video" : "photo"} batch limit of ${batchLimitMb} MB.`,
          },
          { status: 413 }
        );
      }
    }

    // Duplicate prevention by file hash
    if (fileHash) {
      const admin = createSupabaseAdminClient();
      if (admin) {
        const { data: dup } = await admin
          .from("media_items")
          .select("id, title")
          .eq("file_hash", fileHash)
          .maybeSingle();

        if (dup) {
          return NextResponse.json(
            {
              error: `Duplicate file detected: "${dup.title}" is already in the Media Library.`,
            },
            { status: 409 }
          );
        }
      }
    }

    const origin =
      req.headers.get("origin") ||
      process.env.NEXT_PUBLIC_APP_URL ||
      new URL(req.url).origin;

    const targetFolderId =
      cachedTargetFolderId ||
      (await resolveUploadTargetFolder({
        eventId,
        sport,
        fixtureId,
        mimeType,
      }));

    const { uploadUrl } = await createResumableUploadSession({
      fileName,
      mimeType,
      fileSizeBytes,
      folderId: targetFolderId || undefined,
      origin,
    });

    return NextResponse.json({ uploadUrl, targetFolderId });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to initiate Google Drive upload session.",
      },
      { status: 500 }
    );
  }
}
