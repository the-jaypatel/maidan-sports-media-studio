import { NextResponse } from "next/server";
import {
  getCulturalEventsFromDb,
  getMasterAimlFixturesFromDbOrCsv,
  getMediaFromDb,
} from "@/lib/db";
import { sanitizePublicFixture } from "@/lib/live-match-bus";
import {
  getOfficialSpouralLeaderboard,
  mapOfficialMatchToFixture,
} from "@/lib/official-spoural-sync";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

declare global {
  var __maidanPublicSpouralCache:
    | { payload: Record<string, unknown>; expiresAt: number }
    | undefined;
}

export async function GET() {
  if (
    globalThis.__maidanPublicSpouralCache &&
    Date.now() < globalThis.__maidanPublicSpouralCache.expiresAt
  ) {
    return NextResponse.json(globalThis.__maidanPublicSpouralCache.payload, {
      headers: {
        "Cache-Control": "public, s-maxage=10, stale-while-revalidate=30",
      },
    });
  }

  const admin = createSupabaseAdminClient();

  const [fixturesRes, culturalRes, allMedia, officialSnapshot] =
    await Promise.all([
      getMasterAimlFixturesFromDbOrCsv(),
      getCulturalEventsFromDb(),
      getMediaFromDb({ sort: "newest", publishStatus: "PUBLISHED", limit: 60 }),
      getOfficialSpouralLeaderboard(false),
    ]);

  // MAIDAN public scope: confirmed AIML fixtures only (conditional remain separate on /spoural/aiml)
  const confirmedAimlFixtures = fixturesRes.fixtures.filter(
    (f) => !f.isConditional
  );
  const conditionalAimlCount = fixturesRes.fixtures.filter(
    (f) => Boolean(f.isConditional)
  ).length;

  // Merge official spoural.in AIML matches without overwriting MAIDAN-managed fixtures
  const maidanExtIds = new Set(
    confirmedAimlFixtures.map((f) => f.externalFixtureId || f.id)
  );
  const officialAimlFixtures = officialSnapshot.matches
    .filter((m) => m.isAiml)
    .map(mapOfficialMatchToFixture)
    .filter((f) => !maidanExtIds.has(f.id));

  const mergedPublicFixtures = [
    ...officialAimlFixtures,
    ...confirmedAimlFixtures,
  ];

  // Cultural scope: only events with verified AIML participation evidence
  const verifiedAimlCultural = culturalRes.events.filter(
    (ev) => Boolean(ev.aimlEvidence && ev.aimlEvidence.trim().length > 0)
  );

  // STRICT SECURITY: Public visitors only ever receive PUBLISHED media.
  // Pending, approved-but-unpublished, rejected, and archived items are excluded.
  const publishedMedia = allMedia
    .filter((m) => m.publishStatus === "PUBLISHED")
    .map((m) => ({
      id: m.id,
      title: m.title,
      description: m.description,
      type: m.type,
      thumbnailUrl: m.thumbnailUrl,
      previewUrl: m.previewUrl,
      sport: m.sport,
      eventTitle: m.eventTitle,
      spouralCollection: m.spouralCollection,
      isFeatured: m.isFeatured,
      isCover: m.isCover,
      createdAt: m.createdAt,
    }));

  let standings: unknown[] = [];
  let hallOfFame: unknown[] = [];
  let announcements: unknown[] = [];

  if (admin) {
    const [sRes, hRes, aRes] = await Promise.all([
      admin
        .from("spoural_standings")
        .select("id, team_name, category, sport, gold, silver, bronze, total_points, updated_at")
        .order("total_points", { ascending: false })
        .order("gold", { ascending: false }),
      admin
        .from("spoural_hall_of_fame")
        .select("id, title, sport, category, placement, winner_name, team_or_dept, notes, media_id, created_at")
        .eq("is_verified", true)
        .order("created_at", { ascending: false }),
      admin
        .from("spoural_announcements")
        .select("id, title, body, kind, is_pinned, created_at")
        .eq("is_published", true)
        .order("is_pinned", { ascending: false })
        .order("created_at", { ascending: false }),
    ]);

    if (!sRes.error && sRes.data) {
      standings = sRes.data.map((r) => ({
        id: r.id,
        teamName: r.team_name,
        category: r.category,
        sport: r.sport,
        gold: r.gold,
        silver: r.silver,
        bronze: r.bronze,
        totalPoints: r.total_points,
        updatedAt: r.updated_at,
      }));
    }

    if (!hRes.error && hRes.data) {
      hallOfFame = hRes.data.map((r) => ({
        id: r.id,
        title: r.title,
        sport: r.sport,
        category: r.category,
        placement: r.placement,
        winnerName: r.winner_name,
        teamOrDept: r.team_or_dept ?? undefined,
        notes: r.notes ?? undefined,
        mediaId: r.media_id ?? undefined,
        isVerified: true,
        createdAt: r.created_at,
      }));
    }

    if (!aRes.error && aRes.data) {
      announcements = aRes.data.map((r) => ({
        id: r.id,
        title: r.title,
        body: r.body,
        kind: r.kind,
        isPublished: true,
        isPinned: r.is_pinned,
        createdAt: r.created_at,
      }));
    }
  }

  const payload = {
    fixtures: mergedPublicFixtures.map(sanitizePublicFixture),
    conditionalAimlCount,
    culturalEvents: verifiedAimlCultural,
    officialSyncMeta: {
      sourceUrl: officialSnapshot.sourceUrl,
      syncBadge: officialSnapshot.syncBadge,
      isStale: officialSnapshot.isStale,
      lastSuccessAt: officialSnapshot.lastSuccessAt,
      lastError: officialSnapshot.lastError,
      aimlAnalytics: officialSnapshot.aimlAnalytics,
    },
    standings,
    hallOfFame,
    announcements,
    media: publishedMedia,
  };

  globalThis.__maidanPublicSpouralCache = {
    payload,
    expiresAt: Date.now() + 10_000, // 10s edge/server cache for fast public navigation
  };

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "public, s-maxage=10, stale-while-revalidate=30",
    },
  });
}
