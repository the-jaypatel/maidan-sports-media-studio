import { NextResponse } from "next/server";
import { requireApiAuth, writeSupabaseAuditLog } from "@/lib/auth";
import { canCreateOrEditEvents } from "@/lib/rbac";
import {
  buildOfficialSpoural27Fixtures,
  SPOURAL_27_FEST_NAME,
} from "@/lib/spoural27-schedule";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function POST() {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canCreateOrEditEvents(user.role)) {
    return NextResponse.json(
      {
        error:
          "Forbidden: Only Super Admin and Media Admin can import official schedules.",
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

  // Check existing official SPOURAL'27 fixtures first to prevent duplicates and avoid overwriting existing data
  const { data: existingRows, error: existingError } = await admin
    .from("fixtures")
    .select("sr_no, scheduled_date, stage_code")
    .eq("fest_name", SPOURAL_27_FEST_NAME);

  if (existingError) {
    return NextResponse.json(
      {
        error:
          "Fixtures table not found or inaccessible. Please run supabase/phase6_spoural27_fixtures_migration.sql in Supabase SQL Editor first.",
      },
      { status: 400 }
    );
  }

  const existingKeys = new Set(
    (existingRows || []).map(
      (r) => `${r.sr_no}__${r.scheduled_date}__${r.stage_code}`
    )
  );

  const officialEntries = buildOfficialSpoural27Fixtures();
  const toInsert = officialEntries
    .filter(
      (item) =>
        !existingKeys.has(
          `${item.srNo}__${item.scheduledDate}__${item.stageCode}`
        )
    )
    .map((item) => ({
      fest_name: item.festName,
      sr_no: item.srNo,
      event_name: item.eventName,
      sport: item.sport,
      category: item.category,
      category_detail: item.categoryDetail || null,
      scheduled_date: item.scheduledDate,
      reporting_time: item.reportingTime,
      match_start_time: item.matchStartTime,
      stage_code: item.stageCode,
      stage_label: item.stageLabel,
      venue: item.venue,
      points_display: item.pointsDisplay,
      status: item.status,
      is_uncertain: item.isUncertain,
      uncertainty_note: item.uncertaintyNote || null,
      source_document: item.sourceDocument,
      created_by: user.id,
    }));

  if (toInsert.length === 0) {
    return NextResponse.json({
      importedCount: 0,
      skippedCount: officialEntries.length,
      message: "All 55 official SPOURAL'27 fixture entries are already imported.",
    });
  }

  const { error: insertError } = await admin.from("fixtures").insert(toInsert);

  if (insertError) {
    return NextResponse.json(
      { error: insertError.message },
      { status: 500 }
    );
  }

  await writeSupabaseAuditLog({
    actor: user,
    action: "EVENT_CREATE",
    targetType: "FIXTURE_IMPORT",
    targetName: SPOURAL_27_FEST_NAME,
    details: {
      importedCount: toInsert.length,
      skippedCount: officialEntries.length - toInsert.length,
      totalOfficialEvents: 36,
    },
  });

  return NextResponse.json({
    importedCount: toInsert.length,
    skippedCount: officialEntries.length - toInsert.length,
    message: `Successfully imported ${toInsert.length} official SPOURAL'27 scheduled entries.`,
  });
}
