import { createHash } from "crypto";
import { EventEmitter } from "events";
import { createSupabaseAdminClient } from "./supabase/server";

export const OFFICIAL_SPOURAL_LEADERBOARD_URL =
  "https://spoural.charusat.edu.in/leaderboard.php";
export const SYNC_INTERVAL_MS = 30 * 1000; // 30s polite adaptive server-side poll

export interface OfficialStandingRow {
  rank: number;
  institute: string;
  gold: number;
  silver: number;
  bronze: number;
  points: number;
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
  sports: OfficialStandingRow[];
  cultural: OfficialStandingRow[];
  overall: OfficialStandingRow[];
  totalRecords: number;
  aimlFound: boolean;
  aimlOverall: OfficialStandingRow | null;
  aimlSports: OfficialStandingRow | null;
  aimlCultural: OfficialStandingRow | null;
  sportsEmptyMessage: string | null;
  culturalEmptyMessage: string | null;
}

declare global {
  var __maidanOfficialSpouralCache: OfficialLeaderboardSnapshot | undefined;
  var __maidanLeaderboardBus: EventEmitter | undefined;
  var __maidanLeaderboardPoller: ReturnType<typeof setInterval> | undefined;
  var __maidanSyncInFlight: Promise<OfficialLeaderboardSnapshot> | undefined;
}

export function getLeaderboardBus(): EventEmitter {
  if (!globalThis.__maidanLeaderboardBus) {
    globalThis.__maidanLeaderboardBus = new EventEmitter();
    globalThis.__maidanLeaderboardBus.setMaxListeners(200);
  }
  return globalThis.__maidanLeaderboardBus;
}

const CACHE_ASSET_NAME = "Official SPOURAL Leaderboard Snapshot";
const CACHE_ASSET_CATEGORY = "SPOURAL_OFFICIAL_CACHE";

