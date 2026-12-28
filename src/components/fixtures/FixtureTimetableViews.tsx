"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpDown,
  CalendarDays,
  Clock,
  Edit3,
  Eye,
  Image as ImageIcon,
  MapPin,
  Sparkles,
  Trash2,
  Trophy,
} from "lucide-react";
import { Badge, Button, Card } from "@/components/ui/primitives";
import type { Fixture, FixtureStatus } from "@/types";

export type TimetableStyle = "TIMELINE" | "BROADCAST" | "CARDS" | "TABLE";
export type TableSortKey = "time" | "sport" | "venue" | "status";

export const STATUS_BADGE_MAP: Record<
  FixtureStatus,
  "default" | "orange" | "success" | "warning" | "danger"
> = {
  SCHEDULED: "default",
  LIVE: "orange",
  COMPLETED: "success",
  POSTPONED: "warning",
  CANCELLED: "danger",
};

export const SPORT_ACCENT_BAR: Record<string, string> = {
  Cricket: "from-emerald-500 to-[#FF5A1F]",
  Football: "from-cyan-500 to-blue-600",
  Basketball: "from-amber-500 to-orange-600",
  Volleyball: "from-violet-500 to-fuchsia-600",
  Badminton: "from-sky-400 to-indigo-500",
  Kabaddi: "from-rose-500 to-orange-500",
  Chess: "from-zinc-400 to-zinc-600",
  "Tug of War": "from-orange-500 to-red-600",
  "Table Tennis": "from-teal-400 to-emerald-600",
  Handball: "from-blue-500 to-indigo-600",
  Frisbee: "from-cyan-400 to-teal-500",
  "Kho Kho": "from-yellow-500 to-orange-500",
  "Box Cricket": "from-emerald-400 to-teal-600",
  Pickleball: "from-lime-400 to-emerald-500",
};

function isAimlTeam(name?: string): boolean {
  return Boolean(name && name.toUpperCase().includes("AIML"));
}

function MatchupLine({ f }: { f: Fixture }) {
  const a = f.teamA || "TBD";
  const b = f.teamB || "TBD";
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <span className={isAimlTeam(a) ? "text-[#FF7A47] font-extrabold" : "text-white"}>
        {a}
      </span>
      <span className="text-zinc-500 font-semibold">vs</span>
      <span className={isAimlTeam(b) ? "text-[#FF7A47] font-extrabold" : "text-white"}>
        {b}
      </span>
      {f.isConditional && (
        <span className="ml-1 rounded bg-amber-500/15 border border-amber-500/30 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
          Conditional
        </span>
      )}
    </span>
  );
}

function formatShortDateBadge(iso: string, fallbackRaw?: string): { day: string; month: string } {
  if (!iso) {
    return { day: fallbackRaw ? fallbackRaw.slice(0, 6) : "TBA", month: "" };
  }
  const parts = iso.split("-");
  if (parts.length !== 3) return { day: iso, month: "" };
  const months = [
    "JAN",
    "FEB",
    "MAR",
    "APR",
    "MAY",
    "JUN",
    "JUL",
    "AUG",
    "SEP",
    "OCT",
    "NOV",
    "DEC",
  ];
  const mIdx = Math.max(0, Math.min(11, Number(parts[1]) - 1));
  return { day: parts[2], month: months[mIdx] || "" };
}

interface FixtureTimetableViewsProps {
  styleMode: TimetableStyle;
  fixtures: Fixture[];
  selectedDayLabel: string;
  allowStudio: boolean;
  canManage: boolean;
  isDbMode: boolean;
  sortKey: TableSortKey;
  sortAsc: boolean;
  onToggleSort: (key: TableSortKey) => void;
  onOpenDetails: (f: Fixture) => void;
  onOpenEdit: (f: Fixture) => void;
  onDeleteFixture: (f: Fixture) => void;
  buildStudioFixtureUrl: (
    f: Fixture,
    mode: "matchday" | "result" | "scorecard"
  ) => string;
  dailyStudioPosterUrl: string;
  completeScheduleStudioUrl: string;
}

