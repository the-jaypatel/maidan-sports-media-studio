import type {
  AuditLog,
  BrandAsset,
  CulturalEvent,
  Fixture,
  MediaItem,
  ScheduleConflict,
  SportCategory,
  SportEvent,
  StorageQuotaInfo,
  StorageSettings,
  StudioTemplate,
} from "@/types";
import { buildOfficialSpoural27Fixtures } from "./spoural27-schedule";
import {
  getMasterAimlFixtures,
  getMasterCulturalEvents,
  getMasterScheduleConflicts,
  getMasterSportsFixtures,
} from "./spoural27-dataset";
import { getInterInstituteFootball2027Fixtures } from "./inter-institute-football-2027";
import {
  computeWarningLevel,
  getDriveQuotaFromApi,
  getGoogleDriveConfigStatus,
} from "./google-drive";
import { createSupabaseAdminClient } from "./supabase/server";

const DEFAULT_STORAGE_SETTINGS: StorageSettings = {
  singlePhotoLimitMb: 25,
  singleVideoLimitMb: 500,
  photoBatchLimitMb: 500,
  videoBatchLimitMb: 2048,
  allowClubMemberDownloads: true,
  warningThreshold80: 80,
  warningThreshold90: 90,
  updatedAt: new Date().toISOString(),
};

export async function getStorageSettingsFromDb(): Promise<StorageSettings> {
  const admin = createSupabaseAdminClient();
  if (!admin) return DEFAULT_STORAGE_SETTINGS;

  const { data } = await admin
    .from("storage_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (!data) return DEFAULT_STORAGE_SETTINGS;

  return {
    singlePhotoLimitMb: data.single_photo_limit_mb,
    singleVideoLimitMb: data.single_video_limit_mb,
    photoBatchLimitMb: data.photo_batch_limit_mb,
    videoBatchLimitMb: data.video_batch_limit_mb,
    allowClubMemberDownloads: data.allow_club_member_downloads,
    warningThreshold80: data.warning_threshold_80,
    warningThreshold90: data.warning_threshold_90,
    updatedBy: data.updated_by ?? undefined,
    updatedAt: data.updated_at,
  };
}

declare global {
  var __maidanQuotaCache:
    | { data: StorageQuotaInfo; expiresAt: number }
    | undefined;
}

export function invalidateClubStorageQuotaCache() {
  globalThis.__maidanQuotaCache = undefined;
}

export async function getClubStorageQuotaFromDb(
  forceRefresh = false
): Promise<StorageQuotaInfo> {
  if (
    !forceRefresh &&
    globalThis.__maidanQuotaCache &&
    Date.now() < globalThis.__maidanQuotaCache.expiresAt
  ) {
    return globalThis.__maidanQuotaCache.data;
  }

  const admin = createSupabaseAdminClient();
  const settings = await getStorageSettingsFromDb();
  const driveStatus = getGoogleDriveConfigStatus();

  let photoBytes = 0;
  let videoBytes = 0;
  let designBytes = 0;
  let photoCount = 0;
  let videoCount = 0;
  let designCount = 0;
  let totalFiles = 0;

  if (admin) {
    const { data: rows } = await admin
      .from("media_items")
      .select("type, file_size_bytes");

    for (const row of rows || []) {
      const size = Number(row.file_size_bytes || 0);
      totalFiles += 1;
      if (row.type === "PHOTO") {
        photoBytes += size;
        photoCount += 1;
      } else if (row.type === "VIDEO") {
        videoBytes += size;
        videoCount += 1;
      } else if (row.type === "DESIGN") {
        designBytes += size;
        designCount += 1;
      }
    }
  }

  const liveDrive = driveStatus.configured
    ? await getDriveQuotaFromApi()
    : null;

  const totalBytes = liveDrive?.totalBytes ?? null;
  const usedBytes =
    liveDrive?.usedBytes ?? photoBytes + videoBytes + designBytes;
  const availableBytes = liveDrive?.availableBytes ?? null;
  const usagePercent =
    totalBytes !== null && totalBytes > 0
      ? Math.min(100, Math.round((usedBytes / totalBytes) * 1000) / 10)
      : null;

  const result: StorageQuotaInfo = {
    configured: driveStatus.configured,
    missingConfig: driveStatus.missing,
    totalBytes,
    usedBytes,
    availableBytes,
    usagePercent,
    warningLevel: computeWarningLevel(
      usagePercent,
      settings.warningThreshold80,
      settings.warningThreshold90
    ),
    source: liveDrive ? "GOOGLE_DRIVE" : "UNCONFIGURED",
    isSharedDrive: liveDrive?.isSharedDrive ?? false,
    photoBytes,
    videoBytes,
    designBytes,
    photoCount,
    videoCount,
    designCount,
    totalFiles,
  };

  globalThis.__maidanQuotaCache = {
    data: result,
    expiresAt: Date.now() + 60_000,
  };

  return result;
}

export async function getSportsCategoriesFromDb(): Promise<SportCategory[]> {
  const admin = createSupabaseAdminClient();
  if (!admin) return [];

  const { data, error } = await admin
    .from("sports_categories")
    .select("*")
    .order("is_default", { ascending: false })
    .order("name", { ascending: true });

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    isDefault: Boolean(row.is_default),
    createdAt: row.created_at,
  }));
}