function stripHtml(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

export function isAimlDepartmentName(name: string): boolean {
  return /\baiml\b|artificial\s+intelligence/i.test(name);
}

export function parseMedalTable(tableHtml: string): {
  rows: OfficialStandingRow[];
  emptyMessage: string | null;
} {
  const tbodyMatch = tableHtml.match(/<tbody[^>]*>([\s\S]*?)<\/tbody>/i);
  const bodyHtml = tbodyMatch ? tbodyMatch[1] : tableHtml;
  const trMatches = bodyHtml.match(/<tr[^>]*>[\s\S]*?<\/tr>/gi) || [];

  const rows: OfficialStandingRow[] = [];
  let emptyMessage: string | null = null;

  for (const tr of trMatches) {
    const tdMatches = tr.match(/<td[^>]*>[\s\S]*?<\/td>/gi) || [];
    if (tdMatches.length === 1 && tdMatches[0]) {
      const msg = stripHtml(tdMatches[0]);
      if (msg) emptyMessage = msg;
      continue;
    }
    if (tdMatches.length < 6) continue;

    const rankText = stripHtml(tdMatches[0] || "").replace(/[^0-9]/g, "");
    const institute = stripHtml(tdMatches[1] || "");
    const gold =
      Number(stripHtml(tdMatches[2] || "").replace(/[^0-9-]/g, "")) || 0;
    const silver =
      Number(stripHtml(tdMatches[3] || "").replace(/[^0-9-]/g, "")) || 0;
    const bronze =
      Number(stripHtml(tdMatches[4] || "").replace(/[^0-9-]/g, "")) || 0;
    const points =
      Number(stripHtml(tdMatches[5] || "").replace(/[^0-9-]/g, "")) || 0;

    if (!institute) continue;

    rows.push({
      rank: Number(rankText) || rows.length + 1,
      institute,
      gold,
      silver,
      bronze,
      points,
      isAiml: isAimlDepartmentName(institute),
    });
  }

  return { rows, emptyMessage };
}

export function computeOverallStandings(
  sports: OfficialStandingRow[],
  cultural: OfficialStandingRow[]
): OfficialStandingRow[] {
  const map = new Map<string, OfficialStandingRow>();
  for (const row of [...sports, ...cultural]) {
    const key = row.institute.toLowerCase();
    const existing = map.get(key);
    if (!existing) {
      map.set(key, { ...row, rank: 0 });
    } else {
      existing.gold += row.gold;
      existing.silver += row.silver;
      existing.bronze += row.bronze;
      existing.points += row.points;
    }
  }

  const sorted = Array.from(map.values()).sort(
    (a, b) =>
      b.points - a.points ||
      b.gold - a.gold ||
      b.silver - a.silver ||
      b.bronze - a.bronze ||
      a.institute.localeCompare(b.institute)
  );

  // Handle ties accurately (same points & medals share rank)
  return sorted.map((r, idx) => {
    if (idx > 0) {
      const prev = sorted[idx - 1];
      if (
        prev &&
        prev.points === r.points &&
        prev.gold === r.gold &&
        prev.silver === r.silver &&
        prev.bronze === r.bronze
      ) {
        return { ...r, rank: idx };
      }
    }
    return { ...r, rank: idx + 1 };
  });
}

function computeSnapshotHash(
  sports: OfficialStandingRow[],
  cultural: OfficialStandingRow[]
): string {
  return createHash("sha256")
    .update(JSON.stringify({ sports, cultural }))
    .digest("hex")
    .slice(0, 16);
}

async function readSnapshotFromDb(): Promise<OfficialLeaderboardSnapshot | null> {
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
  const { data: existing } = await admin
    .from("brand_assets")
    .select("id")
    .eq("category", CACHE_ASSET_CATEGORY)
    .eq("name", CACHE_ASSET_NAME)
    .maybeSingle();

  const payload = {
    name: CACHE_ASSET_NAME,
    category: CACHE_ASSET_CATEGORY,
    value: JSON.stringify(snapshot),
    metadata: {
      sourceUrl: snapshot.sourceUrl,
      lastSuccessAt: snapshot.lastSuccessAt || "",
      snapshotHash: snapshot.snapshotHash,
      totalRecords: String(snapshot.totalRecords),
    },
    updated_at: new Date().toISOString(),
  };

  if (existing?.id) {
    await admin.from("brand_assets").update(payload).eq("id", existing.id);
  } else {
    await admin.from("brand_assets").insert(payload);
  }
}

export async function commitOfficialLeaderboardData(params: {
  sports: OfficialStandingRow[];
  cultural: OfficialStandingRow[];
  sportsEmptyMessage: string | null;
  culturalEmptyMessage: string | null;
  attemptIso?: string;
}): Promise<{ snapshot: OfficialLeaderboardSnapshot; changed: boolean }> {
  const attemptIso = params.attemptIso || new Date().toISOString();
  const prev = globalThis.__maidanOfficialSpouralCache;
  const overall = computeOverallStandings(params.sports, params.cultural);
  const nextHash = computeSnapshotHash(params.sports, params.cultural);
  const changed = !prev || prev.snapshotHash !== nextHash;

  const aimlSports = params.sports.find((r) => r.isAiml) ?? null;
  const aimlCultural = params.cultural.find((r) => r.isAiml) ?? null;
  const aimlOverall = overall.find((r) => r.isAiml) ?? null;

  const snapshot: OfficialLeaderboardSnapshot = {
    sourceUrl: OFFICIAL_SPOURAL_LEADERBOARD_URL,
    connectionStatus: "CONNECTED",
    syncBadge: "LIVE",
    isStale: false,
    snapshotHash: nextHash,
    pollIntervalSeconds: SYNC_INTERVAL_MS / 1000,
    lastAttemptedAt: attemptIso,
    lastSuccessAt: attemptIso,
    lastChangedAt: changed ? attemptIso : prev?.lastChangedAt || attemptIso,
    lastError: null,
    sports: params.sports,
    cultural: params.cultural,
    overall,
    totalRecords: params.sports.length + params.cultural.length,
    aimlFound: Boolean(aimlOverall || aimlSports || aimlCultural),
    aimlOverall,
    aimlSports,
    aimlCultural,
    sportsEmptyMessage: params.sportsEmptyMessage,
    culturalEmptyMessage: params.culturalEmptyMessage,
  };

  globalThis.__maidanOfficialSpouralCache = snapshot;

  if (changed) {
    await writeSnapshotToDb(snapshot);
    getLeaderboardBus().emit("update", snapshot);
    const admin = createSupabaseAdminClient();
    if (admin) {
      const channel = admin.channel("spoural-official-leaderboard");
      channel
        .send({
          type: "broadcast",
          event: "update",
          payload: snapshot,
        })
        .finally(() => {
          admin.removeChannel(channel).catch(() => {});
        });
    }
  } else {
    getLeaderboardBus().emit("heartbeat", snapshot);
  }

  return { snapshot, changed };
}

export async function getOfficialSpouralLeaderboard(
  forceRefresh = false
): Promise<OfficialLeaderboardSnapshot> {
  const now = Date.now();
  let cached = globalThis.__maidanOfficialSpouralCache;
  if (!cached) {
    const dbSnap = await readSnapshotFromDb();
    if (dbSnap) {
      cached = dbSnap;
      globalThis.__maidanOfficialSpouralCache = dbSnap;
    }
  }

  if (
    !forceRefresh &&
    cached?.lastSuccessAt &&
    now - new Date(cached.lastSuccessAt).getTime() < SYNC_INTERVAL_MS
  ) {
    return cached;
  }

  // Deduplicate concurrent upstream fetches
  if (globalThis.__maidanSyncInFlight) {
    return globalThis.__maidanSyncInFlight;
  }

  const attemptIso = new Date().toISOString();
  if (cached) {
    getLeaderboardBus().emit("status", {
      ...cached,
      syncBadge: "SYNCING" as SyncStatusBadge,
    });
  }

  globalThis.__maidanSyncInFlight = (async () => {
    try {
      const res = await fetch(OFFICIAL_SPOURAL_LEADERBOARD_URL, {
        headers: { "User-Agent": "MAIDAN-Sports-Studio/1.0" },
        signal: AbortSignal.timeout(10000),
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error(`Official site returned HTTP ${res.status}`);
      }

      const html = await res.text();
      const tables =
        html.match(
          /<table[^>]*class=["'][^"']*medal-table[^"']*["'][^>]*>[\s\S]*?<\/table>/gi
        ) || [];

      if (tables.length === 0) {
        throw new Error("Could not locate leaderboard tables on official page.");
      }

      const sportsParsed = parseMedalTable(tables[0] || "");
      const culturalParsed = tables[1]
        ? parseMedalTable(tables[1])
        : { rows: [], emptyMessage: "No cultural table found" };

      const { snapshot } = await commitOfficialLeaderboardData({
        sports: sportsParsed.rows,
        cultural: culturalParsed.rows,
        sportsEmptyMessage: sportsParsed.emptyMessage,
        culturalEmptyMessage: culturalParsed.emptyMessage,
        attemptIso,
      });

      return snapshot;
    } catch (err) {
      const errMsg =
        err instanceof Error ? err.message : "Failed to reach official source.";

      if (cached) {
        const staleSnapshot: OfficialLeaderboardSnapshot = {
          ...cached,
          connectionStatus: "STALE_CACHE",
          syncBadge: "STALE_DATA",
          isStale: true,
          lastAttemptedAt: attemptIso,
          lastError: errMsg,
        };
        globalThis.__maidanOfficialSpouralCache = staleSnapshot;
        getLeaderboardBus().emit("status", staleSnapshot);
        return staleSnapshot;
      }

      const errSnapshot: OfficialLeaderboardSnapshot = {
        sourceUrl: OFFICIAL_SPOURAL_LEADERBOARD_URL,
        connectionStatus: "ERROR",
        syncBadge: "CONNECTION_DELAYED",
        isStale: true,
        snapshotHash: "",
        pollIntervalSeconds: SYNC_INTERVAL_MS / 1000,
        lastAttemptedAt: attemptIso,
        lastSuccessAt: null,
        lastChangedAt: null,
        lastError: errMsg,
        sports: [],
        cultural: [],
        overall: [],
        totalRecords: 0,
        aimlFound: false,
        aimlOverall: null,
        aimlSports: null,
        aimlCultural: null,
        sportsEmptyMessage: null,
        culturalEmptyMessage: null,
      };
      getLeaderboardBus().emit("status", errSnapshot);
      return errSnapshot;
    } finally {
      globalThis.__maidanSyncInFlight = undefined;
    }
  })();

  return globalThis.__maidanSyncInFlight;
}

export function ensureLeaderboardBackgroundPoller() {
  if (globalThis.__maidanLeaderboardPoller) return;
  globalThis.__maidanLeaderboardPoller = setInterval(() => {
    const listeners =
      getLeaderboardBus().listenerCount("update") +
      getLeaderboardBus().listenerCount("status");
    if (listeners > 0) {
      getOfficialSpouralLeaderboard(true).catch(() => {});
    }
  }, SYNC_INTERVAL_MS);
}
