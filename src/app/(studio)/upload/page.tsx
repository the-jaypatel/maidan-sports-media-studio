"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileImage,
  Film,
  Loader2,
  RotateCw,
  ShieldAlert,
  Trash2,
  UploadCloud,
  X,
  XCircle,
} from "lucide-react";
import { useSession } from "@/components/providers/SessionContext";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";
import { canUploadMedia } from "@/lib/rbac";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { formatBytes, formatMbOrGb } from "@/lib/utils";
import type { Fixture, SportCategory, SportEvent } from "@/types";

const CHUNK_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB (multiple of 256 KB required by Google Drive)
const CHUNK_THRESHOLD_BYTES = 12 * 1024 * 1024; // Use chunked resumable upload for files > 12 MB
const MAX_CHUNK_RETRIES = 3;

interface QueuedFile {
  id: string;
  file: File;
  mimeType: string;
  mediaKind: "PHOTO" | "VIDEO";
  progress: number;
  uploadedBytes: number;
  status:
    | "QUEUED"
    | "HASHING"
    | "UPLOADING"
    | "VERIFYING"
    | "DONE"
    | "CANCELLED"
    | "ERROR";
  error?: string;
  driveFileId?: string;
  targetFolderId?: string;
  fileHash?: string;
}

function inferMimeType(file: File): string {
  if (file.type && (file.type.startsWith("image/") || file.type.startsWith("video/"))) {
    return file.type;
  }
  const ext = file.name.split(".").pop()?.toLowerCase() || "";
  const map: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    heic: "image/heic",
    heif: "image/heif",
    avif: "image/avif",
    gif: "image/gif",
    mp4: "video/mp4",
    mov: "video/quicktime",
    webm: "video/webm",
    mkv: "video/x-matroska",
    m4v: "video/mp4",
    "3gp": "video/3gpp",
  };
  return map[ext] || file.type || "application/octet-stream";
}

async function computeFileSha256(file: File): Promise<string | undefined> {
  // Only hash files <= 25 MB in browser to keep mobile Safari/Chrome memory-safe
  if (file.size > 25 * 1024 * 1024 || !window.crypto?.subtle) {
    return undefined;
  }
  const buffer = await file.arrayBuffer();
  const hashBuffer = await window.crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function formatDurationSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "—";
  if (sec < 60) return `${Math.ceil(sec)}s`;
  const m = Math.floor(sec / 60);
  const s = Math.ceil(sec % 60);
  return `${m}m ${s}s`;
}

