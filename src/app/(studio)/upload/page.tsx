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
  Pause,
  Play,
  RefreshCw,
  RotateCw,
  ShieldAlert,
  Smartphone,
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
import {
  clearAllPersistedJobs,
  computeFileFingerprint,
  deletePersistedJobs,
  getAdaptiveConcurrency,
  loadPersistedJobs,
  savePersistedJobsBatch,
  type PersistedUploadJob,
  type UploadJobStatus,
} from "@/lib/upload-queue-db";
import { formatBytes, formatMbOrGb } from "@/lib/utils";
import type { Fixture, SportCategory, SportEvent } from "@/types";

const CHUNK_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB (multiple of 256 KB required by Google Drive)
const CHUNK_THRESHOLD_BYTES = 12 * 1024 * 1024; // Use chunked resumable upload for files > 12 MB
const MAX_CHUNK_RETRIES = 3;
const SELECTION_CHUNK_SIZE = 25; // Process 25 files per animation frame to keep UI responsive on 200-300+ selections
const PROGRESS_THROTTLE_MS = 150;
const VIRTUAL_ROW_HEIGHT = 72;
const VIRTUAL_CONTAINER_HEIGHT = 340;
const VIRTUAL_OVERSCAN = 5;

interface QueuedFile {
  id: string;
  fingerprint: string;
  file?: File;
  fileName: string;
  fileSize: number;
  lastModified: number;
  mimeType: string;
  mediaKind: "PHOTO" | "VIDEO";
  progress: number;
  uploadedBytes: number;
  status: UploadJobStatus;
  error?: string;
  driveFileId?: string;
  resumableUploadUrl?: string;
  nextChunkOffset?: number;
  targetFolderId?: string;
  fileHash?: string;
  createdAt: number;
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
  // Only hash photos <= 25 MB in browser to keep mobile Safari/Chrome memory-safe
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

function toPersistedJob(
  item: QueuedFile,
  meta: {
    eventId?: string;
    sport?: string;
    fixtureId?: string;
    tags?: string;
    description?: string;
  }
): PersistedUploadJob {
  return {
    id: item.id,
    fingerprint: item.fingerprint,
    fileName: item.fileName,
    fileSize: item.fileSize,
    mimeType: item.mimeType,
    lastModified: item.lastModified,
    mediaKind: item.mediaKind,
    status: item.status,
    progress: item.progress,
    uploadedBytes: item.uploadedBytes,
    driveFileId: item.driveFileId,
    resumableUploadUrl: item.resumableUploadUrl,
    nextChunkOffset: item.nextChunkOffset,
    targetFolderId: item.targetFolderId,
    fileHash: item.fileHash,
    eventId: meta.eventId,
    sport: meta.sport,
    fixtureId: meta.fixtureId,
    tags: meta.tags,
    description: meta.description,
    error: item.error,
    createdAt: item.createdAt,
    updatedAt: Date.now(),
  };
}

const STATUS_BADGE_MAP: Record<
  UploadJobStatus,
  { label: string; className: string }
> = {
  QUEUED: { label: "Queued", className: "text-zinc-400" },
  HASHING: { label: "Preparing", className: "text-[#FF7A47]" },
  UPLOADING: { label: "Uploading", className: "text-[#FF7A47]" },
  PAUSED: { label: "Paused", className: "text-amber-300" },
  INTERRUPTED: { label: "Interrupted", className: "text-amber-400" },
  RETRYING: { label: "Retrying", className: "text-amber-300" },
  VERIFYING: { label: "Saving", className: "text-[#FF7A47]" },
  DONE: { label: "Completed", className: "text-emerald-400" },
  CANCELLED: { label: "Cancelled", className: "text-zinc-500" },
  ERROR: { label: "Failed", className: "text-red-400" },
};

const QueueItemRow = React.memo(function QueueItemRow({
  item,
  uploading,
  errorExpanded,
  onToggleError,
  onRemove,
  onRetrySingle,
}: {
  item: QueuedFile;
  uploading: boolean;
  errorExpanded: boolean;
  onToggleError: (id: string) => void;
  onRemove: (id: string) => void;
  onRetrySingle: (id: string) => void;
}) {
  const isActive =
    item.status === "HASHING" ||
    item.status === "UPLOADING" ||
    item.status === "VERIFYING" ||
    item.status === "RETRYING";

  const canRemove =
    !isActive &&
    (!uploading ||
      item.status === "QUEUED" ||
      item.status === "PAUSED" ||
      item.status === "INTERRUPTED" ||
      item.status === "ERROR" ||
      item.status === "CANCELLED");

  const badge = STATUS_BADGE_MAP[item.status];

  return (
    <div
      className={`rounded-xl border px-3 py-2.5 flex flex-col justify-center gap-1.5 h-[64px] ${
        item.status === "ERROR"
          ? "border-red-500/40 bg-red-950/20"
          : item.status === "DONE"
            ? "border-emerald-500/30 bg-emerald-950/15"
            : item.status === "INTERRUPTED" || item.status === "PAUSED"
              ? "border-amber-500/35 bg-amber-950/15"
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
            {item.fileName}
          </span>
          <span className="text-zinc-500 shrink-0">
            {formatBytes(item.fileSize)}
          </span>
          {!item.file && item.status !== "DONE" && (
            <span className="hidden sm:inline-block text-[10px] text-amber-300/90 bg-amber-500/10 border border-amber-500/30 rounded px-1.5 py-0.5 shrink-0">
              Re-select file
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {item.status === "DONE" ? (
            <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Completed
            </span>
          ) : item.status === "ERROR" ? (
            <div className="flex items-center gap-1.5">
              {!uploading && item.file && (
                <button
                  type="button"
                  onClick={() => onRetrySingle(item.id)}
                  className="text-[11px] font-semibold text-amber-300 hover:text-amber-200 cursor-pointer"
                  title="Retry this file"
                >
                  Retry
                </button>
              )}
              <button
                type="button"
                onClick={() => onToggleError(item.id)}
                className="inline-flex items-center gap-1 text-red-400 font-semibold cursor-pointer"
                title={item.error || "View error"}
              >
                Failed
                {errorExpanded ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          ) : isActive ? (
            <span className="inline-flex items-center gap-1 text-[#FF7A47] font-semibold">
              <Loader2 className="h-3 w-3 animate-spin" />
              {item.status === "UPLOADING"
                ? `${item.progress}%`
                : badge.label}
            </span>
          ) : (
            <span className={`font-medium ${badge.className}`}>
              {badge.label}
              {item.progress > 0 && item.progress < 100
                ? ` (${item.progress}%)`
                : ""}
            </span>
          )}

          {canRemove && (
            <button
              type="button"
              onClick={() => onRemove(item.id)}
              className="text-zinc-500 hover:text-red-400 cursor-pointer"
              aria-label="Cancel or remove file"
              title="Remove from queue"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {isActive || (item.status === "PAUSED" && item.progress > 0) ? (
        <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
          <div
            className="h-full bg-[#FF5A1F] transition-all duration-150"
            style={{ width: `${item.progress}%` }}
          />
        </div>
      ) : item.error && errorExpanded ? (
        <p className="text-[11px] text-red-300 truncate">{item.error}</p>
      ) : null}
    </div>
  );
});

function VirtualQueueList({
  items,
  uploading,
  expandedErrors,
  onToggleError,
  onRemove,
  onRetrySingle,
}: {
  items: QueuedFile[];
  uploading: boolean;
  expandedErrors: Record<string, boolean>;
  onToggleError: (id: string) => void;
  onRemove: (id: string) => void;
  onRetrySingle: (id: string) => void;
}) {
  const [scrollTop, setScrollTop] = useState(0);
  const totalHeight = items.length * VIRTUAL_ROW_HEIGHT;
  const visibleCount = Math.ceil(VIRTUAL_CONTAINER_HEIGHT / VIRTUAL_ROW_HEIGHT);
  const startIndex = Math.max(
    0,
    Math.floor(scrollTop / VIRTUAL_ROW_HEIGHT) - VIRTUAL_OVERSCAN
  );
  const endIndex = Math.min(
    items.length,
    startIndex + visibleCount + VIRTUAL_OVERSCAN * 2
  );
  const visibleItems = items.slice(startIndex, endIndex);

  return (
    <div
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
      style={{ maxHeight: `${VIRTUAL_CONTAINER_HEIGHT}px` }}
      className="overflow-y-auto pr-1 relative"
    >
      <div style={{ height: `${totalHeight}px`, position: "relative" }}>
        {visibleItems.map((item, offsetIdx) => {
          const actualIdx = startIndex + offsetIdx;
          return (
            <div
              key={item.id}
              style={{
                position: "absolute",
                top: `${actualIdx * VIRTUAL_ROW_HEIGHT}px`,
                left: 0,
                right: 0,
                height: `${VIRTUAL_ROW_HEIGHT}px`,
              }}
            >
              <QueueItemRow
                item={item}
                uploading={uploading}
                errorExpanded={expandedErrors[item.id] ?? true}
                onToggleError={onToggleError}
                onRemove={onRemove}
                onRetrySingle={onRetrySingle}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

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
  const [concurrencyMode, setConcurrencyMode] = useState<number | "AUTO">("AUTO");
  const [effectiveConcurrency, setEffectiveConcurrency] = useState<number>(3);

  const [uploading, setUploading] = useState(false);
  const [paused, setPaused] = useState(false);
  const [globalError, setGlobalError] = useState("");
  const [sessionExpired, setSessionExpired] = useState(false);
  const [expandedErrors, setExpandedErrors] = useState<Record<string, boolean>>({});
  const [uploadStartMs, setUploadStartMs] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [selectionProgress, setSelectionProgress] = useState<{
    active: boolean;
    processed: number;
    total: number;
  }>({ active: false, processed: 0, total: 0 });
  const [recoveredBanner, setRecoveredBanner] = useState<{
    total: number;
    missingHandles: number;
  } | null>(null);

  const [wakeLockSupported, setWakeLockSupported] = useState(false);
  const [wakeLockEnabled, setWakeLockEnabled] = useState(true);
  const [wakeLockActive, setWakeLockActive] = useState(false);

  const activeXhrsRef = useRef<Set<XMLHttpRequest>>(new Set());
  const cancelledAllRef = useRef(false);
  const pausedRef = useRef(false);
  const autoResumeOnVisibleRef = useRef(false);
  const folderCacheRef = useRef<Map<string, string>>(new Map());
  const refreshPromiseRef = useRef<Promise<boolean> | null>(null);
  const lastRefreshedAtRef = useRef<number>(0);
  const queueRef = useRef<QueuedFile[]>([]);
  const progressThrottleRef = useRef<Map<string, number>>(new Map());
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  const persistTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  useEffect(() => {
    setEffectiveConcurrency(getAdaptiveConcurrency(concurrencyMode));
  }, [concurrencyMode]);

  useEffect(() => {
    setWakeLockSupported(
      typeof navigator !== "undefined" && "wakeLock" in navigator
    );
  }, []);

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

  // Load persisted unfinished jobs from IndexedDB on mount
  useEffect(() => {
    let active = true;
    loadPersistedJobs().then((jobs) => {
      if (!active || jobs.length === 0) return;
      const restored: QueuedFile[] = jobs.map((j) => {
        const wasInFlight =
          j.status === "UPLOADING" ||
          j.status === "HASHING" ||
          j.status === "VERIFYING" ||
          j.status === "RETRYING";
        return {
          id: j.id,
          fingerprint: j.fingerprint,
          fileName: j.fileName,
          fileSize: j.fileSize,
          lastModified: j.lastModified,
          mimeType: j.mimeType,
          mediaKind: j.mediaKind,
          progress: j.progress,
          uploadedBytes: j.uploadedBytes,
          status: wasInFlight ? "INTERRUPTED" : j.status,
          error: wasInFlight
            ? "Upload interrupted when tab closed or suspended. Re-select files to resume."
            : j.error,
          driveFileId: j.driveFileId,
          resumableUploadUrl: j.resumableUploadUrl,
          nextChunkOffset: j.nextChunkOffset,
          targetFolderId: j.targetFolderId,
          fileHash: j.fileHash,
          createdAt: j.createdAt,
        };
      });

      const firstMeta = jobs.find((j) => j.eventId || j.sport || j.fixtureId);
      if (firstMeta?.eventId) setEventId(firstMeta.eventId);
      if (firstMeta?.sport) setSport(firstMeta.sport);
      if (firstMeta?.fixtureId) setFixtureId(firstMeta.fixtureId);
      if (firstMeta?.tags) setTags(firstMeta.tags);
      if (firstMeta?.description) setDescription(firstMeta.description);

      const unfinished = restored.filter((r) => r.status !== "DONE").length;
      if (unfinished > 0) {
        setRecoveredBanner({
          total: restored.length,
          missingHandles: unfinished,
        });
      }
      setQueue(restored);
    });
    return () => {
      active = false;
    };
  }, []);

  // Debounced IndexedDB persistence whenever queue changes
  const flushQueueToIndexedDb = useCallback(() => {
    const current = queueRef.current;
    if (current.length === 0) return;
    const meta = { eventId, sport, fixtureId, tags, description };
    void savePersistedJobsBatch(current.map((q) => toPersistedJob(q, meta)));
  }, [eventId, sport, fixtureId, tags, description]);

  useEffect(() => {
    if (queue.length === 0) return;
    if (persistTimerRef.current) clearTimeout(persistTimerRef.current);
    persistTimerRef.current = setTimeout(() => {
      flushQueueToIndexedDb();
    }, 400);
    return () => {
      if (persistTimerRef.current) clearTimeout(persistTimerRef.current);
    };
  }, [queue, flushQueueToIndexedDb]);

  // Speed/ETA ticker
  useEffect(() => {
    if (!uploading) return;
    const t = setInterval(() => setNowMs(Date.now()), 500);
    return () => clearInterval(t);
  }, [uploading]);

  // Clear folder cache when target destination changes
  useEffect(() => {
    folderCacheRef.current.clear();
  }, [eventId, sport, fixtureId]);

  // Screen Wake Lock management
  const acquireWakeLock = useCallback(async () => {
    if (
      !wakeLockSupported ||
      !wakeLockEnabled ||
      typeof document === "undefined" ||
      document.visibilityState !== "visible"
    ) {
      return;
    }
    try {
      if (wakeLockRef.current) return;
      const sentinel = await navigator.wakeLock.request("screen");
      wakeLockRef.current = sentinel;
      setWakeLockActive(true);
      sentinel.addEventListener("release", () => {
        wakeLockRef.current = null;
        setWakeLockActive(false);
      });
    } catch {
      setWakeLockActive(false);
    }
  }, [wakeLockSupported, wakeLockEnabled]);

  const releaseWakeLock = useCallback(async () => {
    try {
      if (wakeLockRef.current) {
        await wakeLockRef.current.release();
        wakeLockRef.current = null;
      }
    } catch {
      // Ignore release errors
    } finally {
      setWakeLockActive(false);
    }
  }, []);

  useEffect(() => {
    if (uploading && wakeLockEnabled) {
      void acquireWakeLock();
    } else {
      void releaseWakeLock();
    }
  }, [uploading, wakeLockEnabled, acquireWakeLock, releaseWakeLock]);

  // Single-pass stats calculation for 200-300+ items
  const stats = useMemo(() => {
    let photos = 0;
    let videos = 0;
    let done = 0;
    let failed = 0;
    let waiting = 0;
    let active = 0;
    let interrupted = 0;
    let pausedCount = 0;
    let totalBytes = 0;
    let uploadedBytes = 0;

    for (const q of queue) {
      if (q.mediaKind === "PHOTO") photos++;
      else videos++;

      if (q.status === "DONE") done++;
      else if (q.status === "ERROR") failed++;
      else if (q.status === "QUEUED") waiting++;
      else if (q.status === "INTERRUPTED") interrupted++;
      else if (q.status === "PAUSED") pausedCount++;
      else if (
        q.status === "HASHING" ||
        q.status === "UPLOADING" ||
        q.status === "VERIFYING" ||
        q.status === "RETRYING"
      ) {
        active++;
      }

      totalBytes += q.fileSize;
      uploadedBytes +=
        q.status === "DONE" ? q.fileSize : Math.min(q.uploadedBytes, q.fileSize);
    }

    const total = queue.length;
    const overallPct =
      totalBytes > 0
        ? Math.min(100, Math.round((uploadedBytes / totalBytes) * 100))
        : 0;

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
      interrupted,
      pausedCount,
      totalBytes,
      uploadedBytes,
      overallPct,
      speedBps,
      etaSeconds,
    };
  }, [queue, uploading, uploadStartMs, nowMs]);

  const handleToggleError = useCallback((id: string) => {
    setExpandedErrors((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }, []);

  const handleRemoveQueued = useCallback((id: string) => {
    setQueue((prev) => prev.filter((q) => q.id !== id));
    void deletePersistedJobs([id]);
  }, []);

  const updateQueueItem = useCallback((id: string, patch: Partial<QueuedFile>) => {
    setQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }, []);

  const updateProgressThrottled = useCallback(
    (id: string, pct: number, uploadedBytes: number) => {
      const now = Date.now();
      const last = progressThrottleRef.current.get(id) || 0;
      if (pct < 100 && now - last < PROGRESS_THROTTLE_MS) return;
      progressThrottleRef.current.set(id, now);
      updateQueueItem(id, { progress: pct, uploadedBytes });
    },
    [updateQueueItem]
  );

  const enqueueFiles = useCallback(
    (fileList: File[]) => {
      if (!storageSettings || fileList.length === 0) return;
      setGlobalError("");

      const total = fileList.length;
      if (total > SELECTION_CHUNK_SIZE) {
        setSelectionProgress({ active: true, processed: 0, total });
      }

      let cursor = 0;
      let skippedCount = 0;
      const skippedSamples: string[] = [];

      const processChunk = () => {
        const end = Math.min(cursor + SELECTION_CHUNK_SIZE, total);
        const batch: QueuedFile[] = [];
        const relinkedMap = new Map<string, File>();

        const existingByFingerprint = new Map<string, QueuedFile>();
        for (const q of queueRef.current) {
          existingByFingerprint.set(q.fingerprint, q);
        }

        for (let i = cursor; i < end; i++) {
          const f = fileList[i];
          const mimeType = inferMimeType(f);
          const isImage = mimeType.startsWith("image/");
          const isVideo = mimeType.startsWith("video/");

          if (!isImage && !isVideo) {
            skippedCount++;
            if (skippedSamples.length < 3) skippedSamples.push(f.name);
            continue;
          }

          const fingerprint = computeFileFingerprint(f);
          const existing = existingByFingerprint.get(fingerprint);

          if (existing) {
            if (!existing.file && existing.status !== "DONE") {
              relinkedMap.set(existing.id, f);
            }
            continue;
          }

          const limitMb = isVideo
            ? storageSettings.singleVideoLimitMb
            : storageSettings.singlePhotoLimitMb;
          const mediaKind: "PHOTO" | "VIDEO" = isVideo ? "VIDEO" : "PHOTO";
          const exceeds = f.size > limitMb * 1024 * 1024;

          batch.push({
            id: `${f.name}-${f.size}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            fingerprint,
            file: f,
            fileName: f.name,
            fileSize: f.size,
            lastModified: f.lastModified || 0,
            mimeType,
            mediaKind,
            progress: 0,
            uploadedBytes: 0,
            status: exceeds ? "ERROR" : "QUEUED",
            error: exceeds
              ? `Exceeds ${limitMb} MB single ${isVideo ? "video" : "photo"} limit (${formatBytes(f.size)}).`
              : undefined,
            createdAt: Date.now() + i,
          });
        }

        if (batch.length > 0 || relinkedMap.size > 0) {
          setQueue((prev) => {
            const next = prev.map((q) => {
              const relinkedFile = relinkedMap.get(q.id);
              if (!relinkedFile) return q;
              return {
                ...q,
                file: relinkedFile,
                status: q.status === "INTERRUPTED" ? "QUEUED" : q.status,
                error: undefined,
              };
            });
            return batch.length > 0 ? [...next, ...batch] : next;
          });
        }

        cursor = end;
        if (cursor < total) {
          setSelectionProgress({ active: true, processed: cursor, total });
          if (typeof window !== "undefined" && "requestAnimationFrame" in window) {
            window.requestAnimationFrame(processChunk);
          } else {
            setTimeout(processChunk, 0);
          }
        } else {
          setSelectionProgress({ active: false, processed: total, total });
          setRecoveredBanner((prev) => {
            if (!prev) return null;
            const remainingMissing = queueRef.current.filter(
              (q) => !q.file && q.status !== "DONE"
            ).length;
            return remainingMissing === 0
              ? null
              : { ...prev, missingHandles: remainingMissing };
          });
          if (skippedCount > 0) {
            setGlobalError(
              `Skipped ${skippedCount} unsupported file(s): ${skippedSamples.join(", ")}`
            );
          }
        }
      };

