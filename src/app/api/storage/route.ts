import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth, writeSupabaseAuditLog } from "@/lib/auth";
import {
  getAuditLogsFromDb,
  getClubStorageQuotaFromDb,
  getStorageSettingsFromDb,
} from "@/lib/db";
import { canManageStorage, canViewAuditLogs } from "@/lib/rbac";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const storagePatchSchema = z.object({
  singlePhotoLimitMb: z.number().int().min(1).max(500).optional(),
  singleVideoLimitMb: z.number().int().min(10).max(10240).optional(),
  photoBatchLimitMb: z.number().int().min(10).max(10240).optional(),
  videoBatchLimitMb: z.number().int().min(50).max(20480).optional(),
  allowClubMemberDownloads: z.boolean().optional(),
  warningThreshold80: z.number().int().min(50).max(95).optional(),
  warningThreshold90: z.number().int().min(60).max(99).optional(),
});

export async function GET() {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  const [quota, settings, auditLogs] = await Promise.all([
    getClubStorageQuotaFromDb(),
    getStorageSettingsFromDb(),
    canViewAuditLogs(user.role) ? getAuditLogsFromDb(50) : Promise.resolve([]),
  ]);

  return NextResponse.json({
    quota,
    settings,
    auditLogs,
  });
}

export async function PATCH(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canManageStorage(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: Only Super Admin can modify storage settings." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = storagePatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid storage configuration values." },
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

    const data = parsed.data;
    const updates: Record<string, unknown> = {
      updated_by: user.id,
      updated_at: new Date().toISOString(),
    };

    if (data.singlePhotoLimitMb !== undefined) {
      updates.single_photo_limit_mb = data.singlePhotoLimitMb;
    }
    if (data.singleVideoLimitMb !== undefined) {
      updates.single_video_limit_mb = data.singleVideoLimitMb;
    }
    if (data.photoBatchLimitMb !== undefined) {
      updates.photo_batch_limit_mb = data.photoBatchLimitMb;
    }
    if (data.videoBatchLimitMb !== undefined) {
      updates.video_batch_limit_mb = data.videoBatchLimitMb;
    }
    if (data.allowClubMemberDownloads !== undefined) {
      updates.allow_club_member_downloads = data.allowClubMemberDownloads;
    }
    if (data.warningThreshold80 !== undefined) {
      updates.warning_threshold_80 = data.warningThreshold80;
    }
    if (data.warningThreshold90 !== undefined) {
      updates.warning_threshold_90 = data.warningThreshold90;
    }

    await admin
      .from("storage_settings")
      .upsert({ id: 1, ...updates }, { onConflict: "id" });

    await writeSupabaseAuditLog({
      actor: user,
      action: "STORAGE_UPDATE",
      targetType: "STORAGE_SETTINGS",
      targetName: "Club Storage Configuration",
      details: data,
    });

    const [settings, quota, auditLogs] = await Promise.all([
      getStorageSettingsFromDb(),
      getClubStorageQuotaFromDb(),
      getAuditLogsFromDb(50),
    ]);

    return NextResponse.json({
      settings,
      quota,
      auditLogs,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to update storage settings." },
      { status: 400 }
    );
  }
}
