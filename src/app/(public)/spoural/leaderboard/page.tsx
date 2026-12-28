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
  Skeleton,
} from "@/components/ui/primitives";
import type {
  OfficialLeaderboardSnapshot,
  OfficialStandingRow,
} from "@/lib/official-spoural-sync";

type BoardTab = "OVERALL" | "SPORTS" | "CULTURAL";

export default function PublicLeaderboardPage() {
  const [snapshot, setSnapshot] = useState<OfficialLeaderboardSnapshot | null>(
    null
  );
  const [tab, setTab] = useState<BoardTab>("OVERALL");
  const [loading, setLoading] = useState(true);
  const [justUpdated, setJustUpdated] = useState(false);
  const lastHashRef = useRef<string>("");

  useEffect(() => {
    let active = true;

    // Initial HTTP fetch for immediate first paint
    fetch("/api/spoural/official-leaderboard", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: OfficialLeaderboardSnapshot | null) => {
        if (active && d) {
          lastHashRef.current = d.snapshotHash;
          setSnapshot(d);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    // Subscribe to server-sent events for automatic browser updates without reloading
    const es = new EventSource("/api/spoural/official-leaderboard/stream");

    es.addEventListener("update", (ev) => {
      if (!active) return;
      try {
        const next = JSON.parse(ev.data) as OfficialLeaderboardSnapshot;
        if (lastHashRef.current && next.snapshotHash !== lastHashRef.current) {
          setJustUpdated(true);
          setTimeout(() => setJustUpdated(false), 2500);
        }
        lastHashRef.current = next.snapshotHash;
        setSnapshot(next);
        setLoading(false);
      } catch {
        // ignore malformed event
      }
    });

    es.addEventListener("status", (ev) => {
      if (!active) return;
      try {
        const next = JSON.parse(ev.data) as OfficialLeaderboardSnapshot;
        setSnapshot(next);
      } catch {
        // ignore
      }
    });

    es.onerror = () => {
      if (!active) return;
      setSnapshot((prev) =>
        prev
          ? {
              ...prev,
              syncBadge: "CONNECTION_DELAYED",
            }
          : prev
      );
    };

    return () => {
      active = false;
      es.close();
    };
  }, []);

  const rows: OfficialStandingRow[] =
    tab === "SPORTS"
      ? snapshot?.sports || []
      : tab === "CULTURAL"
      ? snapshot?.cultural || []
      : snapshot?.overall || [];

  const emptyMessage =
    tab === "SPORTS"
      ? snapshot?.sportsEmptyMessage
      : tab === "CULTURAL"
      ? snapshot?.culturalEmptyMessage
      : snapshot?.sportsEmptyMessage || snapshot?.culturalEmptyMessage;

  const badgeLabel =
    snapshot?.syncBadge === "SYNCING"
      ? "SYNCING"
      : snapshot?.syncBadge === "CONNECTION_DELAYED"
      ? "CONNECTION DELAYED"
      : snapshot?.syncBadge === "STALE_DATA" || snapshot?.isStale
      ? "STALE DATA"
      : "LIVE";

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
            OFFICIAL UNIVERSITY STANDINGS • 30S CHANGE DETECTION + SSE PUSH
          </Badge>
          <h1 className="font-display text-4xl font-extrabold uppercase text-white">
            Leaderboard &amp; Medal Tally
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Automatically pushed from the official SPOURAL leaderboard to connected browsers without page reload.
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
              Official Source <ExternalLink className="h-3 w-3" />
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
            LAST UPDATED:{" "}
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
              Checking official source every {snapshot.pollIntervalSeconds}s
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
                MAIDAN SPORTS CLUB • AIML DEPARTMENT
              </Badge>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-white">
                AIML Department Performance
              </h2>
            </div>
            {snapshot.aimlOverall && (
              <Badge variant="warning" className="text-sm px-3 py-1">
                Rank #{snapshot.aimlOverall.rank}
              </Badge>
            )}
          </div>

          {snapshot.aimlFound && snapshot.aimlOverall ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2.5">
              <InfoTile
                label="University Rank"
                value={`#${snapshot.aimlOverall.rank}`}
                accent
              />
              <InfoTile
                label="Total Points"
                value={snapshot.aimlOverall.points}
              />
              <InfoTile label="Gold" value={snapshot.aimlOverall.gold} />
              <InfoTile label="Silver" value={snapshot.aimlOverall.silver} />
              <InfoTile label="Bronze" value={snapshot.aimlOverall.bronze} />
              <InfoTile
                label="Sports Pts"
                value={snapshot.aimlSports?.points ?? 0}
              />
              <InfoTile
                label="Cultural Pts"
                value={snapshot.aimlCultural?.points ?? 0}
              />
            </div>
          ) : (
            <div className="rounded-xl border border-zinc-800 bg-[#0C0C10] p-4 text-xs text-zinc-400">
              {snapshot.totalRecords === 0
                ? 'Official standings have not been published yet on spoural.charusat.edu.in/leaderboard.php (currently showing: "No sports results yet" and "No cultural results yet"). AIML performance metrics will populate automatically as soon as official standings are published.'
                : "AIML is not listed as a separate row in the current official institute standings table. MAIDAN will highlight AIML automatically if a matching AIML department entry appears."}
            </div>
          )}
        </Card>
      )}

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            {
              id: "OVERALL" as const,
              label: `Overall (${snapshot?.overall.length ?? 0})`,
            },
            {
              id: "SPORTS" as const,
              label: `Sports Championship (${snapshot?.sports.length ?? 0})`,
            },
            {
              id: "CULTURAL" as const,
              label: `Cultural Championship (${snapshot?.cultural.length ?? 0})`,
            },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-full px-4 py-2 text-xs font-bold cursor-pointer ${
              tab === t.id
                ? "bg-[#FF5A1F] text-zinc-950"
                : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* University-Wide Leaderboard Table */}
      {loading ? (
        <Skeleton className="h-56 rounded-2xl" />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<Medal className="h-6 w-6 text-zinc-400" />}
          title={emptyMessage || "No Official Standings Published Yet"}
          description="Our server checks spoural.charusat.edu.in/leaderboard.php every 30 seconds and pushes updates here automatically."
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[600px]">
            <thead>
              <tr className="border-b border-zinc-800 bg-[#14141B] text-[10px] uppercase text-zinc-400">
                <th className="py-3 px-4">Rank</th>
                <th className="py-3 px-4">Department / Institute</th>
                <th className="py-3 px-4 text-amber-300">Gold</th>
                <th className="py-3 px-4">Silver</th>
                <th className="py-3 px-4">Bronze</th>
                <th className="py-3 px-4 text-[#FF7A47]">Total Points</th>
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
                  <td className="py-3 px-4 font-bold text-amber-300">
                    {r.gold}
                  </td>
                  <td className="py-3 px-4">{r.silver}</td>
                  <td className="py-3 px-4">{r.bronze}</td>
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
