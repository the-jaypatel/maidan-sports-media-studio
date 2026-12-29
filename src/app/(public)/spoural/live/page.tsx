"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  ExternalLink,
  MapPin,
  Radio,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import {
  Badge,
  Card,
  EmptyState,
  Select,
  Skeleton,
} from "@/components/ui/primitives";
import { useLiveMatchRealtime } from "@/lib/use-spoural-realtime";
import type { Fixture } from "@/types";

function isAimlFixtureClient(f: Fixture): boolean {
  if (f.aimlStatus || f.aimlEvidence) return true;
  if ((f.department || "").toUpperCase().includes("AIML")) return true;
  if ((f.teamA || "").toUpperCase().includes("AIML")) return true;
  if ((f.teamB || "").toUpperCase().includes("AIML")) return true;
  return false;
}

function isAimlTeam(name?: string): boolean {
  return Boolean(name && name.toUpperCase().includes("AIML"));
}

const MONTH_MAP: Record<string, string> = {
  jan: "01",
  january: "01",
  feb: "02",
  february: "02",
  mar: "03",
  march: "03",
  apr: "04",
  april: "04",
  may: "05",
  jun: "06",
  june: "06",
  jul: "07",
  july: "07",
  aug: "08",
  august: "08",
  sep: "09",
  september: "09",
  oct: "10",
  october: "10",
  nov: "11",
  november: "11",
  dec: "12",
  december: "12",
};

function inferSortableDateIso(f: Fixture): string {
  if (f.scheduledDate && /^\d{4}-\d{2}-\d{2}$/.test(f.scheduledDate)) {
    return f.scheduledDate;
  }
  const raw = (f.dateRaw || "").toLowerCase();
  const monthMatch = raw.match(
    /(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|oct|nov|dec)/
  );
  const dayMatch = raw.match(/\b(\d{1,2})\b/);
  const yearMatch = raw.match(/\b(2026|2027)\b/);
  if (monthMatch && dayMatch) {
    const mm = MONTH_MAP[monthMatch[1]] || "01";
    const dd = dayMatch[1].padStart(2, "0");
    const yyyy = yearMatch
      ? yearMatch[1]
      : mm === "12"
        ? "2026"
        : "2027";
    return `${yyyy}-${mm}-${dd}`;
  }
  return "2099-12-31";
}

function parseMinutesOfDay(timeStr?: string): number {
  if (!timeStr || timeStr === "Time not announced") return 23 * 60 + 59;
  const m = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!m) return 23 * 60 + 58;
  let hh = Number(m[1]);
  const mm = Number(m[2]);
  const ap = m[3].toUpperCase();
  if (ap === "PM" && hh !== 12) hh += 12;
  if (ap === "AM" && hh === 12) hh = 0;
  return hh * 60 + mm;
}

function compareChronological(a: Fixture, b: Fixture): number {
  const dA = inferSortableDateIso(a);
  const dB = inferSortableDateIso(b);
  if (dA !== dB) return dA.localeCompare(dB);
  const tA = parseMinutesOfDay(a.matchStartTime);
  const tB = parseMinutesOfDay(b.matchStartTime);
  if (tA !== tB) return tA - tB;
  return a.sport.localeCompare(b.sport);
}

