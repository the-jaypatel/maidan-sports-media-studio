import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth, writeSupabaseAuditLog } from "@/lib/auth";
import {
  getMasterAimlFixturesFromDbOrCsv,
  getMasterFixturesFromDbOrCsv,
  mapDbRowToFixture,
  resolveOrUpsertFixtureById,
} from "@/lib/db";
import { broadcastLiveMatchUpdate } from "@/lib/live-match-bus";
import { isAimlFixture } from "@/lib/spoural27-dataset";
import { canCreateOrEditEvents } from "@/lib/rbac";
import {
  SPOURAL_27_FEST_NAME,
  SPOURAL_27_MATCH_START_TIME,
  SPOURAL_27_REPORTING_TIME,
} from "@/lib/spoural27-schedule";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const createFixtureSchema = z.object({
  festName: z.string().min(2).default(SPOURAL_27_FEST_NAME),
  eventName: z.string().min(2),
  sport: z.string().min(2),
  category: z.enum(["BOYS", "GIRLS", "FACULTY", "MIXED"]),
  categoryDetail: z.string().optional(),
  scheduledDate: z.string().min(4),
  reportingTime: z.string().default(SPOURAL_27_REPORTING_TIME),
  matchStartTime: z.string().default(SPOURAL_27_MATCH_START_TIME),
  stageCode: z.string().min(1).default("M"),
  stageLabel: z.string().min(1).default("Match"),
  venue: z.string().min(2),
  pointsDisplay: z.string().default(""),
  teamA: z.string().optional(),
  teamB: z.string().optional(),
  isUncertain: z.boolean().default(false),
  uncertaintyNote: z.string().optional(),
});