      processChunk();
    },
    [storageSettings]
  );

  const ensureFreshSupabaseSession = useCallback(
    async (force = false): Promise<boolean> => {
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
          const recentlyRefreshed =
            Date.now() - lastRefreshedAtRef.current < 5000;
          const isFresh =
            Boolean(data.session) && expiresAt - Date.now() >= 5 * 60 * 1000;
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
    },
    []
  );

  const fetchWithSessionRetry = useCallback(
    async (url: string, init: RequestInit): Promise<Response> => {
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
    },
    [ensureFreshSupabaseSession]
  );

  function uploadSinglePut(uploadUrl: string, item: QueuedFile): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!item.file) {
        reject(new Error("File handle unavailable. Re-select file to resume."));
        return;
      }
      const xhr = new XMLHttpRequest();
      activeXhrsRef.current.add(xhr);
      xhr.open("PUT", uploadUrl, true);
      xhr.setRequestHeader("Content-Type", item.mimeType);

      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable) {
          const pct = Math.max(
            1,
            Math.min(99, Math.round((ev.loaded / ev.total) * 100))
          );
          updateProgressThrottled(item.id, pct, ev.loaded);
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
        reject(new Error(pausedRef.current ? "PAUSED" : "CANCELLED"));
      };

      xhr.send(item.file);
    });
  }

  async function queryResumableOffset(
    uploadUrl: string,
    totalBytes: number
  ): Promise<{
    expired: boolean;
    doneDriveFileId?: string;
    nextOffset: number;
  }> {
    try {
      const res = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Range": `bytes */${totalBytes}` },
      });
      if (res.status === 200 || res.status === 201) {
        const json = await res.json().catch(() => ({}));
        if (json.id) {
          return {
            expired: false,
            doneDriveFileId: json.id,
            nextOffset: totalBytes,
          };
        }
      }
      if (res.status === 308) {
        const range = res.headers.get("range");
        if (range) {
          const match = range.match(/bytes=0-(\d+)/);
          if (match) {
            return {
              expired: false,
              nextOffset: Number(match[1]) + 1,
            };
          }
        }
        return { expired: false, nextOffset: 0 };
      }
      if (res.status === 404 || res.status === 410) {
        return { expired: true, nextOffset: 0 };
      }
    } catch {
      // Network error while checking; let chunk upload retry
    }
    return { expired: false, nextOffset: 0 };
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
          updateProgressThrottled(itemId, pct, currentUploaded);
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
        reject(new Error(pausedRef.current ? "PAUSED" : "CANCELLED"));
      };

      xhr.send(chunk);
    });
  }

  async function uploadChunkedResumable(
    uploadUrl: string,
    item: QueuedFile,
    initialOffset = 0
  ): Promise<string> {
    if (!item.file) {
      throw new Error("File handle unavailable. Re-select file to resume.");
    }
    const total = item.file.size;
    let offset = Math.max(0, initialOffset);

    while (offset < total) {
      if (cancelledAllRef.current) {
        throw new Error(pausedRef.current ? "PAUSED" : "CANCELLED");
      }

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
          updateQueueItem(item.id, { nextChunkOffset: endExclusive });
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Chunk failed";
          if (msg === "CANCELLED" || msg === "PAUSED") throw err;
          const status = (err as { httpStatus?: number })?.httpStatus;
          if (status === 404 || status === 410) {
            updateQueueItem(item.id, {
              resumableUploadUrl: undefined,
              nextChunkOffset: 0,
            });
            throw new Error(
              "Upload session expired on Google Drive. Click Retry to start a fresh session."
            );
          }
          attempt += 1;
          if (attempt >= MAX_CHUNK_RETRIES) {
            throw err;
          }
          updateQueueItem(item.id, { status: "RETRYING" });
          const delayMs =
            1000 * Math.pow(2, attempt - 1) + Math.floor(Math.random() * 250);
          await new Promise((r) => setTimeout(r, delayMs));
          updateQueueItem(item.id, { status: "UPLOADING" });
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
    if (!item.driveFileId && !item.file) {
      updateQueueItem(item.id, {
        status: "INTERRUPTED",
        error: "File handle missing after reload. Re-select file to resume.",
      });
      return false;
    }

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
    let resumableUploadUrl = item.resumableUploadUrl;
    let startOffset = item.nextChunkOffset || 0;

    if (!driveFileId && item.file) {
      const isChunked =
        item.file.size > CHUNK_THRESHOLD_BYTES || item.mediaKind === "VIDEO";

      // Check existing Google Drive resumable session before creating a new one
      if (isChunked && resumableUploadUrl) {
        const probe = await queryResumableOffset(
          resumableUploadUrl,
          item.file.size
        );
        if (probe.doneDriveFileId) {
          driveFileId = probe.doneDriveFileId;
          updateQueueItem(item.id, {
            driveFileId,
            progress: 100,
            uploadedBytes: item.file.size,
          });
        } else if (probe.expired) {
          resumableUploadUrl = undefined;
          startOffset = 0;
        } else {
          startOffset = probe.nextOffset;
        }
      }

      if (!driveFileId) {
        if (!resumableUploadUrl) {
          if (item.mediaKind === "PHOTO") {
            updateQueueItem(item.id, {
              status: "HASHING",
              progress: 0,
              error: undefined,
            });
            fileHash = await computeFileSha256(item.file);
          } else {
            updateQueueItem(item.id, {
              status: "UPLOADING",
              progress: 0,
              error: undefined,
            });
          }
          if (cancelledAllRef.current) return false;

          const cacheKey = `${eventId}|${effectiveSport || ""}|${fixtureId}|${item.mediaKind}`;
          const cachedFolder = folderCacheRef.current.get(cacheKey);

          const sessionRes = await fetchWithSessionRetry(
            "/api/media/upload-session",
            {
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
            }
          );

          const sessionData = await sessionRes.json().catch(() => ({}));
          if (sessionRes.status === 401) {
            updateQueueItem(item.id, {
              status: "INTERRUPTED",
              error:
                "Session expired — paused safely. Re-authenticate to resume.",
            });
            return false;
          }
          if (!sessionRes.ok || !sessionData.uploadUrl) {
            updateQueueItem(item.id, {
              status: "ERROR",
              error:
                sessionData.error ||
                `Session error (HTTP ${sessionRes.status}).`,
            });
            return false;
          }

          targetFolderId = sessionData.targetFolderId;
          resumableUploadUrl = sessionData.uploadUrl;
          if (targetFolderId) {
            folderCacheRef.current.set(cacheKey, targetFolderId);
          }
        }

        updateQueueItem(item.id, {
          status: "UPLOADING",
          progress: Math.max(
            1,
            Math.round((startOffset / Math.max(1, item.file.size)) * 100)
          ),
          targetFolderId,
          resumableUploadUrl,
          nextChunkOffset: startOffset,
          fileHash,
        });

        if (isChunked && resumableUploadUrl) {
          driveFileId = await uploadChunkedResumable(
            resumableUploadUrl,
            item,
            startOffset
          );
        } else if (resumableUploadUrl) {
          let putAttempt = 0;
          while (true) {
            try {
              driveFileId = await uploadSinglePut(resumableUploadUrl, item);
              break;
            } catch (err) {
              const msg = err instanceof Error ? err.message : "";
              const isTransientPut =
                msg !== "CANCELLED" &&
                msg !== "PAUSED" &&
                (msg.includes("Network interruption") ||
                  msg.includes("HTTP 5") ||
                  msg.includes("HTTP 429"));
              putAttempt += 1;
              if (!isTransientPut || putAttempt >= 3 || cancelledAllRef.current) {
                throw err;
              }
              updateQueueItem(item.id, { status: "RETRYING" });
              const delayMs =
                Math.min(2500, 400 * Math.pow(2, putAttempt - 1)) +
                Math.floor(Math.random() * 250);
              await new Promise((r) => setTimeout(r, delayMs));
              updateQueueItem(item.id, { status: "UPLOADING" });
            }
          }
        }

        updateQueueItem(item.id, {
          driveFileId,
          progress: 100,
          uploadedBytes: item.file.size,
        });
      }
    }

    updateQueueItem(item.id, { status: "VERIFYING", progress: 100 });

    const completeRes = await fetchWithSessionRetry("/api/media/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        driveFileId,
        driveFolderId: targetFolderId || undefined,
        title: item.fileName.replace(/\.[^.]+$/, ""),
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
        status: "INTERRUPTED",
        driveFileId,
        error:
          "Session expired after Drive upload. Re-authenticate and resume to save metadata.",
      });
      return false;
    }
    if (!completeRes.ok) {
      updateQueueItem(item.id, {
        status: "ERROR",
        driveFileId,
        error:
          completeData.error ||
          "Uploaded to Drive, but Supabase registration failed. Click Retry to reconcile.",
      });
      return false;
    }

    updateQueueItem(item.id, {
      status: "DONE",
      progress: 100,
      uploadedBytes: item.fileSize,
      resumableUploadUrl: undefined,
      error: undefined,
    });
    return true;
  }

  const runBatch = useCallback(
    async (
      targetStatuses: UploadJobStatus[],
      onlyItemId?: string
    ) => {
      if (uploading || !quota?.configured) return;
      const isExhaustedLocal =
        quota.warningLevel === "EXHAUSTED" ||
        (quota.availableBytes !== null && quota.availableBytes <= 0);
      if (isExhaustedLocal) return;

      const candidates = queueRef.current.filter(
        (q) =>
          targetStatuses.includes(q.status) &&
          (!onlyItemId || q.id === onlyItemId) &&
          (Boolean(q.file) || Boolean(q.driveFileId))
      );
      if (candidates.length === 0) return;

      setGlobalError("");
      setSessionExpired(false);
      setPaused(false);
      pausedRef.current = false;
      autoResumeOnVisibleRef.current = false;

      const sessionOk = await ensureFreshSupabaseSession(false);
      if (!sessionOk) {
        setSessionExpired(true);
        setGlobalError(
          "Your session has expired. Please sign in again, then click Resume Unfinished."
        );
        return;
      }

      cancelledAllRef.current = false;
      setUploading(true);
      setUploadStartMs(Date.now());
      setNowMs(Date.now());

      const candidateIds = new Set(candidates.map((c) => c.id));
      setQueue((prev) =>
        prev.map((q) =>
          candidateIds.has(q.id)
            ? { ...q, status: "QUEUED", error: undefined }
            : q
        )
      );

      const batchTotalBytes = candidates.reduce((s, q) => s + q.fileSize, 0);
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
              folderCacheRef.current.set(
                photoCacheKey,
                folderData.targetFolderId
              );
            }
          } else if (folderRes.status === 401) {
            setUploading(false);
            return;
          }
        } catch {
          // Graceful fallback: individual workers resolve if pre-resolution fails
        }
      }

      const activeWorkerCount = getAdaptiveConcurrency(concurrencyMode);
      setEffectiveConcurrency(activeWorkerCount);

      if (photoItems.length > 0) {
        let idx = 0;
        const workerCount = Math.min(activeWorkerCount, photoItems.length);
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
              const wasHiddenInterruption =
                typeof document !== "undefined" &&
                document.visibilityState === "hidden" &&
                msg !== "CANCELLED" &&
                msg !== "PAUSED";
              if (wasHiddenInterruption) {
                autoResumeOnVisibleRef.current = true;
              }
              updateQueueItem(current.id, {
                status:
                  msg === "PAUSED"
                    ? "PAUSED"
                    : msg === "CANCELLED"
                      ? "CANCELLED"
                      : wasHiddenInterruption
                        ? "INTERRUPTED"
                        : "ERROR",
                error:
                  msg === "CANCELLED" || msg === "PAUSED"
                    ? undefined
                    : wasHiddenInterruption
                      ? "Paused by browser while inactive. Will resume automatically."
                      : msg,
              });
            }
          }
        });
        await Promise.all(workers);
      }

      for (const vid of videoItems) {
        if (cancelledAllRef.current) break;
        try {
          const ok = await processQueueItem(vid, batchTotalBytes, batchHasVideo);
          if (ok) successCounter += 1;
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Video upload failed.";
          const wasHiddenInterruption =
            typeof document !== "undefined" &&
            document.visibilityState === "hidden" &&
            msg !== "CANCELLED" &&
            msg !== "PAUSED";
          if (wasHiddenInterruption) {
            autoResumeOnVisibleRef.current = true;
          }
          updateQueueItem(vid.id, {
            status:
              msg === "PAUSED"
                ? "PAUSED"
                : msg === "CANCELLED"
                  ? "CANCELLED"
                  : wasHiddenInterruption
                    ? "INTERRUPTED"
                    : "ERROR",
            error:
              msg === "CANCELLED" || msg === "PAUSED"
                ? undefined
                : wasHiddenInterruption
                  ? "Paused by browser while inactive. Will resume automatically."
                  : msg,
          });
        }
      }

      setUploading(false);
      flushQueueToIndexedDb();
      if (successCounter > 0) {
        await refreshSession();
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      uploading,
      quota,
      concurrencyMode,
      events,
      eventId,
      sport,
      fixtureId,
      ensureFreshSupabaseSession,
      fetchWithSessionRetry,
      flushQueueToIndexedDb,
      refreshSession,
      updateQueueItem,
    ]
  );

  // Background / screen-lock resilience via visibilitychange, pagehide & pageshow
  useEffect(() => {
    const handleVisibilityOrHide = () => {
      if (document.visibilityState === "hidden") {
        flushQueueToIndexedDb();
      } else if (document.visibilityState === "visible") {
        if (uploading && wakeLockEnabled) {
          void acquireWakeLock();
        }
        if (
          !uploading &&
          !pausedRef.current &&
          (autoResumeOnVisibleRef.current ||
            queueRef.current.some(
              (q) => q.status === "INTERRUPTED" && Boolean(q.file || q.driveFileId)
            ))
        ) {
          autoResumeOnVisibleRef.current = false;
          void runBatch(["INTERRUPTED", "QUEUED"]);
        }
      }
    };

    const handlePageHide = () => {
      flushQueueToIndexedDb();
    };

    const handlePageShow = () => {
      if (
        !uploading &&
        !pausedRef.current &&
        queueRef.current.some(
          (q) => q.status === "INTERRUPTED" && Boolean(q.file || q.driveFileId)
        )
      ) {
        void runBatch(["INTERRUPTED", "QUEUED"]);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityOrHide);
    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("pageshow", handlePageShow);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityOrHide);
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, [uploading, wakeLockEnabled, acquireWakeLock, flushQueueToIndexedDb, runBatch]);

  const handleRetrySingle = useCallback(
    (id: string) => {
      void runBatch(["ERROR", "INTERRUPTED", "PAUSED"], id);
    },
    [runBatch]
  );

  function pauseAllUploads() {
    pausedRef.current = true;
    cancelledAllRef.current = true;
    setPaused(true);
    activeXhrsRef.current.forEach((xhr) => xhr.abort());
    activeXhrsRef.current.clear();
    setQueue((prev) =>
      prev.map((q) =>
        q.status === "QUEUED" ||
        q.status === "HASHING" ||
        q.status === "UPLOADING" ||
        q.status === "RETRYING"
          ? { ...q, status: "PAUSED" }
          : q
      )
    );
    setUploading(false);
    flushQueueToIndexedDb();
  }

  function cancelPendingAndActive() {
    pausedRef.current = false;
    cancelledAllRef.current = true;
    setPaused(false);
    activeXhrsRef.current.forEach((xhr) => xhr.abort());
    activeXhrsRef.current.clear();
    setQueue((prev) =>
      prev.map((q) =>
        q.status === "QUEUED" ||
        q.status === "HASHING" ||
        q.status === "UPLOADING" ||
        q.status === "PAUSED" ||
        q.status === "RETRYING"
          ? { ...q, status: "CANCELLED" }
          : q
      )
    );
    setUploading(false);
    flushQueueToIndexedDb();
  }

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
  const resumableInMemoryCount = queue.filter(
    (q) =>
      (q.status === "QUEUED" ||
        q.status === "PAUSED" ||
        q.status === "INTERRUPTED") &&
      Boolean(q.file || q.driveFileId)
  ).length;

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    if (!isDriveReady || isExhausted || uploading) return;
    enqueueFiles(Array.from(e.dataTransfer.files || []));
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <Badge variant="orange" className="mb-2">
            RESUMABLE PERSISTENT UPLOAD ENGINE
          </Badge>
          <h1 className="font-display text-4xl font-extrabold uppercase text-white">
            Upload Center
          </h1>
          <p className="text-sm text-zinc-400">
            Non-blocking 200+ photo selection, IndexedDB recovery,{" "}
            {effectiveConcurrency}x adaptive concurrency, and 8 MB chunked video
            uploads.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
          {wakeLockSupported && (
            <label className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={wakeLockEnabled}
                onChange={(e) => setWakeLockEnabled(e.target.checked)}
                className="accent-[#FF5A1F]"
              />
              <Smartphone className="h-3.5 w-3.5 text-[#FF5A1F]" />
              <span className="text-zinc-200 font-medium">
                Keep Screen Awake
              </span>
              {wakeLockActive && (
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
              )}
            </label>
          )}

          <div className="flex items-center gap-2">
            <span>Concurrency:</span>
            <Select
              value={String(concurrencyMode)}
              onChange={(e) => {
                const v = e.target.value;
                setConcurrencyMode(v === "AUTO" ? "AUTO" : Number(v));
              }}
              disabled={uploading}
              className="w-28"
            >
              <option value="AUTO">Auto ({effectiveConcurrency}x)</option>
              <option value="2">2x</option>
              <option value="3">3x</option>
              <option value="4">4x</option>
            </Select>
          </div>
        </div>
      </div>

      {/* Automatic Recovery Notice */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 px-4 py-3 flex items-start gap-3 text-xs text-zinc-300">
        <RefreshCw className="h-4 w-4 text-[#FF5A1F] shrink-0 mt-0.5" />
        <span>
          Your uploads are protected by automatic recovery. On iPhone, Safari
          may pause uploads when the screen locks. Reopen MAIDAN to resume
          interrupted uploads.
        </span>
      </div>

      {recoveredBanner && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-200">
          <div>
            <strong className="text-amber-300 uppercase tracking-wide">
              Recovered Unfinished Queue ({recoveredBanner.missingHandles} pending)
            </strong>
            <p className="mt-1 text-amber-200/85">
              Completed uploads are preserved. Re-select the same photos/videos
              to automatically match and resume unfinished files without
              duplicating completed ones.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => {
              setRecoveredBanner(null);
              setQueue([]);
              void clearAllPersistedJobs();
            }}
          >
            Clear Saved Queue
          </Button>
        </div>
      )}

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
              <div className="text-[10px] text-emerald-200">Completed</div>
            </div>
            <div className="rounded-xl border border-[#FF5A1F]/30 bg-[#FF5A1F]/10 p-2.5">
              <div className="text-lg font-extrabold text-[#FF7A47]">{stats.active}</div>
              <div className="text-[10px] text-zinc-300">Uploading</div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-2.5">
              <div className="text-lg font-extrabold text-zinc-300">
                {stats.waiting + stats.pausedCount + stats.interrupted}
              </div>
              <div className="text-[10px] text-zinc-400">Remaining</div>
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
                    : paused
                      ? "Paused"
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
            void runBatch(["QUEUED", "INTERRUPTED", "PAUSED"]);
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
              Supports 200+ photos or large videos •{" "}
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

          {selectionProgress.active && (
            <div className="rounded-xl border border-[#FF5A1F]/30 bg-[#FF5A1F]/10 px-4 py-2.5 flex items-center justify-between text-xs text-zinc-200">
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FF5A1F]" />
                Adding files to queue progressively...
              </span>
              <span className="font-semibold">
                {selectionProgress.processed} / {selectionProgress.total}
              </span>
            </div>
          )}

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

          {/* Queue Controls & Virtualized List */}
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
                      onClick={() => void runBatch(["ERROR"])}
                      className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                      Retry All Failed ({stats.failed})
                    </Button>
                  )}
                  {stats.failed > 0 && !uploading && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        const removeIds = queue
                          .filter((q) => q.status === "ERROR")
                          .map((q) => q.id);
                        setQueue((prev) =>
                          prev.filter((q) => q.status !== "ERROR")
                        );
                        void deletePersistedJobs(removeIds);
                      }}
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
                      onClick={() => {
                        const removeIds = queue
                          .filter((q) => q.status === "DONE")
                          .map((q) => q.id);
                        setQueue((prev) =>
                          prev.filter((q) => q.status !== "DONE")
                        );
                        void deletePersistedJobs(removeIds);
                      }}
                    >
                      Clear Completed
                    </Button>
                  )}
                  {uploading && (
                    <>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={pauseAllUploads}
                      >
                        <Pause className="h-3.5 w-3.5" />
                        Pause
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="danger"
                        onClick={cancelPendingAndActive}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel Pending
                      </Button>
                    </>
                  )}
                </div>
              </div>

              <VirtualQueueList
                items={queue}
                uploading={uploading}
                expandedErrors={expandedErrors}
                onToggleError={handleToggleError}
                onRemove={handleRemoveQueued}
                onRetrySingle={handleRetrySingle}
              />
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
                  onClick={() =>
                    void runBatch([
                      "QUEUED",
                      "ERROR",
                      "CANCELLED",
                      "INTERRUPTED",
                      "PAUSED",
                    ])
                  }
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
                resumableInMemoryCount === 0 ||
                !isDriveReady ||
                isExhausted ||
                uploading
              }
            >
              {paused ? (
                <Play className="h-4 w-4" />
              ) : (
                <UploadCloud className="h-4 w-4" />
              )}
              {uploading
                ? `Uploading (${stats.overallPct}%)...`
                : paused || stats.interrupted > 0
                  ? `Resume ${resumableInMemoryCount} File(s)`
                  : `Upload ${resumableInMemoryCount} Queued File(s)`}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
