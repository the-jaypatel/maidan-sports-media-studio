"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  Edit3,
  ExternalLink,
  History,
  Lock,
  MapPin,
  Plus,
  Radio,
  Save,
  ShieldAlert,
  Trophy,
  X,
} from "lucide-react";
import { SportScorecard } from "@/components/spoural/SportScorecard";
import { useSession } from "@/components/providers/SessionContext";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  InfoTile,
  Input,
  Select,
} from "@/components/ui/primitives";
import { canCreateOrEditEvents, canManageSpouralContent } from "@/lib/rbac";
import { slugify } from "@/lib/utils";
import type { Fixture, FixtureCategory, FixtureStatus } from "@/types";

type WorkspaceTab =
  | "OVERVIEW"
  | "ALL"
  | "UPCOMING"
  | "LIVE"
  | "COMPLETED"
  | "CONDITIONAL"
  | "RESULTS"
  | "SETTINGS";

interface ScoreHistoryRow {
  id: string;
  previous_score: string | null;
  new_score: string | null;
  changed_by_name: string;
  created_at: string;
}

export default function IndividualSportManagementPage() {
  const params = useParams<{ sportId: string }>();
  const sportSlug = params.sportId;
  const { user } = useSession();

  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [isDbMode, setIsDbMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<WorkspaceTab>("OVERVIEW");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Create Match Modal
  const [showCreate, setShowCreate] = useState(false);
  const [eventName, setEventName] = useState("");
  const [category, setCategory] = useState<FixtureCategory>("BOYS");
  const [stageCode, setStageCode] = useState("M");
  const [teamA, setTeamA] = useState("");
  const [teamB, setTeamB] = useState("");
  const [scheduledDate, setScheduledDate] = useState("2026-12-29");
  const [reportingTime, setReportingTime] = useState("9:10 AM–9:30 AM");
  const [startTime, setStartTime] = useState("9:30 AM");
  const [venue, setVenue] = useState("CHARUSAT Main Ground");

  // Sport-specific Scorekeeper Modal
  const [activeMatch, setActiveMatch] = useState<Fixture | null>(null);
  const [skStatus, setSkStatus] = useState<FixtureStatus>("LIVE");
  const [skWinner, setSkWinner] = useState("");
  const [skNotes, setSkNotes] = useState("");
  const [skTimelineEvent, setSkTimelineEvent] = useState("");
  const [skHistory, setSkHistory] = useState<ScoreHistoryRow[]>([]);

  // Sport-specific fields
  const [scoreA, setScoreA] = useState("0");
  const [scoreB, setScoreB] = useState("0");
  const [extraA, setExtraA] = useState(""); // wickets/overs or set scores
  const [extraB, setExtraB] = useState("");
  const [periodLabel, setPeriodLabel] = useState("1st Half");

  // Edit Match Modal
  const [editingMatch, setEditingMatch] = useState<Fixture | null>(null);
  const [editSaving, setEditSaving] = useState(false);
  const [editSport, setEditSport] = useState("");
  const [editMatchNo, setEditMatchNo] = useState("");
  const [editTeamA, setEditTeamA] = useState("");
  const [editTeamB, setEditTeamB] = useState("");
  const [editCategory, setEditCategory] = useState<FixtureCategory>("BOYS");
  const [editStageLabel, setEditStageLabel] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editDateRaw, setEditDateRaw] = useState("");
  const [editReportingTime, setEditReportingTime] = useState("");
  const [editStartTime, setEditStartTime] = useState("");
  const [editEndTime, setEditEndTime] = useState("");
  const [editVenue, setEditVenue] = useState("");
  const [editStatus, setEditStatus] = useState<FixtureStatus>("SCHEDULED");
  const [editNotes, setEditNotes] = useState("");

  const sportTitle = useMemo(
    () =>
      sportSlug
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" "),
    [sportSlug]
  );

  const loadMatches = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/fixtures?scope=aiml", { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        const all: Fixture[] = d.fixtures || [];
        setFixtures(all.filter((f) => slugify(f.sport) === sportSlug));
        setIsDbMode(d.source === "DATABASE" && !d.needsMigration);
      }
    } finally {
      setLoading(false);
    }
  }, [sportSlug]);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  if (!user) return null;

  if (!canManageSpouralContent(user.role)) {
    return (
      <Card className="p-10 text-center max-w-lg mx-auto mt-10">
        <ShieldAlert className="h-10 w-10 text-red-400 mx-auto mb-3" />
        <h1 className="font-display text-2xl font-bold uppercase text-white">
          Restricted Access
        </h1>
      </Card>
    );
  }

  const confirmedFixtures = fixtures.filter((f) => !f.isConditional);
  const conditionalFixtures = fixtures.filter((f) => Boolean(f.isConditional));
  const upcoming = confirmedFixtures.filter((f) => f.status === "SCHEDULED");
  const live = confirmedFixtures.filter((f) => f.status === "LIVE");
  const completed = confirmedFixtures.filter((f) => f.status === "COMPLETED");

  const visibleList =
    tab === "UPCOMING"
      ? upcoming
      : tab === "LIVE"
      ? live
      : tab === "COMPLETED" || tab === "RESULTS"
      ? completed
      : tab === "CONDITIONAL"
      ? conditionalFixtures
      : confirmedFixtures;

  function openEditMatch(f: Fixture) {
    setErrorMsg(null);
    setFeedback(null);
    setEditingMatch(f);
    setEditSport(f.sport);
    setEditMatchNo(f.matchNo || "");
    setEditTeamA(f.teamA || "");
    setEditTeamB(f.teamB || "");
    setEditCategory(f.category);
    setEditStageLabel(f.stageLabel);
    setEditDate(f.scheduledDate || "");
    setEditDateRaw(f.dateRaw || "");
    setEditReportingTime(f.reportingTime || "");
    setEditStartTime(f.matchStartTime || "");
    setEditEndTime(f.expectedEndTime || "");
    setEditVenue(f.venue || "");
    setEditStatus(f.status);
    setEditNotes(f.resultNotes || "");
  }

  async function handleSaveMatchEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingMatch) return;
    setEditSaving(true);
    setErrorMsg(null);
    setFeedback(null);
    try {
      const res = await fetch("/api/fixtures", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingMatch.id,
          sport: editSport,
          matchNo: editMatchNo || null,
          teamA: editTeamA || null,
          teamB: editTeamB || null,
          category: editCategory,
          stageLabel: editStageLabel,
          scheduledDate: editDate || null,
          dateRaw: editDateRaw || null,
          reportingTime: editReportingTime,
          matchStartTime: editStartTime,
          expectedEndTime: editEndTime || null,
          venue: editVenue,
          status: editStatus,
          resultNotes: editNotes || null,
        }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(d.error || "Failed to update match.");
        return;
      }
      setEditingMatch(null);
      setFeedback("Match details saved and synchronized with public pages.");
      await loadMatches();
    } finally {
      setEditSaving(false);
    }
  }

  async function openScorekeeper(f: Fixture) {
    if (f.isConditional) {
      setErrorMsg(
        "Conditional AIML fixture is inactive until qualification is verified."
      );
      return;
    }
    setActiveMatch(f);
    setSkStatus(f.status);
    setSkWinner(f.winner || "");
    setSkNotes(f.resultNotes || "");
    setSkTimelineEvent("");
    const det = (f.scoreDetails || {}) as Record<string, string>;
    setScoreA(det.scoreA || "0");
    setScoreB(det.scoreB || "0");
    setExtraA(det.extraA || "");
    setExtraB(det.extraB || "");
    setPeriodLabel(det.periodLabel || "Set 1 / Period 1");

    const hRes = await fetch(
      `/api/spoural/matches/${encodeURIComponent(f.id)}/score`
    );
    if (hRes.ok) {
      const hData = await hRes.json();
      setSkHistory(hData.history || []);
    }
  }

  function buildSportSummary(): string {
    const s = sportSlug;
    if (s === "box-cricket" || s === "cricket") {
      return `${scoreA}${extraA ? ` (${extraA})` : ""} vs ${scoreB}${
        extraB ? ` (${extraB})` : ""
      }`;
    }
    if (s === "chess") {
      return `${scoreA} - ${scoreB}${periodLabel ? ` (${periodLabel})` : ""}`;
    }
    if (s === "tug-of-war") {
      return `Pulls: ${scoreA} - ${scoreB}${
        extraA ? ` (${extraA})` : ""
      }`;
    }
    return `${scoreA} - ${scoreB}${periodLabel ? ` • ${periodLabel}` : ""}${
      extraA ? ` (${extraA})` : ""
    }`;
  }

  async function handleSaveScore(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMatch) return;
    setErrorMsg(null);
    setFeedback(null);

    const summary = buildSportSummary();
    const res = await fetch(`/api/spoural/matches/${activeMatch.id}/score`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: skStatus,
        scoreSummary: summary,
        winner: skWinner || null,
        resultNotes: skNotes || null,
        scoreDetails: {
          scoreA,
          scoreB,
          extraA,
          extraB,
          periodLabel,
        },
        timelineEntry: skTimelineEvent.trim()
          ? { label: skTimelineEvent.trim(), detail: summary }
          : undefined,
      }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErrorMsg(d.error || "Could not save score.");
      return;
    }
    setFeedback(`Live score updated for "${activeMatch.eventName}".`);
    setActiveMatch(null);
    await loadMatches();
  }

  async function handleCreateMatch(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    const res = await fetch("/api/fixtures", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventName,
        sport: sportTitle,
        category,
        scheduledDate,
        reportingTime,
        matchStartTime: startTime,
        venue,
        stageCode,
        stageLabel: stageCode.startsWith("F")
          ? "Final"
          : stageCode.startsWith("S")
          ? "Semi-Final"
          : "Match",
        teamA: teamA || undefined,
        teamB: teamB || undefined,
      }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErrorMsg(d.error || "Failed to create match.");
      return;
    }
    setShowCreate(false);
    setEventName("");
    setTeamA("");
    setTeamB("");
    setFeedback("Match created.");
    await loadMatches();
  }

  const isCricket = sportSlug === "box-cricket" || sportSlug === "cricket";
  const isSetSport =
    sportSlug === "table-tennis" ||
    sportSlug === "pickleball" ||
    sportSlug === "volleyball" ||
    sportSlug === "badminton";
  const isChess = sportSlug === "chess";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Link
            href="/admin/spoural/sports"
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Sports
          </Link>
          <h1 className="font-display text-4xl font-extrabold uppercase text-white">
            {sportTitle} Management
          </h1>
        </div>
        {isDbMode && (
          <Button onClick={() => setShowCreate(true)}>
            <Plus className="h-4 w-4" />
            Create {sportTitle} Match
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <InfoTile label="Confirmed AIML" value={confirmedFixtures.length} accent />
        <InfoTile label="Upcoming" value={upcoming.length} />
        <InfoTile label="Live Now" value={live.length} />
        <InfoTile label="Completed" value={completed.length} />
        <InfoTile label="Conditional QF" value={conditionalFixtures.length} />
      </div>

      {/* Workspace Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {(
          [
            "OVERVIEW",
            "ALL",
            "UPCOMING",
            "LIVE",
            "COMPLETED",
            "CONDITIONAL",
            "RESULTS",
            "SETTINGS",
          ] as const
        ).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold cursor-pointer ${
              tab === t
                ? "bg-[#FF5A1F] text-zinc-950"
                : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {feedback && (
        <Card className="p-3 border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-300">
          {feedback}
        </Card>
      )}
      {errorMsg && (
        <Card className="p-3 border-red-500/30 bg-red-500/10 text-xs text-red-300">
          {errorMsg}
        </Card>
      )}

      {tab === "SETTINGS" ? (
        <Card className="p-6 space-y-2 text-sm text-zinc-300">
          <h2 className="font-display text-2xl font-bold uppercase text-white">
            {sportTitle} Scoring Configuration
          </h2>
          <p className="text-xs text-zinc-400">
            Active scorekeeping mode:{" "}
            <strong className="text-[#FF7A47]">
              {isCricket
                ? "Runs / Wickets / Overs"
                : isSetSport
                ? "Set-by-Set Scoring"
                : isChess
                ? "Match Score / Result / Round"
                : "Period / Pull / Points Scoring"}
            </strong>
            . Official SPOURAL standings remain separate from local match scores.
          </p>
        </Card>
      ) : loading ? (
        <div className="text-sm text-zinc-400">Loading matches...</div>
      ) : visibleList.length === 0 ? (
        <EmptyState
          icon={<Trophy className="h-6 w-6 text-zinc-400" />}
          title={`No ${tab.toLowerCase()} matches for ${sportTitle}`}
          description="Matches for this sport will appear here once scheduled or imported."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {visibleList.map((f) => (
            <Card key={f.id} className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex gap-1.5">
                  <Badge variant="orange">
                    {f.categoryDetail || f.category}
                  </Badge>
                  <Badge variant="muted">
                    {f.stageLabel} ({f.stageCode})
                  </Badge>
                </div>
                <Badge
                  variant={
                    f.status === "LIVE"
                      ? "orange"
                      : f.status === "COMPLETED"
                      ? "success"
                      : "default"
                  }
                >
                  {f.status}
                </Badge>
              </div>
              <h3 className="font-display text-2xl font-bold uppercase text-white">
                {f.eventName}
              </h3>
              <div className="rounded-xl border border-zinc-800 bg-[#0B0B10] p-3 flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-white">
                  <span
                    className={
                      (f.teamA || "").toUpperCase().includes("AIML")
                        ? "text-[#FF7A47] font-extrabold"
                        : ""
                    }
                  >
                    {f.teamA || "TBD"}
                  </span>{" "}
                  <span className="text-zinc-500">vs</span>{" "}
                  <span
                    className={
                      (f.teamB || "").toUpperCase().includes("AIML")
                        ? "text-[#FF7A47] font-extrabold"
                        : ""
                    }
                  >
                    {f.teamB || "TBD"}
                  </span>
                </span>
                <span className="text-sm font-extrabold text-emerald-400">
                  {f.scoreSummary || "—"}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#FF5A1F]" />
                  {f.venue}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {f.dateRaw || f.scheduledDate || "Date TBA"} •{" "}
                  {f.matchStartTime}
                </span>
              </div>
              <div className="pt-2 border-t border-zinc-800 flex flex-wrap gap-2">
                {canCreateOrEditEvents(user.role) && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => openEditMatch(f)}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    EDIT MATCH
                  </Button>
                )}
                {f.isConditional ? (
                  <Button size="sm" variant="secondary" disabled>
                    <Lock className="h-3.5 w-3.5" />
                    Conditional (Locked)
                  </Button>
                ) : (
                  <Button size="sm" onClick={() => openScorekeeper(f)}>
                    <Radio className="h-3.5 w-3.5" />
                    MANAGE SCORE
                  </Button>
                )}
                <Link href={`/spoural/matches/${encodeURIComponent(f.id)}`}>
                  <Button size="sm" variant="ghost">
                    <ExternalLink className="h-3.5 w-3.5" />
                    Match Details
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Match Modal */}
      {editingMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <Card className="w-full max-w-2xl max-h-[92vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Badge variant="orange" className="mb-1">
                  EDIT MATCH • ORIGINAL SOURCE PRESERVED
                </Badge>
                <h2 className="font-display text-2xl font-bold uppercase text-white">
                  {editingMatch.eventName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingMatch(null)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveMatchEdit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-400">
                    Team / Department A
                  </label>
                  <Input
                    value={editTeamA}
                    onChange={(e) => setEditTeamA(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400">
                    Team / Department B
                  </label>
                  <Input
                    value={editTeamB}
                    onChange={(e) => setEditTeamB(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400">Match Number</label>
                  <Input
                    value={editMatchNo}
                    onChange={(e) => setEditMatchNo(e.target.value)}
                    placeholder="e.g. M-5"
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400">Sport</label>
                  <Input
                    value={editSport}
                    onChange={(e) => setEditSport(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400">Category</label>
                  <Select
                    value={editCategory}
                    onChange={(e) =>
                      setEditCategory(e.target.value as FixtureCategory)
                    }
                  >
                    <option value="BOYS">Boys</option>
                    <option value="GIRLS">Girls</option>
                    <option value="FACULTY">Faculty</option>
                    <option value="MIXED">Mixed</option>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-zinc-400">
                    Tournament Stage
                  </label>
                  <Input
                    value={editStageLabel}
                    onChange={(e) => setEditStageLabel(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400">
                    Match Date (ISO)
                  </label>
                  <Input
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400">
                    Display Date Text
                  </label>
                  <Input
                    value={editDateRaw}
                    onChange={(e) => setEditDateRaw(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400">
                    Reporting Time
                  </label>
                  <Input
                    value={editReportingTime}
                    onChange={(e) => setEditReportingTime(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400">Start Time</label>
                  <Input
                    value={editStartTime}
                    onChange={(e) => setEditStartTime(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400">
                    Expected End Time
                  </label>
                  <Input
                    value={editEndTime}
                    onChange={(e) => setEditEndTime(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400">Venue</label>
                  <Input
                    value={editVenue}
                    onChange={(e) => setEditVenue(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400">Match Status</label>
                  <Select
                    value={editStatus}
                    onChange={(e) =>
                      setEditStatus(e.target.value as FixtureStatus)
                    }
                  >
                    <option value="SCHEDULED">Scheduled</option>
                    <option value="LIVE">Live</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="POSTPONED">Postponed</option>
                    <option value="CANCELLED">Cancelled</option>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-zinc-400">Match Notes</label>
                  <Input
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setEditingMatch(null)}
                >
                  CANCEL
                </Button>
                <Button type="submit" disabled={editSaving}>
                  <Save className="h-4 w-4 mr-1.5" />
                  {editSaving ? "Saving..." : "SAVE CHANGES"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Sport-Specific Live Scorekeeper Modal */}
      {activeMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto space-y-3">
            <div className="flex justify-end">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setActiveMatch(null)}
              >
                <X className="h-4 w-4 mr-1" />
                Close Scorekeeper
              </Button>
            </div>
            <SportScorecard
              fixture={activeMatch}
              readOnly={false}
              onFixtureUpdated={(updated) => {
                setActiveMatch(updated);
                loadMatches();
              }}
            />
          </div>
        </div>
      )}

      {/* Create Match Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <Card className="w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold uppercase text-white">
                Create {sportTitle} Match
              </h2>
              <button
                onClick={() => setShowCreate(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateMatch} className="space-y-3">
              <Input
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                placeholder="Match / Event Name"
                required
              />
              <div className="grid grid-cols-2 gap-3">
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
                <Input
                  value={stageCode}
                  onChange={(e) => setStageCode(e.target.value)}
                  placeholder="Stage (M, S-2, F-1)"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  value={teamA}
                  onChange={(e) => setTeamA(e.target.value)}
                  placeholder="Team A (Optional)"
                />
                <Input
                  value={teamB}
                  onChange={(e) => setTeamB(e.target.value)}
                  placeholder="Team B (Optional)"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  required
                />
                <Input
                  value={reportingTime}
                  onChange={(e) => setReportingTime(e.target.value)}
                  placeholder="Reporting"
                />
                <Input
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  placeholder="Start Time"
                />
              </div>
              <Input
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="Venue"
                required
              />
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowCreate(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Create Match</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