const updateFixtureSchema = z.object({
  id: z.string().min(1),
  sport: z.string().min(2).optional(),
  matchNo: z.string().nullable().optional(),
  scheduledDate: z.string().nullable().optional(),
  dateRaw: z.string().nullable().optional(),
  reportingTime: z.string().min(2).optional(),
  matchStartTime: z.string().min(2).optional(),
  expectedEndTime: z.string().nullable().optional(),
  matchDuration: z.string().nullable().optional(),
  venue: z.string().min(2).optional(),
  category: z.enum(["BOYS", "GIRLS", "FACULTY", "MIXED"]).optional(),
  stageCode: z.string().min(1).optional(),
  stageLabel: z.string().min(1).optional(),
  status: z
    .enum(["SCHEDULED", "LIVE", "COMPLETED", "POSTPONED", "CANCELLED"])
    .optional(),
  teamA: z.string().nullable().optional(),
  teamB: z.string().nullable().optional(),
  scoreSummary: z.string().nullable().optional(),
  winner: z.string().nullable().optional(),
  resultNotes: z.string().nullable().optional(),
  adminNotes: z.string().nullable().optional(),
  isConditional: z.boolean().optional(),
  isUncertain: z.boolean().optional(),
  uncertaintyNote: z.string().nullable().optional(),
});

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  const scope = req.nextUrl.searchParams.get("scope");
  const result =
    scope === "aiml"
      ? await getMasterAimlFixturesFromDbOrCsv()
      : await getMasterFixturesFromDbOrCsv();
  const category = req.nextUrl.searchParams.get("category");
  const sport = req.nextUrl.searchParams.get("sport");
  const date = req.nextUrl.searchParams.get("date");

  const filtered = result.fixtures.filter((f) => {
    if (category && category !== "ALL" && f.category !== category) return false;
    if (sport && sport !== "ALL" && f.sport !== sport) return false;
    if (date && date !== "ALL" && f.scheduledDate !== date) return false;
    return true;
  });

  return NextResponse.json({
    fixtures: filtered,
    totalCount: result.fixtures.length,
    source: result.source,
    needsMigration: result.importedCount === 0,
  });
}

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canCreateOrEditEvents(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: Only Super Admin and Media Admin can create fixtures." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = createFixtureSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide valid fixture details." },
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

    const d = parsed.data;
    const { data: inserted, error } = await admin
      .from("fixtures")
      .insert({
        fest_name: d.festName.trim(),
        event_name: d.eventName.trim(),
        sport: d.sport.trim(),
        category: d.category,
        category_detail: d.categoryDetail?.trim() || null,
        scheduled_date: d.scheduledDate,
        reporting_time: d.reportingTime.trim(),
        match_start_time: d.matchStartTime.trim(),
        stage_code: d.stageCode.trim(),
        stage_label: d.stageLabel.trim(),
        venue: d.venue.trim(),
        points_display: d.pointsDisplay,
        status: "SCHEDULED",
        team_a: d.teamA?.trim() || null,
        team_b: d.teamB?.trim() || null,
        is_uncertain: d.isUncertain,
        uncertainty_note: d.uncertaintyNote?.trim() || null,
        created_by: user.id,
      })
      .select("*")
      .single();

    if (error || !inserted) {
      return NextResponse.json(
        { error: error?.message || "Failed to create fixture." },
        { status: 500 }
      );
    }

    await writeSupabaseAuditLog({
      actor: user,
      action: "EVENT_CREATE",
      targetType: "FIXTURE",
      targetId: inserted.id,
      targetName: `${inserted.event_name} (${inserted.scheduled_date})`,
      details: { sport: inserted.sport, venue: inserted.venue },
    });

    return NextResponse.json({ fixture: inserted }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid fixture payload." },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canCreateOrEditEvents(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: Only Super Admin and Media Admin can update fixtures." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = updateFixtureSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide valid fixture update fields." },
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

    const d = parsed.data;
    const resolved = await resolveOrUpsertFixtureById(admin, d.id, user.id);
    if (!resolved.row) {
      return NextResponse.json(
        { error: resolved.error || "Fixture not found." },
        { status: 404 }
      );
    }

    const existingMapped = mapDbRowToFixture(resolved.row);
    if (user.role !== "SUPER_ADMIN" && !isAimlFixture(existingMapped)) {
      return NextResponse.json(
        {
          error:
            "Forbidden: MAIDAN Sport Management only permits editing CSPIT-AIML fixtures.",
        },
        { status: 403 }
      );
    }

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (d.sport !== undefined) updates.sport = d.sport.trim();
    if (d.matchNo !== undefined) updates.match_no = d.matchNo?.trim() || null;
    if (d.scheduledDate !== undefined)
      updates.scheduled_date = d.scheduledDate || null;
    if (d.dateRaw !== undefined) updates.date_raw = d.dateRaw || null;
    if (d.reportingTime !== undefined)
      updates.reporting_time = d.reportingTime.trim();
    if (d.matchStartTime !== undefined)
      updates.match_start_time = d.matchStartTime.trim();
    if (d.expectedEndTime !== undefined)
      updates.expected_end_time = d.expectedEndTime?.trim() || null;
    if (d.matchDuration !== undefined)
      updates.match_duration = d.matchDuration?.trim() || null;
    if (d.venue !== undefined) updates.venue = d.venue.trim();
    if (d.category !== undefined) updates.category = d.category;
    if (d.stageCode !== undefined) updates.stage_code = d.stageCode.trim();
    if (d.stageLabel !== undefined) updates.stage_label = d.stageLabel.trim();
    if (d.status !== undefined) updates.status = d.status;
    if (d.teamA !== undefined) updates.team_a = d.teamA?.trim() || null;
    if (d.teamB !== undefined) updates.team_b = d.teamB?.trim() || null;
    if (d.scoreSummary !== undefined)
      updates.score_summary = d.scoreSummary?.trim() || null;
    if (d.winner !== undefined) updates.winner = d.winner?.trim() || null;
    if (d.resultNotes !== undefined)
      updates.result_notes = d.resultNotes?.trim() || null;
    if (d.adminNotes !== undefined)
      updates.admin_notes = d.adminNotes?.trim() || null;
    if (d.isConditional !== undefined)
      updates.is_conditional = d.isConditional;
    if (d.isUncertain !== undefined) updates.is_uncertain = d.isUncertain;
    if (d.uncertaintyNote !== undefined)
      updates.uncertainty_note = d.uncertaintyNote?.trim() || null;

    const { data: updated, error } = await admin
      .from("fixtures")
      .update(updates)
      .eq("id", resolved.row.id)
      .select("*")
      .single();

    if (error || !updated) {
      return NextResponse.json(
        { error: error?.message || "Failed to update fixture." },
        { status: 500 }
      );
    }

    const mapped = mapDbRowToFixture(updated);
    broadcastLiveMatchUpdate(mapped);

    await writeSupabaseAuditLog({
      actor: user,
      action: "EVENT_CREATE",
      targetType: "FIXTURE_EDIT",
      targetId: mapped.id,
      targetName: mapped.eventName,
      details: {
        previous: {
          teamA: existingMapped.teamA,
          teamB: existingMapped.teamB,
          venue: existingMapped.venue,
          scheduledDate: existingMapped.scheduledDate,
          matchStartTime: existingMapped.matchStartTime,
          status: existingMapped.status,
        },
        updated: {
          teamA: mapped.teamA,
          teamB: mapped.teamB,
          venue: mapped.venue,
          scheduledDate: mapped.scheduledDate,
          matchStartTime: mapped.matchStartTime,
          status: mapped.status,
        },
      },
    });

    return NextResponse.json({ fixture: mapped });
  } catch {
    return NextResponse.json(
      { error: "Invalid fixture update payload." },
      { status: 400 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canCreateOrEditEvents(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: Only Super Admin and Media Admin can delete fixtures." },
      { status: 403 }
    );
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Fixture id required." }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Supabase admin client unavailable." },
      { status: 503 }
    );
  }

  const { error } = await admin.from("fixtures").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
