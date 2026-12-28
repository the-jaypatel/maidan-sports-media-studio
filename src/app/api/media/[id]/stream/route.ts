import { NextRequest, NextResponse } from "next/server";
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
  const { data: item } = await admin
    .from("media_items")
    .select("id, mime_type, drive_file_id, publish_status, uploaded_by")
    .eq("id", id)
    .maybeSingle();

  if (!item) {
    return NextResponse.json({ error: "Media item not found." }, { status: 404 });
  }

  const isPublished = item.publish_status === "PUBLISHED";
  if (!isPublished) {
    const { user, errorResponse } = await requireApiAuth();
    if (errorResponse || !user) return errorResponse!;
    const canViewUnpublished =
      user.role === "SUPER_ADMIN" ||
      user.role === "MEDIA_ADMIN" ||
      (user.role === "MEDIA_MEMBER" && item.uploaded_by === user.id);
    if (!canViewUnpublished) {
      return NextResponse.json(
        { error: "Forbidden: Media item is not published." },
        { status: 403 }
      );
    }
  }

  const rangeHeader = req.headers.get("range");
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
  headers.set("Cache-Control", "private, max-age=300");

  return new NextResponse(driveRes.body, {
    status: driveRes.status,
    headers,
  });
}