export async function getEventsFromDb(sport?: string | null): Promise<SportEvent[]> {
  const admin = createSupabaseAdminClient();
  if (!admin) return [];

  let query = admin
    .from("events")
    .select("*")
    .order("event_date", { ascending: false });

  if (sport && sport !== "ALL") {
    query = query.eq("sport", sport);
  }

  const [eventsRes, mediaRes] = await Promise.all([
    query,
    admin.from("media_items").select("event_id"),
  ]);

  if (eventsRes.error || !eventsRes.data) return [];

  const counts = new Map<string, number>();
  for (const m of mediaRes.data || []) {
    if (m.event_id) {
      counts.set(m.event_id, (counts.get(m.event_id) || 0) + 1);
    }
  }

  return eventsRes.data.map((row) => ({
    id: row.id,
    title: row.title,
    slug: row.slug,
    sport: row.sport,
    sportId: row.sport_id ?? undefined,
    eventType: row.event_type ?? "SPORTS",
    eventDate: row.event_date,
    venue: row.venue,
    description: row.description || "",
    coverDriveId: row.cover_drive_id ?? undefined,
    coverUrl: row.cover_url ?? undefined,
    isPublicToClub: row.is_public_to_club,
    mediaCount: counts.get(row.id) || 0,
    driveFolderId: row.drive_folder_id ?? undefined,
    driveParentFolderId: row.drive_parent_folder_id ?? undefined,
    driveSyncStatus: row.drive_sync_status ?? "PENDING",
    driveSyncError: row.drive_sync_error ?? undefined,
    driveLastSyncedAt: row.drive_last_synced_at ?? undefined,
    createdBy: row.created_by || "",
    createdAt: row.created_at,
  }));
}

