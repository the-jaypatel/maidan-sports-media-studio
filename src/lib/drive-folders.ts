import { ensureDriveFolder, isGoogleDriveConfigured } from "@/lib/google-drive";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export interface SyncFolderResult {
  synced: boolean;
  targetFolderId: string | null;
  eventFolderId: string | null;
  sportFolderId: string | null;
  matchFolderId: string | null;
  photoFolderId: string | null;
  videoFolderId: string | null;
  error?: string;
}

async function ensurePhotoAndVideoSubfolders(
  parentFolderId: string,
  meta: {
    eventId?: string;
    sportId?: string;
    sportName?: string;
    fixtureId?: string;
    matchLabel?: string;
  }
): Promise<{ photoFolderId: string; videoFolderId: string }> {
  const [photoF, videoF] = await Promise.all([
    ensureDriveFolder("Photo", parentFolderId),
    ensureDriveFolder("Video", parentFolderId),
  ]);

  await Promise.all([
    recordFolderInDb({
      driveFolderId: photoF.folderId,
      parentDriveFolderId: parentFolderId,
      folderName: "Photo",
      folderKind: "SUBFOLDER",
      ...meta,
    }),
    recordFolderInDb({
      driveFolderId: videoF.folderId,
      parentDriveFolderId: parentFolderId,
      folderName: "Video",
      folderKind: "SUBFOLDER",
      ...meta,
    }),
  ]);

  return {
    photoFolderId: photoF.folderId,
    videoFolderId: videoF.folderId,
  };
}

async function recordFolderInDb(params: {
  driveFolderId: string;
  parentDriveFolderId: string;
  folderName: string;
  folderKind: "EVENT" | "SPORT" | "MATCH" | "SUBFOLDER";
  eventId?: string;
  sportId?: string;
  sportName?: string;
  fixtureId?: string;
  matchLabel?: string;
}) {
  const admin = createSupabaseAdminClient();
  if (!admin) return;

  await admin.from("drive_folders").upsert(
    {
      drive_folder_id: params.driveFolderId,
      parent_drive_folder_id: params.parentDriveFolderId,
      folder_name: params.folderName,
      folder_kind: params.folderKind,
      event_id: params.eventId || null,
      sport_id: params.sportId || null,
      sport_name: params.sportName || null,
      fixture_id: params.fixtureId || null,
      match_label: params.matchLabel || null,
      sync_status: "SYNCED",
      sync_error: null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "drive_folder_id" }
  );
}

/**
 * Ensures the full Google Drive folder hierarchy for an Event (and optional Sport / Match):
 * MAIDAN SPORTS CLUB MEDIA/
 *   ├── <Event Title>/ (or Other Events/<Event Title>/)
 *   │     ├── <Sport>/ (for SPORTS events)
 *   │     │     └── <Match Label>/ (optional match folder)
 *   │     └── Photos/, Videos/, Highlights/ (for MEETUP events)
 */