export default function PublicLivePage() {
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [loading, setLoading] = useState(true);
  const [dayFilter, setDayFilter] = useState<"ALL" | "TODAY" | "TOMORROW">(
    "ALL"
  );
  const [sportFilter, setSportFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const fetchPublicData = () =>
    fetch("/api/public/spoural", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { fixtures: [] }))
      .then((d) => setFixtures(d.fixtures || []));

  useEffect(() => {
    fetchPublicData().finally(() => setLoading(false));
  }, []);

  const connState = useLiveMatchRealtime(
    (updated) => {
      setFixtures((prev) => {
        const exists = prev.some(
          (f) =>
            f.id === updated.id ||
            (updated.externalFixtureId &&
              f.externalFixtureId === updated.externalFixtureId)
        );
        return exists
          ? prev.map((f) =>
              f.id === updated.id ||
              (updated.externalFixtureId &&
                f.externalFixtureId === updated.externalFixtureId)
                ? updated
                : f
            )
          : [updated, ...prev];
      });
    },
    fetchPublicData
  );

  const scopedFixtures = useMemo(() => {
    return fixtures.filter((f) => !f.isConditional && isAimlFixtureClient(f));
  }, [fixtures]);

  const live = useMemo(
    () =>
      scopedFixtures
        .filter((f) => f.status === "LIVE")
        .sort(compareChronological),
    [scopedFixtures]
  );

  const completed = useMemo(
    () =>
      scopedFixtures
        .filter((f) => f.status === "COMPLETED")
        .sort(compareChronological)
        .reverse(),
    [scopedFixtures]
  );

  const postponedOrCancelled = useMemo(
    () =>
      scopedFixtures.filter(
        (f) => f.status === "POSTPONED" || f.status === "CANCELLED"
      ),
    [scopedFixtures]
  );

  const todayIso = new Date().toISOString().slice(0, 10);
  const tomorrowIso = new Date(Date.now() + 86400000)
    .toISOString()
    .slice(0, 10);

  const allUpcoming = useMemo(() => {
    return scopedFixtures
      .filter((f) => f.status === "SCHEDULED")
      .sort(compareChronological);
  }, [scopedFixtures]);

  const uniqueSports = useMemo(
    () => Array.from(new Set(allUpcoming.map((f) => f.sport))).sort(),
    [allUpcoming]
  );

  const filteredUpcoming = useMemo(() => {
    return allUpcoming.filter((f) => {
      if (sportFilter !== "ALL" && f.sport !== sportFilter) return false;
      if (categoryFilter !== "ALL" && f.category !== categoryFilter)
        return false;
      if (dayFilter === "TODAY" && inferSortableDateIso(f) !== todayIso)
        return false;
      if (dayFilter === "TOMORROW" && inferSortableDateIso(f) !== tomorrowIso)
        return false;
      return true;
    });
  }, [
    allUpcoming,
    sportFilter,
    categoryFilter,
    dayFilter,
    todayIso,
    tomorrowIso,
  ]);

  const displayedUpcoming = filteredUpcoming;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge variant="orange">
              MAIDAN SPORTS CLUB • CSPIT-AIML LIVE CENTRE
            </Badge>
            <Badge
              variant={
                connState === "LIVE"
                  ? "success"
                  : connState === "DELAYED"
                    ? "danger"
                    : "warning"
              }
            >
              {connState === "LIVE"
                ? "REALTIME LIVE"
                : connState === "POLLING_FALLBACK"
                  ? "POLLING FALLBACK (15s)"
                  : connState === "DELAYED"
                    ? "CONNECTION DELAYED"
                    : "CONNECTING..."}
            </Badge>
          </div>
          <h1 className="font-display text-4xl font-extrabold uppercase text-white">
            AIML Live Centre
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Real-time scores, ongoing matches, upcoming fixtures, and recently
            completed results for CSPIT-AIML &amp; CE+AIML across all sports.
          </p>
        </div>
      </div>

      {loading ? (
        <Skeleton className="h-48 rounded-2xl" />
      ) : (
        <>
          {/* Ongoing Matches */}
          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold uppercase text-white flex items-center gap-2">
              <Radio className="h-5 w-5 text-[#FF5A1F]" />
              Ongoing Matches ({live.length})
            </h2>
            {live.length === 0 ? (
              <EmptyState
                icon={<Radio className="h-6 w-6 text-zinc-400" />}
                title="No Matches Currently Live"
                description="Live scores will appear here automatically as matches kick off — no page refresh required."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {live.map((f) => (
                  <Link
                    key={f.id}
                    href={`/spoural/matches/${encodeURIComponent(f.id)}`}
                    className="block"
                  >
                    <Card className="p-5 border-[#FF5A1F]/40 hover:border-[#FF5A1F] transition-colors space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <Badge variant="orange">{f.sport}</Badge>
                          <Badge variant="default">
                            {f.categoryDetail || f.category}
                          </Badge>
                          {f.matchNo && <Badge variant="muted">{f.matchNo}</Badge>}
                        </div>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF5A1F]/40 bg-[#FF5A1F]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#FF7A47]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#FF5A1F] animate-pulse" />
                          LIVE
                        </span>
                      </div>
                      <div className="text-base font-bold text-white">
                        <span
                          className={
                            isAimlTeam(f.teamA) ? "text-[#FF7A47]" : ""
                          }
                        >
                          {f.teamA || "TBD"}
                        </span>{" "}
                        <span className="text-zinc-500">vs</span>{" "}
                        <span
                          className={
                            isAimlTeam(f.teamB) ? "text-[#FF7A47]" : ""
                          }
                        >
                          {f.teamB || "TBD"}
                        </span>
                      </div>
                      <div className="text-lg font-extrabold text-emerald-400">
                        {f.scoreSummary || "In Progress"}
                      </div>
                      <div className="flex items-center justify-between text-xs text-zinc-400">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#FF5A1F]" />
                          {f.venue}
                        </span>
                        <span>
                          Updated {new Date(f.updatedAt).toLocaleTimeString()}
                        </span>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Next Up Section */}
          <section className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold uppercase text-white flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-[#FF5A1F]" />
                  Next Up ({filteredUpcoming.length})
                </h2>
                <p className="text-xs text-zinc-400">
                  Chronologically ordered confirmed fixtures involving
                  CSPIT-AIML &amp; CE+AIML across all sports.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(["ALL", "TODAY", "TOMORROW"] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDayFilter(d)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      dayFilter === d
                        ? "bg-[#FF5A1F] text-zinc-950"
                        : "border border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:text-white"
                    }`}
                  >
                    {d === "ALL"
                      ? "All Upcoming"
                      : d === "TODAY"
                        ? "Today"
                        : "Tomorrow"}
                  </button>
                ))}
                <Select
                  value={sportFilter}
                  onChange={(e) => setSportFilter(e.target.value)}
                  className="w-auto"
                >
                  <option value="ALL">All Sports</option>
                  {uniqueSports.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
                <Select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-auto"
                >
                  <option value="ALL">All Categories</option>
                  <option value="BOYS">Boys</option>
                  <option value="GIRLS">Girls</option>
                  <option value="FACULTY">Faculty</option>
                  <option value="MIXED">Mixed</option>
                </Select>
              </div>
            </div>

            {displayedUpcoming.length === 0 ? (
              <EmptyState
                icon={<Calendar className="h-6 w-6 text-zinc-400" />}
                title="No Upcoming Fixtures Match Filters"
                description="Try switching to All Upcoming or resetting sport/category filters."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {displayedUpcoming.map((f) => {
                  const hasAiml = isAimlFixtureClient(f);
                  return (
                    <Link
                      key={f.id}
                      href={`/spoural/matches/${encodeURIComponent(f.id)}`}
                      className="block"
                    >
                      <Card
                        className={`p-5 space-y-3 transition-colors ${
                          hasAiml
                            ? "border-[#FF5A1F]/35 hover:border-[#FF5A1F]/80 bg-zinc-900/80"
                            : "border-zinc-800 hover:border-zinc-700 bg-zinc-900/60"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant="orange">{f.sport}</Badge>
                            <Badge variant="default">
                              {f.categoryDetail || f.category}
                            </Badge>
                            {f.matchNo && (
                              <Badge variant="muted">{f.matchNo}</Badge>
                            )}
                            <Badge variant="muted">{f.stageLabel}</Badge>
                            {f.sourceDocument === "Official spoural.in API" && (
                              <Badge variant="success">Official spoural.in</Badge>
                            )}
                          </div>
                          {hasAiml && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#FF7A47]">
                              <ShieldCheck className="h-3.5 w-3.5" />
                              AIML
                            </span>
                          )}
                        </div>

                        <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/70 px-3.5 py-2.5 flex items-center justify-between gap-2">
                          <div className="text-sm font-bold text-white">
                            <span
                              className={
                                isAimlTeam(f.teamA)
                                  ? "text-[#FF7A47] font-extrabold"
                                  : ""
                              }
                            >
                              {f.teamA || "TBD"}
                            </span>{" "}
                            <span className="text-zinc-500">vs</span>{" "}
                            <span
                              className={
                                isAimlTeam(f.teamB)
                                  ? "text-[#FF7A47] font-extrabold"
                                  : ""
                              }
                            >
                              {f.teamB || "TBD"}
                            </span>
                          </div>
                          <ExternalLink className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-300">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-[#FF5A1F]" />
                            {f.dateRaw || f.scheduledDate || "Date TBA"} •{" "}
                            {f.matchStartTime}
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-zinc-400">
                            <MapPin className="h-3.5 w-3.5 text-[#FF5A1F]" />
                            {f.venue}
                          </span>
                        </div>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {/* Recently Completed AIML Matches */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold uppercase text-white flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-400" />
                Recently Completed ({completed.length})
              </h2>
              <Link
                href="/spoural/results"
                className="text-xs font-semibold text-[#FF7A47] hover:text-white"
              >
                All AIML Results →
              </Link>
            </div>
            {completed.length === 0 ? (
              <Card className="p-5 border-zinc-800 bg-zinc-900/50 text-xs text-zinc-400">
                No completed AIML matches yet. Verified results will appear here
                automatically upon completion.
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {completed.map((f) => (
                  <Link
                    key={f.id}
                    href={`/spoural/matches/${encodeURIComponent(f.id)}`}
                    className="block"
                  >
                    <Card className="p-4 border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/60 transition-colors space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="orange">
                            {f.sport} • {f.categoryDetail || f.category}
                          </Badge>
                          {f.sourceDocument === "Official spoural.in API" && (
                            <Badge variant="success">Official spoural.in</Badge>
                          )}
                        </div>
                        <Badge variant="success">COMPLETED</Badge>
                      </div>
                      <div className="text-sm font-bold text-white">
                        {f.teamA || "TBD"} vs {f.teamB || "TBD"} —{" "}
                        <span className="text-emerald-400">
                          {f.scoreSummary || "Final"}
                        </span>
                      </div>
                      {f.winner && (
                        <div className="text-xs font-bold text-amber-300">
                          WINNER: {f.winner}
                        </div>
                      )}
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Postponed / Cancelled Notice (if any) */}
          {postponedOrCancelled.length > 0 && (
            <section className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Postponed / Cancelled ({postponedOrCancelled.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {postponedOrCancelled.map((f) => (
                  <Card
                    key={f.id}
                    className="p-4 border-amber-500/30 bg-amber-500/5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-bold text-white">
                        {f.sport} ({f.categoryDetail || f.category}):{" "}
                        {f.teamA || "TBD"} vs {f.teamB || "TBD"}
                      </span>
                      <div className="text-zinc-400 mt-0.5">{f.venue}</div>
                    </div>
                    <Badge variant="warning">{f.status}</Badge>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
