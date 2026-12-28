"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Film, Image as ImageIcon } from "lucide-react";
import { DetailSheet } from "@/components/ui/DetailSheet";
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
  const [collection, setCollection] = useState("ALL");
  const [sport, setSport] = useState("");
  const [lightbox, setLightbox] = useState<MediaItem | null>(null);

  useEffect(() => {
    fetch("/api/public/spoural", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { media: [] }))
      .then((d) => setItems(d.media || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(
    () =>
      items.filter((m) => {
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
    [items, collection, sport]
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
        <div className="columns-2 md:columns-3 gap-4 space-y-4">
          {filtered.map((m) => (
            <div
              key={m.id}
              onClick={() => setLightbox(m)}
              className="break-inside-avoid rounded-2xl overflow-hidden border border-zinc-800 bg-[#111116] hover:border-[#FF5A1F]/60 cursor-pointer"
            >
              {m.type === "VIDEO" ? (
                <div className="aspect-video bg-zinc-950 flex items-center justify-center">
                  <Film className="h-8 w-8 text-[#FF5A1F]" />
                </div>
              ) : (
                <img
                  src={m.thumbnailUrl}
                  alt={m.title}
                  loading="lazy"
                  className="w-full h-auto object-cover"
                />
              )}
              <div className="p-3">
                <div className="text-xs font-semibold text-white truncate">
                  {m.title}
                </div>
                <div className="text-[10px] text-zinc-400 mt-0.5">
                  {m.sport || "SPOURAL'27"} • {formatDate(m.createdAt)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <DetailSheet
        open={Boolean(lightbox)}
        onClose={() => setLightbox(null)}
        title={lightbox?.title || ""}
        subtitle={
          lightbox
            ? `${lightbox.sport || "SPOURAL'27"} • ${formatDate(
                lightbox.createdAt
              )}`
            : undefined
        }
        maxWidthClass="max-w-4xl"
      >
        {lightbox && (
          <div className="space-y-3">
            <div className="rounded-2xl overflow-hidden bg-black flex items-center justify-center max-h-[70vh]">
              {lightbox.type === "VIDEO" ? (
                <video
                  src={lightbox.previewUrl}
                  controls
                  className="max-h-[68vh] w-full"
                />
              ) : (
                <img
                  src={lightbox.previewUrl}
                  alt={lightbox.title}
                  className="max-h-[68vh] w-auto object-contain"
                />
              )}
            </div>
            {lightbox.description && (
              <p className="text-sm text-zinc-300">{lightbox.description}</p>
            )}
          </div>
        )}
      </DetailSheet>
    </div>
  );
}
