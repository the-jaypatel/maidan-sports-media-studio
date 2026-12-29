"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Download,
  Film,
  FolderInput,
  LayoutGrid,
  List,
  Search,
  Trash2,
  X,
  ZoomIn,
} from "lucide-react";
import {
  FullscreenMediaViewer,
  ResponsiveMediaThumb,
  withPreviewWidth,
} from "@/components/media/MediaPreview";
import { useSession } from "@/components/providers/SessionContext";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";
import {
  canDeleteMedia,
  canDownloadMedia,
  canOrganiseEvents,
} from "@/lib/rbac";
import { formatBytes, formatDate } from "@/lib/utils";
import type { MediaItem, SportCategory, SportEvent } from "@/types";

function MediaLibraryContent() {
  const searchParams = useSearchParams();
  const initialEvent = searchParams.get("eventId") || "ALL";
  const initialSport = searchParams.get("sport") || "ALL";
  const { user, storageSettings, refreshSession } = useSession();

  const [items, setItems] = useState<MediaItem[]>([]);
  const [events, setEvents] = useState<SportEvent[]>([]);
  const [sports, setSports] = useState<SportCategory[]>([]);

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [sportFilter, setSportFilter] = useState(initialSport);
  const [eventFilter, setEventFilter] = useState(initialEvent);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "name">("newest");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(24);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [fullscreenItem, setFullscreenItem] = useState<MediaItem | null>(null);
  const [downloadFormat, setDownloadFormat] = useState<
    "original" | "jpeg" | "png"
  >("original");
  const [statusMsg, setStatusMsg] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (typeFilter !== "ALL") qs.set("type", typeFilter);
      if (eventFilter !== "ALL") qs.set("eventId", eventFilter);
      if (sportFilter !== "ALL") qs.set("sport", sportFilter);
      if (dateFrom) qs.set("dateFrom", dateFrom);
      if (dateTo) qs.set("dateTo", dateTo);
      if (sortBy) qs.set("sort", sortBy);
      if (debouncedSearch.trim()) qs.set("search", debouncedSearch.trim());

      const [mRes, eRes, sRes] = await Promise.all([
        fetch(`/api/media?${qs.toString()}`, { cache: "no-store" }),
        fetch("/api/events", { cache: "no-store" }),
        fetch("/api/sports", { cache: "no-store" }),
      ]);
      if (mRes.ok) {
        const mData = await mRes.json();
        setItems(mData.items || []);
        setVisibleCount(24);
      }
      if (eRes.ok) {
        const eData = await eRes.json();
        setEvents(eData.events || []);
      }
      if (sRes.ok) {
        const sData = await sRes.json();
        setSports(sData.categories || []);
      }
    } finally {
      setLoading(false);
    }
  }, [typeFilter, eventFilter, sportFilter, dateFrom, dateTo, sortBy, debouncedSearch]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (!user || !storageSettings) return null;

  const allowDelete = canDeleteMedia(user.role);
  const allowDownload = canDownloadMedia(user.role, storageSettings);
  const allowOrganise = canOrganiseEvents(user.role);

  async function handleDelete(item: MediaItem) {
    if (
      !window.confirm(
        `Permanently delete "${item.title}" from Google Drive and Supabase? This cannot be undone.`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/media/${item.id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((m) => m.id !== item.id));
      setSelected(null);
      setStatusMsg(`Permanently deleted "${item.title}".`);
      await refreshSession();
    } else {
      const data = await res.json();
      setStatusMsg(data.error || "Delete failed.");
    }
  }

  async function handleAssignEvent(item: MediaItem, nextEventId: string) {
    const res = await fetch(`/api/media/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId: nextEventId }),
    });
    if (res.ok) {
      const data = await res.json();
      setItems((prev) => prev.map((m) => (m.id === item.id ? data.item : m)));
      setSelected(data.item);
      setStatusMsg(`Updated event gallery for "${item.title}".`);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Badge variant="orange" className="mb-2">
            GOOGLE DRIVE ARCHIVE
          </Badge>
          <h1 className="font-display text-4xl font-extrabold uppercase text-white">
            Media Library
          </h1>
          <p className="text-sm text-zinc-400">
            Browse club photography, 4K match videos, and event galleries.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-zinc-400">
            <span className="text-white font-semibold">{items.length}</span>{" "}
            assets
          </span>
          <div className="inline-flex rounded-xl border border-zinc-800 bg-[#111115] p-1">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`rounded-lg p-1.5 cursor-pointer ${
                viewMode === "grid"
                  ? "bg-[#FF5A1F] text-zinc-950"
                  : "text-zinc-400 hover:text-white"
              }`}
              title="Grid View"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`rounded-lg p-1.5 cursor-pointer ${
                viewMode === "list"
                  ? "bg-[#FF5A1F] text-zinc-950"
                  : "text-zinc-400 hover:text-white"
              }`}
              title="List View"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-[#FF5A1F]/40 bg-[#FF5A1F]/10 px-4 py-2.5 text-xs text-zinc-100 flex items-center justify-between">
          <span>{statusMsg}</span>
          <button
            onClick={() => setStatusMsg("")}
            className="text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Filter & Sort Bar */}
      <Card className="p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="h-4 w-4 text-zinc-500 absolute left-3.5 top-3" />
            <Input
              placeholder="Search title, tags, sport, event..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="md:col-span-2">
            <Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="ALL">All Types</option>
              <option value="PHOTO">Photos</option>
              <option value="VIDEO">Videos</option>
              <option value="DESIGN">Designs</option>
            </Select>
          </div>
          <div className="md:col-span-3">
            <Select
              value={sportFilter}
              onChange={(e) => setSportFilter(e.target.value)}
            >
              <option value="ALL">All Sports</option>
              {sports.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-3">
            <Select
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
            >
              <option value="ALL">All Event Galleries</option>
              {events.map((evt) => (
                <option key={evt.id} value={evt.id}>
                  {evt.title}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[10px] font-semibold uppercase text-zinc-500 mb-1">
              From Date
            </label>
            <Input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase text-zinc-500 mb-1">
              To Date
            </label>
            <Input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase text-zinc-500 mb-1">
              Sort By
            </label>
            <Select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "newest" | "oldest" | "name")
              }
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name">Name (A–Z)</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* Media Content */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-72 rounded-2xl bg-zinc-900/70 animate-pulse border border-zinc-800"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="font-display text-2xl font-bold uppercase text-white">
            No Media Found
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            Adjust your filters or upload photos and videos in Upload Center.
          </p>
        </Card>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
          {items.slice(0, visibleCount).map((item) => (
            <Card
              key={item.id}
              className="overflow-hidden flex flex-col group hover:border-[#FF5A1F]/50 transition-all"
            >
              <button
                type="button"
                onClick={() => setSelected(item)}
                className="block w-full relative aspect-[16/10] bg-zinc-950 overflow-hidden text-left cursor-pointer"
              >
                {item.type === "VIDEO" ? (
                  <div className="h-full w-full flex flex-col items-center justify-center bg-[#0D0D12] text-zinc-300 gap-2">
                    <Film className="h-10 w-10 text-[#FF5A1F]" />
                    <span className="text-xs font-semibold uppercase tracking-wider">
                      Play Video
                    </span>
                  </div>
                ) : (
                  <ResponsiveMediaThumb
                    src={item.thumbnailUrl}
                    alt={item.title}
                    className="group-hover:scale-105 transition-transform duration-300"
                  />
                )}
                <div className="absolute top-3 left-3 flex gap-2">
                  <Badge variant="orange">{item.type}</Badge>
                  {item.sport && <Badge variant="muted">{item.sport}</Badge>}
                </div>
                <div className="absolute bottom-3 right-3 rounded-lg bg-black/75 px-2 py-0.5 text-[11px] font-semibold text-zinc-200">
                  {formatBytes(item.fileSizeBytes)}
                </div>
              </button>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-semibold text-white truncate">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-400 truncate">
                    {item.eventTitle || "General Club Archive"} •{" "}
                    {formatDate(item.createdAt)}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-zinc-500 truncate">
                    By {item.uploadedByName}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {allowDownload && (
                      <a
                        href={`/api/media/${item.id}/download`}
                        className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                        title="Download Original"
                      >
                        <Download className="h-4 w-4" />
                      </a>
                    )}
                    {allowDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-950/60 hover:text-red-400 cursor-pointer"
                        title="Permanently Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-500 uppercase">
                  <th className="py-3 px-4">Asset</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Sport / Event</th>
                  <th className="py-3 px-4">Size</th>
                  <th className="py-3 px-4">Uploaded</th>
                  <th className="py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {items.slice(0, visibleCount).map((item) => (
                  <tr key={item.id} className="hover:bg-zinc-900/40">
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => setSelected(item)}
                        className="font-semibold text-white hover:text-[#FF7A47] text-left cursor-pointer"
                      >
                        {item.title}
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant="orange">{item.type}</Badge>
                    </td>
                    <td className="py-3 px-4 text-zinc-400">
                      {item.sport || "—"} •{" "}
                      {item.eventTitle || "General Archive"}
                    </td>
                    <td className="py-3 px-4 text-zinc-300">
                      {formatBytes(item.fileSizeBytes)}
                    </td>
                    <td className="py-3 px-4 text-zinc-400">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="py-3 px-4 flex items-center gap-2">
                      {allowDownload && (
                        <a
                          href={`/api/media/${item.id}/download`}
                          className="text-zinc-400 hover:text-white"
                        >
                          <Download className="h-4 w-4" />
                        </a>
                      )}
                      {allowDelete && (
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="text-zinc-400 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {items.length > visibleCount && (
        <div className="flex justify-center pt-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setVisibleCount((c) => c + 24)}
          >
            Load More ({items.length - visibleCount} remaining)
          </Button>
        </div>
      )}

      {/* Fullscreen Preview & Details Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-5xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
              <div className="flex items-center gap-2.5 min-w-0">
                <Badge variant="orange">{selected.type}</Badge>
                {selected.sport && (
                  <Badge variant="muted">{selected.sport}</Badge>
                )}
                <h2 className="font-display text-2xl font-bold uppercase text-white truncate">
                  {selected.title}
                </h2>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-8 bg-zinc-950 flex flex-col items-center justify-center p-4 min-h-[260px] sm:min-h-[340px] gap-3">
                {selected.type === "VIDEO" ? (
                  <video
                    src={selected.previewUrl}
                    controls
                    playsInline
                    className="max-h-[65vh] w-full rounded-xl bg-black"
                  />
                ) : (
                  <>
                    <div
                      onClick={() => setFullscreenItem(selected)}
                      className="relative w-full flex items-center justify-center cursor-zoom-in"
                    >
                      <img
                        src={withPreviewWidth(selected.previewUrl, 1600)}
                        alt={selected.title}
                        className="max-h-[60vh] max-w-full w-auto h-auto rounded-xl object-contain"
                      />
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setFullscreenItem(selected)}
                    >
                      <ZoomIn className="h-3.5 w-3.5" />
                      Full-Screen Preview &amp; Zoom
                    </Button>
                  </>
                )}
              </div>

              <div className="lg:col-span-4 p-5 border-t lg:border-t-0 lg:border-l border-zinc-800 space-y-4">
                <div>
                  <p className="text-xs font-semibold uppercase text-zinc-500">
                    Description
                  </p>
                  <p className="mt-1 text-sm text-zinc-300">
                    {selected.description || "No description added."}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-zinc-500 block">Size</span>
                    <span className="text-white font-semibold">
                      {formatBytes(selected.fileSizeBytes)}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block">Uploaded By</span>
                    <span className="text-white font-semibold">
                      {selected.uploadedByName}
                    </span>
                  </div>
                  {selected.width && selected.height && (
                    <div>
                      <span className="text-zinc-500 block">Resolution</span>
                      <span className="text-white font-semibold">
                        {selected.width} × {selected.height}
                      </span>
                    </div>
                  )}
                  <div>
                    <span className="text-zinc-500 block">Date</span>
                    <span className="text-white font-semibold">
                      {formatDate(selected.createdAt)}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-zinc-500 block">
                      Google Drive File ID
                    </span>
                    <span className="text-zinc-300 font-mono text-[11px] break-all">
                      {selected.driveFileId}
                    </span>
                  </div>
                </div>

                {allowOrganise && (
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-semibold uppercase text-zinc-400 mb-1.5">
                      <FolderInput className="h-3.5 w-3.5 text-[#FF5A1F]" />
                      Event Gallery
                    </label>
                    <Select
                      value={selected.eventId || ""}
                      onChange={(e) =>
                        handleAssignEvent(selected, e.target.value)
                      }
                    >
                      <option value="">Unassigned</option>
                      {events.map((evt) => (
                        <option key={evt.id} value={evt.id}>
                          {evt.title}
                        </option>
                      ))}
                    </Select>
                  </div>
                )}

                <div className="pt-3 flex flex-col gap-2">
                  {allowDownload ? (
                    <>
                      {selected.type !== "VIDEO" && (
                        <div>
                          <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">
                            Download Format
                          </label>
                          <Select
                            value={downloadFormat}
                            onChange={(e) =>
                              setDownloadFormat(
                                e.target.value as "original" | "jpeg" | "png"
                              )
                            }
                            className="h-9 text-xs"
                          >
                            <option value="original">
                              Original ({selected.mimeType})
                            </option>
                            <option value="jpeg">JPEG (.jpg)</option>
                            <option value="png">PNG (.png)</option>
                          </Select>
                        </div>
                      )}
                      <a
                        href={`/api/media/${selected.id}/download${
                          selected.type !== "VIDEO" &&
                          downloadFormat !== "original"
                            ? `?format=${downloadFormat}`
                            : ""
                        }`}
                        className="w-full"
                      >
                        <Button className="w-full">
                          <Download className="h-4 w-4" />
                          {selected.type !== "VIDEO" &&
                          downloadFormat !== "original"
                            ? `Download as ${downloadFormat.toUpperCase()}`
                            : "Download Original"}
                        </Button>
                      </a>
                    </>
                  ) : (
                    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-3 text-xs text-zinc-400">
                      Club Member downloads are currently restricted by admins.
                    </div>
                  )}

                  {allowDelete && (
                    <Button
                      variant="danger"
                      onClick={() => handleDelete(selected)}
                      className="w-full"
                    >
                      <Trash2 className="h-4 w-4" />
                      Permanently Delete
                    </Button>
                  )}
                </div>

                {/* Related Media Strip */}
                {items.filter(
                  (m) =>
                    m.id !== selected.id &&
                    ((selected.sport && m.sport === selected.sport) ||
                      (selected.eventId && m.eventId === selected.eventId))
                ).length > 0 && (
                  <div className="pt-4 border-t border-zinc-800 space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                      Related {selected.sport || "Club"} Media
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {items
                        .filter(
                          (m) =>
                            m.id !== selected.id &&
                            ((selected.sport && m.sport === selected.sport) ||
                              (selected.eventId &&
                                m.eventId === selected.eventId))
                        )
                        .slice(0, 3)
                        .map((rel) => (
                          <button
                            key={rel.id}
                            type="button"
                            onClick={() => setSelected(rel)}
                            className="group relative aspect-square rounded-lg overflow-hidden border border-zinc-800 bg-zinc-950 hover:border-[#FF5A1F] cursor-pointer"
                          >
                            {rel.type === "VIDEO" ? (
                              <div className="h-full w-full flex items-center justify-center">
                                <Film className="h-5 w-5 text-[#FF5A1F]" />
                              </div>
                            ) : (
                              <ResponsiveMediaThumb
                                src={rel.thumbnailUrl}
                                alt={rel.title}
                                width={320}
                                className="group-hover:scale-105 transition-transform"
                              />
                            )}
                          </button>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>
      )}

      {fullscreenItem && (
        <FullscreenMediaViewer
          src={fullscreenItem.previewUrl}
          alt={fullscreenItem.title}
          type={fullscreenItem.type}
          downloadUrl={
            allowDownload ? fullscreenItem.downloadUrl : undefined
          }
          onClose={() => setFullscreenItem(null)}
        />
      )}
    </div>
  );
}

export default function MediaPage() {
  return (
    <Suspense
      fallback={<div className="text-sm text-zinc-400">Loading library...</div>}
    >
      <MediaLibraryContent />
    </Suspense>
  );
}
