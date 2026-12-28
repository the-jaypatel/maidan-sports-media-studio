"use client";

import React, { useEffect, useState } from "react";
import { Megaphone } from "lucide-react";
import { Badge, Card, EmptyState, Skeleton } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";
import type { SpouralAnnouncement } from "@/types";

export default function PublicAnnouncementsPage() {
  const [items, setItems] = useState<SpouralAnnouncement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/public/spoural", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { announcements: [] }))
      .then((d) => setItems(d.announcements || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="orange" className="mb-2">
          OFFICIAL BULLETINS
        </Badge>
        <h1 className="font-display text-4xl font-extrabold uppercase text-white">
          Announcements
        </h1>
      </div>

      {loading ? (
        <Skeleton className="h-40 rounded-2xl" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Megaphone className="h-6 w-6 text-zinc-400" />}
          title="No Published Announcements"
          description="Official notices, schedule updates, and match alerts will appear here."
        />
      ) : (
        <div className="space-y-3">
          {items.map((a) => (
            <Card key={a.id} className="p-5 space-y-2">
              <div className="flex justify-between">
                <Badge variant="orange">{a.kind.replace(/_/g, " ")}</Badge>
                <span className="text-xs text-zinc-500">
                  {formatDate(a.createdAt)}
                </span>
              </div>
              <h2 className="font-display text-2xl font-bold uppercase text-white">
                {a.title}
              </h2>
              <p className="text-sm text-zinc-300">{a.body}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
