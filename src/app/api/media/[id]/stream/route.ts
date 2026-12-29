import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { requireApiAuth } from "@/lib/auth";
import { getDriveFileResponse, isGoogleDriveConfigured } from "@/lib/google-drive";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

  // Select * so stream remains compatible even if optional columns (e.g. publish_status) are pending migration
  const { data: item, error: dbError } = await admin
    .from("media_items")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (dbError || !item) {
    return NextResponse.json({ error: "Media item not found." }, { status: 404 });
  }

  const publishStatus = (item.publish_status as string | undefined) || "PENDING_REVIEW";
  const isPublished = publishStatus === "PUBLISHED";

  if (!isPublished) {
    const { user, errorResponse } = await requireApiAuth();
    if (errorResponse || !user) return errorResponse!;

    // Rejected media is only visible to admins and the uploader
    if (
      publishStatus === "REJECTED" &&
      user.role !== "SUPER_ADMIN" &&
      user.role !== "MEDIA_ADMIN" &&
      item.uploaded_by !== user.id
    ) {
      return NextResponse.json(
        { error: "Forbidden: Rejected media cannot be previewed." },
        { status: 403 }
      );
    }
  }

  const widthParam = Number(req.nextUrl.searchParams.get("w") || "0");
  const isImage =
    typeof item.mime_type === "string" && item.mime_type.startsWith("image/");
  const isSvg = item.mime_type === "image/svg+xml";
  const needsTranscode =
    isImage &&
    !isSvg &&
    (widthParam > 0 ||
      item.mime_type === "image/heic" ||
      item.mime_type === "image/heif" ||
      item.mime_type === "image/avif");

  const rangeHeader = needsTranscode ? null : req.headers.get("range");
  const driveRes = await getDriveFileResponse({
    driveFileId: item.drive_file_id,
    rangeHeader,
  });

  if (!driveRes.ok && driveRes.status !== 206) {
    return NextResponse.json(
      { error: "Failed to stream media from Google Drive." },
      { status: driveRes.status }
    );
  }

  const cacheHeader = isPublished
    ? "public, max-age=3600, stale-while-revalidate=86400"
    : "private, max-age=600";

  // Server-side Sharp preview for mobile Safari/Chrome (EXIF auto-orient, HEIC->JPEG, resized thumbnails)
  if (needsTranscode) {
    try {
      const arrayBuf = await driveRes.arrayBuffer();
      const inputBuffer = Buffer.from(arrayBuf);
      const targetWidth =
        widthParam > 0 ? Math.min(Math.max(widthParam, 160), 2048) : 1600;

      let pipeline = sharp(inputBuffer)
        .rotate()
        .resize({ width: targetWidth, withoutEnlargement: true });

      const meta = await sharp(inputBuffer).metadata().catch(() => null);
      const hasAlpha = Boolean(meta?.hasAlpha) && item.mime_type === "image/png";

      const outputBuffer = hasAlpha
        ? await pipeline.png({ compressionLevel: 8 }).toBuffer()
        : await pipeline.jpeg({ quality: 84, mozjpeg: true }).toBuffer();

      const headers = new Headers();
      headers.set("Content-Type", hasAlpha ? "image/png" : "image/jpeg");
      headers.set("Content-Length", String(outputBuffer.byteLength));
      headers.set("Cache-Control", cacheHeader);

      return new NextResponse(new Uint8Array(outputBuffer), {
        status: 200,
        headers,
      });
    } catch {
      // Fall back to direct Drive stream if Sharp cannot decode this format
      const fallbackRes = await getDriveFileResponse({
        driveFileId: item.drive_file_id,
        rangeHeader: req.headers.get("range"),
      });
      if (!fallbackRes.ok && fallbackRes.status !== 206) {
        return NextResponse.json(
          { error: "Failed to preview media from Google Drive." },
          { status: fallbackRes.status }
        );
      }
      const headers = new Headers();
      headers.set(
        "Content-Type",
        fallbackRes.headers.get("content-type") || item.mime_type
      );
      headers.set("Cache-Control", cacheHeader);
      return new NextResponse(fallbackRes.body, {
        status: fallbackRes.status,
        headers,
      });
    }
  }

  const headers = new Headers();
  headers.set(
    "Content-Type",
    driveRes.headers.get("content-type") || item.mime_type
  );
  const contentLength = driveRes.headers.get("content-length");
  if (contentLength) headers.set("Content-Length", contentLength);
  const contentRange = driveRes.headers.get("content-range");
  if (contentRange) headers.set("Content-Range", contentRange);
  headers.set("Accept-Ranges", "bytes");
  headers.set("Cache-Control", cacheHeader);

  return new NextResponse(driveRes.body, {
    status: driveRes.status,
    headers,
  });
}
