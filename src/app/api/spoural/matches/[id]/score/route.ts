import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth, writeSupabaseAuditLog } from "@/lib/auth";
import {
  applyBracketProgression,
  mapDbRowToFixture,
  resolveOrUpsertFixtureById,
} from "@/lib/db";
import { broadcastLiveMatchUpdate } from "@/lib/live-match-bus";
import { canUpdateScores } from "@/lib/rbac";
import { isAimlFixture } from "@/lib/spoural27-dataset";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const scoreUpdateSchema = z.object({
  status: z
    .enum(["SCHEDULED", "LIVE", "COMPLETED", "POSTPONED", "CANCELLED"])
    .optional(),
  scoreSummary: z.string().nullable().optional(),
  winner: z.string().nullable().optional(),
  resultNotes: z.string().nullable().optional(),
  scoreDetails: z.record(z.string(), z.unknown()).optional(),
  timelineEntry: z
    .object({
      label: z.string().min(1),
      detail: z.string().optional(),
    })
    .optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canUpdateScores(user.role)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await context.params;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ history: [] });

  const resolved = await resolveOrUpsertFixtureById(admin, id);
  if (!resolved.row) return NextResponse.json({ history: [] });

  const { data, error } = await admin
    .from("fixture_score_history")
    .select("*")
    .eq("fixture_id", resolved.row.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) return NextResponse.json({ history: [], needsMigration: true });
  return NextResponse.json({ history: data || [] });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canUpdateScores(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: Only authorized scorekeepers and admins can update scores." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Supabase admin client unavailable." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const parsed = scoreUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid score update payload." },
        { status: 400 }
      );
    }

    const resolved = await resolveOrUpsertFixtureById(admin, id, user.id);
    if (!resolved.row) {
      return NextResponse.json(
        { error: resolved.error || "Fixture not found in database." },
        { status: 404 }
      );
    }
    const existing = resolved.row;
    const dbFixtureId = existing.id as string;
    const existingMapped = mapDbRowToFixture(existing);

    if (!isAimlFixture(existingMapped) && user.role !== "SUPER_ADMIN") {
      return NextResponse.json(
        {
          error:
            "Forbidden: Scorekeeping is restricted to confirmed CSPIT-AIML fixtures.",
        },
        { status: 403 }
      );
    }

    if (existingMapped.isConditional) {
      return NextResponse.json(
        {
          error:
            "Conditional AIML fixture is inactive until qualification is verified and an administrator activates the match.",
        },
        { status: 409 }
      );
    }

    const d = parsed.data;
    const prevScore = existing.score_summary ?? null;
    const prevDetails = existing.score_details ?? {};
    const prevTimeline = Array.isArray(existing.match_timeline)
      ? existing.match_timeline
      : [];

    const nextTimeline = d.timelineEntry
      ? [
          {
            id: `evt-${Date.now()}`,
            time: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            label: d.timelineEntry.label,
            detail: d.timelineEntry.detail,
          },
          ...prevTimeline,
        ].slice(0, 50)
      : prevTimeline;

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (d.status !== undefined) updates.status = d.status;
    if (d.scoreSummary !== undefined) updates.score_summary = d.scoreSummary;
    if (d.winner !== undefined) updates.winner = d.winner;
    if (d.resultNotes !== undefined) updates.result_notes = d.resultNotes;
    if (d.scoreDetails !== undefined) updates.score_details = d.scoreDetails;
    if (d.timelineEntry) updates.match_timeline = nextTimeline;

    const { data: updated, error: updateErr } = await admin
      .from("fixtures")
      .update(updates)
      .eq("id", dbFixtureId)
      .select("*")
      .single();

    if (updateErr || !updated) {
      return NextResponse.json(
        { error: updateErr?.message || "Failed to update match score." },
        { status: 500 }
      );
    }

    // Record score change history
    await admin.from("fixture_score_history").insert({
      fixture_id: dbFixtureId,
      previous_score: prevScore,
      new_score: updated.score_summary ?? null,
      previous_details: prevDetails,
      new_details: updated.score_details ?? {},
      changed_by: user.id,
      changed_by_name: user.fullName,
    });

    const mapped = mapDbRowToFixture(updated);
    broadcastLiveMatchUpdate(mapped);

    const progressed = await applyBracketProgression(admin, mapped);
    progressed.forEach((pf) => broadcastLiveMatchUpdate(pf));

    await writeSupabaseAuditLog({
      actor: user,
      action: "EVENT_CREATE",
      targetType: "SCORE_UPDATE",
      targetId: dbFixtureId,
      targetName: updated.event_name,
      details: {
        previousScore: prevScore,
        newScore: updated.score_summary,
        status: updated.status,
      },
    });

    return NextResponse.json({ fixture: mapped });
  } catch {
    return NextResponse.json(
      { error: "Invalid score payload." },
      { status: 400 }
    );
  }
}
