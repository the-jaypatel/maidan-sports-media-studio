"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Clock,
  FolderOpen,
  LayoutTemplate,
  Plus,
  Search,
  ShieldAlert,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useSession } from "@/components/providers/SessionContext";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";
import { canUseStudio } from "@/lib/rbac";
import { TemplateThumbnail } from "@/components/studio/TemplateThumbnail";
import { TEMPLATE_CATEGORIES } from "@/lib/studio-templates";
import { formatDateTime } from "@/lib/utils";
import type { StudioDesign, StudioTemplate } from "@/types";

const DIMENSION_PRESETS = [
  { label: "Instagram Square", ratio: "1:1", width: 1080, height: 1080 },
  { label: "Instagram Portrait", ratio: "4:5", width: 1080, height: 1350 },
  { label: "Instagram Story", ratio: "9:16", width: 1080, height: 1920 },
  { label: "Reel Cover", ratio: "9:16", width: 1080, height: 1920 },
];

export default function CreativeStudioDashboardPage() {
  const { user } = useSession();
  const router = useRouter();

  const [designs, setDesigns] = useState<StudioDesign[]>([]);
  const [templates, setTemplates] = useState<StudioTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [sportFilter, setSportFilter] = useState("ALL");

  const [showNewModal, setShowNewModal] = useState(false);
  const [newTitle, setNewTitle] = useState("Untitled Maidan Design");
  const [customWidth, setCustomWidth] = useState(1080);
  const [customHeight, setCustomHeight] = useState(1350);

  useEffect(() => {
    Promise.all([
      fetch("/api/designs", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : { designs: [] }
      ),
      fetch("/api/templates", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : { templates: [] }
      ),
    ])
      .then(([dData, tData]) => {
        setDesigns(dData.designs || []);
        setTemplates(tData.templates || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const popularTemplates = useMemo(
    () => templates.filter((t) => t.isPopular).slice(0, 4),
    [templates]
  );

  const recommendedTemplates = useMemo(
    () => templates.filter((t) => t.isRecommended).slice(0, 4),
    [templates]
  );

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return templates.filter((t) => {
      if (categoryFilter !== "ALL" && t.category !== categoryFilter) {
        return false;
      }
      if (
        sportFilter !== "ALL" &&
        (t.sport || "").toLowerCase() !== sportFilter.toLowerCase()
      ) {
        return false;
      }
      if (
        q &&
        !t.name.toLowerCase().includes(q) &&
        !(t.description || "").toLowerCase().includes(q) &&
        !(t.sport || "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [templates, search, categoryFilter, sportFilter]);

  if (!user) return null;

  if (!canUseStudio(user.role)) {
    return (
      <Card className="p-10 text-center max-w-xl mx-auto mt-10">
        <ShieldAlert className="h-10 w-10 text-[#FF5A1F] mx-auto mb-3" />
        <h1 className="font-display text-3xl font-bold uppercase text-white">
          Studio Access Restricted
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Creative Studio is available to Super Admins, Media Admins, and Media
          Members.
        </p>
      </Card>
    );
  }

  async function handleDeleteDesign(id: string) {
    if (!window.confirm("Delete this saved design?")) return;
    const res = await fetch(`/api/designs/${id}`, { method: "DELETE" });
    if (res.ok) {
      setDesigns((prev) => prev.filter((d) => d.id !== id));
    }
  }

  function startPresetDesign(width: number, height: number, title?: string) {
    const qs = new URLSearchParams({
      width: String(width),
      height: String(height),
      title: title || newTitle || "Untitled Maidan Design",
    });
    router.push(`/studio/editor?${qs.toString()}`);
  }

  return (
    <div className="space-y-8">
      {/* Studio Hero Header */}
      <div className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-gradient-to-br from-[#141419] via-[#0F0F13] to-[#23120B] p-6 sm:p-8">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <Badge variant="orange" className="mb-3">
              <Sparkles className="h-3 w-3" />
              FABRIC.JS CREATIVE STUDIO
            </Badge>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-white">
              Design <span className="text-[#FF5A1F]">Sports Graphics</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-zinc-400">
              Create matchday posters, scorecards, lineups, player spotlights,
              stories, and Reel covers with {templates.length} editable sports
              templates and direct Media Library integration.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" onClick={() => setShowNewModal(true)}>
              <Plus className="h-4 w-4" />
              Create New Design
            </Button>
            <Link href="/templates">
              <Button variant="secondary" size="lg">
                <LayoutTemplate className="h-4 w-4 text-[#FF5A1F]" />
                Browse All ({templates.length})
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Dimension Presets */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {DIMENSION_PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() =>
              startPresetDesign(preset.width, preset.height, preset.label)
            }
            className="text-left rounded-2xl border border-zinc-800 bg-[#111115] p-4 hover:border-[#FF5A1F]/60 hover:bg-[#16161C] transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <Badge variant="muted">{preset.ratio}</Badge>
              <Plus className="h-4 w-4 text-zinc-500 group-hover:text-[#FF5A1F]" />
            </div>
            <p className="font-display text-xl font-bold uppercase text-white mt-2">
              {preset.label}
            </p>
            <p className="text-xs text-zinc-500">
              {preset.width} × {preset.height} px
            </p>
          </button>
        ))}
      </section>

      {/* Recently Edited / My Designs */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-[#FF5A1F]" />
            <h2 className="font-display text-2xl font-extrabold uppercase text-white">
              Recently Edited & My Designs ({designs.length})
            </h2>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-56 rounded-2xl bg-zinc-900/70 animate-pulse border border-zinc-800"
              />
            ))}
          </div>
        ) : designs.length === 0 ? (
          <Card className="p-8 text-center">
            <FolderOpen className="h-8 w-8 text-zinc-500 mx-auto mb-2" />
            <p className="font-display text-xl font-bold uppercase text-white">
              No Saved Designs Yet
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Start from a blank canvas or pick any sports template below to
              save your first design.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {designs.map((d) => (
              <Card
                key={d.id}
                className="overflow-hidden flex flex-col group hover:border-[#FF5A1F]/50 transition-all"
              >
                <Link
                  href={`/studio/editor?designId=${d.id}`}
                  className="relative aspect-[4/3] bg-zinc-950 overflow-hidden flex items-center justify-center"
                >
                  {d.thumbnailUrl ? (
                    <img
                      src={d.thumbnailUrl}
                      alt={d.title}
                      className="h-full w-full object-contain group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <Sparkles className="h-8 w-8 text-[#FF5A1F]" />
                  )}
                  <div className="absolute top-2.5 left-2.5">
                    <Badge variant="orange">
                      {d.width}×{d.height}
                    </Badge>
                  </div>
                </Link>
                <div className="p-3.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      {d.title}
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      {formatDateTime(d.updatedAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteDesign(d.id)}
                    className="rounded-lg p-1.5 text-zinc-500 hover:bg-red-950/60 hover:text-red-400 cursor-pointer"
                    title="Delete Design"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Popular & Recommended Templates */}
      {popularTemplates.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Star className="h-5 w-5 text-[#FF5A1F]" />
            <h2 className="font-display text-2xl font-extrabold uppercase text-white">
              Popular & Recommended Sports Templates
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...popularTemplates, ...recommendedTemplates]
              .filter(
                (t, idx, arr) => arr.findIndex((x) => x.id === t.id) === idx
              )
              .slice(0, 4)
              .map((tpl) => (
                <Link key={tpl.id} href={`/studio/editor?templateId=${tpl.id}`}>
                  <Card className="overflow-hidden group hover:border-[#FF5A1F]/60 transition-all h-full flex flex-col">
                    <div className="relative aspect-[4/5] bg-zinc-950 overflow-hidden">
                      <TemplateThumbnail
                        template={tpl}
                        className="group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-2.5 left-2.5 flex gap-1.5">
                        <Badge variant="orange">{tpl.sport || "Sports"}</Badge>
                        <Badge variant="muted">{tpl.aspectRatio}</Badge>
                      </div>
                    </div>
                    <div className="p-3.5">
                      <p className="text-sm font-semibold text-white truncate">
                        {tpl.name}
                      </p>
                      <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                        {tpl.description}
                      </p>
                    </div>
                  </Card>
                </Link>
              ))}
          </div>
        </section>
      )}

      {/* Search & Category Browser for All Ready-Made Templates */}
      <section className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-extrabold uppercase text-white">
            Ready-Made Templates ({filteredTemplates.length})
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:w-[460px]">
            <div className="relative">
              <Search className="h-4 w-4 text-zinc-500 absolute left-3 top-3" />
              <Input
                placeholder="Search templates, sports..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select
              value={sportFilter}
              onChange={(e) => setSportFilter(e.target.value)}
            >
              <option value="ALL">All Sports</option>
              <option value="Cricket">Cricket</option>
              <option value="Football">Football</option>
              <option value="Basketball">Basketball</option>
              <option value="Volleyball">Volleyball</option>
              <option value="Badminton">Badminton</option>
              <option value="Kabaddi">Kabaddi</option>
              <option value="Athletics">Athletics</option>
              <option value="Other">Other</option>
            </Select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCategoryFilter("ALL")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              categoryFilter === "ALL"
                ? "bg-[#FF5A1F] text-zinc-950"
                : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white"
            }`}
          >
            All Categories
          </button>
          {TEMPLATE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                categoryFilter === cat.id
                  ? "bg-[#FF5A1F] text-zinc-950"
                  : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredTemplates.map((tpl) => (
            <Card
              key={tpl.id}
              className="overflow-hidden flex flex-col group hover:border-[#FF5A1F]/50 transition-all"
            >
              <Link
                href={`/studio/editor?templateId=${tpl.id}`}
                className="relative aspect-[4/5] bg-zinc-950 overflow-hidden"
              >
                <TemplateThumbnail
                  template={tpl}
                  className="group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 left-3 flex gap-1.5">
                  <Badge variant="orange">{tpl.aspectRatio}</Badge>
                  {tpl.sport && <Badge variant="muted">{tpl.sport}</Badge>}
                </div>
              </Link>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase text-[#FF7A47]">
                    {tpl.category.replace(/_/g, " ")}
                  </p>
                  <h3 className="font-display text-xl font-bold uppercase text-white mt-0.5 truncate">
                    {tpl.name}
                  </h3>
                  <p className="text-xs text-zinc-500 mt-1">
                    {tpl.width} × {tpl.height} px
                  </p>
                </div>
                <Link
                  href={`/studio/editor?templateId=${tpl.id}`}
                  className="mt-3 block"
                >
                  <Button variant="secondary" size="sm" className="w-full">
                    Edit Template
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Custom Dimension Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold uppercase text-white">
                Create New Design
              </h2>
              <button
                onClick={() => setShowNewModal(false)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                Design Title
              </label>
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                  Width (px)
                </label>
                <Input
                  type="number"
                  min={100}
                  max={4096}
                  value={customWidth}
                  onChange={(e) => setCustomWidth(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                  Height (px)
                </label>
                <Input
                  type="number"
                  min={100}
                  max={4096}
                  value={customHeight}
                  onChange={(e) => setCustomHeight(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {DIMENSION_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setCustomWidth(p.width);
                    setCustomHeight(p.height);
                  }}
                  className="rounded-lg border border-zinc-800 bg-[#0B0B0E] px-2.5 py-1 text-[11px] text-zinc-300 hover:border-[#FF5A1F] cursor-pointer"
                >
                  {p.label} ({p.width}×{p.height})
                </button>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" onClick={() => setShowNewModal(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => startPresetDesign(customWidth, customHeight)}
              >
                Open Editor →
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