export async function syncEventDriveFolders(params: {
  eventId: string;
  sport?: string;
  fixtureId?: string;
  matchLabel?: string;
  mimeType?: string;
}): Promise<SyncFolderResult> {
  const rootFolderId = process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID || null;
  if (!isGoogleDriveConfigured() || !rootFolderId) {
    return {
      synced: false,
      targetFolderId: rootFolderId,
      eventFolderId: null,
      sportFolderId: null,
      matchFolderId: null,
      photoFolderId: null,
      videoFolderId: null,
      error: "Google Drive is not configured.",
    };
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return {
      synced: false,
      targetFolderId: rootFolderId,
      eventFolderId: null,
      sportFolderId: null,
      matchFolderId: null,
      photoFolderId: null,
      videoFolderId: null,
      error: "Supabase admin client unavailable.",
    };
  }

  const { data: ev, error: evErr } = await admin
    .from("events")
    .select("*")
    .eq("id", params.eventId)
    .maybeSingle();

  if (evErr || !ev) {
    return {
      synced: false,
      targetFolderId: rootFolderId,
      eventFolderId: null,
      sportFolderId: null,
      matchFolderId: null,
      photoFolderId: null,
      videoFolderId: null,
      error: evErr?.message || "Event not found.",
    };
  }

  try {
    const eventType = (ev.event_type || "SPORTS") as "SPORTS" | "MEETUP" | "OTHER";
    let eventParentId = rootFolderId;

    if (eventType === "OTHER") {
      const otherRoot = await ensureDriveFolder("Other Events", rootFolderId);
      eventParentId = otherRoot.folderId;
      await recordFolderInDb({
        driveFolderId: otherRoot.folderId,
        parentDriveFolderId: rootFolderId,
        folderName: "Other Events",
        folderKind: "SUBFOLDER",
      });
    }

    const eventFolder = await ensureDriveFolder(ev.title, eventParentId);
    await recordFolderInDb({
      driveFolderId: eventFolder.folderId,
      parentDriveFolderId: eventParentId,
      folderName: ev.title,
      folderKind: "EVENT",
      eventId: ev.id,
      sportId: ev.sport_id ?? undefined,
      sportName: ev.sport ?? undefined,
    });

    await admin
      .from("events")
      .update({
        drive_folder_id: eventFolder.folderId,
        drive_parent_folder_id: eventParentId,
        drive_sync_status: "SYNCED",
        drive_sync_error: null,
        drive_last_synced_at: new Date().toISOString(),
      })
      .eq("id", ev.id);

    let targetFolderId = eventFolder.folderId;
    let sportFolderId: string | null = null;
    let matchFolderId: string | null = null;
    let photoFolderId: string | null = null;
    let videoFolderId: string | null = null;

    if (eventType === "MEETUP") {
      const [photosF, videosF, highlightsF] = await Promise.all([
        ensureDriveFolder("Photos", eventFolder.folderId),
        ensureDriveFolder("Videos", eventFolder.folderId),
        ensureDriveFolder("Highlights", eventFolder.folderId),
      ]);
      photoFolderId = photosF.folderId;
      videoFolderId = videosF.folderId;
      await Promise.all([
        recordFolderInDb({
          driveFolderId: photosF.folderId,
          parentDriveFolderId: eventFolder.folderId,
          folderName: "Photos",
          folderKind: "SUBFOLDER",
          eventId: ev.id,
        }),
        recordFolderInDb({
          driveFolderId: videosF.folderId,
          parentDriveFolderId: eventFolder.folderId,
          folderName: "Videos",
          folderKind: "SUBFOLDER",
          eventId: ev.id,
        }),
        recordFolderInDb({
          driveFolderId: highlightsF.folderId,
          parentDriveFolderId: eventFolder.folderId,
          folderName: "Highlights",
          folderKind: "SUBFOLDER",
          eventId: ev.id,
        }),
      ]);
      if (params.mimeType?.startsWith("video/")) {
        targetFolderId = videosF.folderId;
      } else if (params.mimeType?.startsWith("image/")) {
        targetFolderId = photosF.folderId;
      }
    } else {
      const effectiveSport = (params.sport || ev.sport || "").trim();
      if (effectiveSport) {
        const sportF = await ensureDriveFolder(
          effectiveSport,
          eventFolder.folderId
        );
        sportFolderId = sportF.folderId;
        targetFolderId = sportF.folderId;
        await recordFolderInDb({
          driveFolderId: sportF.folderId,
          parentDriveFolderId: eventFolder.folderId,
          folderName: effectiveSport,
          folderKind: "SPORT",
          eventId: ev.id,
          sportId: ev.sport_id ?? undefined,
          sportName: effectiveSport,
        });

        let resolvedMatchLabel = params.matchLabel?.trim();
        if (!resolvedMatchLabel && params.fixtureId) {
          const { data: fixRow } = await admin
            .from("fixtures")
            .select("match_no, team_a, team_b, stage_label")
            .eq("id", params.fixtureId)
            .maybeSingle();
          if (fixRow) {
            const code = fixRow.match_no || "Match";
            resolvedMatchLabel =
              fixRow.team_a && fixRow.team_b
                ? `${code} - ${fixRow.team_a} vs ${fixRow.team_b}`
                : `${code} - ${fixRow.stage_label || "Fixture"}`;
          }
        }

        if (resolvedMatchLabel) {
          const matchF = await ensureDriveFolder(
            resolvedMatchLabel,
            sportF.folderId
          );
          matchFolderId = matchF.folderId;
          targetFolderId = matchF.folderId;
          await recordFolderInDb({
            driveFolderId: matchF.folderId,
            parentDriveFolderId: sportF.folderId,
            folderName: resolvedMatchLabel,
            folderKind: "MATCH",
            eventId: ev.id,
            sportName: effectiveSport,
            fixtureId: params.fixtureId,
            matchLabel: resolvedMatchLabel,
          });
          const mediaSubs = await ensurePhotoAndVideoSubfolders(
            matchF.folderId,
            {
              eventId: ev.id,
              sportId: ev.sport_id ?? undefined,
              sportName: effectiveSport,
              fixtureId: params.fixtureId,
              matchLabel: resolvedMatchLabel,
            }
          );
          photoFolderId = mediaSubs.photoFolderId;
          videoFolderId = mediaSubs.videoFolderId;
        } else {
          const mediaSubs = await ensurePhotoAndVideoSubfolders(
            sportF.folderId,
            {
              eventId: ev.id,
              sportId: ev.sport_id ?? undefined,
              sportName: effectiveSport,
            }
          );
          photoFolderId = mediaSubs.photoFolderId;
          videoFolderId = mediaSubs.videoFolderId;
        }
      } else {
        const mediaSubs = await ensurePhotoAndVideoSubfolders(
          eventFolder.folderId,
          {
            eventId: ev.id,
            sportId: ev.sport_id ?? undefined,
          }
        );
        photoFolderId = mediaSubs.photoFolderId;
        videoFolderId = mediaSubs.videoFolderId;
      }

      if (params.mimeType?.startsWith("video/") && videoFolderId) {
        targetFolderId = videoFolderId;
      } else if (params.mimeType?.startsWith("image/") && photoFolderId) {
        targetFolderId = photoFolderId;
      }
    }

    return {
      synced: true,
      targetFolderId,
      eventFolderId: eventFolder.folderId,
      sportFolderId,
      matchFolderId,
      photoFolderId,
      videoFolderId,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Google Drive folder sync failed.";
    await admin
      .from("events")
      .update({
        drive_sync_status: "FAILED",
        drive_sync_error: message,
        drive_last_synced_at: new Date().toISOString(),
      })
      .eq("id", ev.id);

    return {
      synced: false,
      targetFolderId: ev.drive_folder_id || rootFolderId,
      eventFolderId: ev.drive_folder_id || null,
      sportFolderId: null,
      matchFolderId: null,
      photoFolderId: null,
      videoFolderId: null,
      error: message,
    };
  }
}

/**
 * Resolves the target Google Drive folder ID for a media upload.
 * Routes images -> Photo/ and videos -> Video/ dynamically.
 * Falls back cleanly to GOOGLE_DRIVE_ROOT_FOLDER_ID if Drive is unconfigured.
 */
export async function resolveUploadTargetFolder(params: {
  eventId?: string;
  sport?: string;
  fixtureId?: string;
  mimeType: string;
}): Promise<string> {
  const rootFolderId = process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID || "";
  const isVideo = params.mimeType.startsWith("video/");
  if (!params.eventId) {
    if (isGoogleDriveConfigured() && rootFolderId) {
      try {
        if (params.sport) {
          const otherF = await ensureDriveFolder("Other Events", rootFolderId);
          const sportF = await ensureDriveFolder(params.sport, otherF.folderId);
          const mediaSubs = await ensurePhotoAndVideoSubfolders(sportF.folderId, {
            sportName: params.sport,
          });
          return isVideo ? mediaSubs.videoFolderId : mediaSubs.photoFolderId;
        }
        const mediaSubs = await ensurePhotoAndVideoSubfolders(rootFolderId, {});
        return isVideo ? mediaSubs.videoFolderId : mediaSubs.photoFolderId;
      } catch {
        return rootFolderId;
      }
    }
    return rootFolderId;
  }

  const res = await syncEventDriveFolders({
    eventId: params.eventId,
    sport: params.sport,
    fixtureId: params.fixtureId,
    mimeType: params.mimeType,
  });

  if (isVideo && res.videoFolderId) return res.videoFolderId;
  if (!isVideo && res.photoFolderId) return res.photoFolderId;
  return res.targetFolderId || rootFolderId;
}

export async function reconcileAllEventDriveFolders(): Promise<{
  total: number;
  synced: number;
  failed: number;
}> {
  const admin = createSupabaseAdminClient();
  if (!admin) return { total: 0, synced: 0, failed: 0 };

  const { data: events } = await admin
    .from("events")
    .select("id, sport")
    .order("created_at", { ascending: true });

  if (!events || events.length === 0) {
    return { total: 0, synced: 0, failed: 0 };
  }

  let synced = 0;
  let failed = 0;
  for (const ev of events) {
    const res = await syncEventDriveFolders({
      eventId: ev.id,
      sport: ev.sport ?? undefined,
    });
    if (res.synced) synced++;
    else failed++;
  }

  return { total: events.length, synced, failed };
}
