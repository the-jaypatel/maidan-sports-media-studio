"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  GitCommitVertical,
  LayoutGrid,
  Music,
  Radio,
  Search,
  Table2,
} from "lucide-react";
import {
  FixtureTimetableViews,
  type TableSortKey,
  type TimetableStyle,
} from "@/components/fixtures/FixtureTimetableViews";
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
import { SPOURAL_27_CALENDAR_DAYS } from "@/lib/spoural27-schedule";
import type { CulturalEvent, Fixture } from "@/types";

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

export default function PublicFixturesPage() {
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [conditionalCount, setConditionalCount] = useState(0);
  const [culturalEvents, setCulturalEvents] = useState<CulturalEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [scheduleType, setScheduleType] = useState<
    "ALL" | "SPORTS" | "CULTURAL"
  >("ALL");
  const [styleMode, setStyleMode] = useState<TimetableStyle>("TIMELINE");
  const [selectedDay, setSelectedDay] = useState("ALL");
  const [category, setCategory] = useState("ALL");
  const [sport, setSport] = useState("ALL");
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<TableSortKey>("time");
  const [sortAsc, setSortAsc] = useState(true);
  const [detail, setDetail] = useState<Fixture | null>(null);

  useEffect(() => {
    fetch("/api/public/spoural", { cache: "no-store" })
      .then((r) =>
        r.ok ? r.json() : { fixtures: [], culturalEvents: [] }
      )
      .then((d) => {
        setFixtures(d.fixtures || []);
        setConditionalCount(Number(d.conditionalAimlCount || 0));
        setCulturalEvents(d.culturalEvents || []);
      })
      .finally(() => setLoading(false));

    const es = new EventSource("/api/spoural/live/stream");
    es.addEventListener("match_update", (ev) => {
      try {
        const updated = JSON.parse(ev.data) as Fixture;
        setFixtures((prev) =>
          prev.map((f) =>
            f.id === updated.id ||
            (updated.externalFixtureId &&
              f.externalFixtureId === updated.externalFixtureId)
              ? updated
              : f
          )
        );
      } catch {
        // ignore
      }
    });
    return () => es.close();
  }, []);

  const uniqueSports = useMemo(
    () => Array.from(new Set(fixtures.map((f) => f.sport))).sort(),
    [fixtures]
  );

  const filtered = useMemo(() => {
    if (scheduleType === "CULTURAL") return [];
    const q = search.trim().toLowerCase();
    const list = fixtures.filter((f) => {
      if (selectedDay !== "ALL" && f.scheduledDate !== selectedDay) return false;
      if (category !== "ALL" && f.category !== category) return false;
      if (sport !== "ALL" && f.sport !== sport) return false;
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
    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "sport") cmp = a.sport.localeCompare(b.sport);
      else if (sortKey === "venue") cmp = a.venue.localeCompare(b.venue);
      else if (sortKey === "status") cmp = a.status.localeCompare(b.status);
      else {
        cmp =
          a.scheduledDate.localeCompare(b.scheduledDate) ||
          (a.srNo ?? 999) - (b.srNo ?? 999);
      }
      return sortAsc ? cmp : -cmp;
    });
  }, [
    scheduleType,
    fixtures,
    selectedDay,
    category,
    sport,
    search,
    sortKey,
    sortAsc,
  ]);

  const filteredCultural = useMemo(() => {
    if (scheduleType === "SPORTS") return [];
    const q = search.trim().toLowerCase();
    return culturalEvents.filter((ev) => {
      if (selectedDay !== "ALL" && ev.dateIso !== selectedDay) return false;
      if (
        q &&
        !ev.eventName.toLowerCase().includes(q) &&
        !ev.category.toLowerCase().includes(q) &&
        !(ev.venue || "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [scheduleType, culturalEvents, selectedDay, search]);

  const aimlCalendarDays = useMemo(
    () =>
      SPOURAL_27_CALENDAR_DAYS.filter((day) =>
        fixtures.some((f) => f.scheduledDate === day.date)
      ),
    [fixtures]
  );

  function cycleDay(dir: -1 | 1) {
    const dates = ["ALL", ...aimlCalendarDays.map((d) => d.date)];
    const idx = dates.indexOf(selectedDay);
    setSelectedDay(dates[(idx + dir + dates.length) % dates.length]);
  }

  const dayLabel =
    selectedDay === "ALL"
      ? "All AIML Match Days"
      : aimlCalendarDays.find((d) => d.date === selectedDay)?.fullLabel ||
        selectedDay;

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="orange" className="mb-2">
          MAIDAN SPORTS CLUB • CSPIT-AIML SCHEDULE
        </Badge>
        <h1 className="font-display text-4xl font-extrabold uppercase text-white">
          AIML Fixtures &amp; Timetable
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          {fixtures.length} Confirmed AIML Fixtures •{" "}
          {uniqueSports.length} Participating Sports •{" "}
          {conditionalCount} Conditional QF Nodes (on{" "}
          <Link href="/spoural/aiml" className="text-[#FF7A47] underline">
            AIML Tracker
          </Link>
          ) • {culturalEvents.length} Verified AIML Cultural Events
        </p>
      </div>

      {/* Schedule Type Filter: All Events | Sports | Cultural Events */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-zinc-800 bg-[#111116] p-1">
          {[
            {
              id: "ALL" as const,
              label: `All Events (${fixtures.length + culturalEvents.length})`,
            },
            { id: "SPORTS" as const, label: `Sports (${fixtures.length})` },
            {
              id: "CULTURAL" as const,
              label: `Cultural Events (${culturalEvents.length})`,
            },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setScheduleType(item.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                scheduleType === item.id
                  ? item.id === "CULTURAL"
                    ? "bg-purple-500 text-white"
                    : "bg-[#FF5A1F] text-zinc-950"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Style Switcher */}
        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-zinc-800 bg-[#111116] p-1.5">
        {VIEW_STYLES.map((vs) => {
          const Icon = vs.icon;
          const active = styleMode === vs.id;
          return (
            <button
              key={vs.id}
              onClick={() => setStyleMode(vs.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
                active
                  ? "bg-[#FF5A1F] text-zinc-950"
                  : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {vs.label}
            </button>
          );
        })}
        </div>
      </div>

      {/* Day Selector */}
      <div className="rounded-2xl border border-zinc-800 bg-[#101015] p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase text-zinc-400">
            Select Event Date
          </span>
          <div className="flex gap-1">
            <button
              onClick={() => cycleDay(-1)}
              className="rounded-lg border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-300 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => cycleDay(1)}
              className="rounded-lg border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-300 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedDay("ALL")}
            className={`shrink-0 rounded-xl border px-3 py-2 text-left cursor-pointer ${
              selectedDay === "ALL"
                ? "border-[#FF5A1F] bg-[#FF5A1F]/15 text-white"
                : "border-zinc-800 bg-[#14141B] text-zinc-400"
            }`}
          >
            <div className="text-xs font-bold">ALL DAYS</div>
            <div className="text-[10px] text-[#FF7A47]">
              {fixtures.length} entries
            </div>
          </button>
          {aimlCalendarDays.map((day) => {
            const count = fixtures.filter(
              (f) => f.scheduledDate === day.date
            ).length;
            return (
              <button
                key={day.date}
                onClick={() => setSelectedDay(day.date)}
                className={`shrink-0 rounded-xl border px-3 py-2 text-left min-w-[82px] cursor-pointer ${
                  selectedDay === day.date
                    ? "border-[#FF5A1F] bg-[#FF5A1F]/15 text-white"
                    : "border-zinc-800 bg-[#14141B] text-zinc-400"
                }`}
              >
                <div className="text-xs font-bold">{day.shortLabel}</div>
                <div className="text-[10px] text-[#FF7A47]">
                  {count} matches
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative md:col-span-2">
          <Search className="h-4 w-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search event, sport, venue..."
            className="pl-9"
          />
        </div>
        <Select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="ALL">All Categories</option>
          <option value="BOYS">Boys&apos; Events</option>
          <option value="GIRLS">Girls&apos; Events</option>
          <option value="FACULTY">Faculty Events</option>
          <option value="MIXED">Mixed Events</option>
        </Select>
        <Select value={sport} onChange={(e) => setSport(e.target.value)}>
          <option value="ALL">All Sports</option>
          {uniqueSports.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : filtered.length === 0 && filteredCultural.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-6 w-6 text-zinc-400" />}
          title={
            selectedDay === "2027-01-11"
              ? "11 January 2027 — No Sports Matches Scheduled"
              : "No Fixtures Match Your Filters"
          }
          description="11/01 has no sports matches in the official schedule (Cultural Day 1 begins 11 Jan). Try another date or reset filters."
        />
      ) : (
        <div className="space-y-8">
          {filtered.length > 0 && (
            <FixtureTimetableViews
              styleMode={styleMode}
              fixtures={filtered}
              selectedDayLabel={dayLabel}
              allowStudio={false}
              canManage={false}
              isDbMode={false}
              sortKey={sortKey}
              sortAsc={sortAsc}
              onToggleSort={(k) => {
                if (sortKey === k) setSortAsc((v) => !v);
                else {
                  setSortKey(k);
                  setSortAsc(true);
                }
              }}
              onOpenDetails={(f) => setDetail(f)}
              onOpenEdit={() => {}}
              onDeleteFixture={() => {}}
              buildStudioFixtureUrl={() => "/signin"}
              dailyStudioPosterUrl="/signin"
              completeScheduleStudioUrl="/signin"
            />
          )}

          {filteredCultural.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-extrabold uppercase text-purple-300 flex items-center gap-2">
                  <Music className="h-5 w-5" />
                  Cultural Events ({filteredCultural.length})
                </h2>
                <Link
                  href="/spoural/cultural"
                  className="text-xs font-semibold text-purple-300 hover:text-white"
                >
                  Open Cultural Schedule →
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredCultural.map((ev) => (
                  <Card
                    key={ev.id}
                    className="p-4 border-purple-500/30 bg-purple-500/5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge className="bg-purple-500/15 text-purple-300 border-purple-500/30">
                        {ev.category}
                      </Badge>
                      <span className="text-[11px] text-zinc-400">
                        {ev.dayRaw || ev.dateIso || ev.dateRaw}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white">
                      {ev.eventName}
                    </h3>
                    <div className="text-xs text-zinc-300">
                      {ev.startTimeRaw} • {ev.venue || "Venue TBA"}
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <DetailSheet
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail?.eventName || ""}
        subtitle={
          detail
            ? `${detail.sport} • ${detail.categoryDetail || detail.category}`
            : undefined
        }
      >
        {detail && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InfoTile
                label="Matchup"
                value={`${detail.teamA || "TBD"} vs ${detail.teamB || "TBD"}`}
                accent
              />
              <InfoTile
                label="Date"
                value={detail.dateRaw || detail.scheduledDate || "Date TBA"}
              />
              <InfoTile label="Venue" value={detail.venue} />
              <InfoTile
                label="Stage"
                value={`${detail.stageLabel} (${detail.stageCode})`}
              />
              <InfoTile
                label="Timings"
                value={`Report ${detail.reportingTime} • Start ${detail.matchStartTime}`}
              />
              <InfoTile
                label="Status / Score"
                value={
                  detail.scoreSummary
                    ? `${detail.status} — ${detail.scoreSummary}`
                    : detail.status
                }
              />
            </div>
            <div className="flex justify-end">
              <Link href={`/spoural/matches/${encodeURIComponent(detail.id)}`}>
                <Button size="sm">Open Full Match Page &amp; Scoreboard</Button>
              </Link>
            </div>
          </div>
        )}
      </DetailSheet>
    </div>
  );
}