export async function getMediaFromDb(filters?: {
  type?: string | null;
  eventId?: string | null;
  sport?: string | null;
  dateFrom?: string | null;
  dateTo?: string | null;
  search?: string | null;
  sort?: string | null;
  publishStatus?: string | null;
  limit?: number;
  offset?: number;
}): Promise<MediaItem[]> {
  const admin = createSupabaseAdminClient();
  if (!admin) return [];

  const sortOrder = filters?.sort || "newest";
  let query = admin
    .from("media_items")
    .select(
      "*, event:events(title, sport), uploader:profiles!uploaded_by(full_name)"
    );

  if (sortOrder === "oldest") {
    query = query.order("created_at", { ascending: true });
  } else if (sortOrder === "name") {
    query = query.order("title", { ascending: true });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  if (filters?.type && filters.type !== "ALL") {
    query = query.eq("type", filters.type);
  }
  if (filters?.eventId && filters.eventId !== "ALL") {
    query = query.eq("event_id", filters.eventId);
  }
  if (filters?.sport && filters.sport !== "ALL") {
    query = query.eq("sport", filters.sport);
  }
  if (filters?.dateFrom) {
    query = query.gte("created_at", `${filters.dateFrom}T00:00:00.000Z`);
  }
  if (filters?.dateTo) {
    query = query.lte("created_at", `${filters.dateTo}T23:59:59.999Z`);
  }
  if (filters?.publishStatus && filters.publishStatus !== "ALL") {
    query = query.eq("publish_status", filters.publishStatus);
  }
  if (typeof filters?.limit === "number" && filters.limit > 0) {
    const start = Math.max(0, filters.offset ?? 0);
    query = query.range(start, start + filters.limit - 1);
  }

  const { data, error } = await query;
  if (error || !data) return [];

  let items: MediaItem[] = data.map((row) => {
    const evtRel = row.event as
      | { title?: string; sport?: string }
      | { title?: string; sport?: string }[]
      | null;
    const upRel = row.uploader as
      | { full_name?: string }
      | { full_name?: string }[]
      | null;
    const eventTitle = Array.isArray(evtRel) ? evtRel[0]?.title : evtRel?.title;
    const eventSport = Array.isArray(evtRel) ? evtRel[0]?.sport : evtRel?.sport;
    const uploadedByName = Array.isArray(upRel)
      ? upRel[0]?.full_name
      : upRel?.full_name;

    return {
      id: row.id,
      title: row.title,
      description: row.description ?? undefined,
      type: row.type,
      mimeType: row.mime_type,
      fileSizeBytes: Number(row.file_size_bytes),
      width: row.width ?? undefined,
      height: row.height ?? undefined,
      durationSeconds: row.duration_seconds ?? undefined,
      driveFileId: row.drive_file_id,
      driveFolderId: row.drive_folder_id ?? undefined,
      fileHash: row.file_hash ?? undefined,
      thumbnailUrl: row.thumbnail_url,
      previewUrl: row.preview_url,
      downloadUrl: `/api/media/${row.id}/download`,
      eventId: row.event_id ?? undefined,
      eventTitle: eventTitle ?? undefined,
      fixtureId: row.fixture_id ?? undefined,
      sport: row.sport || eventSport || undefined,
      sportId: row.sport_id ?? undefined,
      uploadedBy: row.uploaded_by || "",
      uploadedByName: uploadedByName || "Club Member",
      tags: Array.isArray(row.tags) ? row.tags : [],
      isFeatured: Boolean(row.is_featured),
      publishStatus: row.publish_status || "PENDING_REVIEW",
      reviewedBy: row.reviewed_by ?? undefined,
      reviewedAt: row.reviewed_at ?? undefined,
      publishedBy: row.published_by ?? undefined,
      publishedAt: row.published_at ?? undefined,
      reviewNotes: row.review_notes ?? undefined,
      spouralCollection: row.spoural_collection ?? undefined,
      isCover: Boolean(row.is_cover),
      createdAt: row.created_at,
    };
  });

  const search = (filters?.search || "").trim().toLowerCase();
  if (search) {
    items = items.filter(
      (m) =>
        m.title.toLowerCase().includes(search) ||
        (m.description || "").toLowerCase().includes(search) ||
        (m.sport || "").toLowerCase().includes(search) ||
        m.tags.some((t) => t.toLowerCase().includes(search)) ||
        (m.eventTitle || "").toLowerCase().includes(search)
    );
  }

  return items;
}

export async function getTemplatesFromDb(): Promise<StudioTemplate[]> {
  const admin = createSupabaseAdminClient();
  if (!admin) return [];

  const { data, error } = await admin
    .from("templates")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.id,
    name: row.name,
    category: row.category,
    contentType: row.content_type ?? undefined,
    layoutVariation: row.layout_variation ?? undefined,
    resultType: row.result_type ?? undefined,
    sport: row.sport ?? undefined,
    description: row.description ?? undefined,
    aspectRatio: row.aspect_ratio,
    width: row.width,
    height: row.height,
    fabricJson: row.fabric_json || {},
    previewUrl: row.preview_url || "",
    createdBy: row.created_by || "",
    isActive: row.is_active,
    isPopular: Boolean(row.is_popular),
    isRecommended: Boolean(row.is_recommended),
    isBuiltIn: false,
    tags: Array.isArray(row.tags) ? row.tags : [],
    createdAt: row.created_at,
  }));
}

export async function getBrandAssetsFromDb(): Promise<BrandAsset[]> {
  const admin = createSupabaseAdminClient();
  if (!admin) return [];

  const { data, error } = await admin
    .from("brand_assets")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.id,
    name: row.name,
    category: row.category,
    value: row.value,
    driveFileId: row.drive_file_id ?? undefined,
    previewUrl: row.preview_url ?? undefined,
    metadata: row.metadata || {},
    updatedBy: row.updated_by || "",
    updatedAt: row.updated_at,
  }));
}

