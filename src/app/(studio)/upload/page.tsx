"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  FileImage,
  Film,
  ShieldAlert,
  UploadCloud,
  X,
  XCircle,
} from "lucide-react";
import { useSession } from "@/components/providers/SessionContext";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";
import { canUploadMedia } from "@/lib/rbac";
import { formatBytes, formatMbOrGb } from "@/lib/utils";
import type { SportCategory, SportEvent } from "@/types";

interface QueuedFile {
  id: string;
  file: File;
  progress: number;
  status:
    | "QUEUED"
    | "HASHING"
    | "UPLOADING"
    | "VERIFYING"
    | "DONE"
    | "CANCELLED"
    | "ERROR";
  error?: string;
}

async function computeFileSha256(file: File): Promise<string | undefined> {
  // Hash files up to 150 MB in browser for fast duplicate detection
  if (file.size > 150 * 1024 * 1024 || !window.crypto?.subtle) {
    return undefined;
  }
  const buffer = await file.arrayBuffer();
  const hashBuffer = await window.crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export default function UploadCenterPage() {
  const { user, quota, storageSettings, refreshSession } = useSession();
  const [events, setEvents] = useState<SportEvent[]>([]);
  const [sports, setSports] = useState<SportCategory[]>([]);
  const [queue, setQueue] = useState<QueuedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const [eventId, setEventId] = useState("");
  const [sport, setSport] = useState("");
  const [tags, setTags] = useState("");
  const [description, setDescription] = useState("");
  const [uploading, setUploading] = useState(false);
  const [globalError, setGlobalError] = useState("");
  const [successCount, setSuccessCount] = useState(0);

  const activeXhrRef = useRef<XMLHttpRequest | null>(null);
  const cancelledAllRef = useRef(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/events").then((r) => r.json()),
      fetch("/api/sports").then((r) => r.json()),
    ]).then(([eData, sData]) => {
      setEvents(eData.events || []);
      setSports(sData.categories || []);
    });
  }, []);

  if (!user || !storageSettings || !quota) return null;

  if (!canUploadMedia(user.role)) {
    return (
      <Card className="p-10 text-center max-w-xl mx-auto mt-10">
        <ShieldAlert className="h-10 w-10 text-[#FF5A1F] mx-auto mb-3" />
        <h1 className="font-display text-3xl font-bold uppercase text-white">
          Upload Restricted
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Club Members have browse & view permissions. Contact an administrator
          if you need Media Member upload access.
        </p>
      </Card>
    );
  }

  const isDriveReady = quota.configured;
  const isExhausted =
    quota.warningLevel === "EXHAUSTED" ||
    (quota.availableBytes !== null && quota.availableBytes <= 0);

  function enqueueFiles(fileList: File[]) {
    setGlobalError("");
    setSuccessCount(0);

    const valid: QueuedFile[] = [];
    for (const f of fileList) {
      if (!f.type.startsWith("image/") && !f.type.startsWith("video/")) {
        setGlobalError(
          `Skipped "${f.name}": only photo and video files are supported.`
        );
        continue;
      }
      valid.push({
        id: `${f.name}-${f.size}-${Date.now()}-${Math.random()}`,
        file: f,
        progress: 0,
        status: "QUEUED",
      });
    }

    setQueue((prev) => [...prev, ...valid]);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    if (!isDriveReady || isExhausted || uploading) return;
    enqueueFiles(Array.from(e.dataTransfer.files || []));
  }

  function cancelActiveUpload() {
    cancelledAllRef.current = true;
    if (activeXhrRef.current) {
      activeXhrRef.current.abort();
      activeXhrRef.current = null;
    }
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

  function updateQueueItem(id: string, patch: Partial<QueuedFile>) {
    setQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }

  async function uploadSingleResumable(
    item: QueuedFile,
    batchTotalBytes: number,
    batchHasVideo: boolean
  ): Promise<boolean> {
    updateQueueItem(item.id, { status: "HASHING", progress: 0 });
    const fileHash = await computeFileSha256(item.file);

    const sessionRes = await fetch("/api/media/upload-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fileName: item.file.name,
        mimeType: item.file.type || "application/octet-stream",
        fileSizeBytes: item.file.size,
        fileHash,
        batchTotalBytes,
        batchHasVideo,
      }),
    });

    const sessionData = await sessionRes.json();
    if (!sessionRes.ok || !sessionData.uploadUrl) {
      updateQueueItem(item.id, {
        status: "ERROR",
        error: sessionData.error || "Failed to start upload session.",
      });
      return false;
    }

    updateQueueItem(item.id, { status: "UPLOADING", progress: 1 });

    const driveFileId = await new Promise<string>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      activeXhrRef.current = xhr;

      xhr.open("PUT", sessionData.uploadUrl, true);
      xhr.setRequestHeader(
        "Content-Type",
        item.file.type || "application/octet-stream"
      );

      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable) {
          const pct = Math.max(1, Math.round((ev.loaded / ev.total) * 100));
          updateQueueItem(item.id, { progress: pct });
        }
      };

      xhr.onload = () => {
        activeXhrRef.current = null;
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const parsed = JSON.parse(xhr.responseText);
            if (parsed.id) resolve(parsed.id);
            else reject(new Error("Google Drive did not return a file ID."));
          } catch {
            reject(new Error("Invalid Google Drive upload response."));
          }
        } else {
          reject(
            new Error(`Google Drive upload failed with status ${xhr.status}.`)
          );
        }
      };

      xhr.onerror = () => {
        activeXhrRef.current = null;
        reject(
          new Error(
            "Network/CORS error uploading to Google Drive. Check Drive folder permissions and app origin."
          )
        );
      };

      xhr.onabort = () => {
        activeXhrRef.current = null;
        reject(new Error("CANCELLED"));
      };

      xhr.send(item.file);
    });

    updateQueueItem(item.id, { status: "VERIFYING", progress: 100 });

    const selectedEvent = events.find((e) => e.id === eventId);
    const selectedSport = sports.find(
      (s) => s.name === (sport || selectedEvent?.sport)
    );
    const parsedTags = tags
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const completeRes = await fetch("/api/media/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        driveFileId,
        title: item.file.name.replace(/\.[^.]+$/, ""),
        description: description || undefined,
        eventId: eventId || undefined,
        sport: sport || selectedEvent?.sport || undefined,
        sportId: selectedSport?.id,
        tags: parsedTags,
        fileHash,
      }),
    });

    const completeData = await completeRes.json();
    if (!completeRes.ok) {
      updateQueueItem(item.id, {
        status: "ERROR",
        error: completeData.error || "Failed to register file in Supabase.",
      });
      return false;
    }

    updateQueueItem(item.id, { status: "DONE", progress: 100 });
    return true;
  }

  async function handleStartUpload(e: React.FormEvent) {
    e.preventDefault();
    const pending = queue.filter((q) => q.status === "QUEUED");
    if (!pending.length || !isDriveReady || isExhausted) return;

    setGlobalError("");
    setSuccessCount(0);
    cancelledAllRef.current = false;
    setUploading(true);

    const batchTotalBytes = pending.reduce((s, q) => s + q.file.size, 0);
    const batchHasVideo = pending.some((q) => q.file.type.startsWith("video/"));

    let uploaded = 0;
    for (const item of pending) {
      if (cancelledAllRef.current) break;
      try {
        const ok = await uploadSingleResumable(
          item,
          batchTotalBytes,
          batchHasVideo
        );
        if (ok) uploaded += 1;
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Upload failed.";
        if (msg === "CANCELLED") {
          updateQueueItem(item.id, { status: "CANCELLED" });
          break;
        }
        updateQueueItem(item.id, { status: "ERROR", error: msg });
      }
    }

    setUploading(false);
    setSuccessCount(uploaded);
    if (uploaded > 0) {
      await refreshSession();
    }
  }

  const totalQueuedBytes = queue
    .filter((q) => q.status === "QUEUED")
    .reduce((s, q) => s + q.file.size, 0);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <Badge variant="orange" className="mb-2">
          GOOGLE DRIVE RESUMABLE UPLOAD
        </Badge>
        <h1 className="font-display text-4xl font-extrabold uppercase text-white">
          Upload Center
        </h1>
        <p className="text-sm text-zinc-400">
          Upload single or batch matchday photos and large 4K videos directly to
          the club Google Drive pool.
        </p>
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

      {isExhausted && (
        <div className="rounded-2xl border border-red-500/50 bg-red-950/60 p-5 flex items-start gap-3">
          <AlertTriangle className="h-6 w-6 text-red-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-xl font-bold uppercase text-red-200">
              Uploads Blocked — Club Storage Exhausted
            </h2>
            <p className="mt-1 text-sm text-red-200/80">
              The shared Google Drive storage pool is at 100% capacity. A Super
              Admin or Media Admin must permanently delete unused files before
              new uploads can proceed.
            </p>
          </div>
        </div>
      )}

      {/* Active Upload Limits */}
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

      <Card className="p-6">
        <form onSubmit={handleStartUpload} className="space-y-5">
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition-colors ${
              !isDriveReady || isExhausted
                ? "border-zinc-800 bg-zinc-950/40 opacity-50 cursor-not-allowed"
                : isDragging
                ? "border-[#FF5A1F] bg-[#FF5A1F]/10 cursor-pointer"
                : "border-zinc-700 bg-[#0B0B0E] hover:border-[#FF5A1F] cursor-pointer"
            }`}
          >
            <UploadCloud className="h-10 w-10 text-[#FF5A1F] mb-3" />
            <span className="font-display text-2xl font-bold uppercase text-white">
              Drag & Drop Photos or Videos Here
            </span>
            <span className="mt-1 text-xs text-zinc-400">
              or click to browse •{" "}
              {quota.availableBytes !== null
                ? `${formatBytes(quota.availableBytes)} available`
                : isDriveReady
                ? "Shared Drive ready"
                : "Drive setup required"}
            </span>
            <input
              type="file"
              multiple
              disabled={!isDriveReady || isExhausted || uploading}
              accept="image/*,video/*"
              onChange={(e) => {
                enqueueFiles(Array.from(e.target.files || []));
                e.target.value = "";
              }}
              className="hidden"
            />
          </label>

          {queue.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>
                  {queue.length} file(s) in queue (
                  {formatBytes(totalQueuedBytes)} pending)
                </span>
                {!uploading && (
                  <button
                    type="button"
                    onClick={() => setQueue([])}
                    className="text-zinc-400 hover:text-white cursor-pointer"
                  >
                    Clear List
                  </button>
                )}
              </div>

              <div className="max-h-60 overflow-y-auto space-y-2">
                {queue.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-zinc-800 bg-[#0B0B0E] px-3.5 py-2.5 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {item.file.type.startsWith("video/") ? (
                          <Film className="h-4 w-4 text-[#FF5A1F] shrink-0" />
                        ) : (
                          <FileImage className="h-4 w-4 text-[#FF5A1F] shrink-0" />
                        )}
                        <span className="truncate text-zinc-200 font-medium">
                          {item.file.name}
                        </span>
                        <span className="text-zinc-500 shrink-0">
                          ({formatBytes(item.file.size)})
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge
                          variant={
                            item.status === "DONE"
                              ? "success"
                              : item.status === "ERROR"
                              ? "danger"
                              : item.status === "CANCELLED"
                              ? "muted"
                              : "orange"
                          }
                        >
                          {item.status}{" "}
                          {item.status === "UPLOADING"
                            ? `${item.progress}%`
                            : ""}
                        </Badge>
                        {item.status === "QUEUED" && !uploading && (
                          <button
                            type="button"
                            onClick={() =>
                              setQueue((prev) =>
                                prev.filter((q) => q.id !== item.id)
                              )
                            }
                            className="text-zinc-500 hover:text-red-400 cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {(item.status === "UPLOADING" ||
                      item.status === "VERIFYING" ||
                      item.status === "DONE") && (
                      <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            item.status === "DONE"
                              ? "bg-emerald-500"
                              : "bg-[#FF5A1F]"
                          }`}
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                    )}

                    {item.error && (
                      <p className="text-[11px] text-red-400">{item.error}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                placeholder="Optional description..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          {globalError && (
            <div className="rounded-xl border border-red-500/40 bg-red-950/50 px-4 py-3 text-xs text-red-200">
              {globalError}
            </div>
          )}

          {successCount > 0 && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-4 py-3 text-xs text-emerald-200 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Uploaded {successCount} asset(s) to Google Drive & Supabase!
              </span>
              <Link href="/media" className="underline font-semibold">
                View in Library →
              </Link>
            </div>
          )}

          <div className="flex gap-3">
            <Button
              type="submit"
              disabled={
                uploading ||
                queue.filter((q) => q.status === "QUEUED").length === 0 ||
                !isDriveReady ||
                isExhausted
              }
              size="lg"
              className="flex-1"
            >
              <UploadCloud className="h-4 w-4" />
              {uploading
                ? "Uploading to Google Drive..."
                : `Start Upload (${
                    queue.filter((q) => q.status === "QUEUED").length
                  })`}
            </Button>

            {uploading && (
              <Button
                type="button"
                variant="danger"
                size="lg"
                onClick={cancelActiveUpload}
              >
                <XCircle className="h-4 w-4" />
                Cancel
              </Button>
            )}
          </div>
        </form>
      </Card>
    </div>
  );
}
