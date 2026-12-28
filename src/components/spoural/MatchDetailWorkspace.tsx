"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  FileText,
  History,
  Lock,
  MapPin,
  Play,
  Radio,
  Save,
  ShieldCheck,
  Trophy,
  X,
} from "lucide-react";
import { SportScorecard } from "@/components/spoural/SportScorecard";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";
import type { Fixture, FixtureCategory, FixtureStatus } from "@/types";

interface ScoreHistoryRow {
  id: string;
  previous_score: string | null;
  new_score: string | null;
  changed_by_name: string;
  created_at: string;
}

function isAiml(name?: string) {
  return Boolean(name && name.toUpperCase().includes("AIML"));
}

export function MatchDetailWorkspace({
  initialFixture,
  canEdit,
  canScore,
}: {
  initialFixture: Fixture;
  canEdit: boolean;
  canScore: boolean;
}) {
  const [fixture, setFixture] = useState<Fixture>(initialFixture);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [history, setHistory] = useState<ScoreHistoryRow[]>([]);

  // Edit Match State
  const [sport, setSport] = useState(fixture.sport || "");
  const [matchNo, setMatchNo] = useState(fixture.matchNo || "");
  const [teamA, setTeamA] = useState(fixture.teamA || "");
  const [teamB, setTeamB] = useState(fixture.teamB || "");
  const [scheduledDate, setScheduledDate] = useState(fixture.scheduledDate || "");
  const [dateRaw, setDateRaw] = useState(fixture.dateRaw || "");
  const [reportingTime, setReportingTime] = useState(fixture.reportingTime || "");
  const [matchStartTime, setMatchStartTime] = useState(fixture.matchStartTime || "");
  const [expectedEndTime, setExpectedEndTime] = useState(
    fixture.expectedEndTime || ""
  );
  const [venue, setVenue] = useState(fixture.venue || "");
  const [stageLabel, setStageLabel] = useState(fixture.stageLabel || "");
  const [category, setCategory] = useState<FixtureCategory>(fixture.category);
  const [status, setStatus] = useState<FixtureStatus>(fixture.status);
  const [resultNotes, setResultNotes] = useState(fixture.resultNotes || "");
  const [adminNotes, setAdminNotes] = useState(fixture.adminNotes || "");

  // Sport-specific Scorekeeping State
  const existingDetails = (fixture.scoreDetails || {}) as Record<string, string>;
  const [scoreA, setScoreA] = useState(existingDetails.scoreA || "");
  const [scoreB, setScoreB] = useState(existingDetails.scoreB || "");
  const [periodOrOvers, setPeriodOrOvers] = useState(
    existingDetails.periodOrOvers || ""
  );
  const [setScores, setSetScores] = useState(existingDetails.setScores || "");
  const [customSummary, setCustomSummary] = useState(
    fixture.scoreSummary || ""
  );
  const [winner, setWinner] = useState(fixture.winner || "");
  const [timelineNote, setTimelineNote] = useState("");

  // Subscribe to SSE updates for real-time reflection
  useEffect(() => {
    const es = new EventSource("/api/spoural/live/stream");
    es.addEventListener("match_update", (ev) => {
      try {
        const updated = JSON.parse(ev.data) as Fixture;
        if (
          updated.id === fixture.id ||
          (fixture.externalFixtureId &&
            updated.externalFixtureId === fixture.externalFixtureId)
        ) {
          setFixture(updated);
        }
      } catch {
        // ignore
      }
    });
    return () => es.close();
  }, [fixture.id, fixture.externalFixtureId]);

  useEffect(() => {
    if (!canScore) return;
    fetch(`/api/spoural/matches/${encodeURIComponent(fixture.id)}/score`)
      .then((r) => (r.ok ? r.json() : { history: [] }))
      .then((d) => setHistory(d.history || []))
      .catch(() => {});
  }, [canScore, fixture.id, fixture.updatedAt]);

  function buildSportScoreSummary(): string {
    const s = fixture.sport.toLowerCase();
    if (customSummary.trim() && !scoreA && !scoreB) return customSummary.trim();
    if (s.includes("cricket")) {
      const a = scoreA || "0/0";
      const b = scoreB || "0/0";
      return `${fixture.teamA || "Team A"} ${a} vs ${fixture.teamB || "Team B"} ${b}${periodOrOvers ? ` (${periodOrOvers})` : ""}`;
    }
    if (s.includes("chess")) {
      return scoreA && scoreB
        ? `${scoreA} – ${scoreB}`
        : customSummary.trim() || "Match in progress";
    }
    if (
      s.includes("table tennis") ||
      s.includes("badminton") ||
      s.includes("volleyball") ||
      s.includes("pickle") ||
      s.includes("tug of war")
    ) {
      const base = `${scoreA || "0"} – ${scoreB || "0"}`;
      return setScores ? `${base} (${setScores})` : base;
    }
    return `${scoreA || "0"} – ${scoreB || "0"}${periodOrOvers ? ` (${periodOrOvers})` : ""}`;
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    setFeedback(null);
    try {
      const res = await fetch("/api/fixtures", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: fixture.id,
          sport,
          matchNo: matchNo || null,
          teamA: teamA || null,
          teamB: teamB || null,
          scheduledDate: scheduledDate || null,
          dateRaw: dateRaw || null,
          reportingTime,
          matchStartTime,
          expectedEndTime: expectedEndTime || null,
          venue,
          stageLabel,
          category,
          status,
          resultNotes: resultNotes || null,
          adminNotes: adminNotes || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Failed to update match.");
        return;
      }
      setFixture(json.fixture);
      setEditing(false);
      setFeedback("Match details updated and synchronized.");
    } catch {
      setErrorMsg("Network error while updating match.");
    } finally {
      setSaving(false);
    }
  }

  async function handleScoreAction(
    targetStatus?: FixtureStatus,
    timelineLabel?: string
  ) {
    setSaving(true);
    setErrorMsg(null);
    setFeedback(null);
    const computedSummary =
      targetStatus === "LIVE" && !scoreA && !scoreB && !customSummary
        ? "Match Started"
        : buildSportScoreSummary();
    try {
      const res = await fetch(
        `/api/spoural/matches/${encodeURIComponent(fixture.id)}/score`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status: targetStatus || fixture.status,
            scoreSummary: computedSummary,
            winner: winner || null,
            resultNotes: resultNotes || null,
            scoreDetails: {
              scoreA,
              scoreB,
              periodOrOvers,
              setScores,
            },
            timelineEntry: timelineLabel
              ? {
                  label: timelineLabel,
                  detail: timelineNote || computedSummary,
                }
              : undefined,
          }),
        }
      );
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Failed to update score.");
        return;
      }
      setFixture(json.fixture);
      setStatus(json.fixture.status);
      setTimelineNote("");
      setFeedback(
        targetStatus === "COMPLETED"
          ? "Match completed and published to Live Centre & Results!"
          : targetStatus === "LIVE"
            ? "Match is now LIVE!"
            : "Score updated and broadcast to public visitors."
      );
    } catch {
      setErrorMsg("Network error while saving score.");
    } finally {
      setSaving(false);
    }
  }

  const sportLower = fixture.sport.toLowerCase();
  const isCricket = sportLower.includes("cricket");
  const isSetsSport =
    sportLower.includes("table tennis") ||
    sportLower.includes("badminton") ||
    sportLower.includes("volleyball") ||
    sportLower.includes("pickle") ||
    sportLower.includes("tug of war");

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/spoural/fixtures"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Fixtures &amp; Timetable
        </Link>
        {canEdit && !editing && (
          <Button
            size="sm"
            onClick={() => setEditing(true)}
            className="bg-[#FF5A1F] hover:bg-[#FF5A1F]/90 text-zinc-950 font-semibold"
          >
            <Edit3 className="h-3.5 w-3.5 mr-1.5" />
            EDIT MATCH
          </Button>
        )}
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          {feedback}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-200 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-red-400 shrink-0" />
          {errorMsg}
        </div>
      )}

      {/* Public Broadcast Scoreboard */}
      <SportScorecard fixture={fixture} readOnly={true} />

      {/* Match Header Card */}
      <Card className="p-6 sm:p-8 border-zinc-800 bg-gradient-to-br from-zinc-900 via-zinc-950 to-zinc-950 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="orange">{fixture.sport}</Badge>
            <Badge variant="default">
              {fixture.categoryDetail || fixture.category}
            </Badge>
            {fixture.matchNo && <Badge variant="default">{fixture.matchNo}</Badge>}
            <Badge variant="muted">{fixture.stageLabel}</Badge>
            {fixture.isConditional && (
              <Badge className="bg-amber-500/15 text-amber-300 border-amber-500/30">
                <Lock className="h-3 w-3 mr-1" />
                Conditional
              </Badge>
            )}
          </div>
          <Badge
            variant={
              fixture.status === "LIVE"
                ? "orange"
                : fixture.status === "COMPLETED"
                  ? "success"
                  : fixture.status === "POSTPONED"
                    ? "warning"
                    : fixture.status === "CANCELLED"
                      ? "danger"
                      : "default"
            }
          >
            {fixture.status === "LIVE" && (
              <Radio className="h-3 w-3 mr-1 animate-pulse" />
            )}
            {fixture.status}
          </Badge>
        </div>

        {/* Scoreboard Matchup */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950/90 p-6 text-center space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-4">
            <div
              className={`font-display text-2xl sm:text-3xl font-extrabold uppercase ${
                isAiml(fixture.teamA) ? "text-[#FF7A47]" : "text-white"
              }`}
            >
              {fixture.teamA || "TBD"}
              {isAiml(fixture.teamA) && (
                <span className="block text-[10px] font-sans tracking-widest text-[#FF7A47] mt-1">
                  MAIDAN • AIML DEPT
                </span>
              )}
            </div>
            <div className="space-y-1">
              <div className="text-xs font-bold tracking-widest text-zinc-500 uppercase">
                VS
              </div>
              {fixture.scoreSummary && (
                <div className="font-display text-2xl font-extrabold text-emerald-400">
                  {fixture.scoreSummary}
                </div>
              )}
            </div>
            <div
              className={`font-display text-2xl sm:text-3xl font-extrabold uppercase ${
                isAiml(fixture.teamB) ? "text-[#FF7A47]" : "text-white"
              }`}
            >
              {fixture.teamB || "TBD"}
              {isAiml(fixture.teamB) && (
                <span className="block text-[10px] font-sans tracking-widest text-[#FF7A47] mt-1">
                  MAIDAN • AIML DEPT
                </span>
              )}
            </div>
          </div>

          {fixture.winner && (
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/15 px-4 py-1 text-xs font-bold text-amber-300">
              <Trophy className="h-3.5 w-3.5" />
              WINNER: {fixture.winner}
            </div>
          )}
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs text-zinc-300">
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-3 flex items-center gap-2.5">
            <Calendar className="h-4 w-4 text-[#FF5A1F] shrink-0" />
            <div>
              <div className="text-[10px] text-zinc-500 uppercase">Date</div>
              <div className="font-semibold text-white">
                {fixture.dateRaw || fixture.scheduledDate || "Date TBA"}
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-3 flex items-center gap-2.5">
            <Clock className="h-4 w-4 text-[#FF5A1F] shrink-0" />
            <div>
              <div className="text-[10px] text-zinc-500 uppercase">
                Start / Reporting Time
              </div>
              <div className="font-semibold text-white">
                {fixture.matchStartTime}
                {fixture.expectedEndTime ? ` – ${fixture.expectedEndTime}` : ""}
              </div>
              <div className="text-[10px] text-zinc-400">
                Rep: {fixture.reportingTime}
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-3 flex items-center gap-2.5">
            <MapPin className="h-4 w-4 text-[#FF5A1F] shrink-0" />
            <div>
              <div className="text-[10px] text-zinc-500 uppercase">Venue</div>
              <div className="font-semibold text-white">{fixture.venue}</div>
            </div>
          </div>
        </div>

        {fixture.isConditional && fixture.qualificationCondition && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 flex items-center gap-2">
            <Lock className="h-4 w-4 text-amber-400 shrink-0" />
            <span>{fixture.qualificationCondition}</span>
          </div>
        )}

        {fixture.resultNotes && (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-3 text-xs text-zinc-300">
            <span className="font-semibold text-white">Match Notes:</span>{" "}
            {fixture.resultNotes}
          </div>
        )}

        <div className="pt-3 border-t border-zinc-800/70 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
          <span className="inline-flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" />
            Source: {fixture.sourceFile || fixture.sourceDocument}
            {fixture.sourcePage ? ` (p.${fixture.sourcePage})` : ""}
          </span>
          <span>
            Last Updated: {new Date(fixture.updatedAt).toLocaleString()}
          </span>
        </div>
      </Card>

      {/* Admin Edit Match Form */}
      {canEdit && editing && (
        <Card className="p-6 border-[#FF5A1F]/40 bg-zinc-900/80 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold uppercase text-white flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#FF5A1F]" />
              Edit Match Details (Original Source Preserved)
            </h2>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="text-zinc-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-zinc-400">Sport</label>
                <Input
                  value={sport}
                  onChange={(e) => setSport(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400">Match Number</label>
                <Input
                  value={matchNo}
                  onChange={(e) => setMatchNo(e.target.value)}
                  placeholder="e.g. M-5"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400">Team / Dept A</label>
                <Input
                  value={teamA}
                  onChange={(e) => setTeamA(e.target.value)}
                  placeholder="e.g. CSPIT-AIML"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400">Team / Dept B</label>
                <Input
                  value={teamB}
                  onChange={(e) => setTeamB(e.target.value)}
                  placeholder="e.g. DEPSTAR-CSE"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400">
                  Date (ISO YYYY-MM-DD)
                </label>
                <Input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400">
                  Display Date Text
                </label>
                <Input
                  value={dateRaw}
                  onChange={(e) => setDateRaw(e.target.value)}
                  placeholder="e.g. 29 & 30 December, 2026"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400">Reporting Time</label>
                <Input
                  value={reportingTime}
                  onChange={(e) => setReportingTime(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400">Start Time</label>
                <Input
                  value={matchStartTime}
                  onChange={(e) => setMatchStartTime(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400">
                  Expected End Time
                </label>
                <Input
                  value={expectedEndTime}
                  onChange={(e) => setExpectedEndTime(e.target.value)}
                  placeholder="Optional"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400">Venue</label>
                <Input
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400">Match Stage</label>
                <Input
                  value={stageLabel}
                  onChange={(e) => setStageLabel(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400">Category</label>
                <Select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as FixtureCategory)
                  }
                >
                  <option value="BOYS">Boys</option>
                  <option value="GIRLS">Girls</option>
                  <option value="FACULTY">Faculty</option>
                  <option value="MIXED">Mixed</option>
                </Select>
              </div>
              <div>
                <label className="text-xs text-zinc-400">Status</label>
                <Select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as FixtureStatus)}
                >
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="LIVE">Live</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="POSTPONED">Postponed</option>
                  <option value="CANCELLED">Cancelled</option>
                </Select>
              </div>
              <div>
                <label className="text-xs text-zinc-400">Public Notes</label>
                <Input
                  value={resultNotes}
                  onChange={(e) => setResultNotes(e.target.value)}
                  placeholder="Match remarks..."
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-zinc-400">
                Internal Admin Notes (Not Public)
              </label>
              <Input
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Reason for schedule adjustment..."
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setEditing(false)}
              >
                CANCEL
              </Button>
              <Button type="submit" disabled={saving}>
                <Save className="h-4 w-4 mr-1.5" />
                {saving ? "Saving..." : "SAVE CHANGES"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Sport-Specific Scorekeeping Interface (Authorized Users Only) */}
      {canScore && (
        <div className="space-y-4">
          {fixture.isConditional ? (
            <Card className="p-6 border-amber-500/30 bg-amber-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-200">
              <div className="flex items-start gap-2.5">
                <Lock className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-amber-300">
                    Conditional Fixture — Scorekeeping Locked:
                  </span>{" "}
                  AIML qualification must be verified before scorekeeping can
                  begin.
                </div>
              </div>
              {canEdit && (
                <Button
                  size="sm"
                  onClick={async () => {
                    setSaving(true);
                    const res = await fetch("/api/fixtures", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        id: fixture.id,
                        isConditional: false,
                      }),
                    });
                    const j = await res.json().catch(() => ({}));
                    setSaving(false);
                    if (res.ok && j.fixture) {
                      setFixture(j.fixture);
                      setFeedback(
                        "Conditional fixture activated for scorekeeping."
                      );
                    } else {
                      setErrorMsg(j.error || "Could not activate fixture.");
                    }
                  }}
                >
                  Activate Qualified Match
                </Button>
              )}
            </Card>
          ) : (
            <SportScorecard
              fixture={fixture}
              readOnly={false}
              onFixtureUpdated={(updated) => {
                setFixture(updated);
                setStatus(updated.status);
              }}
            />
          )}
        </div>
      )}

      {/* Match Timeline & Score History */}
      {(fixture.matchTimeline?.length || history.length > 0) && (
        <Card className="p-6 border-zinc-800 bg-zinc-900/50 space-y-4">
          <h3 className="font-display text-lg font-bold uppercase text-white flex items-center gap-2">
            <History className="h-4 w-4 text-[#FF5A1F]" />
            Match Timeline &amp; Score History
          </h3>
          {fixture.matchTimeline && fixture.matchTimeline.length > 0 && (
            <div className="space-y-2">
              {fixture.matchTimeline.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-semibold text-white">
                      {item.label}
                    </span>
                    {item.detail && (
                      <span className="text-zinc-400 ml-2">— {item.detail}</span>
                    )}
                  </div>
                  <span className="text-zinc-500">{item.time}</span>
                </div>
              ))}
            </div>
          )}
          {history.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-zinc-800/70">
              {history.map((h) => (
                <div
                  key={h.id}
                  className="flex flex-wrap items-center justify-between text-[11px] text-zinc-400"
                >
                  <span>
                    {h.changed_by_name}:{" "}
                    <span className="text-zinc-500">
                      {h.previous_score || "—"}
                    </span>{" "}
                    →{" "}
                    <span className="text-emerald-400 font-semibold">
                      {h.new_score || "—"}
                    </span>
                  </span>
                  <span>{new Date(h.created_at).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
