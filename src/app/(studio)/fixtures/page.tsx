"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Edit3,
  FileSpreadsheet,
  GitCommitVertical,
  Image as ImageIcon,
  LayoutGrid,
  MapPin,
  Plus,
  Printer,
  Radio,
  Search,
  Sparkles,
  Table2,
  Trophy,
  X,
} from "lucide-react";
import {
  FixtureTimetableViews,
  STATUS_BADGE_MAP,
  type TableSortKey,
  type TimetableStyle,
} from "@/components/fixtures/FixtureTimetableViews";
import { useSession } from "@/components/providers/SessionContext";
import { DetailSheet } from "@/components/ui/DetailSheet";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  InfoTile,
  Input,
  Select,
  Skeleton,
} from "@/components/ui/primitives";
import { canCreateOrEditEvents, canUseStudio } from "@/lib/rbac";
import {
  SPOURAL_27_CALENDAR_DAYS,
  SPOURAL_27_FEST_NAME,
  SPOURAL_27_MATCH_START_TIME,
  SPOURAL_27_REPORTING_TIME,
  SPOURAL_27_SOURCE_PUBLIC_URL,
} from "@/lib/spoural27-schedule";
import type { Fixture, FixtureCategory, FixtureStatus } from "@/types";

type CategoryFilterTab =
  | "ALL"
  | "TODAY"
  | "UPCOMING"
  | "BOYS"
  | "GIRLS"
  | "FACULTY"
  | "MIXED";

const CATEGORY_TABS: { id: CategoryFilterTab; label: string }[] = [
  { id: "ALL", label: "All Events" },
  { id: "TODAY", label: "Today's Events" },
  { id: "UPCOMING", label: "Upcoming Events" },
  { id: "BOYS", label: "Boys' Events" },
  { id: "GIRLS", label: "Girls' Events" },
  { id: "FACULTY", label: "Faculty Events" },
  { id: "MIXED", label: "Mixed Events" },
];

const VIEW_STYLES: {
  id: TimetableStyle;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "TIMELINE", label: "Timeline", icon: GitCommitVertical },
  { id: "BROADCAST", label: "Broadcast", icon: Radio },
  { id: "CARDS", label: "Match Cards", icon: LayoutGrid },
  { id: "TABLE", label: "Classic Table", icon: Table2 },
];

function parseTimeMinutes(t: string): number {
  const m = t.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!m) return 9 * 60 + 30;
  let hh = Number(m[1]);
  const mm = Number(m[2]);
  const mer = m[3].toUpperCase();
  if (mer === "PM" && hh !== 12) hh += 12;
  if (mer === "AM" && hh === 12) hh = 0;
  return hh * 60 + mm;
}

function buildStudioFixtureUrl(
  fixture: Fixture,
  mode: "matchday" | "result" | "scorecard"
) {
  const templateId =
    mode === "result"
      ? "spoural27-victory-result"
      : mode === "scorecard"
      ? fixture.sport === "Cricket"
        ? "tpl-sc-cricket-full"
        : fixture.sport === "Football"
        ? "tpl-sc-football-ft"
        : fixture.sport === "Basketball"
        ? "tpl-sc-basketball-qtr"
        : fixture.sport === "Volleyball"
        ? "tpl-sc-volleyball-sets"
        : fixture.sport === "Kabaddi"
        ? "tpl-sc-kabaddi-raid"
        : "spoural27-victory-result"
      : fixture.stageCode.startsWith("F")
      ? "spoural27-final-announcement"
      : fixture.stageCode.startsWith("S")
      ? "spoural27-semifinal-announcement"
      : fixture.category === "FACULTY"
      ? "spoural27-faculty-matchday"
      : fixture.category === "MIXED"
      ? "spoural27-mixed-events"
      : "spoural27-todays-matches";

  const params = new URLSearchParams({
    templateId,
    fixtureId: fixture.id,
    eventName: fixture.eventName,
    sport: fixture.sport,
    category: fixture.categoryDetail || fixture.category,
    date: fixture.scheduledDate,
    venue: fixture.venue,
    stage: `${fixture.stageLabel} (${fixture.stageCode})`,
    reportingTime: fixture.reportingTime,
    matchStartTime: fixture.matchStartTime,
    pointsDisplay: fixture.pointsDisplay === "" ? "(blank)" : fixture.pointsDisplay,
    title: `${fixture.eventName} — ${fixture.scheduledDate}`,
  });

  if (fixture.teamA) params.set("teamA", fixture.teamA);
  if (fixture.teamB) params.set("teamB", fixture.teamB);
  if (fixture.scoreSummary) params.set("scoreSummary", fixture.scoreSummary);
  if (fixture.winner) params.set("winner", fixture.winner);

  return `/studio/editor?${params.toString()}`;
}