export async function getAuditLogsFromDb(limit = 50): Promise<AuditLog[]> {
  const admin = createSupabaseAdminClient();
  if (!admin) return [];

  const { data, error } = await admin
    .from("audit_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.id,
    actorId: row.actor_id || "",
    actorEmail: row.actor_email,
    actorRole: row.actor_role,
    action: row.action,
    targetType: row.target_type,
    targetId: row.target_id ?? undefined,
    targetName: row.target_name,
    details: row.details || {},
    createdAt: row.created_at,
  }));
}

export async function getFixturesFromDb(): Promise<{
  fixtures: Fixture[];
  source: "DATABASE" | "OFFICIAL_FALLBACK";
  needsMigration: boolean;
}> {
  const admin = createSupabaseAdminClient();
  if (!admin) {
    return {
      fixtures: buildOfficialSpoural27Fixtures(),
      source: "OFFICIAL_FALLBACK",
      needsMigration: true,
    };
  }

  const { data, error } = await admin
    .from("fixtures")
    .select("*")
    .order("scheduled_date", { ascending: true })
    .order("sr_no", { ascending: true, nullsFirst: false })
    .order("event_name", { ascending: true });

  if (error) {
    // Table may not exist yet before Phase 6 migration is executed
    return {
      fixtures: buildOfficialSpoural27Fixtures(),
      source: "OFFICIAL_FALLBACK",
      needsMigration: true,
    };
  }

  if (!data || data.length === 0) {
    return {
      fixtures: [],
      source: "DATABASE",
      needsMigration: false,
    };
  }

  return {
    fixtures: data.map(mapDbRowToFixture),
    source: "DATABASE",
    needsMigration: false,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapDbRowToFixture(row: Record<string, any>): Fixture {
  return {
    id: row.id,
    externalFixtureId: row.external_fixture_id ?? undefined,
    festName: row.fest_name,
    srNo: row.sr_no ?? undefined,
    eventName: row.event_name,
    sport: row.sport,
    category: row.category,
    categoryDetail: row.category_detail ?? undefined,
    department: row.department ?? undefined,
    scheduledDate: row.scheduled_date ?? "",
    dateRaw: row.date_raw ?? undefined,
    reportingTime: row.reporting_time,
    matchStartTime: row.match_start_time,
    expectedEndTime: row.expected_end_time ?? undefined,
    matchDuration: row.match_duration ?? undefined,
    matchNo: row.match_no ?? undefined,
    stageCode: row.stage_code,
    stageLabel: row.stage_label,
    stageInferred: row.stage_inferred ?? undefined,
    venue: row.venue,
    pointsDisplay: row.points_display ?? "",
    status: row.status,
    teamA: row.team_a ?? undefined,
    teamB: row.team_b ?? undefined,
    scoreSummary: row.score_summary ?? undefined,
    winner: row.winner ?? undefined,
    resultNotes: row.result_notes ?? undefined,
    matchFormat: row.match_format ?? undefined,
    assignedScorekeeper: row.assigned_scorekeeper ?? undefined,
    adminNotes: row.admin_notes ?? undefined,
    scoreDetails: row.score_details ?? undefined,
    matchTimeline: Array.isArray(row.match_timeline)
      ? row.match_timeline
      : undefined,
    isConditional: Boolean(row.is_conditional),
    qualificationCondition: row.qualification_condition ?? undefined,
    aimlStatus: row.aiml_status ?? undefined,
    aimlEvidence: row.aiml_evidence ?? undefined,
    sourceFile: row.source_file ?? undefined,
    sourcePage: row.source_page ?? undefined,
    verificationStatus: row.verification_status ?? undefined,
    confidence: row.confidence ?? undefined,
    notes: row.notes ?? undefined,
    isUncertain: Boolean(row.is_uncertain),
    uncertaintyNote: row.uncertainty_note ?? undefined,
    sourceDocument: row.source_document,
    linkedEventId: row.linked_event_id ?? undefined,
    createdBy: row.created_by ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Resolves a fixture row in Supabase by either UUID `id` or `external_fixture_id`.
 * If the fixture comes from the master CSV and is not yet inserted in Supabase,
 * inserts that single row (preserving original source provenance) and returns it.
 */
export async function resolveOrUpsertFixtureById(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  admin: any,
  idOrExternal: string,
  actorId?: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<{ row: Record<string, any> | null; error?: string }> {
  if (UUID_RE.test(idOrExternal)) {
    const { data, error } = await admin
      .from("fixtures")
      .select("*")
      .eq("id", idOrExternal)
      .maybeSingle();
    if (error) return { row: null, error: error.message };
    if (data) return { row: data };
  }

  const { data: byExt, error: extErr } = await admin
    .from("fixtures")
    .select("*")
    .eq("external_fixture_id", idOrExternal)
    .maybeSingle();

  if (extErr && !extErr.message.includes("external_fixture_id")) {
    return { row: null, error: extErr.message };
  }
  if (byExt) return { row: byExt };

  const csvItem =
    getMasterSportsFixtures().find(
      (f) => f.id === idOrExternal || f.externalFixtureId === idOrExternal
    ) ||
    getMasterAimlFixtures().find(
      (f) => f.id === idOrExternal || f.externalFixtureId === idOrExternal
    ) ||
    getInterInstituteFootball2027Fixtures().find(
      (f) => f.id === idOrExternal || f.externalFixtureId === idOrExternal
    );
  if (!csvItem) {
    return { row: null, error: "Fixture not found." };
  }

  const { data: inserted, error: insertErr } = await admin
    .from("fixtures")
    .insert({
      external_fixture_id: csvItem.externalFixtureId || csvItem.id,
      fest_name: csvItem.festName,
      sr_no: csvItem.srNo,
      event_name: csvItem.eventName,
      sport: csvItem.sport,
      category: csvItem.category,
      category_detail: csvItem.categoryDetail || null,
      department: csvItem.department || null,
      scheduled_date: csvItem.scheduledDate || null,
      date_raw: csvItem.dateRaw || null,
      reporting_time: csvItem.reportingTime,
      match_start_time: csvItem.matchStartTime,
      expected_end_time: csvItem.expectedEndTime || null,
      match_no: csvItem.matchNo || null,
      stage_code: csvItem.stageCode,
      stage_label: csvItem.stageLabel,
      stage_inferred: csvItem.stageInferred || null,
      venue: csvItem.venue,
      points_display: csvItem.pointsDisplay,
      status: csvItem.status,
      team_a: csvItem.teamA || null,
      team_b: csvItem.teamB || null,
      is_conditional: Boolean(csvItem.isConditional),
      qualification_condition: csvItem.qualificationCondition || null,
      aiml_status: csvItem.aimlStatus || null,
      aiml_evidence: csvItem.aimlEvidence || null,
      source_file: csvItem.sourceFile || null,
      source_page: csvItem.sourcePage || null,
      verification_status: csvItem.verificationStatus || "VERIFIED",
      confidence: csvItem.confidence || null,
      notes: csvItem.notes || null,
      is_uncertain: csvItem.isUncertain,
      uncertainty_note: csvItem.uncertaintyNote || null,
      source_document: csvItem.sourceDocument,
      created_by: actorId || null,
    })
    .select("*")
    .single();

  if (insertErr || !inserted) {
    return {
      row: null,
      error:
        insertErr?.message ||
        "Run supabase/phase10_spoural27_master_dataset.sql before editing CSV fixtures.",
    };
  }
  return { row: inserted };
}

function isBracketPlaceholder(team?: string | null): boolean {
  if (!team) return true;
  const lower = team.trim().toLowerCase();
  return lower.startsWith("winner ") || lower.startsWith("loser ");
}

/**
 * Automatically populates downstream bracket matches (e.g. "Winner M5", "Loser M14")
 * in the same tournament when a match is completed with a verified winner.
 */
export async function applyBracketProgression(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  admin: any,
  completed: Fixture
): Promise<Fixture[]> {
  if (
    completed.status !== "COMPLETED" ||
    !completed.winner ||
    !completed.matchNo ||
    completed.winner === "Draw / Tie"
  ) {
    return [];
  }

  const winnerName = completed.winner.trim();
  const loserName =
    completed.teamA && completed.teamB
      ? winnerName === completed.teamA.trim()
        ? completed.teamB.trim()
        : completed.teamA.trim()
      : null;

  const winnerPlaceholder = `Winner ${completed.matchNo.trim()}`;
  const loserPlaceholder = `Loser ${completed.matchNo.trim()}`;

  const { data: candidates } = await admin
    .from("fixtures")
    .select("*")
    .eq("fest_name", completed.festName);

  if (!candidates || candidates.length === 0) return [];

  const updatedFixtures: Fixture[] = [];
  for (const row of candidates) {
    const tA = (row.team_a || "").trim();
    const tB = (row.team_b || "").trim();
    let nextA = row.team_a as string | null;
    let nextB = row.team_b as string | null;
    let changed = false;

    if (tA.toLowerCase() === winnerPlaceholder.toLowerCase()) {
      nextA = winnerName;
      changed = true;
    } else if (
      loserName &&
      tA.toLowerCase() === loserPlaceholder.toLowerCase()
    ) {
      nextA = loserName;
      changed = true;
    }

    if (tB.toLowerCase() === winnerPlaceholder.toLowerCase()) {
      nextB = winnerName;
      changed = true;
    } else if (
      loserName &&
      tB.toLowerCase() === loserPlaceholder.toLowerCase()
    ) {
      nextB = loserName;
      changed = true;
    }

    if (!changed) continue;

    const bothResolved =
      !isBracketPlaceholder(nextA) && !isBracketPlaceholder(nextB);

    const { data: saved } = await admin
      .from("fixtures")
      .update({
        team_a: nextA,
        team_b: nextB,
        is_conditional: !bothResolved,
        updated_at: new Date().toISOString(),
      })
      .eq("id", row.id)
      .select("*")
      .single();

    if (saved) {
      updatedFixtures.push(mapDbRowToFixture(saved));
    }
  }
  return updatedFixtures;
}

/**
 * Returns the 398 master sports fixtures from Supabase if imported,
 * otherwise cleanly overlays/falls back to the verified sports_fixtures.csv dataset.
 */
export async function getMasterFixturesFromDbOrCsv(): Promise<{
  fixtures: Fixture[];
  source: "DATABASE" | "CSV_FALLBACK";
  importedCount: number;
}> {
  const { fixtures: dbFixtures, source } = await getFixturesFromDb();
  const masterDb = dbFixtures.filter((f) => Boolean(f.externalFixtureId));
  const dbByExt = new Map(
    masterDb.map((f) => [f.externalFixtureId as string, f])
  );
  const allBase = [
    ...getMasterSportsFixtures(),
    ...getInterInstituteFootball2027Fixtures(),
  ];

  const merged = allBase.map((f) =>
    f.externalFixtureId && dbByExt.has(f.externalFixtureId)
      ? dbByExt.get(f.externalFixtureId)!
      : f
  );

  // Include any custom DB fixtures not in base CSV/bracket lists
  const baseIds = new Set(allBase.map((f) => f.externalFixtureId));
  const customDb = dbFixtures.filter(
    (f) => !f.externalFixtureId || !baseIds.has(f.externalFixtureId)
  );

  return {
    fixtures: [...merged, ...customDb],
    source: source === "DATABASE" && masterDb.length >= 300 ? "DATABASE" : "CSV_FALLBACK",
    importedCount: masterDb.length,
  };
}

/**
 * Returns all 50 SPOURAL'27 AIML fixtures + Inter-Institute Football (Boys) 2027 AIML fixtures
 * overlaid with any live Supabase edits/scores.
 */
export async function getMasterAimlFixturesFromDbOrCsv(): Promise<{
  fixtures: Fixture[];
  source: "DATABASE" | "CSV_FALLBACK";
  importedCount: number;
}> {
  const { fixtures: dbFixtures, source } = await getFixturesFromDb();
  const dbByExt = new Map(
    dbFixtures
      .filter((f) => Boolean(f.externalFixtureId))
      .map((f) => [f.externalFixtureId as string, f])
  );
  const aimlBase = [
    ...getMasterAimlFixtures(),
    ...getInterInstituteFootball2027Fixtures().filter(
      (f) => f.aimlStatus === "confirmed_opening_fixture"
    ),
  ];
  const merged = aimlBase.map((f) =>
    f.externalFixtureId && dbByExt.has(f.externalFixtureId)
      ? dbByExt.get(f.externalFixtureId)!
      : f
  );
  // Also include any custom or progressed AIML fixtures in Supabase
  const baseExtIds = new Set(aimlBase.map((f) => f.externalFixtureId));
  const extraDbAiml = dbFixtures.filter(
    (f) =>
      (!f.externalFixtureId || !baseExtIds.has(f.externalFixtureId)) &&
      ((f.department || "").toUpperCase().includes("AIML") ||
        (f.teamA || "").toUpperCase().includes("AIML") ||
        (f.teamB || "").toUpperCase().includes("AIML") ||
        Boolean(f.aimlStatus))
  );
  return {
    fixtures: [...merged, ...extraDbAiml],
    source: source === "DATABASE" && dbByExt.size > 0 ? "DATABASE" : "CSV_FALLBACK",
    importedCount: dbByExt.size,
  };
}

export async function getCulturalEventsFromDb(): Promise<{
  events: CulturalEvent[];
  source: "DATABASE" | "CSV_FALLBACK";
  needsMigration: boolean;
}> {
  const admin = createSupabaseAdminClient();
  if (!admin) {
    return {
      events: getMasterCulturalEvents(),
      source: "CSV_FALLBACK",
      needsMigration: true,
    };
  }

  const { data, error } = await admin
    .from("cultural_events")
    .select("*")
    .order("date_iso", { ascending: true, nullsFirst: false })
    .order("event_name", { ascending: true });

  if (error) {
    return {
      events: getMasterCulturalEvents(),
      source: "CSV_FALLBACK",
      needsMigration: true,
    };
  }

  if (!data || data.length === 0) {
    return {
      events: getMasterCulturalEvents(),
      source: "CSV_FALLBACK",
      needsMigration: false,
    };
  }

  return {
    events: data.map((row) => ({
      id: row.id,
      externalEventId: row.external_event_id,
      festName: row.fest_name,
      eventName: row.event_name,
      category: row.category,
      dateRaw: row.date_raw,
      dateIso: row.date_iso ?? undefined,
      dayRaw: row.day_raw ?? undefined,
      startTimeRaw: row.start_time_raw || "Time not announced",
      endTimeRaw: row.end_time_raw ?? undefined,
      venue: row.venue || "Venue TBA",
      teamsDepartments: row.teams_departments ?? undefined,
      stageRound: row.stage_round ?? undefined,
      reportingTime: row.reporting_time ?? undefined,
      registrationDeadline: row.registration_deadline ?? undefined,
      instructions: row.instructions ?? undefined,
      aimlEvidence: row.aiml_evidence ?? undefined,
      confidence: row.confidence ?? undefined,
      notes: row.notes ?? undefined,
      sourceFile: row.source_file,
      sourcePage: row.source_page ?? undefined,
      status: row.status,
      winner: row.winner ?? undefined,
      resultNotes: row.result_notes ?? undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })),
    source: "DATABASE",
    needsMigration: false,
  };
}

export async function getScheduleConflictsFromDb(): Promise<{
  conflicts: ScheduleConflict[];
  source: "DATABASE" | "REPORT_FALLBACK";
  needsMigration: boolean;
}> {
  const admin = createSupabaseAdminClient();
  if (!admin) {
    return {
      conflicts: getMasterScheduleConflicts(),
      source: "REPORT_FALLBACK",
      needsMigration: true,
    };
  }

  const { data, error } = await admin
    .from("schedule_conflicts")
    .select("*")
    .order("conflict_key", { ascending: true });

  if (error) {
    return {
      conflicts: getMasterScheduleConflicts(),
      source: "REPORT_FALLBACK",
      needsMigration: true,
    };
  }

  if (!data || data.length === 0) {
    return {
      conflicts: getMasterScheduleConflicts(),
      source: "REPORT_FALLBACK",
      needsMigration: false,
    };
  }

  return {
    conflicts: data.map((row) => ({
      id: row.id,
      conflictKey: row.conflict_key,
      item: row.item,
      sport: row.sport ?? undefined,
      category: row.category ?? undefined,
      versionA: row.version_a,
      sourceA: row.source_a ?? undefined,
      versionB: row.version_b,
      sourceB: row.source_b,
      status: row.status,
      resolutionNotes: row.resolution_notes ?? undefined,
      confirmedValue: row.confirmed_value ?? undefined,
      resolvedBy: row.resolved_by ?? undefined,
      resolvedAt: row.resolved_at ?? undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })),
    source: "DATABASE",
    needsMigration: false,
  };
}