export function FixtureTimetableViews({
  styleMode,
  fixtures,
  selectedDayLabel,
  allowStudio,
  canManage,
  isDbMode,
  sortKey,
  sortAsc,
  onToggleSort,
  onOpenDetails,
  onOpenEdit,
  onDeleteFixture,
  buildStudioFixtureUrl,
  dailyStudioPosterUrl,
  completeScheduleStudioUrl,
}: FixtureTimetableViewsProps) {
  // =========================================================================
  // STYLE 1 — BROADCAST VIEW
  // =========================================================================
  if (styleMode === "BROADCAST") {
    return (
      <div className="space-y-4">
        {/* Broadcast Matchday Header */}
        <div className="rounded-2xl border border-[#FF5A1F]/40 bg-gradient-to-r from-[#171110] via-[#121218] to-[#0D1117] p-5 sm:p-6 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF7A47]">
                <span className="h-2 w-2 rounded-full bg-[#FF5A1F] animate-pulse" />
                MAIDAN SPORTS CLUB • AIML DEPARTMENT • BROADCAST TIMETABLE
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-white mt-1">
                {selectedDayLabel}
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                {fixtures.length} Scheduled{" "}
                {fixtures.length === 1 ? "Match" : "Matches"} • Official
                Schedule Sequence
              </p>
            </div>
            {allowStudio && (
              <div className="flex flex-wrap gap-2 print:hidden">
                <Link href={dailyStudioPosterUrl}>
                  <Button size="sm" variant="primary">
                    <Sparkles className="h-3.5 w-3.5" />
                    Daily Timetable Poster
                  </Button>
                </Link>
                <Link href={completeScheduleStudioUrl}>
                  <Button size="sm" variant="secondary">
                    <CalendarDays className="h-3.5 w-3.5" />
                    Full Event Schedule
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Broadcast Rows */}
        <div className="space-y-3">
          {fixtures.map((f, idx) => {
            const bar =
              SPORT_ACCENT_BAR[f.sport] || "from-[#FF5A1F] to-orange-700";
            return (
              <div
                key={f.id}
                onClick={() => onOpenDetails(f)}
                className="group relative overflow-hidden rounded-2xl border border-zinc-800 bg-[#101016] hover:border-[#FF5A1F]/60 transition-all cursor-pointer"
              >
                <div
                  className={`absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b ${bar}`}
                />
                <div className="pl-5 pr-4 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start sm:items-center gap-4 min-w-0">
                    <div className="rounded-xl border border-zinc-800 bg-[#09090D] px-3 py-2 text-center shrink-0 min-w-[68px]">
                      <div className="text-[10px] font-bold uppercase text-zinc-500">
                        MATCH
                      </div>
                      <div className="font-display text-2xl font-extrabold text-[#FF5A1F] leading-none">
                        #{f.srNo ?? idx + 1}
                      </div>
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="orange">{f.sport}</Badge>
                        <Badge variant="muted">
                          {f.categoryDetail || f.category}
                        </Badge>
                        <Badge variant="warning">
                          {f.stageLabel} ({f.stageCode})
                        </Badge>
                        <Badge variant={STATUS_BADGE_MAP[f.status]}>
                          {f.status}
                        </Badge>
                      </div>
                      <h3 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-white group-hover:text-[#FF7A47] transition-colors truncate">
                        {f.eventName}
                      </h3>
                      {f.teamA || f.teamB ? (
                        <div className="text-sm font-bold text-zinc-200">
                          <MatchupLine f={f} />
                          {f.scoreSummary && (
                            <span className="ml-2 text-emerald-400">
                              • {f.scoreSummary}
                            </span>
                          )}
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-2 shrink-0">
                    <div className="text-left lg:text-right">
                      <div className="font-display text-xl font-bold text-white">
                        {f.matchStartTime}
                        {f.expectedEndTime ? ` – ${f.expectedEndTime}` : ""}
                      </div>
                      <div className="text-xs text-zinc-400 flex items-center gap-1 lg:justify-end">
                        <MapPin className="h-3.5 w-3.5 text-[#FF5A1F]" />
                        {f.venue}
                      </div>
                    </div>
                    {allowStudio && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="flex flex-wrap gap-1.5 print:hidden"
                      >
                        <Link href={buildStudioFixtureUrl(f, "matchday")}>
                          <Button size="sm" variant="primary">
                            <Sparkles className="h-3.5 w-3.5" />
                            Match Poster
                          </Button>
                        </Link>
                        <Link href={buildStudioFixtureUrl(f, "scorecard")}>
                          <Button size="sm" variant="outline">
                            Scorecard
                          </Button>
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // STYLE 2 — TIMELINE VIEW (Default)
  // =========================================================================
  if (styleMode === "TIMELINE") {
    return (
      <div className="relative space-y-4">
        {fixtures.map((f, idx) => {
          const isCompleted = f.status === "COMPLETED";
          const isLive = f.status === "LIVE";
          return (
            <div key={f.id} className="flex gap-3 sm:gap-5 items-stretch">
              {/* Left Time Rail */}
              <div className="w-24 sm:w-32 shrink-0 pt-3 text-right pr-2">
                <div className="font-display text-lg sm:text-xl font-extrabold text-white leading-none">
                  {f.matchStartTime}
                </div>
                <div className="text-[10px] text-zinc-500 mt-1">
                  {f.scheduledDate}
                </div>
                <div className="text-[10px] text-zinc-400 mt-0.5">
                  Rep: {f.reportingTime}
                </div>
                {f.matchDuration && (
                  <div className="text-[10px] text-[#FF7A47] mt-0.5">
                    {f.matchDuration}
                  </div>
                )}
              </div>

              {/* Vertical Connecting Line & Node */}
              <div className="relative flex flex-col items-center">
                <div
                  className={`mt-4 h-3.5 w-3.5 rounded-full border-2 shrink-0 z-10 ${
                    isLive
                      ? "bg-[#FF5A1F] border-[#FF5A1F] shadow-[0_0_12px_rgba(255,90,31,0.7)]"
                      : isCompleted
                      ? "bg-emerald-400 border-emerald-400"
                      : "bg-[#111116] border-[#FF5A1F]"
                  }`}
                />
                {idx < fixtures.length - 1 && (
                  <div className="w-0.5 flex-1 bg-zinc-800 my-1" />
                )}
              </div>

              {/* Right Match Card */}
              <Card
                onClick={() => onOpenDetails(f)}
                className={`flex-1 mb-1 p-4 hover:border-zinc-700 transition-all cursor-pointer ${
                  isCompleted ? "border-emerald-500/25 bg-[#0E1412]" : ""
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {f.srNo && <Badge variant="default">#{f.srNo}</Badge>}
                    <Badge variant="orange">{f.sport}</Badge>
                    <Badge variant="muted">
                      {f.categoryDetail || f.category}
                    </Badge>
                    <Badge variant={STATUS_BADGE_MAP[f.status]}>
                      {f.status}
                    </Badge>
                  </div>
                  <span className="text-xs font-bold text-[#FF7A47]">
                    {f.stageLabel} ({f.stageCode})
                  </span>
                </div>

                <div className="mt-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl font-extrabold uppercase text-white">
                      {f.eventName}
                    </h3>
                    {f.teamA || f.teamB ? (
                      <div className="text-xs font-semibold text-zinc-200 mt-0.5">
                        <MatchupLine f={f} />
                        {f.scoreSummary && (
                          <span className="ml-2 text-emerald-400">
                            • {f.scoreSummary}
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="text-xs text-zinc-500 mt-0.5">
                        Participants / teams TBD
                      </div>
                    )}
                  </div>
                  <div className="text-xs text-zinc-300 flex items-center gap-1.5 shrink-0">
                    <MapPin className="h-3.5 w-3.5 text-[#FF5A1F]" />
                    <span>{f.venue}</span>
                  </div>
                </div>

                {f.isUncertain && f.uncertaintyNote && (
                  <div className="mt-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-200 flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                    <span>{f.uncertaintyNote}</span>
                  </div>
                )}

                <div
                  onClick={(e) => e.stopPropagation()}
                  className="mt-3 pt-2.5 border-t border-zinc-800/80 flex flex-wrap items-center gap-2 print:hidden"
                >
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => onOpenDetails(f)}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Details
                  </Button>
                  {allowStudio && (
                    <Link href={buildStudioFixtureUrl(f, "matchday")}>
                      <Button size="sm" variant="primary">
                        <Sparkles className="h-3.5 w-3.5" />
                        Studio Graphic
                      </Button>
                    </Link>
                  )}
                  {canManage && isDbMode && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onOpenEdit(f)}
                      className="ml-auto"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                  )}
                </div>
              </Card>
            </div>
          );
        })}
      </div>
    );
  }

  // =========================================================================
  // STYLE 3 — MATCH CARD VIEW
  // =========================================================================
  if (styleMode === "CARDS") {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {fixtures.map((f) => {
          const dateBadge = formatShortDateBadge(f.scheduledDate, f.dateRaw);
          const barGradient =
            SPORT_ACCENT_BAR[f.sport] || "from-[#FF5A1F] to-orange-700";
          const isCompleted = f.status === "COMPLETED";

          return (
            <Card
              key={f.id}
              className={`group overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-700 hover:shadow-[0_12px_36px_rgba(0,0,0,0.45)] ${
                isCompleted ? "border-emerald-500/25 bg-[#0E1412]" : ""
              }`}
            >
              <div className={`h-1 w-full bg-gradient-to-r ${barGradient}`} />
              <div
                onClick={() => onOpenDetails(f)}
                className="p-5 space-y-3.5 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {f.srNo && <Badge variant="default">#{f.srNo}</Badge>}
                    <Badge variant="orange">{f.sport}</Badge>
                    <Badge variant="muted">
                      {f.categoryDetail || f.category}
                    </Badge>
                    <Badge variant={STATUS_BADGE_MAP[f.status]}>
                      {f.status}
                    </Badge>
                  </div>
                  <div className="rounded-xl border border-zinc-800 bg-[#0B0B0F] px-2.5 py-1 text-center shrink-0">
                    <div className="font-display text-lg font-extrabold leading-none text-white">
                      {dateBadge.day}
                    </div>
                    <div className="text-[9px] font-bold tracking-wider text-[#FF7A47]">
                      {dateBadge.month}
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-2xl font-extrabold uppercase text-white group-hover:text-[#FF7A47] transition-colors">
                    {f.eventName}
                  </h3>
                  <div className="mt-1 flex items-center gap-2 text-xs font-semibold text-zinc-400">
                    <span className="text-[#FF7A47]">
                      {f.stageLabel} ({f.stageCode})
                    </span>
                    <span>•</span>
                    <span>
                      Points:{" "}
                      {f.pointsDisplay === "" ? "(blank)" : f.pointsDisplay}
                    </span>
                  </div>
                </div>

                {f.teamA || f.teamB || f.scoreSummary ? (
                  <div className="rounded-xl border border-zinc-800 bg-[#0B0B10] px-3.5 py-2.5 flex items-center justify-between gap-3">
                    <span className="text-sm font-bold text-white truncate">
                      <MatchupLine f={f} />
                    </span>
                    {f.scoreSummary && (
                      <span className="text-xs font-bold text-emerald-400 shrink-0">
                        {f.scoreSummary}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="text-xs text-zinc-500">
                    Opponents / teams not assigned in official schedule PDF
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-300">
                  <div className="flex items-center gap-1.5 truncate">
                    <MapPin className="h-3.5 w-3.5 text-[#FF5A1F] shrink-0" />
                    <span className="truncate">{f.venue}</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <Clock className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                    <span className="truncate">
                      {f.reportingTime} • Start {f.matchStartTime}
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-5 py-3 bg-[#0D0D12] flex flex-wrap items-center gap-2 border-t border-zinc-800/80 print:hidden">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => onOpenDetails(f)}
                >
                  Details
                </Button>
                {allowStudio && (
                  <>
                    <Link href={buildStudioFixtureUrl(f, "matchday")}>
                      <Button size="sm" variant="primary">
                        <Sparkles className="h-3.5 w-3.5" />
                        Matchday
                      </Button>
                    </Link>
                    <Link href={buildStudioFixtureUrl(f, "scorecard")}>
                      <Button size="sm" variant="outline">
                        <Trophy className="h-3.5 w-3.5" />
                        Scorecard
                      </Button>
                    </Link>
                  </>
                )}
                <Link href={`/media?sport=${encodeURIComponent(f.sport)}`}>
                  <Button size="sm" variant="ghost">
                    <ImageIcon className="h-3.5 w-3.5" />
                    Media
                  </Button>
                </Link>
                {canManage && isDbMode && (
                  <div className="flex items-center gap-1 ml-auto">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onOpenEdit(f)}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </Button>
                    {!f.srNo && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onDeleteFixture(f)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    );
  }

  // =========================================================================
  // STYLE 4 — CLASSIC TABLE VIEW
  // =========================================================================
  const SortBtn = ({
    label,
    k,
  }: {
    label: string;
    k: TableSortKey;
  }) => (
    <button
      type="button"
      onClick={() => onToggleSort(k)}
      className={`inline-flex items-center gap-1 font-bold uppercase tracking-wider cursor-pointer ${
        sortKey === k ? "text-[#FF7A47]" : "text-zinc-400 hover:text-white"
      }`}
    >
      {label}
      <ArrowUpDown className="h-3 w-3" />
    </button>
  );

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse min-w-[960px]">
          <thead>
            <tr className="border-b border-zinc-800 bg-[#14141B] text-[10px]">
              <th className="py-3 px-3 text-zinc-400 font-bold uppercase">
                #
              </th>
              <th className="py-3 px-3">
                <SortBtn label="Time / Date" k="time" />
              </th>
              <th className="py-3 px-3">
                <SortBtn label="Sport & Event" k="sport" />
              </th>
              <th className="py-3 px-3 text-zinc-400 font-bold uppercase">
                Category
              </th>
              <th className="py-3 px-3 text-zinc-400 font-bold uppercase">
                Stage
              </th>
              <th className="py-3 px-3 text-zinc-400 font-bold uppercase">
                Teams / Participants
              </th>
              <th className="py-3 px-3">
                <SortBtn label="Venue" k="venue" />
              </th>
              <th className="py-3 px-3">
                <SortBtn label="Status" k="status" />
              </th>
              <th className="py-3 px-3 text-zinc-400 font-bold uppercase">
                Score
              </th>
              <th className="py-3 px-3 text-right text-zinc-400 font-bold uppercase print:hidden">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/70">
            {fixtures.map((f, idx) => (
              <tr
                key={f.id}
                onClick={() => onOpenDetails(f)}
                className="hover:bg-zinc-900/60 transition-colors cursor-pointer"
              >
                <td className="py-3 px-3 font-bold text-[#FF7A47]">
                  #{f.srNo ?? idx + 1}
                </td>
                <td className="py-3 px-3 whitespace-nowrap">
                  <div className="font-semibold text-white">
                    {f.matchStartTime}
                  </div>
                  <div className="text-[10px] text-zinc-500">
                    {f.dateRaw || f.scheduledDate || "Date TBA"} • Rep {f.reportingTime}
                  </div>
                </td>
                <td className="py-3 px-3">
                  <div className="font-semibold text-white">{f.eventName}</div>
                  <div className="text-[10px] text-[#FF7A47]">{f.sport}</div>
                </td>
                <td className="py-3 px-3 text-zinc-300">
                  {f.categoryDetail || f.category}
                </td>
                <td className="py-3 px-3 font-semibold text-zinc-200">
                  {f.stageLabel} ({f.stageCode})
                </td>
                <td className="py-3 px-3 text-zinc-300">
                  {f.teamA || f.teamB ? <MatchupLine f={f} /> : "—"}
                </td>
                <td className="py-3 px-3 text-zinc-300">{f.venue}</td>
                <td className="py-3 px-3">
                  <Badge variant={STATUS_BADGE_MAP[f.status]}>{f.status}</Badge>
                </td>
                <td className="py-3 px-3 font-semibold text-emerald-400">
                  {f.scoreSummary || "—"}
                </td>
                <td
                  onClick={(e) => e.stopPropagation()}
                  className="py-3 px-3 text-right whitespace-nowrap print:hidden"
                >
                  <div className="inline-flex items-center gap-1">
                    {allowStudio && (
                      <Link href={buildStudioFixtureUrl(f, "matchday")}>
                        <Button size="sm" variant="ghost" title="Open in Studio">
                          <Sparkles className="h-3.5 w-3.5 text-[#FF5A1F]" />
                        </Button>
                      </Link>
                    )}
                    {canManage && isDbMode && (
                      <>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onOpenEdit(f)}
                          title="Edit fixture"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </Button>
                        {!f.srNo && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onDeleteFixture(f)}
                            className="text-red-400 hover:text-red-300"
                            title="Delete fixture"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