export default function FixturesPage() {
  const { user } = useSession();
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [source, setSource] = useState<"DATABASE" | "OFFICIAL_FALLBACK">(
    "OFFICIAL_FALLBACK"
  );
  const [needsMigration, setNeedsMigration] = useState(false);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Timetable Display Style (Default: Timeline)
  const [styleMode, setStyleMode] = useState<TimetableStyle>("TIMELINE");

  // Shared filters preserved across view switches
  const [selectedDay, setSelectedDay] = useState<string>("ALL");
  const [categoryTab, setCategoryTab] = useState<CategoryFilterTab>("ALL");
  const [selectedSport, setSelectedSport] = useState("ALL");
  const [selectedVenue, setSelectedVenue] = useState("ALL");
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<TableSortKey>("time");
  const [sortAsc, setSortAsc] = useState(true);

  const [detailFixture, setDetailFixture] = useState<Fixture | null>(null);

  // Edit Modal state
  const [editingFixture, setEditingFixture] = useState<Fixture | null>(null);
  const [editTeamA, setEditTeamA] = useState("");
  const [editTeamB, setEditTeamB] = useState("");
  const [editScore, setEditScore] = useState("");
  const [editWinner, setEditWinner] = useState("");
  const [editStatus, setEditStatus] = useState<FixtureStatus>("SCHEDULED");
  const [editVenue, setEditVenue] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editReportingTime, setEditReportingTime] = useState("");
  const [editStartTime, setEditStartTime] = useState("");
  const [editEndTime, setEditEndTime] = useState("");
  const [editDuration, setEditDuration] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Add Custom Fixture Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newEventName, setNewEventName] = useState("");
  const [newSport, setNewSport] = useState("Cricket");
  const [newCategory, setNewCategory] = useState<FixtureCategory>("BOYS");
  const [newDate, setNewDate] = useState("2026-12-29");
  const [newVenue, setNewVenue] = useState("CHARUSAT Main Ground");
  const [newStageCode, setNewStageCode] = useState("M");

  const loadFixtures = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/fixtures?scope=aiml", { cache: "no-store" });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setErrorMsg(errData.error || "Failed to load fixtures.");
        return;
      }
      const data = await res.json();
      setFixtures(data.fixtures || []);
      setSource(data.source || "OFFICIAL_FALLBACK");
      setNeedsMigration(Boolean(data.needsMigration));
    } catch {
      setErrorMsg("Network error while loading fixtures. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFixtures();
  }, [loadFixtures]);

  const todayIso = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }, []);

  const uniqueSports = useMemo(
    () => Array.from(new Set(fixtures.map((f) => f.sport))).sort(),
    [fixtures]
  );

  const uniqueVenues = useMemo(
    () => Array.from(new Set(fixtures.map((f) => f.venue))).sort(),
    [fixtures]
  );

  const filteredFixtures = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = fixtures.filter((f) => {
      if (selectedDay !== "ALL" && f.scheduledDate !== selectedDay) {
        return false;
      }
      if (categoryTab === "TODAY" && f.scheduledDate !== todayIso) return false;
      if (categoryTab === "UPCOMING" && f.scheduledDate < todayIso)
        return false;
      if (categoryTab === "BOYS" && f.category !== "BOYS") return false;
      if (categoryTab === "GIRLS" && f.category !== "GIRLS") return false;
      if (categoryTab === "FACULTY" && f.category !== "FACULTY") return false;
      if (categoryTab === "MIXED" && f.category !== "MIXED") return false;

      if (selectedSport !== "ALL" && f.sport !== selectedSport) return false;
      if (selectedVenue !== "ALL" && f.venue !== selectedVenue) return false;

      if (
        q &&
        !f.eventName.toLowerCase().includes(q) &&
        !f.sport.toLowerCase().includes(q) &&
        !f.venue.toLowerCase().includes(q) &&
        !(f.teamA || "").toLowerCase().includes(q) &&
        !(f.teamB || "").toLowerCase().includes(q)
      ) {
        return false;
      }

      return true;
    });

    // Chronological & sortable ordering
    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "sport") {
        cmp = a.sport.localeCompare(b.sport);
      } else if (sortKey === "venue") {
        cmp = a.venue.localeCompare(b.venue);
      } else if (sortKey === "status") {
        cmp = a.status.localeCompare(b.status);
      } else {
        cmp =
          a.scheduledDate.localeCompare(b.scheduledDate) ||
          parseTimeMinutes(a.matchStartTime) -
            parseTimeMinutes(b.matchStartTime) ||
          (a.srNo ?? 999) - (b.srNo ?? 999);
      }
      return sortAsc ? cmp : -cmp;
    });
  }, [
    fixtures,
    selectedDay,
    categoryTab,
    todayIso,
    selectedSport,
    selectedVenue,
    search,
    sortKey,
    sortAsc,
  ]);

  // Whole-day summary stats for the active filtered view
  const daySummary = useMemo(() => {
    const total = filteredFixtures.length;
    const completed = filteredFixtures.filter(
      (f) => f.status === "COMPLETED"
    ).length;
    const live = filteredFixtures.filter((f) => f.status === "LIVE").length;
    const upcoming = filteredFixtures.filter(
      (f) => f.status === "SCHEDULED"
    ).length;
    const sportsCount = new Set(filteredFixtures.map((f) => f.sport)).size;

    const times = filteredFixtures
      .map((f) => ({
        label: f.matchStartTime,
        mins: parseTimeMinutes(f.matchStartTime),
      }))
      .sort((a, b) => a.mins - b.mins);

    const firstStart = times[0]?.label || "—";
    const lastStart = times[times.length - 1]?.label || "—";
    const reporting =
      filteredFixtures[0]?.reportingTime || SPOURAL_27_REPORTING_TIME;

    return {
      total,
      completed,
      live,
      upcoming,
      sportsCount,
      firstStart,
      lastStart,
      reporting,
    };
  }, [filteredFixtures]);

  const selectedDayInfo = useMemo(() => {
    if (selectedDay === "ALL") {
      return {
        fullLabel: "All Fest Days (29 Dec 2026 – 11 Jan 2027)",
        isEmptyDay: false,
      };
    }
    return (
      SPOURAL_27_CALENDAR_DAYS.find((d) => d.date === selectedDay) || {
        fullLabel: selectedDay,
        isEmptyDay: false,
      }
    );
  }, [selectedDay]);

  if (!user) return null;

  const canManage = canCreateOrEditEvents(user.role);
  const allowStudio = canUseStudio(user.role);

  function cycleDay(dir: -1 | 1) {
    const dates = ["ALL", ...SPOURAL_27_CALENDAR_DAYS.map((d) => d.date)];
    const idx = dates.indexOf(selectedDay);
    const nextIdx = (idx + dir + dates.length) % dates.length;
    setSelectedDay(dates[nextIdx]);
  }

  function handleToggleSort(key: TableSortKey) {
    if (sortKey === key) {
      setSortAsc((v) => !v);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  }

  async function handleImportOfficial() {
    setImporting(true);
    setFeedback(null);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/fixtures/import", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to import official schedule.");
        return;
      }
      setFeedback(data.message || "Import completed.");
      await loadFixtures();
    } catch {
      setErrorMsg("Network error during official schedule import.");
    } finally {
      setImporting(false);
    }
  }

  function openEditModal(f: Fixture) {
    setErrorMsg(null);
    setEditingFixture(f);
    setEditTeamA(f.teamA || "");
    setEditTeamB(f.teamB || "");
    setEditScore(f.scoreSummary || "");
    setEditWinner(f.winner || "");
    setEditStatus(f.status);
    setEditVenue(f.venue);
    setEditDate(f.scheduledDate);
    setEditReportingTime(f.reportingTime);
    setEditStartTime(f.matchStartTime);
    setEditEndTime(f.expectedEndTime || "");
    setEditDuration(f.matchDuration || "");
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingFixture) return;
    setSavingEdit(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/fixtures", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingFixture.id,
          scheduledDate: editDate,
          reportingTime: editReportingTime,
          matchStartTime: editStartTime,
          expectedEndTime: editEndTime || null,
          matchDuration: editDuration || null,
          venue: editVenue,
          status: editStatus,
          teamA: editTeamA || null,
          teamB: editTeamB || null,
          scoreSummary: editScore || null,
          winner: editWinner || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to update fixture.");
        return;
      }
      setEditingFixture(null);
      setFeedback(`Updated "${editingFixture.eventName}".`);
      await loadFixtures();
    } catch {
      setErrorMsg("Network error while updating fixture.");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleCreateFixture(e: React.FormEvent) {
    e.preventDefault();
    setSavingEdit(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/fixtures", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventName: newEventName,
          sport: newSport,
          category: newCategory,
          scheduledDate: newDate,
          venue: newVenue,
          stageCode: newStageCode,
          stageLabel: newStageCode.startsWith("F")
            ? "Final"
            : newStageCode.startsWith("S")
            ? "Semi-Final"
            : "Match",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to create fixture.");
        return;
      }
      setShowAddModal(false);
      setNewEventName("");
      setFeedback("Custom fixture created.");
      await loadFixtures();
    } catch {
      setErrorMsg("Network error while creating fixture.");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDeleteFixture(f: Fixture) {
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/fixtures?id=${encodeURIComponent(f.id)}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to delete fixture.");
        return;
      }
      setFeedback(`Deleted "${f.eventName}".`);
      await loadFixtures();
    } catch {
      setErrorMsg("Network error while deleting fixture.");
    }
  }

  const dailyStudioPosterUrl = `/studio/editor?templateId=spoural27-daywise-schedule&date=${encodeURIComponent(
    selectedDay === "ALL" ? "29 DEC 2026 – 11 JAN 2027" : selectedDayInfo.fullLabel
  )}&sport=${encodeURIComponent(
    selectedSport === "ALL" ? "All Sports" : selectedSport
  )}&venue=${encodeURIComponent(
    selectedVenue === "ALL" ? "All Campuses" : selectedVenue
  )}`;

  const completeScheduleStudioUrl = `/studio/editor?templateId=spoural27-fest-announcement`;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <Badge variant="orange" className="mb-2">
            MAIDAN SPORTS CLUB • AIML DEPARTMENT • {SPOURAL_27_FEST_NAME}
          </Badge>
          <h1 className="font-display text-4xl font-extrabold uppercase text-white">
            Fixtures &amp; Timetable
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Official Reporting:{" "}
            <span className="text-zinc-200 font-medium">
              {SPOURAL_27_REPORTING_TIME}
            </span>{" "}
            • Match Start:{" "}
            <span className="text-zinc-200 font-medium">
              {SPOURAL_27_MATCH_START_TIME}
            </span>{" "}
            • 36 Official Events
          </p>
        </div>

        <div className="flex flex-wrap gap-2 print:hidden">
          <Button variant="secondary" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Export / Print PDF
          </Button>
          <a
            href={SPOURAL_27_SOURCE_PUBLIC_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="outline">
              <Download className="h-4 w-4" />
              Official PDF
            </Button>
          </a>
          {canManage && source === "DATABASE" && fixtures.length === 0 && (
            <Button onClick={handleImportOfficial} disabled={importing}>
              <FileSpreadsheet className="h-4 w-4" />
              {importing ? "Importing..." : "Import 36 Official Events"}
            </Button>
          )}
          {canManage && source === "DATABASE" && !needsMigration && (
            <Button onClick={() => setShowAddModal(true)}>
              <Plus className="h-4 w-4" />
              Add Fixture
            </Button>
          )}
        </div>
      </div>

      {/* Four-Style View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-[#111116] p-2 print:hidden">
        <div className="flex flex-wrap gap-1.5">
          {VIEW_STYLES.map((vs) => {
            const Icon = vs.icon;
            const active = styleMode === vs.id;
            return (
              <button
                key={vs.id}
                type="button"
                onClick={() => setStyleMode(vs.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-[#FF5A1F] text-zinc-950 shadow-[0_0_20px_rgba(255,90,31,0.25)]"
                    : "text-zinc-400 hover:bg-zinc-800/70 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {vs.label}
              </button>
            );
          })}
        </div>
        {allowStudio && (
          <div className="flex items-center gap-2 px-1">
            <Link href={dailyStudioPosterUrl}>
              <Button size="sm" variant="secondary">
                <Sparkles className="h-3.5 w-3.5 text-[#FF5A1F]" />
                Generate Daily Poster
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Persistent Day Selector (All Fest Dates 29 Dec 2026 – 11 Jan 2027) */}
      <div className="rounded-2xl border border-zinc-800 bg-[#101015] p-3 space-y-2.5 print:hidden">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            Select Event Date
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => cycleDay(-1)}
              className="rounded-lg border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-400 hover:text-white cursor-pointer"
              title="Previous date"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => cycleDay(1)}
              className="rounded-lg border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-400 hover:text-white cursor-pointer"
              title="Next date"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedDay("ALL")}
            className={`shrink-0 rounded-xl border px-3 py-2 text-left transition-all cursor-pointer ${
              selectedDay === "ALL"
                ? "border-[#FF5A1F] bg-[#FF5A1F]/15 text-white"
                : "border-zinc-800 bg-[#14141B] text-zinc-400 hover:border-zinc-700"
            }`}
          >
            <div className="text-xs font-bold">ALL DAYS</div>
            <div className="text-[10px] text-[#FF7A47]">
              {fixtures.length} entries
            </div>
          </button>

          {SPOURAL_27_CALENDAR_DAYS.map((day) => {
            const count = fixtures.filter(
              (f) => f.scheduledDate === day.date
            ).length;
            const active = selectedDay === day.date;
            return (
              <button
                key={day.date}
                type="button"
                onClick={() => setSelectedDay(day.date)}
                className={`shrink-0 rounded-xl border px-3 py-2 text-left transition-all cursor-pointer min-w-[82px] ${
                  active
                    ? "border-[#FF5A1F] bg-[#FF5A1F]/15 text-white"
                    : "border-zinc-800 bg-[#14141B] text-zinc-400 hover:border-zinc-700"
                }`}
              >
                <div className="text-xs font-bold">{day.shortLabel}</div>
                <div
                  className={`text-[10px] ${
                    count === 0 ? "text-zinc-500" : "text-[#FF7A47]"
                  }`}
                >
                  {count === 0 ? "0 matches" : `${count} matches`}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Whole-Day Timetable Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        <InfoTile label="Date" value={selectedDayInfo.fullLabel} />
        <InfoTile label="Scheduled" value={daySummary.total} accent />
        <InfoTile label="Completed" value={daySummary.completed} />
        <InfoTile label="Live" value={daySummary.live} />
        <InfoTile label="Upcoming" value={daySummary.upcoming} />
        <InfoTile label="Sports" value={daySummary.sportsCount} />
        <InfoTile label="First Start" value={daySummary.firstStart} />
        <InfoTile label="Last Start" value={daySummary.lastStart} />
      </div>

      {/* Migration / Feedback / Error Banners */}
      {needsMigration && (
        <Card className="p-4 border-amber-500/30 bg-amber-500/5 print:hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-sm">
                <div className="font-semibold text-amber-300">
                  Displaying Official SPOURAL&apos;27 Schedule Preview (55 Entries from PDF)
                </div>
                <p className="text-zinc-400 mt-0.5">
                  Run{" "}
                  <code className="text-amber-200">
                    supabase/phase6_spoural27_fixtures_migration.sql
                  </code>{" "}
                  (and optional{" "}
                  <code className="text-amber-200">
                    phase7_fixture_times_migration.sql
                  </code>
                  ) in Supabase SQL Editor to enable persistent fixture editing.
                </p>
              </div>
            </div>
            {canManage && (
              <Button
                variant="secondary"
                onClick={handleImportOfficial}
                disabled={importing}
              >
                {importing ? "Checking..." : "Import After Migration"}
              </Button>
            )}
          </div>
        </Card>
      )}

      {feedback && (
        <Card className="p-3.5 border-emerald-500/30 bg-emerald-500/10 print:hidden">
          <div className="flex items-center gap-2 text-sm text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        </Card>
      )}

      {errorMsg && (
        <Card className="p-3.5 border-red-500/30 bg-red-500/10 print:hidden">
          <div className="flex items-center justify-between gap-2 text-sm text-red-300">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
            <button
              onClick={() => setErrorMsg(null)}
              className="text-red-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </Card>
      )}

      {/* Category & Sport/Venue Filters */}
      <div className="space-y-3 print:hidden">
        <div className="flex flex-wrap gap-2">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setCategoryTab(tab.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                categoryTab === tab.id
                  ? "bg-[#FF5A1F] text-zinc-950"
                  : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative md:col-span-2">
            <Search className="h-4 w-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search event, sport, venue, or team..."
              className="pl-9"
            />
          </div>
          <Select
            value={selectedSport}
            onChange={(e) => setSelectedSport(e.target.value)}
          >
            <option value="ALL">All Sports ({uniqueSports.length})</option>
            {uniqueSports.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
          <Select
            value={selectedVenue}
            onChange={(e) => setSelectedVenue(e.target.value)}
          >
            <option value="ALL">All Venues ({uniqueVenues.length})</option>
            {uniqueVenues.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Main Timetable Display */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-48 rounded-2xl" />
          ))}
        </div>
      ) : selectedDay === "2027-01-11" && filteredFixtures.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-6 w-6 text-zinc-400" />}
          title="11 January 2027 — No Matches Scheduled"
          description="11/01 is preserved in the official SPOURAL'27 calendar, and no matches are marked under it in the official schedule PDF."
        />
      ) : filteredFixtures.length === 0 ? (
        <EmptyState
          icon={<Trophy className="h-6 w-6 text-zinc-400" />}
          title={
            categoryTab === "TODAY"
              ? `No Matches Scheduled for Today (${todayIso})`
              : `No Matches Scheduled for ${selectedDayInfo.fullLabel}`
          }
          description="Try selecting another date in the Day Selector above, or switch back to All Days / All Events."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSelectedDay("ALL");
                setCategoryTab("ALL");
                setSelectedSport("ALL");
                setSelectedVenue("ALL");
                setSearch("");
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <FixtureTimetableViews
          styleMode={styleMode}
          fixtures={filteredFixtures}
          selectedDayLabel={selectedDayInfo.fullLabel}
          allowStudio={allowStudio}
          canManage={canManage}
          isDbMode={source === "DATABASE" && !needsMigration}
          sortKey={sortKey}
          sortAsc={sortAsc}
          onToggleSort={handleToggleSort}
          onOpenDetails={(f) => setDetailFixture(f)}
          onOpenEdit={openEditModal}
          onDeleteFixture={handleDeleteFixture}
          buildStudioFixtureUrl={buildStudioFixtureUrl}
          dailyStudioPosterUrl={dailyStudioPosterUrl}
          completeScheduleStudioUrl={completeScheduleStudioUrl}
        />
      )}

      {/* Rich Fixture Details Sheet */}
      <DetailSheet
        open={Boolean(detailFixture)}
        onClose={() => setDetailFixture(null)}
        title={detailFixture?.eventName || ""}
        subtitle={
          detailFixture
            ? `${detailFixture.festName} • Source: ${detailFixture.sourceDocument}`
            : undefined
        }
        badges={
          detailFixture ? (
            <>
              {detailFixture.srNo && (
                <Badge variant="default">Official #{detailFixture.srNo}</Badge>
              )}
              <Badge variant="orange">{detailFixture.sport}</Badge>
              <Badge variant="muted">
                {detailFixture.categoryDetail || detailFixture.category}
              </Badge>
              <Badge variant={STATUS_BADGE_MAP[detailFixture.status]}>
                {detailFixture.status}
              </Badge>
            </>
          ) : undefined
        }
      >
        {detailFixture && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-zinc-800 bg-gradient-to-br from-[#16161F] to-[#0D0D12] p-5">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#FF7A47] mb-2">
                {detailFixture.stageLabel} ({detailFixture.stageCode})
              </div>
              {detailFixture.teamA || detailFixture.teamB ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-white">
                    {detailFixture.teamA || "TBD"}{" "}
                    <span className="text-[#FF5A1F] mx-2">VS</span>{" "}
                    {detailFixture.teamB || "TBD"}
                  </div>
                  {detailFixture.scoreSummary && (
                    <Badge variant="success" className="text-sm px-3 py-1">
                      {detailFixture.scoreSummary}
                    </Badge>
                  )}
                </div>
              ) : (
                <div className="text-sm text-zinc-400">
                  Team pairings and scores are not pre-assigned in the official schedule PDF.
                </div>
              )}
              {detailFixture.winner && (
                <div className="mt-3 text-xs font-bold uppercase tracking-wider text-amber-300">
                  Winner: {detailFixture.winner}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <InfoTile
                label="Scheduled Date"
                value={detailFixture.scheduledDate}
                icon={<CalendarDays className="h-3.5 w-3.5 text-[#FF5A1F]" />}
              />
              <InfoTile
                label="Venue"
                value={detailFixture.venue}
                icon={<MapPin className="h-3.5 w-3.5 text-[#FF5A1F]" />}
              />
              <InfoTile
                label="Match Stage"
                value={`${detailFixture.stageLabel} (${detailFixture.stageCode})`}
                accent
              />
              <InfoTile
                label="Reporting Time"
                value={detailFixture.reportingTime}
                icon={<Clock className="h-3.5 w-3.5 text-zinc-400" />}
              />
              <InfoTile
                label="Match Start"
                value={detailFixture.matchStartTime}
                icon={<Clock className="h-3.5 w-3.5 text-[#FF5A1F]" />}
              />
              <InfoTile
                label="End / Duration"
                value={
                  detailFixture.expectedEndTime || detailFixture.matchDuration
                    ? `${detailFixture.expectedEndTime || "TBD"}${
                        detailFixture.matchDuration
                          ? ` (${detailFixture.matchDuration})`
                          : ""
                      }`
                    : "Not specified in PDF"
                }
              />
            </div>

            {detailFixture.isUncertain && detailFixture.uncertaintyNote && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200 flex items-start gap-2.5">
                <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{detailFixture.uncertaintyNote}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-zinc-800">
              {allowStudio && (
                <>
                  <Link href={buildStudioFixtureUrl(detailFixture, "matchday")}>
                    <Button variant="primary">
                      <Sparkles className="h-4 w-4" />
                      Generate Matchday Graphic
                    </Button>
                  </Link>
                  <Link
                    href={buildStudioFixtureUrl(detailFixture, "scorecard")}
                  >
                    <Button variant="secondary">
                      <Trophy className="h-4 w-4" />
                      Generate Scorecard / Result
                    </Button>
                  </Link>
                </>
              )}
              <Link
                href={`/media?sport=${encodeURIComponent(detailFixture.sport)}`}
              >
                <Button variant="outline">
                  <ImageIcon className="h-4 w-4" />
                  Related {detailFixture.sport} Media
                </Button>
              </Link>
              {canManage && source === "DATABASE" && !needsMigration && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    const target = detailFixture;
                    setDetailFixture(null);
                    openEditModal(target);
                  }}
                  className="ml-auto"
                >
                  <Edit3 className="h-4 w-4" />
                  Edit Fixture
                </Button>
              )}
            </div>
          </div>
        )}
      </DetailSheet>

      {/* Edit Fixture Modal (with Time Management) */}
      {editingFixture && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 print:hidden">
          <Card className="w-full max-w-lg max-h-[92vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-2xl font-bold uppercase text-white">
                Update Fixture &amp; Timings
              </h2>
              <button
                onClick={() => setEditingFixture(null)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="text-sm font-semibold text-[#FF7A47]">
                {editingFixture.eventName} ({editingFixture.stageCode})
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    Scheduled Date
                  </label>
                  <Input
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    Status
                  </label>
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
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    Reporting Time
                  </label>
                  <Input
                    value={editReportingTime}
                    onChange={(e) => setEditReportingTime(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    Match Start Time
                  </label>
                  <Input
                    value={editStartTime}
                    onChange={(e) => setEditStartTime(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    Expected End Time (Optional)
                  </label>
                  <Input
                    value={editEndTime}
                    onChange={(e) => setEditEndTime(e.target.value)}
                    placeholder="e.g. 11:30 AM"
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    Match Duration (Optional)
                  </label>
                  <Input
                    value={editDuration}
                    onChange={(e) => setEditDuration(e.target.value)}
                    placeholder="e.g. 90 mins"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-zinc-400 block mb-1">
                  Venue
                </label>
                <Input
                  value={editVenue}
                  onChange={(e) => setEditVenue(e.target.value)}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    Team A / Department
                  </label>
                  <Input
                    value={editTeamA}
                    onChange={(e) => setEditTeamA(e.target.value)}
                    placeholder="Optional"
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    Team B / Opponent
                  </label>
                  <Input
                    value={editTeamB}
                    onChange={(e) => setEditTeamB(e.target.value)}
                    placeholder="Optional"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    Score Summary
                  </label>
                  <Input
                    value={editScore}
                    onChange={(e) => setEditScore(e.target.value)}
                    placeholder="e.g. 142/4 vs 138/7"
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    Winner
                  </label>
                  <Input
                    value={editWinner}
                    onChange={(e) => setEditWinner(e.target.value)}
                    placeholder="Optional"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setEditingFixture(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={savingEdit}>
                  {savingEdit ? "Saving..." : "Save Fixture"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Add Custom Fixture Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 print:hidden">
          <Card className="w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-2xl font-bold uppercase text-white">
                Add Custom Fixture
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateFixture} className="space-y-4">
              <div>
                <label className="text-xs text-zinc-400 block mb-1">
                  Event Name
                </label>
                <Input
                  value={newEventName}
                  onChange={(e) => setNewEventName(e.target.value)}
                  placeholder="e.g. Cricket Boys — Quarter Final"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    Sport
                  </label>
                  <Input
                    value={newSport}
                    onChange={(e) => setNewSport(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    Category
                  </label>
                  <Select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as FixtureCategory)
                    }
                  >
                    <option value="BOYS">Boys</option>
                    <option value="GIRLS">Girls</option>
                    <option value="FACULTY">Faculty</option>
                    <option value="MIXED">Mixed</option>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    Date
                  </label>
                  <Input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    Stage Code
                  </label>
                  <Input
                    value={newStageCode}
                    onChange={(e) => setNewStageCode(e.target.value)}
                    placeholder="M, S-2, F-1"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-zinc-400 block mb-1">
                  Venue
                </label>
                <Input
                  value={newVenue}
                  onChange={(e) => setNewVenue(e.target.value)}
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={savingEdit}>
                  {savingEdit ? "Adding..." : "Create Fixture"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
