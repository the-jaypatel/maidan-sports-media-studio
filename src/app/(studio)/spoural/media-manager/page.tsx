"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Archive,
  Check,
  CheckCircle2,
  Eye,
  Film,
  Globe,
  ShieldAlert,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import { useSession } from "@/components/providers/SessionContext";
import { DetailSheet } from "@/components/ui/DetailSheet";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Select,
} from "@/components/ui/primitives";
import { canReviewAndPublishMedia } from "@/lib/rbac";
import { formatDate } from "@/lib/utils";
import type { MediaItem, MediaPublishStatus } from "@/types";

const STATUS_TABS: { id: MediaPublishStatus | "ALL"; label: string }[] = [
  { id: "PENDING_REVIEW", label: "Pending Review" },
  { id: "APPROVED", label: "Approved" },
  { id: "PUBLISHED", label: "Published" },
  { id: "REJECTED", label: "Rejected" },
  { id: "ARCHIVED", label: "Archived" },
  { id: "ALL", label: "All Media" },
];

const COLLECTIONS = [
  "",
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

export default function SpouralMediaManagerPage() {
  const { user } = useSession();
  const [statusTab, setStatusTab] =
    useState<MediaPublishStatus | "ALL">("PENDING_REVIEW");
  const [items, setItems] = useState<MediaItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Preview & Metadata Edit Modal
  const [reviewItem, setReviewItem] = useState<MediaItem | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editSport, setEditSport] = useState("");
  const [editCollection, setEditCollection] = useState("");
  const [editFeatured, setEditFeatured] = useState(false);
  const [editCover, setEditCover] = useState(false);

  const loadQueue = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `/api/spoural/media?scope=manager&status=${statusTab}`,
        { cache: "no-store" }
      );
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setErrorMsg(d.error || "Could not load media review queue.");
        return;
      }
      const d = await res.json();
      setItems(d.items || []);
      setSelectedIds([]);
    } finally {
      setLoading(false);
    }
  }, [statusTab]);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  if (!user) return null;

  if (!canReviewAndPublishMedia(user.role)) {
    return (
      <Card className="p-10 text-center max-w-lg mx-auto mt-10">
        <ShieldAlert className="h-10 w-10 text-red-400 mx-auto mb-3" />
        <h1 className="font-display text-2xl font-bold uppercase text-white">
          Restricted Access
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Only Super Admin and Media Admin can review and publish SPOURAL&apos;27 media submissions.
        </p>
      </Card>
    );
  }

  async function runAction(
    ids: string[],
    action:
      | "APPROVE"
      | "REJECT"
      | "PUBLISH"
      | "UNPUBLISH"
      | "ARCHIVE"
      | "UPDATE_METADATA",
    extra: Record<string, unknown> = {}
  ) {
    setErrorMsg(null);
    setFeedback(null);
    const res = await fetch("/api/spoural/media", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids, action, ...extra }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErrorMsg(data.error || "Action failed.");
      return;
    }
    setFeedback(`Updated ${data.updatedCount} item(s) (${action}).`);
    setReviewItem(null);
    await loadQueue();
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function openReview(item: MediaItem) {
    setReviewItem(item);
    setEditTitle(item.title);
    setEditDesc(item.description || "");
    setEditSport(item.sport || "");
    setEditCollection(item.spouralCollection || "");
    setEditFeatured(Boolean(item.isFeatured));
    setEditCover(Boolean(item.isCover));
  }

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="orange" className="mb-2">
          ADMIN-CONTROLLED CURATION • MAIDAN SPORTS CLUB
        </Badge>
        <h1 className="font-display text-4xl font-extrabold uppercase text-white">
          SPOURAL Media Manager
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Review Media Team uploads, edit metadata &amp; collections, and publish approved photos/videos to the public SPOURAL Media Wall.
        </p>
      </div>

      {/* Status Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {STATUS_TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setStatusTab(t.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold cursor-pointer ${
              statusTab === t.id
                ? "bg-[#FF5A1F] text-zinc-950"
                : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {feedback && (
        <Card className="p-3.5 border-emerald-500/30 bg-emerald-500/10 text-sm text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          <span>{feedback}</span>
        </Card>
      )}

      {errorMsg && (
        <Card className="p-3.5 border-red-500/30 bg-red-500/10 text-sm text-red-300 flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg(null)}>
            <X className="h-4 w-4" />
          </button>
        </Card>
      )}

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <Card className="p-3.5 border-[#FF5A1F]/40 bg-[#FF5A1F]/10 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-white mr-2">
            {selectedIds.length} Selected:
          </span>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => runAction(selectedIds, "APPROVE")}
          >
            Approve
          </Button>
          <Button
            size="sm"
            variant="primary"
            onClick={() => runAction(selectedIds, "PUBLISH")}
          >
            Publish to Wall
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => runAction(selectedIds, "UNPUBLISH")}
          >
            Unpublish
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => runAction(selectedIds, "REJECT")}
          >
            Reject
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => runAction(selectedIds, "ARCHIVE")}
          >
            Archive
          </Button>
        </Card>
      )}

      {loading ? (
        <div className="text-sm text-zinc-400">Loading review queue...</div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="h-6 w-6 text-zinc-400" />}
          title={`No Items in ${statusTab.replace(/_/g, " ")}`}
          description="Uploaded photos and videos from the Media Team enter Pending Review automatically before appearing on the public Media Wall."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => {
            const checked = selectedIds.includes(item.id);
            return (
              <Card
                key={item.id}
                className={`overflow-hidden flex flex-col justify-between ${
                  checked ? "border-[#FF5A1F]" : ""
                }`}
              >
                <div>
                  <div className="relative aspect-[16/10] bg-zinc-950">
                    {item.type === "VIDEO" ? (
                      <div className="h-full w-full flex items-center justify-center">
                        <Film className="h-8 w-8 text-[#FF5A1F]" />
                      </div>
                    ) : (
                      <img
                        src={item.thumbnailUrl}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => toggleSelect(item.id)}
                      className={`absolute top-2.5 left-2.5 h-6 w-6 rounded-lg border flex items-center justify-center cursor-pointer ${
                        checked
                          ? "bg-[#FF5A1F] border-[#FF5A1F] text-zinc-950"
                          : "bg-black/70 border-zinc-600 text-white"
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5" />}
                    </button>
                    <Badge
                      variant="orange"
                      className="absolute top-2.5 right-2.5"
                    >
                      {item.publishStatus || "PENDING_REVIEW"}
                    </Badge>
                  </div>
                  <div className="p-4 space-y-1">
                    <div className="font-semibold text-white truncate">
                      {item.title}
                    </div>
                    <div className="text-xs text-zinc-400">
                      By {item.uploadedByName} • {formatDate(item.createdAt)}
                    </div>
                    <div className="text-[11px] text-[#FF7A47]">
                      {item.sport || "Unassigned Sport"}
                      {item.spouralCollection
                        ? ` • ${item.spouralCollection}`
                        : ""}
                    </div>
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-zinc-800/80 flex flex-wrap gap-1.5">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => openReview(item)}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview &amp; Edit
                  </Button>
                  {item.publishStatus !== "PUBLISHED" ? (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => runAction([item.id], "PUBLISH")}
                    >
                      <Globe className="h-3.5 w-3.5" />
                      Publish
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => runAction([item.id], "UNPUBLISH")}
                    >
                      Unpublish
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Review & Metadata Modal */}
      <DetailSheet
        open={Boolean(reviewItem)}
        onClose={() => setReviewItem(null)}
        title={reviewItem?.title || ""}
        subtitle={
          reviewItem
            ? `Uploaded by ${reviewItem.uploadedByName} • ${formatDate(
                reviewItem.createdAt
              )}`
            : undefined
        }
        maxWidthClass="max-w-3xl"
      >
        {reviewItem && (
          <div className="space-y-4">
            <div className="rounded-xl overflow-hidden bg-black flex items-center justify-center max-h-[45vh]">
              {reviewItem.type === "VIDEO" ? (
                <video
                  src={reviewItem.previewUrl}
                  controls
                  className="max-h-[42vh] w-full"
                />
              ) : (
                <img
                  src={reviewItem.previewUrl}
                  alt={reviewItem.title}
                  className="max-h-[42vh] w-auto object-contain"
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-zinc-400 block mb-1">
                  Title / Caption
                </label>
                <Input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400 block mb-1">
                  Sport Category
                </label>
                <Input
                  value={editSport}
                  onChange={(e) => setEditSport(e.target.value)}
                  placeholder="e.g. Cricket"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-zinc-400 block mb-1">
                SPOURAL Collection
              </label>
              <Select
                value={editCollection}
                onChange={(e) => setEditCollection(e.target.value)}
              >
                {COLLECTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c || "None"}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="text-xs text-zinc-400 block mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-[#0B0B0E] p-2.5 text-sm text-white"
              />
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-zinc-200">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editFeatured}
                  onChange={(e) => setEditFeatured(e.target.checked)}
                  className="accent-[#FF5A1F]"
                />
                Featured Highlight
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editCover}
                  onChange={(e) => setEditCover(e.target.checked)}
                  className="accent-[#FF5A1F]"
                />
                Cover Photograph
              </label>
            </div>

            <div className="flex flex-wrap gap-2 pt-3 border-t border-zinc-800">
              <Button
                variant="secondary"
                onClick={() =>
                  runAction([reviewItem.id], "UPDATE_METADATA", {
                    title: editTitle,
                    description: editDesc,
                    sport: editSport,
                    spouralCollection: editCollection || null,
                    isFeatured: editFeatured,
                    isCover: editCover,
                  })
                }
              >
                Save Metadata
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  runAction([reviewItem.id], "APPROVE", {
                    title: editTitle,
                    description: editDesc,
                    sport: editSport,
                    spouralCollection: editCollection || null,
                    isFeatured: editFeatured,
                    isCover: editCover,
                  })
                }
              >
                Approve Only
              </Button>
              <Button
                variant="primary"
                onClick={() =>
                  runAction([reviewItem.id], "PUBLISH", {
                    title: editTitle,
                    description: editDesc,
                    sport: editSport,
                    spouralCollection: editCollection || null,
                    isFeatured: editFeatured,
                    isCover: editCover,
                  })
                }
              >
                Approve &amp; Publish
              </Button>
              <Button
                variant="danger"
                onClick={() => runAction([reviewItem.id], "REJECT")}
              >
                <XCircle className="h-4 w-4" />
                Reject
              </Button>
              <Button
                variant="ghost"
                onClick={() => runAction([reviewItem.id], "ARCHIVE")}
              >
                <Archive className="h-4 w-4" />
                Archive
              </Button>
            </div>
          </div>
        )}
      </DetailSheet>
    </div>
  );
}
