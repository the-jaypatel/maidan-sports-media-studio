import { NextResponse } from "next/server";
import { requireApiAuth, writeSupabaseAuditLog } from "@/lib/auth";
import { canCreateOrEditEvents } from "@/lib/rbac";
import {
  getMasterCulturalEvents,
  getMasterScheduleConflicts,
  getMasterSportsFixtures,
} from "@/lib/spoural27-dataset";
import { getInterInstituteFootball2027Fixtures } from "@/lib/inter-institute-football-2027";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function POST() {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canCreateOrEditEvents(user.role)) {
    return NextResponse.json(
      {
        error:
          "Forbidden: Only Super Admin and Media Admin can import the master SPOURAL'27 dataset.",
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

  // 1. Reconcile 398 sports_fixtures.csv rows by external_fixture_id
  const { data: existingFixtures, error: fixturesErr } = await admin
    .from("fixtures")
    .select("external_fixture_id")
    .not("external_fixture_id", "is", null);

  if (fixturesErr) {
    return NextResponse.json(
      {
        error:
          "Phase 10 columns not found. Please run supabase/phase10_spoural27_master_dataset.sql in Supabase SQL Editor first.",
      },
      { status: 400 }
    );
  }

  const existingFixtureIds = new Set(
    (existingFixtures || []).map((r) => r.external_fixture_id as string)
  );
  const allSports = [
    ...getMasterSportsFixtures(),
    ...getInterInstituteFootball2027Fixtures(),
  ];
  const fixturesToInsert = allSports
    .filter(
      (f) => f.externalFixtureId && !existingFixtureIds.has(f.externalFixtureId)
    )
    .map((f) => ({
      external_fixture_id: f.externalFixtureId,
      fest_name: f.festName,
      sr_no: f.srNo,
      event_name: f.eventName,
      sport: f.sport,
      category: f.category,
      category_detail: f.categoryDetail || null,
      department: f.department || null,
      scheduled_date: f.scheduledDate || null,
      date_raw: f.dateRaw || null,
      reporting_time: f.reportingTime,
      match_start_time: f.matchStartTime,
      expected_end_time: f.expectedEndTime || null,
      match_no: f.matchNo || null,
      stage_code: f.stageCode,
      stage_label: f.stageLabel,
      stage_inferred: f.stageInferred || null,
      venue: f.venue,
      points_display: f.pointsDisplay,
      status: f.status,
      team_a: f.teamA || null,
      team_b: f.teamB || null,
      is_conditional: Boolean(f.isConditional),
      qualification_condition: f.qualificationCondition || null,
      aiml_status: f.aimlStatus || null,
      aiml_evidence: f.aimlEvidence || null,
      source_file: f.sourceFile || null,
      source_page: f.sourcePage || null,
      verification_status: f.verificationStatus || "VERIFIED",
      confidence: f.confidence || null,
      notes: f.notes || null,
      is_uncertain: f.isUncertain,
      uncertainty_note: f.uncertaintyNote || null,
      source_document: f.sourceDocument,
      created_by: user.id,
    }));

  let fixturesInserted = 0;
  for (let i = 0; i < fixturesToInsert.length; i += 100) {
    const batch = fixturesToInsert.slice(i, i + 100);
    const { error } = await admin.from("fixtures").insert(batch);
    if (error) {
      return NextResponse.json(
        { error: `Sports fixtures insert error: ${error.message}` },
        { status: 500 }
      );
    }
    fixturesInserted += batch.length;
  }

  // 2. Reconcile 33 cultural_schedule.csv rows
  const { data: existingCultural, error: culturalErr } = await admin
    .from("cultural_events")
    .select("external_event_id");

  if (culturalErr) {
    return NextResponse.json(
      {
        error:
          "cultural_events table not found. Please run supabase/phase10_spoural27_master_dataset.sql first.",
      },
      { status: 400 }
    );
  }

  const existingCulturalIds = new Set(
    (existingCultural || []).map((r) => r.external_event_id as string)
  );
  const allCultural = getMasterCulturalEvents();
  const culturalToInsert = allCultural
    .filter((c) => !existingCulturalIds.has(c.externalEventId))
    .map((c) => ({
      external_event_id: c.externalEventId,
      fest_name: c.festName,
      event_name: c.eventName,
      category: c.category,
      date_raw: c.dateRaw,
      date_iso: c.dateIso || null,
      day_raw: c.dayRaw || null,
      start_time_raw: c.startTimeRaw || null,
      end_time_raw: c.endTimeRaw || null,
      venue: c.venue || null,
      teams_departments: c.teamsDepartments || null,
      stage_round: c.stageRound || null,
      reporting_time: c.reportingTime || null,
      registration_deadline: c.registrationDeadline || null,
      instructions: c.instructions || null,
      aiml_evidence: c.aimlEvidence || null,
      confidence: c.confidence || null,
      notes: c.notes || null,
      source_file: c.sourceFile,
      source_page: c.sourcePage || null,
      status: c.status,
      created_by: user.id,
    }));

  if (culturalToInsert.length > 0) {
    const { error } = await admin.from("cultural_events").insert(culturalToInsert);
    if (error) {
      return NextResponse.json(
        { error: `Cultural events insert error: ${error.message}` },
        { status: 500 }
      );
    }
  }

  // 3. Reconcile 21 schedule conflicts
  const { data: existingConflicts, error: conflictsErr } = await admin
    .from("schedule_conflicts")
    .select("conflict_key");

  if (conflictsErr) {
    return NextResponse.json(
      {
        error:
          "schedule_conflicts table not found. Please run supabase/phase10_spoural27_master_dataset.sql first.",
      },
      { status: 400 }
    );
  }

  const existingConflictKeys = new Set(
    (existingConflicts || []).map((r) => r.conflict_key as string)
  );
  const allConflicts = getMasterScheduleConflicts();
  const conflictsToInsert = allConflicts
    .filter((c) => !existingConflictKeys.has(c.conflictKey))
    .map((c) => ({
      conflict_key: c.conflictKey,
      item: c.item,
      sport: c.sport || null,
      category: c.category || null,
      version_a: c.versionA,
      source_a: c.sourceA || null,
      version_b: c.versionB,
      source_b: c.sourceB,
      status: c.status,
    }));

  if (conflictsToInsert.length > 0) {
    const { error } = await admin
      .from("schedule_conflicts")
      .insert(conflictsToInsert);
    if (error) {
      return NextResponse.json(
        { error: `Schedule conflicts insert error: ${error.message}` },
        { status: 500 }
      );
    }
  }

  await writeSupabaseAuditLog({
    actor: user,
    action: "MASTER_SCHEDULE_IMPORTED",
    targetType: "FIXTURE",
    targetName: "SPOURAL'27 Master Schedule Dataset",
    details: {
      message: `Reconciled SPOURAL'27 master dataset: +${fixturesInserted} sports fixtures, +${culturalToInsert.length} cultural events, +${conflictsToInsert.length} conflicts.`,
    },
  });

  return NextResponse.json({
    fixturesInserted,
    fixturesSkipped: allSports.length - fixturesInserted,
    culturalInserted: culturalToInsert.length,
    culturalSkipped: allCultural.length - culturalToInsert.length,
    conflictsInserted: conflictsToInsert.length,
    conflictsSkipped: allConflicts.length - conflictsToInsert.length,
  });
}
