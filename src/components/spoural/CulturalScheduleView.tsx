"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  Clock,
  FileText,
  Info,
  MapPin,
  Music,
  Search,
  Sparkles,
} from "lucide-react";
import { Badge, Card } from "@/components/ui/primitives";
import type { CulturalEvent } from "@/types";

export function CulturalScheduleView({ events }: { events: CulturalEvent[] }) {
  const [dayFilter, setDayFilter] = useState<string>("ALL");
  const [stageFilter, setStageFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");

  const days = useMemo(() => {
    const set = new Set<string>();
    events.forEach((e) => {
      if (e.dayRaw) set.add(e.dayRaw);
    });
    return ["ALL", ...Array.from(set)];
  }, [events]);

  const stages = useMemo(() => {
    const set = new Set<string>();
    events.forEach((e) => set.add(e.category));
    return ["ALL", ...Array.from(set)];
  }, [events]);

  const filtered = useMemo(() => {
    return events.filter((ev) => {
      if (dayFilter !== "ALL" && ev.dayRaw !== dayFilter) return false;
      if (stageFilter !== "ALL" && ev.category !== stageFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = [
          ev.eventName,
          ev.category,
          ev.venue || "",
          ev.dateRaw,
          ev.teamsDepartments || "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [events, dayFilter, stageFilter, search]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-br from-purple-500/15 via-zinc-900 to-zinc-950 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/40 bg-purple-500/15 px-3 py-1 text-xs font-semibold text-purple-300">
              <Sparkles className="h-3.5 w-3.5" />
              SPOURAL&apos;27 CULTURAL SCHEDULE
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Cultural Events &amp; Stage Timetable
            </h1>
            <p className="text-sm text-zinc-300">
              {events.length} cultural events across Day 1 (11 Jan), Day 2 (12
              Jan), and Day 3 (13 Jan 2027) from{" "}
              <code className="text-purple-300">Cultural_Schedule.pdf</code>.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2.5 w-full sm:w-auto">
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 px-4 py-3 text-center">
              <div className="text-2xl font-extrabold text-purple-300">
                {events.filter((e) => e.dayRaw === "DAY 1").length}
              </div>
              <div className="text-[11px] text-zinc-400">Day 1 (11 Jan)</div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 px-4 py-3 text-center">
              <div className="text-2xl font-extrabold text-purple-300">
                {events.filter((e) => e.dayRaw === "DAY 2").length}
              </div>
              <div className="text-[11px] text-zinc-400">Day 2 (12 Jan)</div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 px-4 py-3 text-center">
              <div className="text-2xl font-extrabold text-purple-300">
                {events.filter((e) => e.dayRaw === "DAY 3").length}
              </div>
              <div className="text-[11px] text-zinc-400">Day 3 (13 Jan)</div>
            </div>
          </div>
        </div>
      </div>

      {/* Notice: No AIML cultural assumption */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 flex items-start gap-3 text-xs text-zinc-300">
        <Info className="h-4 w-4 text-purple-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-white">Source Note:</span>{" "}
          Individual cultural rows do not print AM/PM, reporting times, or
          registration deadlines; day headers specify 9:45 AM to 7:00 PM (Days
          1–2) and 9:45 AM to 4:00 PM (Day 3). No AIML-specific cultural entries
          appear in the source PDF.
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {days.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDayFilter(d)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                dayFilter === d
                  ? "bg-purple-500 text-white"
                  : "border border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:text-white"
              }`}
            >
              {d === "ALL" ? `All Days (${events.length})` : d}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search cultural event, venue..."
              className="rounded-lg border border-zinc-800 bg-zinc-900/80 pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-purple-500 focus:outline-none"
            />
          </div>
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 text-xs text-white focus:border-purple-500 focus:outline-none"
          >
            {stages.map((s) => (
              <option key={s} value={s}>
                {s === "ALL" ? "All Stages" : s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Cultural Event Cards */}
      {filtered.length === 0 ? (
        <Card className="border-zinc-800 bg-zinc-900/60 p-8 text-center space-y-2">
          <div className="text-base font-bold text-white">
            No Verified AIML Cultural Events Yet
          </div>
          <p className="text-xs text-zinc-400 max-w-xl mx-auto">
            No AIML-specific cultural participation is evidenced in{" "}
            <code className="text-purple-300">Cultural_Schedule.pdf</code>. The
            33 university-wide cultural rows remain preserved as source
            reference data and are not displayed as AIML events without
            verified participation.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((ev) => (
          <Card
            key={ev.id}
            className="border-zinc-800/90 bg-zinc-900/70 p-5 space-y-3 hover:border-purple-500/40 transition-colors"
          >
              <div className="flex items-center justify-between gap-2">
                <Badge className="bg-purple-500/15 text-purple-300 border-purple-500/30">
                  <Music className="h-3 w-3 mr-1" />
                  {ev.category}
                </Badge>
                {ev.dayRaw && <Badge variant="default">{ev.dayRaw}</Badge>}
              </div>

              <h3 className="text-base font-bold text-white leading-snug">
                {ev.eventName}
              </h3>

              <div className="space-y-1.5 text-xs text-zinc-300">
                <div className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                  <span>{ev.dateIso || ev.dateRaw}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                  <span>
                    {ev.startTimeRaw || "Time not announced"}
                    {ev.endTimeRaw ? ` – ${ev.endTimeRaw}` : ""}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                  <span>{ev.venue || "Venue TBA"}</span>
                </div>
              </div>

              {ev.teamsDepartments && (
                <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-2.5 text-[11px] text-zinc-300">
                  <span className="font-semibold text-zinc-200">
                    Participants:
                  </span>{" "}
                  {ev.teamsDepartments}
                </div>
              )}

              {ev.winner && (
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-300 font-medium">
                  Winner: {ev.winner}
                </div>
              )}

              <div className="pt-2 border-t border-zinc-800/60 flex items-center justify-between text-[11px] text-zinc-500">
                <span className="inline-flex items-center gap-1">
                  <FileText className="h-3 w-3" />
                  {ev.sourceFile}
                  {ev.sourcePage ? ` p.${ev.sourcePage}` : ""}
                </span>
                <span>{ev.status}</span>
              </div>
          </Card>
        ))}
      </div>
      )}
    </div>
  );
}
