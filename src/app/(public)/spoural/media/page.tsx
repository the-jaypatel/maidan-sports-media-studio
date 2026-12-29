"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Film, Image as ImageIcon } from "lucide-react";
import {
  FullscreenMediaViewer,
  ResponsiveMediaThumb,
} from "@/components/media/MediaPreview";
import {
  Badge,
  EmptyState,
  Input,
  Select,
  Skeleton,
} from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";
import type { MediaItem } from "@/types";

const COLLECTIONS = [
  "ALL",
  "SPOURAL Opening Ceremony",
  "Day 1 Highlights",
  "Day 2 Highlights",
  "Cricket",
  "Football",
  "Volleyball",
  "Chess",
  "Winners & Celebrations",
  "Closing Ceremony",
];

export default function PublicMediaWallPage() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [eventFilter, setEventFilter] = useState("ALL");
  const [collection, setCollection] = useState("ALL");
  const [sport, setSport] = useState("");
  const [lightbox, setLightbox] = useState<MediaItem | null>(null);

  useEffect(() => {
    fetch("/api/public/spoural", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { media: [] }))
      .then((d) => setItems(d.media || []))
      .finally(() => setLoading(false));
  }, []);

  const eventOptions = useMemo(
    () =>
      Array.from(
        new Set(items.map((m) => m.eventTitle).filter(Boolean) as string[])
      ).sort(),
    [items]
  );

  const filtered = useMemo(
    () =>
      items.filter((m) => {
        if (eventFilter !== "ALL" && m.eventTitle !== eventFilter) {
          return false;
        }
        if (collection !== "ALL" && m.spouralCollection !== collection) {
          return false;
        }
        if (
          sport.trim() &&
          !(m.sport || "").toLowerCase().includes(sport.trim().toLowerCase())
        ) {
          return false;
        }
        return true;
      }),
    [items, eventFilter, collection, sport]
  );

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="orange" className="mb-2">
          CURATED PUBLIC GALLERY
        </Badge>
        <h1 className="font-display text-4xl font-extrabold uppercase text-white">
          SPOURAL&apos;27 Media Wall
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Officially reviewed and published photographs and highlight reels from MAIDAN Sports Club.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Select
          value={eventFilter}
          onChange={(e) => setEventFilter(e.target.value)}
        >
          <option value="ALL">All Event Galleries</option>
          {eventOptions.map((evName) => (
            <option key={evName} value={evName}>
              {evName}
            </option>
          ))}
        </Select>
        <Select
          value={collection}
          onChange={(e) => setCollection(e.target.value)}
        >
          {COLLECTIONS.map((c) => (
            <option key={c} value={c}>
              {c === "ALL" ? "All Collections" : c}
            </option>
          ))}
        </Select>
        <Input
          value={sport}
          onChange={(e) => setSport(e.target.value)}
          placeholder="Filter by sport..."
        />
      </div>

      {loading ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<ImageIcon className="h-6 w-6 text-zinc-400" />}
          title="No Published Media Yet"
          description="Only photographs and videos explicitly approved and published by administrators appear on the public Media Wall."
        />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {filtered.map((m) => (
            <div
              key={m.id}
              onClick={() => setLightbox(m)}
              className="rounded-2xl overflow-hidden border border-zinc-800 bg-[#111116] hover:border-[#FF5A1F]/60 cursor-pointer flex flex-col"
            >
              {m.type === "VIDEO" ? (
                <div className="aspect-[4/3] bg-zinc-950 flex items-center justify-center">
                  <Film className="h-8 w-8 text-[#FF5A1F]" />
                </div>
              ) : (
                <div className="aspect-[4/3] w-full bg-zinc-950 overflow-hidden">
                  <ResponsiveMediaThumb
                    src={m.thumbnailUrl}
                    alt={m.sport ? `${m.sport} highlight` : "SPOURAL'27 highlight"}
                  />
                </div>
              )}
              <div className="px-3 py-2.5">
                <div className="text-[11px] font-medium text-zinc-400 truncate">
                  {m.sport || "SPOURAL'27"} • {formatDate(m.createdAt)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {lightbox && (
        <FullscreenMediaViewer
          src={lightbox.previewUrl}
          alt={
            lightbox.sport
              ? `${lightbox.sport} Highlight`
              : "SPOURAL'27 Highlight"
          }
          type={lightbox.type}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}
