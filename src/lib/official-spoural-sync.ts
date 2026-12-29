import { createHash } from "crypto";
import { EventEmitter } from "events";
import type { Fixture } from "@/types";
import { createSupabaseAdminClient } from "./supabase/server";

export const OFFICIAL_SPOURAL_BASE_URL = "https://spoural.in";
export const OFFICIAL_SPOURAL_HOME_API = "https://spoural.in/api/home";
export const OFFICIAL_SPOURAL_STANDINGS_API =
  "https://spoural.in/api/standings";
export const LIVE_POLL_INTERVAL_MS = 15 * 1000; // 15s when live matches exist
export const QUIET_POLL_INTERVAL_MS = 60 * 1000; // 60s when quiet (matches spoural.in policy)

export interface OfficialStandingRow {
  rank: number;
  institute: string;
  played: number;
  won: number;
  lost: number;
  drawn: number;
  diff: number;
  points: number;
  isAiml: boolean;
  rankDelta?: number;
}

export interface OfficialCompetitionStanding {
  name: string;
  sport: string;
  rows: OfficialStandingRow[];
}

export interface OfficialSpouralMatch {
  id: string;
  name: string;
  sport: string;
  competition: string;
  stageLabel: string;
  venue: string;
  startTime: string;
  teamA: string;
  teamB: string;
  status: "live" | "soon" | "finished" | string;
  headline: string;
  scoreA: string;
  scoreB: string;
  winner: "A" | "B" | "draw" | "";
  resultText: string;
  isAiml: boolean;
}

export type SyncStatusBadge =
  | "LIVE"
  | "SYNCING"
  | "CONNECTION_DELAYED"
  | "STALE_DATA";

export interface OfficialLeaderboardSnapshot {
  sourceUrl: string;
  connectionStatus: "CONNECTED" | "STALE_CACHE" | "ERROR";
  syncBadge: SyncStatusBadge;
  isStale: boolean;
  snapshotHash: string;
  pollIntervalSeconds: number;
  lastAttemptedAt: string;
  lastSuccessAt: string | null;
  lastChangedAt: string | null;
  lastError: string | null;
  pointsRule: { win: number; draw: number; loss: number };
  overall: OfficialStandingRow[];
  competitions: OfficialCompetitionStanding[];
  matches: OfficialSpouralMatch[];
  totalRecords: number;
  aimlFound: boolean;
  aimlOverall: OfficialStandingRow | null;
  aimlAnalytics: {
    totalMatches: number;
    liveCount: number;
    upcomingCount: number;
    completedCount: number;
    wins: number;
    losses: number;
    draws: number;
    lastUpdatedScore: string | null;
  };
}

declare global {
  var __maidanOfficialSpouralCache: OfficialLeaderboardSnapshot | undefined;
  var __maidanLeaderboardBus: EventEmitter | undefined;
  var __maidanSyncInFlight: Promise<OfficialLeaderboardSnapshot> | undefined;
}

export function getLeaderboardBus(): EventEmitter {
  if (!globalThis.__maidanLeaderboardBus) {
    globalThis.__maidanLeaderboardBus = new EventEmitter();
    globalThis.__maidanLeaderboardBus.setMaxListeners(200);
  }
  return globalThis.__maidanLeaderboardBus;
}

const CACHE_ASSET_NAME = "Official SPOURAL.IN Snapshot";
const CACHE_ASSET_CATEGORY = "SPOURAL_OFFICIAL_CACHE";

export function isAimlTeamName(name?: string | null): boolean {
  if (!name) return false;
  const upper = name.toUpperCase();
  return (
    upper.includes("AIML-CSPIT") ||
    upper.includes("CSPIT-AIML") ||
    upper.includes("CE+AIML") ||
    upper.includes("AIML")
  );
}

export function normalizeDepartmentName(name: string): string {
  const trimmed = name.trim();
  if (trimmed.toUpperCase() === "AIML-CSPIT") return "AIML-CSPIT (CSPIT-AIML)";
  return trimmed;
}

