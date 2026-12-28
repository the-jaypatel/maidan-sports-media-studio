"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Film,
  HardDrive,
  Image as ImageIcon,
  RefreshCw,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { useSession } from "@/components/providers/SessionContext";
import { Badge, Button, Card } from "@/components/ui/primitives";
import type { OfficialLeaderboardSnapshot } from "@/lib/official-spoural-sync";
import {
  canManageSpouralContent,
  canUploadMedia,
  canUseStudio,
  ROLE_LABELS,
} from "@/lib/rbac";
import { formatBytes, formatDate } from "@/lib/utils";
import type { MediaItem, SportEvent } from "@/types";

export default function DashboardPage() {
  const { user, quota } = useSession();
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [events, setEvents] = useState<SportEvent[]>([]);
  const [officialSync, setOfficialSync] =
    useState<OfficialLeaderboardSnapshot | null>(null);
  const [syncingNow, setSyncingNow] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [mRes, eRes, sRes] = await Promise.all([
          fetch("/api/media"),
          fetch("/api/events"),
          fetch("/api/spoural/official-leaderboard"),
        ]);
        if (mRes.ok) {
          const mData = await mRes.json();
          setMedia(mData.items || []);
        }
        if (eRes.ok) {
          const eData = await eRes.json();
          setEvents(eData.events || []);
        }
        if (sRes.ok) {
          setOfficialSync(await sRes.json());
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleManualOfficialSync() {
    setSyncingNow(true);
    try {
      const res = await fetch("/api/spoural/official-leaderboard", {
        method: "POST",
      });
      if (res.ok) {
        setOfficialSync(await res.json());
      }
    } finally {
      setSyncingNow(false);
    }
  }

  if (!user) return null;

  const photoCount = media.filter((m) => m.type === "PHOTO").length;
  const videoCount = media.filter((m) => m.type === "VIDEO").length;
  const designCount = media.filter((m) => m.type === "DESIGN").length;

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-gradient-to-br from-[#141419] via-[#0F0F13] to-[#23120B] p-6 sm:p-10">
        <div
          className="pointer-events-none absolute right-0 top-0 h-80 w-80 rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, #FF5A1F 0%, transparent 70%)" }}
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <Badge variant="orange" className="mb-3">
              MAIDAN SPORTS CLUB • AIML DEPARTMENT
            </Badge>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-white">
              Capture. <span className="text-[#FF5A1F]">Create.</span> Celebrate.
            </h1>
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-zinc-400">
              Welcome back, <span className="text-white font-semibold">{user.fullName}</span>{" "}
              ({ROLE_LABELS[user.role]}). Browse matchday galleries, upload 4K
              highlights to the club Drive, or craft social posters in Creative Studio.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {canUploadMedia(user.role) && (
              <Link href="/upload">
                <Button size="lg">
                  <UploadCloud className="h-4 w-4" />
                  Upload Media
                </Button>
              </Link>
            )}
            {canUseStudio(user.role) && (
              <Link href="/studio">
                <Button variant="secondary" size="lg">
                  <Sparkles className="h-4 w-4 text-[#FF5A1F]" />
                  Open Studio
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider">
            <span>Photos & Designs</span>
            <ImageIcon className="h-4 w-4 text-[#FF5A1F]" />
          </div>
          <div className="mt-3 font-display text-4xl font-extrabold text-white">
            {photoCount + designCount}
          </div>
          <p className="mt-1 text-xs text-zinc-500">
            {photoCount} photos • {designCount} studio exports
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider">
            <span>Match Videos</span>
            <Film className="h-4 w-4 text-[#FF5A1F]" />
          </div>
          <div className="mt-3 font-display text-4xl font-extrabold text-white">
            {videoCount}
          </div>
          <p className="mt-1 text-xs text-zinc-500">Stored in Club Google Drive</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider">
            <span>Active Events</span>
            <CalendarDays className="h-4 w-4 text-[#FF5A1F]" />
          </div>
          <div className="mt-3 font-display text-4xl font-extrabold text-white">
            {events.length}
          </div>
          <p className="mt-1 text-xs text-zinc-500">AIML Dept &amp; club tournaments</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider">
            <span>Club Drive Pool</span>
            <HardDrive className="h-4 w-4 text-[#FF5A1F]" />
          </div>
          <div className="mt-3 font-display text-4xl font-extrabold text-white">
            {!quota
              ? "—"
              : !quota.configured
              ? "Setup"
              : quota.usagePercent !== null
              ? `${quota.usagePercent}%`
              : "Active"}
          </div>
          <p className="mt-1 text-xs text-zinc-500">
            {!quota
              ? "Loading quota..."
              : !quota.configured
              ? "Google Drive credentials required"
              : quota.totalBytes !== null && quota.availableBytes !== null
              ? `${formatBytes(quota.availableBytes)} free of ${formatBytes(
                  quota.totalBytes
                )}`
              : `${formatBytes(quota.usedBytes)} used in club Drive`}
          </p>
        </Card>
      </div>

      {/* Featured Media Previews */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-extrabold uppercase text-white">
              Latest Club Media
            </h2>
            <p className="text-xs text-zinc-400">
              High-resolution match photography, reels, and studio exports
            </p>
          </div>
          <Link
            href="/media"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF7A47] hover:text-[#FF5A1F]"
          >
            View All Media <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-64 rounded-2xl bg-zinc-900/70 animate-pulse border border-zinc-800"
              />
            ))}
          </div>
        ) : media.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="font-display text-xl font-bold uppercase text-white">
              No Media Uploaded Yet
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Uploaded photos, videos, and Creative Studio exports will appear here.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {media.slice(0, 6).map((item) => (
              <Card
                key={item.id}
                className="overflow-hidden group hover:border-[#FF5A1F]/50 transition-all"
              >
                <div className="relative aspect-[16/10] bg-zinc-950 overflow-hidden">
                  <img
                    src={item.thumbnailUrl}
                    alt={item.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <Badge variant="orange">{item.type}</Badge>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-white truncate">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-400 truncate">
                    {item.eventTitle || "General Club Archive"} •{" "}
                    {formatBytes(item.fileSizeBytes)}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Events Strip */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-extrabold uppercase text-white">
            Event Galleries
          </h2>
          <Link
            href="/events"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF7A47] hover:text-[#FF5A1F]"
          >
            All Events <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {events.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="font-display text-xl font-bold uppercase text-white">
              No Events Created Yet
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Create your first sports event gallery in the Events section.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {events.slice(0, 4).map((evt) => (
            <Link key={evt.id} href={`/media?eventId=${evt.id}`}>
              <Card className="p-4 hover:border-[#FF5A1F]/50 transition-all h-full flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <Badge variant="muted">{evt.sport}</Badge>
                    <span className="text-[11px] text-zinc-500">
                      {formatDate(evt.eventDate)}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold uppercase text-white">
                    {evt.title}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-400 line-clamp-2">
                    {evt.venue}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs">
                  <span className="text-zinc-400">{evt.mediaCount} assets</span>
                  <span className="text-[#FF7A47] font-semibold">Open →</span>
                </div>
              </Card>
            </Link>
          ))}
          </div>
        )}
      </section>

      {/* Official SPOURAL'27 Leaderboard Sync Monitor (Admins) */}
      {canManageSpouralContent(user.role) && officialSync && (
        <section className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-extrabold uppercase text-white">
                Official SPOURAL Leaderboard Sync
              </h2>
              <p className="text-xs text-zinc-400">
                Source: {officialSync.sourceUrl} (auto-sync every 5 minutes)
              </p>
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={handleManualOfficialSync}
              disabled={syncingNow}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${syncingNow ? "animate-spin" : ""}`}
              />
              {syncingNow ? "Syncing..." : "Manual Refresh"}
            </Button>
          </div>
          <Card className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <div className="text-zinc-500 uppercase text-[10px] font-bold">
                Connection Status
              </div>
              <div className="mt-1 flex items-center gap-1.5 font-semibold text-white">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                {officialSync.connectionStatus}
              </div>
            </div>
            <div>
              <div className="text-zinc-500 uppercase text-[10px] font-bold">
                Last Successful Sync
              </div>
              <div className="mt-1 font-semibold text-zinc-200">
                {officialSync.lastSuccessAt
                  ? new Date(officialSync.lastSuccessAt).toLocaleString()
                  : "Never"}
              </div>
            </div>
            <div>
              <div className="text-zinc-500 uppercase text-[10px] font-bold">
                Last Attempted Sync
              </div>
              <div className="mt-1 font-semibold text-zinc-200">
                {new Date(officialSync.lastAttemptedAt).toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-zinc-500 uppercase text-[10px] font-bold">
                Department Records
              </div>
              <div className="mt-1 font-semibold text-[#FF7A47]">
                {officialSync.totalRecords} rows
                {officialSync.lastError
                  ? ` • Error: ${officialSync.lastError}`
                  : ""}
              </div>
            </div>
          </Card>
        </section>
      )}
    </div>
  );
}
