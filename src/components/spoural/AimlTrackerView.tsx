"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Calendar,
  Clock,
  FileText,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import { Badge, Card } from "@/components/ui/primitives";
import type { Fixture } from "@/types";

export function AimlTrackerView({
  confirmedFixtures,
  conditionalFixtures,
}: {
  confirmedFixtures: Fixture[];
  conditionalFixtures: Fixture[];
}) {
  const [confirmedState, setConfirmedState] =
    useState<Fixture[]>(confirmedFixtures);
  const [conditionalState, setConditionalState] =
    useState<Fixture[]>(conditionalFixtures);
  const [tab, setTab] = useState<"CONFIRMED" | "CONDITIONAL">("CONFIRMED");
  const [sportFilter, setSportFilter] = useState<string>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const es = new EventSource("/api/spoural/live/stream");
    es.addEventListener("match_update", (ev) => {
      try {
        const updated = JSON.parse(ev.data) as Fixture;
        const merge = (list: Fixture[]) =>
          list.map((f) =>
            f.id === updated.id ||
            (updated.externalFixtureId &&
              f.externalFixtureId === updated.externalFixtureId)
              ? { ...f, ...updated }
              : f
          );
        setConfirmedState(merge);
        setConditionalState(merge);
      } catch {
        // ignore
      }
    });
    return () => es.close();
  }, []);

  const allSports = useMemo(() => {
    const set = new Set<string>();
    confirmedState.forEach((f) => set.add(f.sport));
    return ["ALL", ...Array.from(set).sort()];
  }, [confirmedState]);

  const activeList =
    tab === "CONFIRMED" ? confirmedState : conditionalState;

  const filtered = useMemo(() => {
    return activeList.filter((f) => {
      if (sportFilter !== "ALL" && f.sport !== sportFilter) return false;
      if (categoryFilter !== "ALL" && f.category !== categoryFilter)
        return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = [
          f.sport,
          f.categoryDetail || f.category,
          f.teamA || "",
          f.teamB || "",
          f.venue,
          f.dateRaw || f.scheduledDate || "",
          f.stageLabel,
          f.sourceFile || "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeList, sportFilter, categoryFilter, search]);

  const completedCount = confirmedFixtures.filter(
    (f) => f.status === "COMPLETED"
  ).length;
  const liveCount = confirmedFixtures.filter((f) => f.status === "LIVE").length;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-[#FF5A1F]/40 bg-gradient-to-br from-[#FF5A1F]/15 via-zinc-900 to-zinc-950 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FF5A1F]/40 bg-[#FF5A1F]/15 px-3 py-1 text-xs font-semibold text-[#FF7A47]">
              <ShieldCheck className="h-3.5 w-3.5" />
              MAIDAN SPORTS CLUB • AIML DEPARTMENT TRACKER
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              CSPIT-AIML &amp; CE+AIML Tournament Tracker
            </h1>
            <p className="text-sm text-zinc-300">
              Official AIML participation extracted from 27 SPOURAL&apos;27 PDFs.
              Confirmed opening fixtures are strictly separated from conditional
              quarter-final progression nodes.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full lg:w-auto">
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 px-4 py-3 text-center">
              <div className="text-2xl font-extrabold text-[#FF7A47]">
                {confirmedFixtures.length}
              </div>
              <div className="text-[11px] text-zinc-400">Confirmed Opening</div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 px-4 py-3 text-center">
              <div className="text-2xl font-extrabold text-amber-400">
                {conditionalFixtures.length}
              </div>
              <div className="text-[11px] text-zinc-400">
                Conditional QF Nodes
              </div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 px-4 py-3 text-center">
              <div className="text-2xl font-extrabold text-emerald-400">
                {liveCount}
              </div>
              <div className="text-[11px] text-zinc-400">Live Now</div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 px-4 py-3 text-center">
              <div className="text-2xl font-extrabold text-white">
                {completedCount}
              </div>
              <div className="text-[11px] text-zinc-400">Completed</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs + Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="inline-flex rounded-xl border border-zinc-800 bg-zinc-900/70 p-1">
          <button
            type="button"
            onClick={() => setTab("CONFIRMED")}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              tab === "CONFIRMED"
                ? "bg-[#FF5A1F] text-zinc-950"
                : "text-zinc-300 hover:text-white"
            }`}
          >
            Confirmed Opening Fixtures ({confirmedFixtures.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("CONDITIONAL")}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              tab === "CONDITIONAL"
                ? "bg-amber-500 text-zinc-950"
                : "text-zinc-300 hover:text-white"
            }`}
          >
            Conditional QF Progression ({conditionalFixtures.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search opponent, sport, venue..."
              className="rounded-lg border border-zinc-800 bg-zinc-900/80 pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-[#FF5A1F] focus:outline-none"
            />
          </div>
          <select
            value={sportFilter}
            onChange={(e) => setSportFilter(e.target.value)}
            className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 text-xs text-white focus:border-[#FF5A1F] focus:outline-none"
          >
            {allSports.map((s) => (
              <option key={s} value={s}>
                {s === "ALL" ? "All Sports" : s}
              </option>
            ))}
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 text-xs text-white focus:border-[#FF5A1F] focus:outline-none"
          >
            <option value="ALL">All Categories</option>
            <option value="BOYS">Boys</option>
            <option value="GIRLS">Girls</option>
            <option value="FACULTY">Faculty</option>
            <option value="MIXED">Mix</option>
          </select>
        </div>
      </div>

      {tab === "CONDITIONAL" && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 flex items-start gap-3 text-xs text-amber-200">
          <Lock className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-amber-300">
              Conditional Bracket Progression (Inactive Until Qualified):
            </span>{" "}
            These {conditionalFixtures.length} quarter-final nodes only activate
            if AIML wins its opening fixture. Opponents shown are bracket
            placeholders from the official PDFs and are not confirmed matches.
          </div>
        </div>
      )}

      {/* Fixture Grid */}
      {filtered.length === 0 ? (
        <Card className="border-zinc-800 bg-zinc-900/50 p-8 text-center text-sm text-zinc-400">
          No AIML fixtures match your current filters.
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((fix) => {
            const isAimlA = (fix.teamA || "").toUpperCase().includes("AIML");
            const isAimlB = (fix.teamB || "").toUpperCase().includes("AIML");
            const isConditional = Boolean(fix.isConditional);

            return (
              <Card
                key={fix.id}
                className={`border p-5 space-y-3.5 transition-colors ${
                  isConditional
                    ? "border-amber-500/30 bg-zinc-900/50"
                    : "border-[#FF5A1F]/35 bg-zinc-900/80 hover:border-[#FF5A1F]/70"
                }`}
              >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-[#FF5A1F]/15 text-[#FF7A47] border-[#FF5A1F]/30">
                        <Trophy className="h-3 w-3 mr-1" />
                        {fix.sport}
                      </Badge>
                      <Badge variant="default">
                        {fix.categoryDetail || fix.category}
                      </Badge>
                      {fix.matchNo && (
                        <Badge variant="default">{fix.matchNo}</Badge>
                      )}
                    </div>
                    {isConditional ? (
                      <Badge className="bg-amber-500/15 text-amber-300 border-amber-500/30">
                        <Lock className="h-3 w-3 mr-1" />
                        Conditional QF
                      </Badge>
                    ) : fix.status === "LIVE" ? (
                      <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/40">
                        LIVE
                      </Badge>
                    ) : fix.status === "COMPLETED" ? (
                      <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/40">
                        COMPLETED
                      </Badge>
                    ) : (
                      <Badge className="bg-zinc-800 text-zinc-300 border-zinc-700">
                        Confirmed Opening
                      </Badge>
                    )}
                  </div>

                  {/* Teams */}
                  <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/70 p-3.5 space-y-2">
                    <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                      {fix.stageLabel}
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span
                        className={`text-sm font-bold ${
                          isAimlA ? "text-[#FF7A47]" : "text-white"
                        }`}
                      >
                        {fix.teamA || "TBD"}
                      </span>
                      <span className="text-[11px] font-semibold text-zinc-500 uppercase">
                        vs
                      </span>
                      <span
                        className={`text-sm font-bold sm:text-right ${
                          isAimlB ? "text-[#FF7A47]" : "text-white"
                        }`}
                      >
                        {fix.teamB || "TBD"}
                      </span>
                    </div>
                    {fix.scoreSummary && (
                      <div className="pt-1.5 border-t border-zinc-800/70 text-xs text-emerald-300 font-medium">
                        Score: {fix.scoreSummary}
                        {fix.winner ? ` • Winner: ${fix.winner}` : ""}
                      </div>
                    )}
                  </div>

                  {/* Metadata */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-300">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                      <span>{fix.dateRaw || fix.scheduledDate || "Date TBA"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                      <span
                        className={
                          fix.matchStartTime === "Time not announced"
                            ? "text-zinc-400 italic"
                            : "text-white font-medium"
                        }
                      >
                        {fix.matchStartTime}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 sm:col-span-2">
                      <MapPin className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                      <span>{fix.venue}</span>
                    </div>
                  </div>

                  {isConditional && fix.qualificationCondition && (
                    <div className="flex items-center gap-1.5 text-[11px] text-amber-300/90">
                      <AlertTriangle className="h-3 w-3 shrink-0" />
                      <span>{fix.qualificationCondition}</span>
                    </div>
                  )}

                  <div className="pt-2 border-t border-zinc-800/60 flex items-center justify-between text-[11px] text-zinc-500">
                    <span className="inline-flex items-center gap-1 truncate">
                      <FileText className="h-3 w-3 shrink-0" />
                      {fix.sourceFile || fix.sourceDocument}
                      {fix.sourcePage ? ` (p.${fix.sourcePage})` : ""}
                    </span>
                    <Link
                      href={`/spoural/matches/${encodeURIComponent(fix.id)}`}
                      className="text-[#FF7A47] hover:text-white font-semibold shrink-0 ml-2"
                    >
                      Match Details →
                    </Link>
                  </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