const QueueItemRow = React.memo(function QueueItemRow({
  item,
  uploading,
  errorExpanded,
  onToggleError,
  onRemove,
}: {
  item: QueuedFile;
  uploading: boolean;
  errorExpanded: boolean;
  onToggleError: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div
      className={`rounded-xl border p-3 space-y-1.5 ${
        item.status === "ERROR"
          ? "border-red-500/40 bg-red-950/20"
          : item.status === "DONE"
            ? "border-emerald-500/30 bg-emerald-950/15"
            : "border-zinc-800 bg-[#0B0B0E]"
      }`}
    >
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          {item.mediaKind === "VIDEO" ? (
            <Film className="h-4 w-4 text-[#FF5A1F] shrink-0" />
          ) : (
            <FileImage className="h-4 w-4 text-[#FF5A1F] shrink-0" />
          )}
          <span className="truncate font-medium text-white">
            {item.file.name}
          </span>
          <span className="text-zinc-500 shrink-0">
            {formatBytes(item.file.size)}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {item.status === "DONE" ? (
            <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Uploaded
            </span>
          ) : item.status === "ERROR" ? (
            <button
              type="button"
              onClick={() => onToggleError(item.id)}
              className="inline-flex items-center gap-1 text-red-400 font-semibold cursor-pointer"
            >
              Failed
              {errorExpanded ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          ) : item.status === "CANCELLED" ? (
            <span className="text-zinc-500">Cancelled</span>
          ) : item.status === "QUEUED" ? (
            <span className="text-zinc-400">Waiting</span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[#FF7A47] font-semibold">
              <Loader2 className="h-3 w-3 animate-spin" />
              {item.status === "HASHING"
                ? "Preparing"
                : item.status === "VERIFYING"
                  ? "Saving"
                  : `${item.progress}%`}
            </span>
          )}

          {item.status === "QUEUED" && !uploading && (
            <button
              type="button"
              onClick={() => onRemove(item.id)}
              className="text-zinc-500 hover:text-red-400 cursor-pointer"
              aria-label="Remove from queue"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {(item.status === "UPLOADING" || item.status === "VERIFYING") && (
        <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
          <div
            className="h-full bg-[#FF5A1F] transition-all duration-150"
            style={{ width: `${item.progress}%` }}
          />
        </div>
      )}

      {item.error && errorExpanded && (
        <p className="text-[11px] text-red-300 bg-red-950/40 rounded px-2 py-1">
          {item.error}
        </p>
      )}
    </div>
  );
});

export default function UploadCenterPage() {
  const { user, quota, storageSettings, refreshSession } = useSession();
  const [events, setEvents] = useState<SportEvent[]>([]);
  const [sports, setSports] = useState<SportCategory[]>([]);
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [queue, setQueue] = useState<QueuedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const [eventId, setEventId] = useState("");
  const [sport, setSport] = useState("");
  const [fixtureId, setFixtureId] = useState("");
  const [tags, setTags] = useState("");
  const [description, setDescription] = useState("");
  const [concurrency, setConcurrency] = useState<number>(3);
  const [uploading, setUploading] = useState(false);
  const [globalError, setGlobalError] = useState("");
  const [sessionExpired, setSessionExpired] = useState(false);
  const [expandedErrors, setExpandedErrors] = useState<Record<string, boolean>>({});
  const [uploadStartMs, setUploadStartMs] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const activeXhrsRef = useRef<Set<XMLHttpRequest>>(new Set());
  const cancelledAllRef = useRef(false);
  const folderCacheRef = useRef<Map<string, string>>(new Map());
  const refreshPromiseRef = useRef<Promise<boolean> | null>(null);
  const lastRefreshedAtRef = useRef<number>(0);
  const queueRef = useRef<QueuedFile[]>([]);

  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  useEffect(() => {
    Promise.all([
      fetch("/api/events").then((r) => r.json()),
      fetch("/api/sports").then((r) => r.json()),
      fetch("/api/fixtures?scope=aiml").then((r) =>
        r.ok ? r.json() : { fixtures: [] }
      ),
    ]).then(([eData, sData, fData]) => {
      setEvents(eData.events || []);
      setSports(sData.categories || []);
      setFixtures(
        (fData.fixtures || []).filter((f: Fixture) => !f.isConditional)
      );
    });
  }, []);

  useEffect(() => {
    if (!uploading) return;
    const t = setInterval(() => setNowMs(Date.now()), 500);
    return () => clearInterval(t);
  }, [uploading]);

  // Clear folder cache when target destination changes
  useEffect(() => {
    folderCacheRef.current.clear();
  }, [eventId, sport, fixtureId]);

  const stats = useMemo(() => {
    const total = queue.length;
    const photos = queue.filter((q) => q.mediaKind === "PHOTO").length;
    const videos = queue.filter((q) => q.mediaKind === "VIDEO").length;
    const done = queue.filter((q) => q.status === "DONE").length;
    const failed = queue.filter((q) => q.status === "ERROR").length;
    const waiting = queue.filter((q) => q.status === "QUEUED").length;
    const active = queue.filter(
      (q) =>
        q.status === "HASHING" ||
        q.status === "UPLOADING" ||
        q.status === "VERIFYING"
    ).length;

    const totalBytes = queue.reduce((s, q) => s + q.file.size, 0);
    const uploadedBytes = queue.reduce(
      (s, q) =>
        s + (q.status === "DONE" ? q.file.size : Math.min(q.uploadedBytes, q.file.size)),
      0
    );
    const overallPct =
      totalBytes > 0 ? Math.min(100, Math.round((uploadedBytes / totalBytes) * 100)) : 0;

    let speedBps = 0;
    let etaSeconds = 0;
    if (uploading && uploadStartMs && nowMs > uploadStartMs && uploadedBytes > 0) {
      const elapsedSec = Math.max(0.5, (nowMs - uploadStartMs) / 1000);
      speedBps = uploadedBytes / elapsedSec;
      const remaining = Math.max(0, totalBytes - uploadedBytes);
      etaSeconds = speedBps > 0 ? remaining / speedBps : 0;
    }

    return {
      total,
      photos,
      videos,
      done,
      failed,
      waiting,
      active,
      totalBytes,
      uploadedBytes,
      overallPct,
      speedBps,
      etaSeconds,
    };
  }, [queue, uploading, uploadStartMs, nowMs]);

  if (!user || !storageSettings || !quota) return null;

  if (!canUploadMedia(user.role)) {
    return (
      <Card className="p-10 text-center max-w-xl mx-auto mt-10">
        <ShieldAlert className="h-10 w-10 text-[#FF5A1F] mx-auto mb-3" />
        <h1 className="font-display text-3xl font-bold uppercase text-white">
          Upload Restricted
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Club Members have browse &amp; view permissions. Contact an administrator
          if you need Media Member upload access.
        </p>
      </Card>
    );
  }

  const isDriveReady = quota.configured;
  const isExhausted =
    quota.warningLevel === "EXHAUSTED" ||
    (quota.availableBytes !== null && quota.availableBytes <= 0);

  async function ensureFreshSupabaseSession(force = false): Promise<boolean> {
    if (!isSupabaseConfigured()) return true;
    if (refreshPromiseRef.current) {
      return refreshPromiseRef.current;
    }

    const run = async (): Promise<boolean> => {
      try {
        const supabase = createSupabaseBrowserClient();
        const { data } = await supabase.auth.getSession();
        const expiresAt = data.session?.expires_at
          ? data.session.expires_at * 1000
          : 0;
        const recentlyRefreshed = Date.now() - lastRefreshedAtRef.current < 5000;
        const isFresh = Boolean(data.session) && expiresAt - Date.now() >= 5 * 60 * 1000;
        if (isFresh && (!force || recentlyRefreshed)) {
          return true;
        }
        const { data: refreshed, error } =
          await supabase.auth.refreshSession();
        if (error || !refreshed.session) {
          return false;
        }
        lastRefreshedAtRef.current = Date.now();
        return true;
      } catch {
        return false;
      }
    };

    const promise = run().finally(() => {
      if (refreshPromiseRef.current === promise) {
        refreshPromiseRef.current = null;
      }
    });
    refreshPromiseRef.current = promise;
    return promise;
  }

  async function fetchWithSessionRetry(
    url: string,
    init: RequestInit
  ): Promise<Response> {
    const maxTransientAttempts = 3;
    let lastError: unknown;

    for (let attempt = 1; attempt <= maxTransientAttempts; attempt++) {
      if (cancelledAllRef.current) {
        throw new Error("CANCELLED");
      }

      try {
        let res = await fetch(url, init);
        if (res.status === 401) {
          const refreshed = await ensureFreshSupabaseSession(true);
          if (refreshed) {
            res = await fetch(url, init);
          } else {
            setSessionExpired(true);
            cancelledAllRef.current = true;
            return res;
          }
        }

        const isTransientStatus =
          res.status === 429 || (res.status >= 500 && res.status !== 507);
        if (!isTransientStatus || attempt >= maxTransientAttempts) {
          return res;
        }
      } catch (err) {
        lastError = err;
        if (attempt >= maxTransientAttempts) {
          throw err;
        }
      }

      const backoffMs =
        Math.min(3000, 350 * Math.pow(2, attempt - 1)) +
        Math.floor(Math.random() * 250);
      await new Promise((r) => setTimeout(r, backoffMs));
    }

    throw lastError instanceof Error
      ? lastError
      : new Error("Transient request failure.");
  }

  const handleToggleError = useCallback((id: string) => {
    setExpandedErrors((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }, []);

  const handleRemoveQueued = useCallback((id: string) => {
    setQueue((prev) => prev.filter((q) => q.id !== id));
  }, []);

  function updateQueueItem(id: string, patch: Partial<QueuedFile>) {
    setQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }

  function enqueueFiles(fileList: File[]) {
    setGlobalError("");
    const valid: QueuedFile[] = [];
    const skipped: string[] = [];

    for (const f of fileList) {
      const mimeType = inferMimeType(f);
      const isImage = mimeType.startsWith("image/");
      const isVideo = mimeType.startsWith("video/");

      if (!isImage && !isVideo) {
        skipped.push(`${f.name} (unsupported type)`);
        continue;
      }

      const limitMb = isVideo
        ? storageSettings!.singleVideoLimitMb
        : storageSettings!.singlePhotoLimitMb;

      const mediaKind: "PHOTO" | "VIDEO" = isVideo ? "VIDEO" : "PHOTO";
      const exceeds = f.size > limitMb * 1024 * 1024;

      valid.push({
        id: `${f.name}-${f.size}-${Date.now()}-${Math.random()}`,
        file: f,
        mimeType,
        mediaKind,
        progress: 0,
        uploadedBytes: 0,
        status: exceeds ? "ERROR" : "QUEUED",
        error: exceeds
          ? `Exceeds ${limitMb} MB single ${isVideo ? "video" : "photo"} limit (${formatBytes(f.size)}).`
          : undefined,
      });
    }

    if (skipped.length > 0) {
      setGlobalError(`Skipped ${skipped.length} unsupported file(s): ${skipped.slice(0, 3).join(", ")}`);
    }

    setQueue((prev) => [...prev, ...valid]);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    if (!isDriveReady || isExhausted || uploading) return;
    enqueueFiles(Array.from(e.dataTransfer.files || []));
  }

  function cancelPendingAndActive() {
    cancelledAllRef.current = true;
    activeXhrsRef.current.forEach((xhr) => xhr.abort());
    activeXhrsRef.current.clear();
    setQueue((prev) =>
      prev.map((q) =>
        q.status === "QUEUED" ||
        q.status === "HASHING" ||
        q.status === "UPLOADING"
          ? { ...q, status: "CANCELLED" }
          : q
      )
    );
    setUploading(false);
  }

  function uploadSinglePut(
    uploadUrl: string,
    item: QueuedFile
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      activeXhrsRef.current.add(xhr);
      xhr.open("PUT", uploadUrl, true);
      xhr.setRequestHeader("Content-Type", item.mimeType);

      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable) {
          const pct = Math.max(1, Math.min(99, Math.round((ev.loaded / ev.total) * 100)));
          updateQueueItem(item.id, { progress: pct, uploadedBytes: ev.loaded });
        }
      };

      xhr.onload = () => {
        activeXhrsRef.current.delete(xhr);
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const parsed = JSON.parse(xhr.responseText);
            if (parsed.id) resolve(parsed.id);
            else reject(new Error("Google Drive did not return a file ID."));
          } catch {
            reject(new Error("Invalid Google Drive upload response."));
          }
        } else {
          reject(new Error(`Google Drive HTTP ${xhr.status} during upload.`));
        }
      };

      xhr.onerror = () => {
        activeXhrsRef.current.delete(xhr);
        reject(new Error("Network interruption while uploading to Google Drive."));
      };

      xhr.onabort = () => {
        activeXhrsRef.current.delete(xhr);
        reject(new Error("CANCELLED"));
      };

      xhr.send(item.file);
    });
  }

  function sendChunk(
    uploadUrl: string,
    chunk: Blob,
    start: number,
    endInclusive: number,
    total: number,
    mimeType: string,
    itemId: string
  ): Promise<{ done: boolean; driveFileId?: string; status: number }> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      activeXhrsRef.current.add(xhr);
      xhr.open("PUT", uploadUrl, true);
      xhr.setRequestHeader("Content-Type", mimeType);
      xhr.setRequestHeader(
        "Content-Range",
        `bytes ${start}-${endInclusive}/${total}`
      );

      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable) {
          const currentUploaded = start + ev.loaded;
          const pct = Math.min(99, Math.round((currentUploaded / total) * 100));
          updateQueueItem(itemId, {
            progress: pct,
            uploadedBytes: currentUploaded,
          });
        }
      };

      xhr.onload = () => {
        activeXhrsRef.current.delete(xhr);
        if (xhr.status === 308) {
          resolve({ done: false, status: 308 });
        } else if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const parsed = JSON.parse(xhr.responseText);
            if (parsed.id) {
              resolve({ done: true, driveFileId: parsed.id, status: xhr.status });
            } else {
              reject(new Error("Drive final chunk missing file ID."));
            }
          } catch {
            reject(new Error("Invalid Drive final chunk response."));
          }
        } else {
          const err = new Error(`Chunk failed (HTTP ${xhr.status}).`) as Error & {
            httpStatus?: number;
          };
          err.httpStatus = xhr.status;
          reject(err);
        }
      };

      xhr.onerror = () => {
        activeXhrsRef.current.delete(xhr);
        reject(new Error("Network error during video chunk upload."));
      };

      xhr.onabort = () => {
        activeXhrsRef.current.delete(xhr);
        reject(new Error("CANCELLED"));
      };

      xhr.send(chunk);
    });
  }

  async function uploadChunkedResumable(
    uploadUrl: string,
    item: QueuedFile
  ): Promise<string> {
    const total = item.file.size;
    let offset = 0;

    while (offset < total) {
      if (cancelledAllRef.current) throw new Error("CANCELLED");

      const endExclusive = Math.min(offset + CHUNK_SIZE_BYTES, total);
      const chunk = item.file.slice(offset, endExclusive);
      let attempt = 0;
      let chunkDone = false;

      while (!chunkDone) {
        try {
          const res = await sendChunk(
            uploadUrl,
            chunk,
            offset,
            endExclusive - 1,
            total,
            item.mimeType,
            item.id
          );
          if (res.done && res.driveFileId) {
            return res.driveFileId;
          }
          chunkDone = true;
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Chunk failed";
          if (msg === "CANCELLED") throw err;
          const status = (err as { httpStatus?: number })?.httpStatus;
          if (status === 404 || status === 410) {
            throw new Error(
              "Upload session expired on Google Drive. Click Retry to start a fresh session."
            );
          }
          attempt += 1;
          if (attempt >= MAX_CHUNK_RETRIES) {
            throw err;
          }
          await new Promise((r) => setTimeout(r, 1000 * Math.pow(2, attempt - 1)));
        }
      }

      offset = endExclusive;
    }

    throw new Error("Video upload finished chunks without confirmation.");
  }

  async function processQueueItem(
    item: QueuedFile,
    batchTotalBytes: number,
    batchHasVideo: boolean
  ): Promise<boolean> {
    if (cancelledAllRef.current) return false;

    const selectedEvent = events.find((e) => e.id === eventId);
    const effectiveSport = sport || selectedEvent?.sport || undefined;
    const selectedSport = sports.find((s) => s.name === effectiveSport);
    const parsedTags = tags
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    let driveFileId = item.driveFileId;
    let targetFolderId = item.targetFolderId;
    let fileHash = item.fileHash;

    // Recovery: if Drive upload already succeeded in a prior attempt, skip directly to /complete
    if (!driveFileId) {
      if (item.mediaKind === "PHOTO") {
        updateQueueItem(item.id, { status: "HASHING", progress: 0, error: undefined });
        fileHash = await computeFileSha256(item.file);
      } else {
        // Never load video files into ArrayBuffer memory on mobile
        updateQueueItem(item.id, { status: "UPLOADING", progress: 0, error: undefined });
      }
      if (cancelledAllRef.current) return false;

      const cacheKey = `${eventId}|${effectiveSport || ""}|${fixtureId}|${item.mediaKind}`;
      const cachedFolder = folderCacheRef.current.get(cacheKey);

      const sessionRes = await fetchWithSessionRetry("/api/media/upload-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: item.file.name,
          mimeType: item.mimeType,
          fileSizeBytes: item.file.size,
          fileHash,
          batchTotalBytes,
          batchHasVideo,
          eventId: eventId || undefined,
          sport: effectiveSport,
          fixtureId: fixtureId || undefined,
          cachedTargetFolderId: cachedFolder,
        }),
      });

      const sessionData = await sessionRes.json().catch(() => ({}));
      if (sessionRes.status === 401) {
        updateQueueItem(item.id, {
          status: "QUEUED",
          error: "Session expired — paused safely. Re-authenticate to resume.",
        });
        return false;
      }
      if (!sessionRes.ok || !sessionData.uploadUrl) {
        updateQueueItem(item.id, {
          status: "ERROR",
          error: sessionData.error || `Session error (HTTP ${sessionRes.status}).`,
        });
        return false;
      }

      targetFolderId = sessionData.targetFolderId;
      if (targetFolderId) {
        folderCacheRef.current.set(cacheKey, targetFolderId);
      }

      updateQueueItem(item.id, {
        status: "UPLOADING",
        progress: 1,
        targetFolderId,
        fileHash,
      });

      if (item.file.size > CHUNK_THRESHOLD_BYTES || item.mediaKind === "VIDEO") {
        driveFileId = await uploadChunkedResumable(sessionData.uploadUrl, item);
      } else {
        let putAttempt = 0;
        while (true) {
          try {
            driveFileId = await uploadSinglePut(sessionData.uploadUrl, item);
            break;
          } catch (err) {
            const msg = err instanceof Error ? err.message : "";
            const isTransientPut =
              msg !== "CANCELLED" &&
              (msg.includes("Network interruption") ||
                msg.includes("HTTP 5") ||
                msg.includes("HTTP 429"));
            putAttempt += 1;
            if (!isTransientPut || putAttempt >= 3 || cancelledAllRef.current) {
              throw err;
            }
            const delayMs =
              Math.min(2500, 400 * Math.pow(2, putAttempt - 1)) +
              Math.floor(Math.random() * 250);
            await new Promise((r) => setTimeout(r, delayMs));
          }
        }
      }

      // Persist Drive File ID on item immediately so Supabase retry never duplicates Drive files
      updateQueueItem(item.id, {
        driveFileId,
        progress: 100,
        uploadedBytes: item.file.size,
      });
    }

    updateQueueItem(item.id, { status: "VERIFYING", progress: 100 });

    const completeRes = await fetchWithSessionRetry("/api/media/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        driveFileId,
        driveFolderId: targetFolderId || undefined,
        title: item.file.name.replace(/\.[^.]+$/, ""),
        description: description || undefined,
        eventId: eventId || undefined,
        fixtureId: fixtureId || undefined,
        sport: effectiveSport,
        sportId: selectedSport?.id,
        tags: parsedTags,
        fileHash,
      }),
    });

    const completeData = await completeRes.json().catch(() => ({}));
    if (completeRes.status === 401) {
      updateQueueItem(item.id, {
        status: "ERROR",
        driveFileId, // Preserved so resuming never re-uploads to Drive
        error:
          "Session expired after Drive upload. Re-authenticate and click Retry Failed to save metadata.",
      });
      return false;
    }
    if (!completeRes.ok) {
      updateQueueItem(item.id, {
        status: "ERROR",
        driveFileId, // Keep driveFileId for zero-duplicate recovery!
        error:
          completeData.error ||
          "Uploaded to Drive, but Supabase registration failed. Click Retry Failed to reconcile.",
      });
      return false;
    }

    updateQueueItem(item.id, {
      status: "DONE",
      progress: 100,
      uploadedBytes: item.file.size,
      error: undefined,
    });
    return true;
  }

  async function runBatch(targetStatuses: Array<QueuedFile["status"]>) {
    if (uploading || !isDriveReady || isExhausted) return;
    const candidates = queueRef.current.filter((q) =>
      targetStatuses.includes(q.status)
    );
    if (candidates.length === 0) return;

    setGlobalError("");
    setSessionExpired(false);

    const sessionOk = await ensureFreshSupabaseSession(false);
    if (!sessionOk) {
      setSessionExpired(true);
      setGlobalError(
        "Your session has expired. Please sign in again, then click Resume / Retry to continue unfinished uploads."
      );
      return;
    }

    cancelledAllRef.current = false;
    setUploading(true);
    setUploadStartMs(Date.now());
    setNowMs(Date.now());

    // Reset ERROR items back to QUEUED before starting
    setQueue((prev) =>
      prev.map((q) =>
        targetStatuses.includes(q.status)
          ? { ...q, status: "QUEUED", error: undefined }
          : q
      )
    );

    const batchTotalBytes = candidates.reduce((s, q) => s + q.file.size, 0);
    const batchHasVideo = candidates.some((q) => q.mediaKind === "VIDEO");

    const photoItems = candidates.filter((q) => q.mediaKind === "PHOTO");
    const videoItems = candidates.filter((q) => q.mediaKind === "VIDEO");

    let successCounter = 0;

    // Pre-resolve destination folder once before starting the parallel photo worker pool
    const selectedEvent = events.find((e) => e.id === eventId);
    const effectiveSport = sport || selectedEvent?.sport || undefined;
    const photoCacheKey = `${eventId}|${effectiveSport || ""}|${fixtureId}|PHOTO`;
    if (
      photoItems.length > 0 &&
      photoItems.some((p) => !p.driveFileId) &&
      !folderCacheRef.current.has(photoCacheKey)
    ) {
      try {
        const folderRes = await fetchWithSessionRetry(
          "/api/media/upload-session",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              resolveFolderOnly: true,
              mimeType: photoItems[0].mimeType || "image/jpeg",
              eventId: eventId || undefined,
              sport: effectiveSport,
              fixtureId: fixtureId || undefined,
            }),
          }
        );
        if (folderRes.ok) {
          const folderData = await folderRes.json().catch(() => ({}));
          if (folderData.targetFolderId) {
            folderCacheRef.current.set(photoCacheKey, folderData.targetFolderId);
          }
        } else if (folderRes.status === 401) {
          setUploading(false);
          return;
        }
      } catch {
        // Graceful fallback: individual workers will resolve if pre-resolution fails
      }
    }

    // 1. Controlled parallel photo worker pool
    if (photoItems.length > 0) {
      let idx = 0;
      const workerCount = Math.min(Math.max(1, concurrency), photoItems.length);
      const workers = Array.from({ length: workerCount }, async () => {
        while (idx < photoItems.length && !cancelledAllRef.current) {
          const current = photoItems[idx++];
          try {
            const ok = await processQueueItem(
              current,
              batchTotalBytes,
              batchHasVideo
            );
            if (ok) successCounter += 1;
          } catch (err) {
            const msg = err instanceof Error ? err.message : "Upload failed.";
            updateQueueItem(current.id, {
              status: msg === "CANCELLED" ? "CANCELLED" : "ERROR",
              error: msg === "CANCELLED" ? undefined : msg,
            });
          }
        }
      });
      await Promise.all(workers);
    }

    // 2. Reliable chunked video uploads (1 concurrent video stream to protect bandwidth & mobile memory)
    for (const vid of videoItems) {
      if (cancelledAllRef.current) break;
      try {
        const ok = await processQueueItem(vid, batchTotalBytes, batchHasVideo);
        if (ok) successCounter += 1;
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Video upload failed.";
        updateQueueItem(vid.id, {
          status: msg === "CANCELLED" ? "CANCELLED" : "ERROR",
          error: msg === "CANCELLED" ? undefined : msg,
        });
      }
    }

    setUploading(false);
    if (successCounter > 0) {
      await refreshSession();
    }
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <Badge variant="orange" className="mb-2">
            CONCURRENT PHOTO + CHUNKED VIDEO ENGINE
          </Badge>
          <h1 className="font-display text-4xl font-extrabold uppercase text-white">
            Upload Center
          </h1>
          <p className="text-sm text-zinc-400">
            Parallel photo uploads ({concurrency}x concurrency) and 8 MB chunked
            resumable video uploads directly to Google Drive.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <span>Photo Concurrency:</span>
          <Select
            value={String(concurrency)}
            onChange={(e) => setConcurrency(Number(e.target.value))}
            disabled={uploading}
            className="w-20"
          >
            <option value="2">2x</option>
            <option value="3">3x</option>
            <option value="4">4x</option>
          </Select>
        </div>
      </div>

      {!isDriveReady && (
        <div className="rounded-2xl border border-amber-500/50 bg-amber-950/50 p-5 flex items-start gap-3">
          <AlertTriangle className="h-6 w-6 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-200 space-y-1">
            <h2 className="font-display text-xl font-bold uppercase text-amber-300">
              Google Drive Configuration Required
            </h2>
            <p>
              Uploads are disabled until{" "}
              <code className="text-white">
                {quota.missingConfig.join(", ")}
              </code>{" "}
              are set in <code className="text-white">.env.local</code>.
            </p>
          </div>
        </div>
      )}

      {/* Upload Limits */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-3.5">
          <span className="text-[11px] text-zinc-500 uppercase font-semibold">
            Single Photo
          </span>
          <p className="font-display text-2xl font-bold text-white mt-0.5">
            {formatMbOrGb(storageSettings.singlePhotoLimitMb)}
          </p>
        </Card>
        <Card className="p-3.5">
          <span className="text-[11px] text-zinc-500 uppercase font-semibold">
            Single Video
          </span>
          <p className="font-display text-2xl font-bold text-white mt-0.5">
            {formatMbOrGb(storageSettings.singleVideoLimitMb)}
          </p>
        </Card>
        <Card className="p-3.5">
          <span className="text-[11px] text-zinc-500 uppercase font-semibold">
            Photo Batch
          </span>
          <p className="font-display text-2xl font-bold text-white mt-0.5">
            {formatMbOrGb(storageSettings.photoBatchLimitMb)}
          </p>
        </Card>
        <Card className="p-3.5">
          <span className="text-[11px] text-zinc-500 uppercase font-semibold">
            Video Batch
          </span>
          <p className="font-display text-2xl font-bold text-white mt-0.5">
            {formatMbOrGb(storageSettings.videoBatchLimitMb)}
          </p>
        </Card>
      </div>

      {/* Live Upload Dashboard KPIs */}
      {queue.length > 0 && (
        <Card className="p-5 border-zinc-800 bg-zinc-900/70 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 text-center">
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-2.5">
              <div className="text-lg font-extrabold text-white">{stats.total}</div>
              <div className="text-[10px] text-zinc-400">Selected</div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-2.5">
              <div className="text-lg font-extrabold text-zinc-200">{stats.photos}</div>
              <div className="text-[10px] text-zinc-400">Photos</div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-2.5">
              <div className="text-lg font-extrabold text-zinc-200">{stats.videos}</div>
              <div className="text-[10px] text-zinc-400">Videos</div>
            </div>
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5">
              <div className="text-lg font-extrabold text-emerald-400">{stats.done}</div>
              <div className="text-[10px] text-emerald-200">Uploaded</div>
            </div>
            <div className="rounded-xl border border-[#FF5A1F]/30 bg-[#FF5A1F]/10 p-2.5">
              <div className="text-lg font-extrabold text-[#FF7A47]">{stats.active}</div>
              <div className="text-[10px] text-zinc-300">Uploading</div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-2.5">
              <div className="text-lg font-extrabold text-zinc-300">{stats.waiting}</div>
              <div className="text-[10px] text-zinc-400">Waiting</div>
            </div>
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-2.5">
              <div className="text-lg font-extrabold text-red-400">{stats.failed}</div>
              <div className="text-[10px] text-red-200">Failed</div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-2.5">
              <div className="text-lg font-extrabold text-white">{stats.overallPct}%</div>
              <div className="text-[10px] text-zinc-400">Overall</div>
            </div>
          </div>

          {/* Overall Progress Bar + Speed / ETA */}
          <div className="space-y-1.5">
            <div className="h-2 w-full rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-[#FF5A1F] transition-all duration-200"
                style={{ width: `${stats.overallPct}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between text-[11px] text-zinc-400">
              <span>
                {formatBytes(stats.uploadedBytes)} / {formatBytes(stats.totalBytes)}
              </span>
              <span>
                {stats.speedBps > 0
                  ? `${(stats.speedBps / (1024 * 1024)).toFixed(2)} MB/s • ETA ${formatDurationSeconds(stats.etaSeconds)}`
                  : uploading
                    ? "Calculating speed..."
                    : "Ready"}
              </span>
            </div>
          </div>
        </Card>
      )}

      <Card className="p-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runBatch(["QUEUED"]);
          }}
          className="space-y-5"
        >
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 sm:p-10 text-center transition-colors ${
              !isDriveReady || isExhausted
                ? "border-zinc-800 bg-zinc-950/40 opacity-50 cursor-not-allowed"
                : isDragging
                  ? "border-[#FF5A1F] bg-[#FF5A1F]/10 cursor-pointer"
                  : "border-zinc-700 bg-[#0B0B0E] hover:border-[#FF5A1F] cursor-pointer"
            }`}
          >
            <UploadCloud className="h-10 w-10 text-[#FF5A1F] mb-3" />
            <span className="font-display text-2xl font-bold uppercase text-white">
              Select or Drop Photos &amp; Videos
            </span>
            <span className="mt-1 text-xs text-zinc-400">
              Select 50+ photos or large videos •{" "}
              {quota.availableBytes !== null
                ? `${formatBytes(quota.availableBytes)} available`
                : isDriveReady
                  ? "Drive ready"
                  : "Drive setup required"}
            </span>
            <input
              type="file"
              multiple
              disabled={!isDriveReady || isExhausted || uploading}
              accept="image/*,video/*"
              onChange={(e) => {
                const inputEl = e.currentTarget;
                const picked = Array.from(inputEl.files || []);
                if (picked.length > 0) {
                  enqueueFiles(picked);
                }
                setTimeout(() => {
                  inputEl.value = "";
                }, 0);
              }}
              className="hidden"
            />
          </label>

          {/* iPhone / Mobile Fast-Selection Helper */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-zinc-800/80 bg-zinc-950/60 px-3.5 py-2.5 text-[11px] text-zinc-400">
            <span>
              <strong className="text-zinc-200">iPhone tip:</strong> Selecting
              multiple 4K/iCloud videos from Photos may pause inside iOS while
              iOS prepares/converts them. For instant selection of large videos,
              use <strong className="text-zinc-200">Files App</strong>.
            </span>
            <label
              className={`shrink-0 inline-flex items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 font-semibold text-zinc-200 hover:border-[#FF5A1F] hover:text-white transition-colors ${
                !isDriveReady || isExhausted || uploading
                  ? "opacity-50 pointer-events-none"
                  : "cursor-pointer"
              }`}
            >
              Choose from Files
              <input
                type="file"
                multiple
                disabled={!isDriveReady || isExhausted || uploading}
                accept=".mp4,.mov,.m4v,.webm,.mkv,.3gp,.jpg,.jpeg,.png,.webp,.heic,.heif,.avif"
                onChange={(e) => {
                  const inputEl = e.currentTarget;
                  const picked = Array.from(inputEl.files || []);
                  if (picked.length > 0) {
                    enqueueFiles(picked);
                  }
                  setTimeout(() => {
                    inputEl.value = "";
                  }, 0);
                }}
                className="hidden"
              />
            </label>
          </div>

          {/* Queue Controls */}
          {queue.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-zinc-300">
                  Upload Queue ({queue.length} files)
                </span>
                <div className="flex flex-wrap gap-2">
                  {stats.failed > 0 && !uploading && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => runBatch(["ERROR"])}
                      className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                      Retry Failed ({stats.failed})
                    </Button>
                  )}
                  {stats.failed > 0 && !uploading && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        setQueue((prev) =>
                          prev.filter((q) => q.status !== "ERROR")
                        )
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove Failed
                    </Button>
                  )}
                  {stats.done > 0 && !uploading && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        setQueue((prev) =>
                          prev.filter((q) => q.status !== "DONE")
                        )
                      }
                    >
                      Clear Completed
                    </Button>
                  )}
                  {uploading && (
                    <Button
                      type="button"
                      size="sm"
                      variant="danger"
                      onClick={cancelPendingAndActive}
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Cancel Pending
                    </Button>
                  )}
                </div>
              </div>

              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {queue.map((item) => (
                  <QueueItemRow
                    key={item.id}
                    item={item}
                    uploading={uploading}
                    errorExpanded={expandedErrors[item.id] ?? true}
                    onToggleError={handleToggleError}
                    onRemove={handleRemoveQueued}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Destination Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1.5">
                Sport Category
              </label>
              <Select value={sport} onChange={(e) => setSport(e.target.value)}>
                <option value="">Select Sport (or inherit from event)</option>
                {sports.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1.5">
                Assign to Event Gallery
              </label>
              <Select
                value={eventId}
                onChange={(e) => setEventId(e.target.value)}
              >
                <option value="">General Club Archive</option>
                {events.map((evt) => (
                  <option key={evt.id} value={evt.id}>
                    {evt.title} ({evt.sport})
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1.5">
                Match Folder (Optional)
              </label>
              <Select
                value={fixtureId}
                onChange={(e) => setFixtureId(e.target.value)}
              >
                <option value="">Sport Folder Only</option>
                {fixtures
                  .filter((f) => !sport || f.sport === sport)
                  .map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.matchNo || "Match"}: {f.teamA || "TBD"} vs{" "}
                      {f.teamB || "TBD"} ({f.sport})
                    </option>
                  ))}
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1.5">
                Tags (comma separated)
              </label>
              <Input
                placeholder="cricket, finals, floodlights"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1.5">
                Batch Caption / Notes
              </label>
              <Input
                placeholder="Shot on Sony A7 IV — Evening session"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          {sessionExpired && (
            <div className="rounded-xl border border-amber-500/50 bg-amber-950/50 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200">
              <span>
                Session expired mid-batch. Completed uploads are saved. Sign in
                in a new tab and click Resume Unfinished.
              </span>
              <div className="flex gap-2">
                <Link
                  href="/signin"
                  target="_blank"
                  className="font-bold underline text-white"
                >
                  Sign In ↗
                </Link>
                <button
                  type="button"
                  onClick={() => runBatch(["QUEUED", "ERROR", "CANCELLED"])}
                  className="font-bold underline text-[#FF7A47] cursor-pointer"
                >
                  Resume Unfinished
                </button>
              </div>
            </div>
          )}

          {globalError && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300">
              {globalError}
            </div>
          )}

          {stats.done > 0 && !uploading && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 flex items-center justify-between text-xs text-emerald-300">
              <span>
                {stats.done} file(s) uploaded to Google Drive and registered in
                Supabase!
              </span>
              <Link href="/media" className="font-bold underline">
                Open Media Library →
              </Link>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <Button
              type="submit"
              disabled={
                stats.waiting === 0 || !isDriveReady || isExhausted || uploading
              }
            >
              <UploadCloud className="h-4 w-4" />
              {uploading
                ? `Uploading (${stats.overallPct}%)...`
                : `Upload ${stats.waiting} Queued File(s)`}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
