import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { requireApiAuth } from "@/lib/auth";
import { getStorageSettingsFromDb } from "@/lib/db";
import {
  getDriveFileResponse,
  isGoogleDriveConfigured,
  verifyDriveFile,
} from "@/lib/google-drive";
import { canDownloadMedia } from "@/lib/rbac";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
  "image/heif": "heif",
  "image/avif": "avif",
  "image/gif": "gif",
  "image/svg+xml": "svg",
  "video/mp4": "mp4",
  "video/quicktime": "mov",
  "video/webm": "webm",
  "video/x-matroska": "mkv",
  "video/x-msvideo": "avi",
  "video/mpeg": "mpeg",
  "video/3gpp": "3gp",
};

function getExtensionForMime(mimeType: string): string {
  const normalized = mimeType.split(";")[0].trim().toLowerCase();
  if (MIME_TO_EXT[normalized]) {
    return MIME_TO_EXT[normalized];
  }
  const sub = normalized.split("/")[1];
  if (sub && /^[a-z0-9]{2,5}$/.test(sub)) {
    return sub === "jpeg" ? "jpg" : sub;
  }
  return "bin";
}

function sanitizeFilename(name: string): string {
  return name
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "_")
    .replace(/\s+/g, " ")
    .replace(/^[.\s]+|[.\s]+$/g, "")
    .slice(0, 180);
}

function buildDownloadFilename(
  rawName: string,
  mimeType: string,
  forcedExt?: string
): string {
  const clean = sanitizeFilename(rawName) || "maidan-media";
  const extMatch = clean.match(/\.([a-zA-Z0-9]{2,5})$/);
  const baseName = extMatch ? clean.slice(0, -extMatch[0].length) : clean;
  const targetExt =
    forcedExt ||
    (extMatch ? extMatch[1].toLowerCase() : getExtensionForMime(mimeType));

  return `${baseName || "maidan-media"}.${targetExt}`;
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  const settings = await getStorageSettingsFromDb();
  if (!canDownloadMedia(user.role, settings)) {
    return NextResponse.json(
      {
        error:
          "Downloads are currently disabled for Club Members by administrators.",
      },
      { status: 403 }
    );
  }

  if (!isGoogleDriveConfigured()) {
    return NextResponse.json(
      { error: "Google Drive is not configured." },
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

  const { id } = await context.params;
  const { data: item } = await admin
    .from("media_items")
    .select("id, title, type, mime_type, drive_file_id")
    .eq("id", id)
    .maybeSingle();

  if (!item) {
    return NextResponse.json({ error: "Media item not found." }, { status: 404 });
  }

  const requestedFormat = (
    req.nextUrl.searchParams.get("format") || "original"
  ).toLowerCase();

  // Retrieve authoritative original filename and MIME type from Google Drive
  const driveMeta = await verifyDriveFile(item.drive_file_id).catch(() => null);
  const driveRes = await getDriveFileResponse({
    driveFileId: item.drive_file_id,
  });

  if (!driveRes.ok || !driveRes.body) {
    return NextResponse.json(
      { error: "Failed to download file from Google Drive." },
      { status: driveRes.status || 502 }
    );
  }

  const resolvedMime =
    driveMeta?.mimeType ||
    driveRes.headers.get("content-type") ||
    item.mime_type ||
    "application/octet-stream";

  const originalName = driveMeta?.name || item.title;
  const isImage =
    item.type !== "VIDEO" && resolvedMime.toLowerCase().startsWith("image/");

  // Optional Sharp image conversion (JPEG or PNG)
  if (isImage && (requestedFormat === "jpeg" || requestedFormat === "png")) {
    try {
      const arrayBuf = await driveRes.arrayBuffer();
      const inputBuf = Buffer.from(arrayBuf);

      let outBuf: Buffer;
      let outMime: string;
      let outExt: string;

      if (requestedFormat === "jpeg") {
        outBuf = await sharp(inputBuf, { failOn: "none" })
          .rotate()
          .flatten({ background: "#000000" })
          .jpeg({ quality: 92, mozjpeg: true })
          .toBuffer();
        outMime = "image/jpeg";
        outExt = "jpg";
      } else {
        outBuf = await sharp(inputBuf, { failOn: "none" })
          .rotate()
          .png({ compressionLevel: 6 })
          .toBuffer();
        outMime = "image/png";
        outExt = "png";
      }

      const finalFilename = buildDownloadFilename(
        originalName,
        outMime,
        outExt
      );
      const asciiFallback = finalFilename.replace(/[^\x20-\x7E]/g, "_");

      return new NextResponse(new Uint8Array(outBuf), {
        status: 200,
        headers: {
          "Content-Type": outMime,
          "Content-Length": String(outBuf.byteLength),
          "Content-Disposition": `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encodeURIComponent(
            finalFilename
          )}`,
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "no-store",
        },
      });
    } catch {
      return NextResponse.json(
        { error: "Failed to convert image to requested format." },
        { status: 500 }
      );
    }
  }

  // Original file stream
  const finalFilename = buildDownloadFilename(originalName, resolvedMime);
  const asciiFallback = finalFilename.replace(/[^\x20-\x7E]/g, "_");

  const headers = new Headers();
  headers.set("Content-Type", resolvedMime);
  const contentLength =
    driveRes.headers.get("content-length") ||
    (driveMeta?.sizeBytes ? String(driveMeta.sizeBytes) : null);
  if (contentLength) headers.set("Content-Length", contentLength);
  headers.set(
    "Content-Disposition",
    `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encodeURIComponent(
      finalFilename
    )}`
  );
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Cache-Control", "no-store");

  return new NextResponse(driveRes.body, {
    status: 200,
    headers,
  });
}
