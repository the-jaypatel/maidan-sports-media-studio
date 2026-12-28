import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth, writeSupabaseAuditLog } from "@/lib/auth";
import { getScheduleConflictsFromDb } from "@/lib/db";
import { canCreateOrEditEvents } from "@/lib/rbac";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { ConflictVerificationStatus } from "@/types";

const VALID_STATUSES: ConflictVerificationStatus[] = [
  "PENDING_REVIEW",
  "VERIFIED",
  "RESOLVED",
  "AWAITING_CONFIRMATION",
];

export async function GET() {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canCreateOrEditEvents(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: Only administrators can view schedule conflicts." },
      { status: 403 }
    );
  }

  const result = await getScheduleConflictsFromDb();
  return NextResponse.json({
    conflicts: result.conflicts,
    source: result.source,
    needsMigration: result.needsMigration,
    total: result.conflicts.length,
  });
}

export async function PATCH(request: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canCreateOrEditEvents(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: Only administrators can resolve schedule conflicts." },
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

  const body = (await request.json().catch(() => null)) as {
    id?: string;
    conflictKey?: string;
    status?: ConflictVerificationStatus;
    resolutionNotes?: string;
    confirmedValue?: string;
  } | null;

  if (!body?.id && !body?.conflictKey) {
    return NextResponse.json(
      { error: "Conflict id or conflictKey is required." },
      { status: 400 }
    );
  }

  if (body.status && !VALID_STATUSES.includes(body.status)) {
    return NextResponse.json(
      { error: "Invalid verification status." },
      { status: 400 }
    );
  }

  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (body.status) {
    updates.status = body.status;
    if (body.status === "RESOLVED" || body.status === "VERIFIED") {
      updates.resolved_by = user.id;
      updates.resolved_at = new Date().toISOString();
    }
  }
  if (body.resolutionNotes !== undefined) {
    updates.resolution_notes = body.resolutionNotes || null;
  }
  if (body.confirmedValue !== undefined) {
    updates.confirmed_value = body.confirmedValue || null;
  }

  const query = admin.from("schedule_conflicts").update(updates);
  const { data, error } = body.conflictKey
    ? await query.eq("conflict_key", body.conflictKey).select("*").single()
    : await query.eq("id", body.id!).select("*").single();

  if (error) {
    return NextResponse.json(
      {
        error:
          error.message.includes("does not exist")
            ? "Run phase10_spoural27_master_dataset.sql and import master dataset first."
            : error.message,
      },
      { status: 500 }
    );
  }

  await writeSupabaseAuditLog({
    actor: user,
    action: "SCHEDULE_CONFLICT_UPDATED",
    targetType: "FIXTURE",
    targetId: data?.id || body.id,
    targetName: data?.item || body.conflictKey || "Schedule Conflict",
    details: {
      message: `Updated conflict "${data?.item || body.conflictKey}" to ${body.status || "updated"}`,
    },
  });

  return NextResponse.json({ conflict: data });
}
