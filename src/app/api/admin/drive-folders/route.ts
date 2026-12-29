import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth, writeSupabaseAuditLog } from "@/lib/auth";
import { getEventsFromDb } from "@/lib/db";
import {
  reconcileAllEventDriveFolders,
  syncEventDriveFolders,
} from "@/lib/drive-folders";
import { canCreateOrEditEvents } from "@/lib/rbac";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const syncSchema = z.object({
  action: z.enum(["sync_event", "reconcile_all"]),
  eventId: z.string().optional(),
  sport: z.string().optional(),
  fixtureId: z.string().optional(),
  matchLabel: z.string().optional(),
});

export async function GET() {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canCreateOrEditEvents(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: Only Super Admin and Media Admin can inspect Drive folders." },
      { status: 403 }
    );
  }

  const admin = createSupabaseAdminClient();
  const [events, foldersRes, mediaCountsRes] = await Promise.all([
    getEventsFromDb(),
    admin
      ? admin
          .from("drive_folders")
          .select("*")
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [], error: null }),
    admin
      ? admin.from("media_items").select("event_id, sport, publish_status")
      : Promise.resolve({ data: [], error: null }),
  ]);

  const sportCounts: Record<string, number> = {};
  for (const m of mediaCountsRes.data || []) {
    const key = m.sport || "Uncategorized";
    sportCounts[key] = (sportCounts[key] || 0) + 1;
  }

  return NextResponse.json({
    events,
    folders: foldersRes.data || [],
    sportCounts,
    needsMigration: Boolean(foldersRes.error),
  });
}

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canCreateOrEditEvents(user.role)) {
    return NextResponse.json(
      {
        error:
          "Forbidden: Only Super Admin and Media Admin can manage Drive folders.",
      },
      { status: 403 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = syncSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid Drive folder sync request." },
      { status: 400 }
    );
  }

  if (parsed.data.action === "reconcile_all") {
    const summary = await reconcileAllEventDriveFolders();
    await writeSupabaseAuditLog({
      actor: user,
      action: "EVENT_CREATE",
      targetType: "DRIVE_FOLDER_RECONCILE",
      targetName: "Reconcile All Event Drive Folders",
      details: summary,
    });
    return NextResponse.json({ summary });
  }

  if (!parsed.data.eventId) {
    return NextResponse.json(
      { error: "eventId is required for sync_event." },
      { status: 400 }
    );
  }

  const result = await syncEventDriveFolders({
    eventId: parsed.data.eventId,
    sport: parsed.data.sport,
    fixtureId: parsed.data.fixtureId,
    matchLabel: parsed.data.matchLabel,
  });

  await writeSupabaseAuditLog({
    actor: user,
    action: "EVENT_CREATE",
    targetType: "DRIVE_FOLDER_SYNC",
    targetId: parsed.data.eventId,
    targetName: parsed.data.sport || parsed.data.eventId,
    details: { ...result },
  });

  return NextResponse.json(result, { status: result.synced ? 200 : 500 });
}
