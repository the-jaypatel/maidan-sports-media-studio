"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  ExternalLink,
  FolderSync,
  MapPin,
  Plus,
  Tag,
  X,
} from "lucide-react";
import { useSession } from "@/components/providers/SessionContext";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";
import { canCreateOrEditEvents } from "@/lib/rbac";
import { formatDate } from "@/lib/utils";
import type { EventType, SportCategory, SportEvent } from "@/types";

export default function EventsPage() {
  const { user } = useSession();
  const [events, setEvents] = useState<SportEvent[]>([]);
  const [sports, setSports] = useState<SportCategory[]>([]);
  const [sportFilter, setSportFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);

  const [showCreate, setShowCreate] = useState(false);
  const [showAddSport, setShowAddSport] = useState(false);

  const [title, setTitle] = useState("");
  const [sport, setSport] = useState("Cricket");
  const [eventType, setEventType] = useState<EventType>("SPORTS");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("");
  const [venue, setVenue] = useState("MAIDAN Central Ground");
  const [description, setDescription] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [newSportName, setNewSportName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [eventSubfolders, setEventSubfolders] = useState<
    Record<string, { photoFolderId?: string; videoFolderId?: string }>
  >({});

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const qs =
        sportFilter !== "ALL"
          ? `?sport=${encodeURIComponent(sportFilter)}`
          : "";
      const [eRes, sRes, dfRes] = await Promise.all([
        fetch(`/api/events${qs}`, { cache: "no-store" }),
        fetch("/api/sports", { cache: "no-store" }),
        fetch("/api/admin/drive-folders", { cache: "no-store" }).catch(
          () => null
        ),
      ]);
      if (eRes.ok) {
        const eData = await eRes.json();
        setEvents(eData.events || []);
      }
      if (sRes.ok) {
        const sData = await sRes.json();
        const cats: SportCategory[] = sData.categories || [];
        setSports(cats);
        if (cats.length > 0 && !cats.some((c) => c.name === sport)) {
          setSport(cats[0].name);
        }
      }
      if (dfRes && dfRes.ok) {
        const dfData = await dfRes.json().catch(() => null);
        if (Array.isArray(dfData?.folders)) {
          const map: Record<
            string,
            { photoFolderId?: string; videoFolderId?: string }
          > = {};
          for (const f of dfData.folders as Array<{
            event_id?: string | null;
            folder_name?: string;
            drive_folder_id?: string;
          }>) {
            if (!f.event_id || !f.drive_folder_id) continue;
            if (!map[f.event_id]) map[f.event_id] = {};
            if (f.folder_name === "Photo" || f.folder_name === "Photos") {
              map[f.event_id].photoFolderId = f.drive_folder_id;
            } else if (f.folder_name === "Video" || f.folder_name === "Videos") {
              map[f.event_id].videoFolderId = f.drive_folder_id;
            }
          }
          setEventSubfolders((prev) => ({ ...prev, ...map }));
        }
      }
    } finally {
      setLoading(false);
    }
  }, [sportFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (!user) return null;
  const allowCreate = canCreateOrEditEvents(user.role);

  async function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setCreateError(null);
    setSubmitting(true);
    try {
      const selectedCat = sports.find((s) => s.name === sport);
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          sport,
          sportId: selectedCat?.id,
          eventType,
          eventDate,
          eventTime: eventTime || undefined,
          venue,
          description,
          coverUrl: coverUrl || undefined,
          isPublicToClub: true,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.event) {
        setShowCreate(false);
        setTitle("");
        setEventTime("");
        setCoverUrl("");
        setDescription("");
        setSyncMessage(`Event "${json.event.title}" created successfully.`);
        await loadData();
      } else {
        setCreateError(json.error || "Failed to create event.");
      }
    } catch {
      setCreateError("Network error while creating event.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreateSport(e: React.FormEvent) {
    e.preventDefault();
    if (!newSportName.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/sports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newSportName.trim() }),
      });
      if (res.ok) {
        setNewSportName("");
        setShowAddSport(false);
        await loadData();
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSyncEventFolder(evt: SportEvent) {
    setSyncingId(evt.id);
    setSyncMessage(null);
    try {
      const res = await fetch("/api/admin/drive-folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "sync_event",
          eventId: evt.id,
          sport: evt.sport,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.synced) {
        setEventSubfolders((prev) => ({
          ...prev,
          [evt.id]: {
            photoFolderId:
              json.photoFolderId || prev[evt.id]?.photoFolderId,
            videoFolderId:
              json.videoFolderId || prev[evt.id]?.videoFolderId,
          },
        }));
        setSyncMessage(
          `Synced Drive Photo & Video folders for "${evt.title}".`
        );
      } else {
        setSyncMessage(
          `Drive sync warning for "${evt.title}": ${json.error || "Check Drive OAuth"}`
        );
      }
      await loadData();
    } finally {
      setSyncingId(null);
    }
  }

  async function handleReconcileAllFolders() {
    setSyncingId("ALL");
    setSyncMessage(null);
    try {
      const res = await fetch("/api/admin/drive-folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reconcile_all" }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.summary) {
        setSyncMessage(
          `Reconciled ${json.summary.total} events (${json.summary.synced} synced, ${json.summary.failed} failed).`
        );
      } else {
        setSyncMessage(json.error || "Failed to reconcile Drive folders.");
      }
      await loadData();
    } finally {
      setSyncingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Badge variant="orange" className="mb-2">
            AIML DEPARTMENT • TOURNAMENTS &amp; SPORTS
          </Badge>
          <h1 className="font-display text-4xl font-extrabold uppercase text-white">
            Events &amp; Sports Galleries
          </h1>
          <p className="text-sm text-zinc-400">
            Organised sports coverage across MAIDAN tournaments, meetups, and
            Google Drive event folders.
          </p>
        </div>

        {allowCreate && (
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              disabled={syncingId === "ALL"}
              onClick={handleReconcileAllFolders}
            >
              <FolderSync className="h-4 w-4" />
              {syncingId === "ALL" ? "Reconciling..." : "Reconcile Drive Folders"}
            </Button>
            <Button variant="secondary" onClick={() => setShowAddSport(true)}>
              <Tag className="h-4 w-4" />
              Add Sport Category
            </Button>
            <Button onClick={() => setShowCreate(true)}>
              <Plus className="h-4 w-4" />
              Create Event
            </Button>
          </div>
        )}
      </div>

      {syncMessage && (
        <Card className="p-3 border-[#FF5A1F]/30 bg-[#FF5A1F]/10 text-xs text-zinc-200">
          {syncMessage}
        </Card>
      )}

      {/* Sport Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSportFilter("ALL")}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            sportFilter === "ALL"
              ? "bg-[#FF5A1F] text-zinc-950"
              : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white"
          }`}
        >
          All Sports
        </button>
        {sports.map((s) => (
          <button
            key={s.id}
            onClick={() => setSportFilter(s.name)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              sportFilter === s.name
                ? "bg-[#FF5A1F] text-zinc-950"
                : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white"
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-56 rounded-2xl bg-zinc-900/70 animate-pulse border border-zinc-800"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="font-display text-2xl font-bold uppercase text-white">
            No Events Found
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            {allowCreate
              ? "Create your first sports event to start organising club galleries."
              : "No events have been published in this category yet."}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {events.map((evt) => (
            <Card
              key={evt.id}
              className="overflow-hidden flex flex-col group hover:border-[#FF5A1F]/50 transition-all"
            >
              <div className="relative h-44 bg-gradient-to-br from-[#16161C] via-[#111115] to-[#23120B] overflow-hidden p-5 flex flex-col justify-between border-b border-zinc-800/80">
                {evt.coverUrl && (
                  <img
                    src={evt.coverUrl}
                    alt={evt.title}
                    className="absolute inset-0 h-full w-full object-cover opacity-45 group-hover:scale-105 transition-transform duration-300"
                  />
                )}
                <div className="relative z-10 flex items-center justify-between">
                  <Badge variant="orange">{evt.sport}</Badge>
                  <span className="text-xs font-semibold text-zinc-300">
                    {formatDate(evt.eventDate)}
                  </span>
                </div>
                <h2 className="relative z-10 font-display text-3xl font-extrabold uppercase text-white leading-none">
                  {evt.title}
                </h2>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5 text-[#FF5A1F]" />
                      {formatDate(evt.eventDate)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#FF5A1F]" />
                      {evt.venue}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-400 line-clamp-2">
                    {evt.description || "MAIDAN Sports Club event gallery."}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-zinc-800/80 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-zinc-300">
                      {evt.mediaCount} media item(s)
                    </span>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          evt.driveSyncStatus === "SYNCED"
                            ? "success"
                            : evt.driveSyncStatus === "FAILED"
                              ? "danger"
                              : "warning"
                        }
                      >
                        Drive: {evt.driveSyncStatus || "PENDING"}
                      </Badge>
                      {evt.driveFolderId && (
                        <a
                          href={`https://drive.google.com/drive/folders/${evt.driveFolderId}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#FF7A47] hover:text-white font-semibold"
                        >
                          Drive Folder
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {eventSubfolders[evt.id]?.photoFolderId && (
                        <a
                          href={`https://drive.google.com/drive/folders/${eventSubfolders[evt.id].photoFolderId}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-emerald-400 hover:text-white font-semibold"
                        >
                          Photo
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {eventSubfolders[evt.id]?.videoFolderId && (
                        <a
                          href={`https://drive.google.com/drive/folders/${eventSubfolders[evt.id].videoFolderId}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-sky-400 hover:text-white font-semibold"
                        >
                          Video
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {allowCreate && (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={syncingId === evt.id}
                        onClick={() => handleSyncEventFolder(evt)}
                      >
                        <FolderSync className="h-3.5 w-3.5" />
                        {syncingId === evt.id
                          ? "Syncing..."
                          : evt.driveSyncStatus === "FAILED"
                            ? "Retry Drive Sync"
                            : "Sync Drive Folder"}
                      </Button>
                    )}
                    <Link href={`/media?eventId=${evt.id}`}>
                      <Button variant="secondary" size="sm">
                        Open Gallery →
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-2xl font-bold uppercase text-white">
                Create Sports Event
              </h2>
              <button
                onClick={() => setShowCreate(false)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                  Event Title
                </label>
                <Input
                  required
                  placeholder="AIML Premier League 2026"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                    Event Type
                  </label>
                  <Select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value as EventType)}
                  >
                    <option value="SPORTS">Sports Tournament</option>
                    <option value="MEETUP">Meetup / Tech Event</option>
                    <option value="OTHER">Other Event</option>
                  </Select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                    Sport Category
                  </label>
                  <Select
                    value={sport}
                    onChange={(e) => setSport(e.target.value)}
                  >
                    {sports.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                    Event Date
                  </label>
                  <Input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                    Event Time (Optional)
                  </label>
                  <Input
                    placeholder="e.g. 9:30 AM"
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                    Cover Image URL (Optional)
                  </label>
                  <Input
                    placeholder="https://... or /samples/cricket-cpl.svg"
                    value={coverUrl}
                    onChange={(e) => setCoverUrl(e.target.value)}
                  />
                </div>
              </div>
              {createError && (
                <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                  {createError}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                  Venue
                </label>
                <Input
                  required
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-[#0B0B0E] p-3 text-sm text-zinc-100 focus:border-[#FF5A1F] focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowCreate(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Creating..." : "Create Event"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {showAddSport && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-2xl font-bold uppercase text-white">
                Add Sport Category
              </h2>
              <button
                onClick={() => setShowAddSport(false)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateSport} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                  Sport Name
                </label>
                <Input
                  required
                  placeholder="e.g. Table Tennis"
                  value={newSportName}
                  onChange={(e) => setNewSportName(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowAddSport(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Adding..." : "Add Sport"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
