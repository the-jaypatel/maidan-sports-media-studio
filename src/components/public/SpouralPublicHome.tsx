"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Film,
  Image as ImageIcon,
  MapPin,
  Medal,
  Megaphone,
  Radio,
  Trophy,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  InfoTile,
  Skeleton,
} from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";
import type {
  Fixture,
  MediaItem,
  SpouralAnnouncement,
  SpouralHallOfFameEntry,
  SpouralStanding,
} from "@/types";

export interface PublicSpouralData {
  fixtures: Fixture[];
  standings: SpouralStanding[];
  hallOfFame: SpouralHallOfFameEntry[];
  announcements: SpouralAnnouncement[];
  media: MediaItem[];
}

export function SpouralPublicHome() {
  const [data, setData] = useState<PublicSpouralData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/public/spoural", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setData(d);
      })
      .finally(() => setLoading(false));
  }, []);

  const countdownText = useMemo(() => {
    const start = new Date("2026-12-29T09:30:00+05:30").getTime();
    const end = new Date("2027-01-11T18:00:00+05:30").getTime();
    const now = Date.now();
    if (now < start) {
      const days = Math.ceil((start - now) / (1000 * 60 * 60 * 24));
      return `${days} Day${days === 1 ? "" : "s"} to Kickoff`;
    }
    if (now <= end) return "Festival Live Now";
    return "Festival Concluded";
  }, []);

  const fixtures = data?.fixtures || [];
  const liveMatches = fixtures.filter((f) => f.status === "LIVE");
  const upcomingMatches = fixtures.filter((f) => f.status === "SCHEDULED");
  const completedMatches = fixtures.filter((f) => f.status === "COMPLETED");
  const standings = data?.standings || [];
  const hallOfFame = data?.hallOfFame || [];
  const announcements = data?.announcements || [];
  const media = data?.media || [];

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-[#0D0D12] p-6 sm:p-10 lg:p-14 shadow-2xl">
        <img
          src="/studio-assets/stadium-floodlights.jpg"
          alt="SPOURAL'27 Stadium"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09090B] via-[#09090B]/90 to-[#09090B]/60" />

        <div className="relative z-10 max-w-3xl space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="orange">
              MAIDAN SPORTS CLUB • AIML DEPARTMENT
            </Badge>
            <Badge variant="warning">{countdownText}</Badge>
          </div>
          <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight text-white leading-[0.92]">
            SPOURAL&apos;27
            <span className="block text-[#FF5A1F]">
              SPORTS &amp; CULTURAL FEST
            </span>
          </h1>
          <p className="text-sm sm:text-base text-zinc-300 max-w-2xl leading-relaxed">
            Follow every match from 29 December 2026 to 11 January 2027 — explore live scores, daily schedules across 36 official sports events, verified standings, champions, and curated highlights.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link href="/spoural/fixtures">
              <Button size="lg">
                <CalendarDays className="h-4 w-4" />
                Explore Fixtures
              </Button>
            </Link>
            <Link href="/spoural/live">
              <Button size="lg" variant="secondary">
                <Radio className="h-4 w-4 text-[#FF5A1F]" />
                Live Centre
              </Button>
            </Link>
            <Link href="/spoural/media">
              <Button size="lg" variant="outline">
                <ImageIcon className="h-4 w-4" />
                Media Wall
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <InfoTile label="Festival Window" value="29 Dec – 11 Jan" accent />
        <InfoTile label="Scheduled Entries" value={fixtures.length || 55} />
        <InfoTile label="Live Matches" value={liveMatches.length} />
        <InfoTile label="Published Media" value={media.length} />
      </section>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : (
        <>
          {/* Live Centre Preview & Featured / Upcoming Fixtures */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-3xl font-extrabold uppercase text-white">
                  {liveMatches.length > 0
                    ? "Live & Featured Matches"
                    : "Upcoming Fixtures"}
                </h2>
                <Link
                  href="/spoural/fixtures"
                  className="text-xs font-semibold text-[#FF7A47] hover:underline flex items-center gap-1"
                >
                  All Fixtures <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="space-y-3">
                {[...liveMatches, ...upcomingMatches].slice(0, 4).map((f) => (
                  <Card key={f.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="orange">{f.sport}</Badge>
                        <Badge variant="muted">
                          {f.categoryDetail || f.category}
                        </Badge>
                        <Badge variant="warning">
                          {f.stageLabel} ({f.stageCode})
                        </Badge>
                      </div>
                      <h3 className="font-display text-xl font-bold uppercase text-white">
                        {f.eventName}
                      </h3>
                      <div className="text-xs text-zinc-400 flex flex-wrap items-center gap-3">
                        <span>{f.scheduledDate}</span>
                        <span>{f.matchStartTime}</span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#FF5A1F]" />
                          {f.venue}
                        </span>
                      </div>
                    </div>
                    <Badge variant={f.status === "LIVE" ? "orange" : "default"}>
                      {f.status}
                    </Badge>
                  </Card>
                ))}
              </div>
            </div>

            {/* Latest Announcements */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-3xl font-extrabold uppercase text-white">
                  Announcements
                </h2>
                <Link
                  href="/spoural/announcements"
                  className="text-xs font-semibold text-[#FF7A47] hover:underline flex items-center gap-1"
                >
                  View All <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {announcements.length === 0 ? (
                <EmptyState
                  icon={<Megaphone className="h-5 w-5 text-zinc-400" />}
                  title="No Announcements Yet"
                  description="Official match updates and schedule notices will appear here."
                />
              ) : (
                <div className="space-y-3">
                  {announcements.slice(0, 3).map((a) => (
                    <Card key={a.id} className="p-4 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Badge variant="orange">
                          {a.kind.replace(/_/g, " ")}
                        </Badge>
                        <span className="text-[11px] text-zinc-500">
                          {formatDate(a.createdAt)}
                        </span>
                      </div>
                      <h3 className="font-semibold text-white text-sm">
                        {a.title}
                      </h3>
                      <p className="text-xs text-zinc-400 line-clamp-2">
                        {a.body}
                      </p>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Overall Leaderboard & Latest Results */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-3xl font-extrabold uppercase text-white">
                  Leaderboard &amp; Medals
                </h2>
                <Link
                  href="/spoural/leaderboard"
                  className="text-xs font-semibold text-[#FF7A47] hover:underline flex items-center gap-1"
                >
                  Full Standings <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {standings.length === 0 ? (
                <EmptyState
                  icon={<Medal className="h-5 w-5 text-zinc-400" />}
                  title="Standings Pending"
                  description="Official points and medal tallies will appear once results are verified."
                />
              ) : (
                <Card className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-zinc-800 bg-[#14141B] text-[10px] uppercase text-zinc-400">
                        <th className="py-2.5 px-3">#</th>
                        <th className="py-2.5 px-3">Team</th>
                        <th className="py-2.5 px-3 text-amber-300">G</th>
                        <th className="py-2.5 px-3">S</th>
                        <th className="py-2.5 px-3">B</th>
                        <th className="py-2.5 px-3 text-[#FF7A47]">Pts</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/70">
                      {standings.slice(0, 5).map((s, idx) => (
                        <tr key={s.id}>
                          <td className="py-2.5 px-3 font-bold text-[#FF7A47]">
                            {idx + 1}
                          </td>
                          <td className="py-2.5 px-3 font-semibold text-white">
                            {s.teamName}
                          </td>
                          <td className="py-2.5 px-3 font-bold text-amber-300">
                            {s.gold}
                          </td>
                          <td className="py-2.5 px-3">{s.silver}</td>
                          <td className="py-2.5 px-3">{s.bronze}</td>
                          <td className="py-2.5 px-3 font-bold text-white">
                            {s.totalPoints}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Card>
              )}
            </div>

            {/* Latest Results & Hall of Fame */}
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-3xl font-extrabold uppercase text-white">
                  Results &amp; Champions
                </h2>
                <Link
                  href="/spoural/results"
                  className="text-xs font-semibold text-[#FF7A47] hover:underline flex items-center gap-1"
                >
                  All Results <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {completedMatches.length === 0 && hallOfFame.length === 0 ? (
                <EmptyState
                  icon={<Trophy className="h-5 w-5 text-zinc-400" />}
                  title="Results Coming Soon"
                  description="Verified match results and tournament champions will appear here as events conclude."
                />
              ) : (
                <div className="space-y-3">
                  {completedMatches.slice(0, 2).map((f) => (
                    <Card key={f.id} className="p-4 flex items-center justify-between">
                      <div>
                        <Badge variant="success" className="mb-1">
                          COMPLETED
                        </Badge>
                        <div className="font-semibold text-white">
                          {f.eventName}
                        </div>
                        <div className="text-xs text-zinc-400">
                          {f.teamA || "TBD"} vs {f.teamB || "TBD"}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-emerald-400 text-sm">
                          {f.scoreSummary || "Final"}
                        </div>
                        {f.winner && (
                          <div className="text-[11px] text-amber-300">
                            Winner: {f.winner}
                          </div>
                        )}
                      </div>
                    </Card>
                  ))}
                  {hallOfFame.slice(0, 2).map((h) => (
                    <Card key={h.id} className="p-4 flex items-center justify-between">
                      <div>
                        <Badge variant="warning" className="mb-1">
                          {h.placement.replace(/_/g, " ")}
                        </Badge>
                        <div className="font-semibold text-white">
                          {h.winnerName}
                        </div>
                        <div className="text-xs text-zinc-400">{h.title}</div>
                      </div>
                      <Badge variant="orange">{h.sport}</Badge>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Published Photo & Video Highlights */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-3xl font-extrabold uppercase text-white">
                Published Media Highlights
              </h2>
              <Link
                href="/spoural/media"
                className="text-xs font-semibold text-[#FF7A47] hover:underline flex items-center gap-1"
              >
                Open Media Wall <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {media.length === 0 ? (
              <EmptyState
                icon={<ImageIcon className="h-5 w-5 text-zinc-400" />}
                title="Media Wall Curating"
                description="Official match photography and highlight reels will appear here once approved and published by MAIDAN administrators."
              />
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {media.slice(0, 8).map((m) => (
                  <Link
                    key={m.id}
                    href="/spoural/media"
                    className="group relative aspect-square rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950"
                  >
                    {m.type === "VIDEO" ? (
                      <div className="h-full w-full flex items-center justify-center">
                        <Film className="h-8 w-8 text-[#FF5A1F]" />
                      </div>
                    ) : (
                      <img
                        src={m.thumbnailUrl}
                        alt={m.title}
                        loading="lazy"
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                      />
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 p-2.5">
                      <div className="text-xs font-semibold text-white truncate">
                        {m.title}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