interface RawHomeApi {
  matches?: Array<{
    id?: string;
    name?: string;
    sport?: string;
    competition?: string;
    stage?: string;
    stageLabel?: string;
    venue?: string;
    startTime?: string;
    teamA?: string;
    teamB?: string;
    status?: string;
    headline?: string;
    scoreA?: string;
    scoreB?: string;
    winner?: string;
    resultText?: string;
  }>;
}

interface RawStandingsApi {
  points?: { win?: number; draw?: number; loss?: number };
  competitions?: Array<{
    name?: string;
    sport?: string;
    rows?: Array<{
      team?: string;
      played?: number;
      won?: number;
      lost?: number;
      drawn?: number;
      points?: number;
      diff?: number;
    }>;
  }>;
}

function titleCaseSport(s: string): string {
  if (!s) return "Other";
  return s
    .split(/[\s_-]+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
    .join(" ");
}

export function mapOfficialMatchToFixture(m: OfficialSpouralMatch): Fixture {
  const startDate = m.startTime ? new Date(m.startTime) : null;
  const isValidDate = startDate && !Number.isNaN(startDate.getTime());
  const isoDate = isValidDate ? startDate.toISOString().slice(0, 10) : "";
  const timeDisplay = isValidDate
    ? startDate.toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Kolkata",
      })
    : "Time not announced";

  const catUpper = m.competition.toUpperCase();
  const category = catUpper.includes("GIRL")
    ? "GIRLS"
    : catUpper.includes("FACULTY")
      ? "FACULTY"
      : catUpper.includes("MIX")
        ? "MIXED"
        : "BOYS";

  const status =
    m.status === "live"
      ? "LIVE"
      : m.status === "finished"
        ? "COMPLETED"
        : "SCHEDULED";

  const winnerName =
    m.winner === "A"
      ? m.teamA
      : m.winner === "B"
        ? m.teamB
        : m.winner === "draw"
          ? "Draw / Tie"
          : undefined;

  const scoreSummary =
    m.scoreA || m.scoreB
      ? `${m.scoreA} – ${m.scoreB}${m.headline ? ` (${m.headline})` : ""}`
      : m.headline || undefined;

  return {
    id: `spoural-in-${m.id}`,
    externalFixtureId: `spoural-in-${m.id}`,
    festName: "SPOURAL 2027 — Official (spoural.in)",
    eventName: m.competition || m.name,
    sport: titleCaseSport(m.sport),
    category,
    categoryDetail: m.competition,
    department: m.isAiml ? "AIML-CSPIT" : undefined,
    scheduledDate: isoDate,
    dateRaw: isoDate || undefined,
    reportingTime: "Official spoural.in",
    matchStartTime: timeDisplay,
    stageCode: m.stageLabel || "M",
    stageLabel: m.stageLabel || "Official Match",
    venue: m.venue || "CHARUSAT",
    pointsDisplay: "",
    status,
    teamA: m.teamA || undefined,
    teamB: m.teamB || undefined,
    scoreSummary,
    winner: winnerName,
    resultNotes: m.resultText || undefined,
    isConditional: false,
    aimlStatus: m.isAiml ? "confirmed_opening_fixture" : undefined,
    aimlEvidence: m.isAiml ? "Official spoural.in live feed" : undefined,
    sourceFile: "https://spoural.in/api/home",
    sourceDocument: "Official spoural.in API",
    verificationStatus: "VERIFIED",
    isUncertain: false,
    createdAt: m.startTime || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

function buildSnapshotFromApis(
  home: RawHomeApi,
  standings: RawStandingsApi,
  prevSnapshot: OfficialLeaderboardSnapshot | null
): { snapshot: OfficialLeaderboardSnapshot; changed: boolean } {
  const nowIso = new Date().toISOString();
  const pointsRule = {
    win: Number(standings.points?.win ?? 2),
    draw: Number(standings.points?.draw ?? 1),
    loss: Number(standings.points?.loss ?? 0),
  };

  const matches: OfficialSpouralMatch[] = (home.matches || []).map((m) => {
    const teamA = m.teamA || "";
    const teamB = m.teamB || "";
    return {
      id: m.id || "",
      name: m.name || "",
      sport: m.sport || "",
      competition: m.competition || "",
      stageLabel: m.stageLabel || m.stage || "Match",
      venue: m.venue || "CHARUSAT",
      startTime: m.startTime || "",
      teamA,
      teamB,
      status: m.status || "soon",
      headline: m.headline || "",
      scoreA: m.scoreA ?? "",
      scoreB: m.scoreB ?? "",
      winner: (m.winner as "A" | "B" | "draw" | "") || "",
      resultText: m.resultText || "",
      isAiml: isAimlTeamName(teamA) || isAimlTeamName(teamB),
    };
  });

  // Build sport-wise standings + aggregate overall university standings (no fabricated medals!)
  const overallMap = new Map<
    string,
    {
      institute: string;
      played: number;
      won: number;
      lost: number;
      drawn: number;
      diff: number;
      points: number;
      isAiml: boolean;
    }
  >();

  const competitions: OfficialCompetitionStanding[] = (
    standings.competitions || []
  ).map((comp) => {
    const rawRows = (comp.rows || []).map((r) => ({
      team: r.team || "Unknown",
      played: Number(r.played ?? 0),
      won: Number(r.won ?? 0),
      lost: Number(r.lost ?? 0),
      drawn: Number(r.drawn ?? 0),
      diff: Number(r.diff ?? 0),
      points: Number(r.points ?? 0),
    }));

    const sorted = [...rawRows].sort(
      (a, b) =>
        b.points - a.points ||
        b.won - a.won ||
        b.diff - a.diff ||
        a.team.localeCompare(b.team)
    );

    const rows: OfficialStandingRow[] = sorted.map((r, idx) => {
      const isAiml = isAimlTeamName(r.team);
      const key = r.team.trim().toUpperCase();
      const prev = overallMap.get(key) || {
        institute: r.team.trim(),
        played: 0,
        won: 0,
        lost: 0,
        drawn: 0,
        diff: 0,
        points: 0,
        isAiml,
      };
      prev.played += r.played;
      prev.won += r.won;
      prev.lost += r.lost;
      prev.drawn += r.drawn;
      prev.diff += r.diff;
      prev.points += r.points;
      overallMap.set(key, prev);

      return {
        rank: idx + 1,
        institute: r.team,
        played: r.played,
        won: r.won,
        lost: r.lost,
        drawn: r.drawn,
        diff: r.diff,
        points: r.points,
        isAiml,
      };
    });

    return {
      name: comp.name || "Competition",
      sport: comp.sport || "",
      rows,
    };
  });

  const prevRankMap = new Map(
    (prevSnapshot?.overall || []).map((r) => [
      r.institute.toUpperCase(),
      r.rank,
    ])
  );

  const overall: OfficialStandingRow[] = Array.from(overallMap.values())
    .sort(
      (a, b) =>
        b.points - a.points ||
        b.won - a.won ||
        b.diff - a.diff ||
        a.institute.localeCompare(b.institute)
    )
    .map((r, idx) => {
      const rank = idx + 1;
      const oldRank = prevRankMap.get(r.institute.toUpperCase());
      return {
        rank,
        ...r,
        rankDelta: oldRank !== undefined ? oldRank - rank : 0,
      };
    });

  const aimlOverall = overall.find((r) => r.isAiml) || null;
  const aimlMatches = matches.filter((m) => m.isAiml);
  const aimlFinished = aimlMatches.filter((m) => m.status === "finished");
  let wins = 0;
  let losses = 0;
  let draws = 0;
  for (const m of aimlFinished) {
    const aimlIsA = isAimlTeamName(m.teamA);
    const aimlIsB = isAimlTeamName(m.teamB);
    if (m.winner === "draw") draws++;
    else if ((m.winner === "A" && aimlIsA) || (m.winner === "B" && aimlIsB))
      wins++;
    else if (m.winner === "A" || m.winner === "B") losses++;
  }

  const latestScored =
    aimlMatches.find((m) => m.headline || m.scoreA || m.scoreB) ||
    matches.find((m) => m.headline || m.scoreA || m.scoreB) ||
    null;

  const anyLive = matches.some((m) => m.status === "live");
  const pollIntervalSeconds = anyLive
    ? LIVE_POLL_INTERVAL_MS / 1000
    : QUIET_POLL_INTERVAL_MS / 1000;

  const payloadForHash = JSON.stringify({ overall, competitions, matches });
  const snapshotHash = createHash("sha256")
    .update(payloadForHash)
    .digest("hex");
  const changed =
    !prevSnapshot || prevSnapshot.snapshotHash !== snapshotHash;

  const snapshot: OfficialLeaderboardSnapshot = {
    sourceUrl: OFFICIAL_SPOURAL_BASE_URL,
    connectionStatus: "CONNECTED",
    syncBadge: "LIVE",
    isStale: false,
    snapshotHash,
    pollIntervalSeconds,
    lastAttemptedAt: nowIso,
    lastSuccessAt: nowIso,
    lastChangedAt: changed
      ? nowIso
      : prevSnapshot?.lastChangedAt || nowIso,
    lastError: null,
    pointsRule,
    overall,
    competitions,
    matches,
    totalRecords: overall.length,
    aimlFound: Boolean(aimlOverall || aimlMatches.length > 0),
    aimlOverall,
    aimlAnalytics: {
      totalMatches: aimlMatches.length,
      liveCount: aimlMatches.filter((m) => m.status === "live").length,
      upcomingCount: aimlMatches.filter((m) => m.status === "soon").length,
      completedCount: aimlFinished.length,
      wins,
      losses,
      draws,
      lastUpdatedScore: latestScored
        ? `${latestScored.name}: ${latestScored.headline || `${latestScored.scoreA}-${latestScored.scoreB}`}`
        : null,
    },
  };

  return { snapshot, changed };
}

async function readCachedSnapshotFromDb(): Promise<OfficialLeaderboardSnapshot | null> {
  const admin = createSupabaseAdminClient();
  if (!admin) return null;

  const { data } = await admin
    .from("brand_assets")
    .select("value")
    .eq("category", CACHE_ASSET_CATEGORY)
    .eq("name", CACHE_ASSET_NAME)
    .maybeSingle();

  if (!data?.value) return null;
  try {
    return JSON.parse(data.value) as OfficialLeaderboardSnapshot;
  } catch {
    return null;
  }
}

async function writeSnapshotToDb(snapshot: OfficialLeaderboardSnapshot) {
  const admin = createSupabaseAdminClient();
  if (!admin) return;

  const serialized = JSON.stringify(snapshot);
  const { data: existing } = await admin
    .from("brand_assets")
    .select("id")
    .eq("category", CACHE_ASSET_CATEGORY)
    .eq("name", CACHE_ASSET_NAME)
    .maybeSingle();

  if (existing?.id) {
    await admin
      .from("brand_assets")
      .update({ value: serialized })
      .eq("id", existing.id);
  } else {
    await admin.from("brand_assets").insert({
      name: CACHE_ASSET_NAME,
      category: CACHE_ASSET_CATEGORY,
      value: serialized,
    });
  }
}

async function fetchAndSyncNow(): Promise<OfficialLeaderboardSnapshot> {
  const prev =
    globalThis.__maidanOfficialSpouralCache ||
    (await readCachedSnapshotFromDb());

  try {
    const [homeRes, standingsRes] = await Promise.all([
      fetch(OFFICIAL_SPOURAL_HOME_API, {
        cache: "no-store",
        headers: {
          "User-Agent": "MAIDAN-Sports-Media-Studio/1.0",
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(8000),
      }),
      fetch(OFFICIAL_SPOURAL_STANDINGS_API, {
        cache: "no-store",
        headers: {
          "User-Agent": "MAIDAN-Sports-Media-Studio/1.0",
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(8000),
      }),
    ]);

    if (!homeRes.ok || !standingsRes.ok) {
      throw new Error(
        `spoural.in API HTTP ${!homeRes.ok ? homeRes.status : standingsRes.status}`
      );
    }

    const [homeJson, standingsJson] = (await Promise.all([
      homeRes.json(),
      standingsRes.json(),
    ])) as [RawHomeApi, RawStandingsApi];

    const { snapshot, changed } = buildSnapshotFromApis(
      homeJson,
      standingsJson,
      prev
    );

    globalThis.__maidanOfficialSpouralCache = snapshot;

    if (changed) {
      await writeSnapshotToDb(snapshot);
      getLeaderboardBus().emit("update", snapshot);
      const admin = createSupabaseAdminClient();
      if (admin) {
        const ch = admin.channel("spoural-official-leaderboard");
        ch.send({
          type: "broadcast",
          event: "update",
          payload: snapshot,
        }).finally(() => {
          admin.removeChannel(ch).catch(() => {});
        });
      }
    } else {
      getLeaderboardBus().emit("heartbeat", snapshot);
    }

    return snapshot;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to reach spoural.in";
    const nowIso = new Date().toISOString();

    if (prev) {
      const stale: OfficialLeaderboardSnapshot = {
        ...prev,
        connectionStatus: "STALE_CACHE",
        syncBadge: "STALE_DATA",
        isStale: true,
        lastAttemptedAt: nowIso,
        lastError: message,
      };
      globalThis.__maidanOfficialSpouralCache = stale;
      return stale;
    }

    const emptyErr: OfficialLeaderboardSnapshot = {
      sourceUrl: OFFICIAL_SPOURAL_BASE_URL,
      connectionStatus: "ERROR",
      syncBadge: "CONNECTION_DELAYED",
      isStale: true,
      snapshotHash: "",
      pollIntervalSeconds: QUIET_POLL_INTERVAL_MS / 1000,
      lastAttemptedAt: nowIso,
      lastSuccessAt: null,
      lastChangedAt: null,
      lastError: message,
      pointsRule: { win: 2, draw: 1, loss: 0 },
      overall: [],
      competitions: [],
      matches: [],
      totalRecords: 0,
      aimlFound: false,
      aimlOverall: null,
      aimlAnalytics: {
        totalMatches: 0,
        liveCount: 0,
        upcomingCount: 0,
        completedCount: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        lastUpdatedScore: null,
      },
    };
    return emptyErr;
  }
}

/**
 * Vercel Hobby-compatible on-request adaptive sync:
 * Uses cached snapshot when fresh (15s if any match is live, 60s when quiet),
 * and revalidates from https://spoural.in/api/home + /api/standings when stale or forced.
 */
export async function getOfficialSpouralLeaderboard(
  forceRefresh = false
): Promise<OfficialLeaderboardSnapshot> {
  const cached =
    globalThis.__maidanOfficialSpouralCache ||
    (await readCachedSnapshotFromDb());

  if (cached && !forceRefresh && cached.lastAttemptedAt) {
    const ttlMs = (cached.pollIntervalSeconds || 60) * 1000;
    const ageMs = Date.now() - new Date(cached.lastAttemptedAt).getTime();
    if (ageMs < ttlMs && !cached.isStale) {
      globalThis.__maidanOfficialSpouralCache = cached;
      return cached;
    }
  }

  if (globalThis.__maidanSyncInFlight) {
    return globalThis.__maidanSyncInFlight;
  }

  globalThis.__maidanSyncInFlight = fetchAndSyncNow().finally(() => {
    globalThis.__maidanSyncInFlight = undefined;
  });

  return globalThis.__maidanSyncInFlight;
}

export function ensureLeaderboardBackgroundPoller() {
  // No-op on Vercel Hobby serverless; adaptive TTL on-request sync handles freshness safely.
}
