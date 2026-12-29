"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ExternalLink,
  Medal,
  Radio,
  RefreshCw,
} from "lucide-react";
import {
  Badge,
  Card,
  EmptyState,
  InfoTile,
  Select,
  Skeleton,
} from "@/components/ui/primitives";
import type {
  OfficialLeaderboardSnapshot,
  OfficialStandingRow,
} from "@/lib/official-spoural-sync";
import { useLeaderboardRealtime } from "@/lib/use-spoural-realtime";

type BoardTab = "OVERALL" | "SPORT_WISE";

export default function PublicLeaderboardPage() {
  const [snapshot, setSnapshot] = useState<OfficialLeaderboardSnapshot | null>(
    null
  );
  const [tab, setTab] = useState<BoardTab>("OVERALL");
  const [selectedSport, setSelectedSport] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [justUpdated, setJustUpdated] = useState(false);
  const lastHashRef = useRef<string>("");

  const fetchLatest = async () => {
    const r = await fetch("/api/spoural/official-leaderboard", {
      cache: "no-store",
    });
    if (!r.ok) return;
    const d = (await r.json()) as OfficialLeaderboardSnapshot;
    if (lastHashRef.current && d.snapshotHash !== lastHashRef.current) {
      setJustUpdated(true);
      setTimeout(() => setJustUpdated(false), 2500);
    }
    lastHashRef.current = d.snapshotHash;
    setSnapshot(d);
    if (!selectedSport && d.competitions?.length) {
      setSelectedSport(d.competitions[0].name);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLatest().finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLeaderboardRealtime(
    (next) => {
      if (lastHashRef.current && next.snapshotHash !== lastHashRef.current) {
        setJustUpdated(true);
        setTimeout(() => setJustUpdated(false), 2500);
      }
      lastHashRef.current = next.snapshotHash;
      setSnapshot(next);
      setLoading(false);
    },
    fetchLatest
  );

  const activeCompetition =
    snapshot?.competitions?.find((c) => c.name === selectedSport) ||
    snapshot?.competitions?.[0] ||
    null;

  const rows: OfficialStandingRow[] =
    tab === "OVERALL"
      ? snapshot?.overall ?? []
      : activeCompetition?.rows ?? [];

  const badgeLabel =
    snapshot?.syncBadge === "LIVE"
      ? "LIVE"
      : snapshot?.syncBadge === "SYNCING"
        ? "SYNCING"
        : snapshot?.syncBadge === "STALE_DATA"
          ? "STALE DATA"
          : "CONNECTION DELAYED";

  const badgeVariant =
    badgeLabel === "LIVE"
      ? "success"
      : badgeLabel === "SYNCING"
        ? "orange"
        : badgeLabel === "STALE DATA"
          ? "warning"
          : "danger";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Badge variant="orange" className="mb-2">
            OFFICIAL SPOURAL.IN STANDINGS • REAL-TIME SYNC
          </Badge>
          <h1 className="font-display text-4xl font-extrabold uppercase text-white">
            University Leaderboard
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Official department standings &amp; match points synchronized from{" "}
            <span className="text-zinc-200 font-semibold">spoural.in</span>{" "}
            (Win: {snapshot?.pointsRule.win ?? 2} pts • Draw:{" "}
            {snapshot?.pointsRule.draw ?? 1} pt • Loss:{" "}
            {snapshot?.pointsRule.loss ?? 0} pts).
          </p>
        </div>

        {snapshot && (
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <Badge variant={badgeVariant}>
              {badgeLabel === "LIVE" ? (
                <Radio className="h-3 w-3 animate-pulse" />
              ) : badgeLabel === "SYNCING" ? (
                <RefreshCw className="h-3 w-3 animate-spin" />
              ) : (
                <AlertTriangle className="h-3 w-3" />
              )}
              {badgeLabel}
            </Badge>
            <a
              href={snapshot.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-zinc-400 hover:text-white"
            >
              spoural.in <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}
      </div>

      {/* Sync Timestamp Strip */}
      {snapshot && (
        <div
          className={`rounded-xl border px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs transition-colors duration-500 ${
            justUpdated
              ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-200"
              : "border-zinc-800 bg-[#101016] text-zinc-400"
          }`}
        >
          <span className="flex items-center gap-1.5">
            <RefreshCw className="h-3.5 w-3.5 text-[#FF5A1F]" />
            LAST SYNC:{" "}
            <strong className="text-zinc-100">
              {snapshot.lastSuccessAt
                ? new Date(snapshot.lastSuccessAt).toLocaleString()
                : "Pending"}
            </strong>
          </span>
          {snapshot.isStale && snapshot.lastError ? (
            <span className="text-amber-300">
              Cached snapshot shown ({snapshot.lastError})
            </span>
          ) : (
            <span className="text-zinc-500">
              Adaptive sync every {snapshot.pollIntervalSeconds}s
            </span>
          )}
        </div>
      )}

      {/* AIML Department Performance Spotlight */}
      {!loading && snapshot && (
        <Card
          className={`p-5 sm:p-6 border-[#FF5A1F]/40 bg-gradient-to-br from-[#19110D] via-[#111116] to-[#0B0C10] transition-all duration-500 ${
            justUpdated ? "ring-2 ring-emerald-400/50" : ""
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <Badge variant="orange" className="mb-1.5">
                MAIDAN SPORTS CLUB • AIML-CSPIT / CSPIT-AIML
              </Badge>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-white">
                AIML Department Performance
              </h2>
            </div>
            {snapshot.aimlOverall && (
              <Badge variant="warning" className="text-sm px-3 py-1">
                Overall Rank #{snapshot.aimlOverall.rank}
              </Badge>
            )}
          </div>

          {snapshot.aimlFound && snapshot.aimlOverall ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                <InfoTile
                  label="University Rank"
                  value={`#${snapshot.aimlOverall.rank}`}
                  accent
                />
                <InfoTile
                  label="Total Points"
                  value={snapshot.aimlOverall.points}
                />
                <InfoTile label="Played" value={snapshot.aimlOverall.played} />
                <InfoTile label="Wins" value={snapshot.aimlAnalytics.wins} />
                <InfoTile
                  label="Losses"
                  value={snapshot.aimlAnalytics.losses}
                />
                <InfoTile label="Draws" value={snapshot.aimlAnalytics.draws} />
                <InfoTile
                  label="Live / Upcoming"
                  value={`${snapshot.aimlAnalytics.liveCount} / ${snapshot.aimlAnalytics.upcomingCount}`}
                />
              </div>
              {snapshot.aimlAnalytics.lastUpdatedScore && (
                <div className="text-xs text-emerald-300 font-medium">
                  Latest AIML Score:{" "}
                  <span className="text-white">
                    {snapshot.aimlAnalytics.lastUpdatedScore}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-zinc-800 bg-[#0C0C10] p-4 text-xs text-zinc-400">
              No AIML standings row found yet from spoural.in. Standings will
              populate automatically when official data is available.
            </div>
          )}
        </Card>
      )}

      {/* Category Tabs + Sport Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab("OVERALL")}
            className={`rounded-full px-4 py-2 text-xs font-bold cursor-pointer ${
              tab === "OVERALL"
                ? "bg-[#FF5A1F] text-zinc-950"
                : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white"
            }`}
          >
            Overall University ({snapshot?.overall.length ?? 0})
          </button>
          <button
            onClick={() => setTab("SPORT_WISE")}
            className={`rounded-full px-4 py-2 text-xs font-bold cursor-pointer ${
              tab === "SPORT_WISE"
                ? "bg-[#FF5A1F] text-zinc-950"
                : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white"
            }`}
          >
            Sport-Wise Standings ({snapshot?.competitions.length ?? 0})
          </button>
        </div>

        {tab === "SPORT_WISE" && snapshot && snapshot.competitions.length > 0 && (
          <Select
            value={selectedSport}
            onChange={(e) => setSelectedSport(e.target.value)}
            className="sm:w-72"
          >
            {snapshot.competitions.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </Select>
        )}
      </div>

      {/* University-Wide Leaderboard Table */}
      {loading ? (
        <Skeleton className="h-56 rounded-2xl" />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<Medal className="h-6 w-6 text-zinc-400" />}
          title="No Official Standings Available"
          description="MAIDAN synchronizes directly with https://spoural.in/api/standings and updates automatically."
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[640px]">
            <thead>
              <tr className="border-b border-zinc-800 bg-[#14141B] text-[10px] uppercase text-zinc-400">
                <th className="py-3 px-4">Rank</th>
                <th className="py-3 px-4">Department / Institute</th>
                <th className="py-3 px-4">Played</th>
                <th className="py-3 px-4 text-emerald-400">Won</th>
                <th className="py-3 px-4">Drawn</th>
                <th className="py-3 px-4 text-rose-400">Lost</th>
                <th className="py-3 px-4">Diff</th>
                <th className="py-3 px-4 text-[#FF7A47]">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {rows.map((r) => (
                <tr
                  key={`${r.rank}-${r.institute}`}
                  className={`transition-colors duration-300 ${
                    r.isAiml
                      ? "bg-[#FF5A1F]/15 border-l-4 border-l-[#FF5A1F]"
                      : "hover:bg-zinc-900/40"
                  }`}
                >
                  <td className="py-3 px-4 font-bold text-[#FF7A47]">
                    #{r.rank}
                    {r.rankDelta ? (
                      <span
                        className={`ml-1.5 text-[10px] ${
                          r.rankDelta > 0 ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {r.rankDelta > 0 ? `▲${r.rankDelta}` : `▼${Math.abs(r.rankDelta)}`}
                      </span>
                    ) : null}
                  </td>
                  <td className="py-3 px-4 font-semibold text-white">
                    <div className="flex items-center gap-2">
                      <span>{r.institute}</span>
                      {r.isAiml && (
                        <Badge variant="orange" className="text-[10px]">
                          MAIDAN • AIML
                        </Badge>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4">{r.played}</td>
                  <td className="py-3 px-4 font-bold text-emerald-400">
                    {r.won}
                  </td>
                  <td className="py-3 px-4">{r.drawn}</td>
                  <td className="py-3 px-4 text-rose-300">{r.lost}</td>
                  <td className="py-3 px-4 text-zinc-400">{r.diff}</td>
                  <td className="py-3 px-4 font-extrabold text-white">
                    {r.points}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
