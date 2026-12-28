"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Eye, Search, Sparkles, Star, Trash2, X } from "lucide-react";
import { useSession } from "@/components/providers/SessionContext";
import { TemplateThumbnail } from "@/components/studio/TemplateThumbnail";
import {
  Badge,
  Button,
  Card,
  InfoTile,
  Input,
  Select,
} from "@/components/ui/primitives";
import { canManageTemplatesAndBranding, canUseStudio } from "@/lib/rbac";
import {
  RESULT_TYPES,
  SUPPORTED_SPORTS,
  TEMPLATE_CATEGORIES,
} from "@/lib/studio-templates";
import type { StudioTemplate } from "@/types";

export default function TemplatesPage() {
  const { user } = useSession();
  const [templates, setTemplates] = useState<StudioTemplate[]>([]);
  const [collectionFilter, setCollectionFilter] = useState("ALL");
  const [category, setCategory] = useState("ALL");
  const [contentType, setContentType] = useState("ALL");
  const [layoutVariation, setLayoutVariation] = useState("ALL");
  const [resultType, setResultType] = useState("ALL");
  const [aspectRatio, setAspectRatio] = useState("ALL");
  const [sport, setSport] = useState("ALL");
  const [search, setSearch] = useState("");
  const [previewTpl, setPreviewTpl] = useState<StudioTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [favourites, setFavourites] = useState<string[]>([]);
  const [onlyFavourites, setOnlyFavourites] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("maidan_fav_templates");
      if (saved) setFavourites(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
    fetch("/api/templates", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setTemplates(d.templates || []))
      .finally(() => setLoading(false));
  }, []);

  function toggleFavourite(id: string) {
    setFavourites((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      try {
        localStorage.setItem("maidan_fav_templates", JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  // Derive available Content Types & Layout Variations dynamically from selected Category
  const availableContentTypes = useMemo(() => {
    const base =
      category === "ALL"
        ? templates
        : templates.filter((t) => t.category === category);
    return Array.from(
      new Set(base.map((t) => t.contentType).filter(Boolean) as string[])
    );
  }, [templates, category]);

  const availableLayouts = useMemo(() => {
    const base = templates.filter((t) => {
      if (category !== "ALL" && t.category !== category) return false;
      if (contentType !== "ALL" && t.contentType !== contentType) return false;
      return true;
    });
    return Array.from(
      new Set(base.map((t) => t.layoutVariation).filter(Boolean) as string[])
    );
  }, [templates, category, contentType]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return templates.filter((t) => {
      if (
        collectionFilter !== "ALL" &&
        t.collection !== collectionFilter
      ) {
        return false;
      }
      if (onlyFavourites && !favourites.includes(t.id)) return false;
      if (category !== "ALL" && t.category !== category) return false;
      if (contentType !== "ALL" && t.contentType !== contentType) return false;
      if (layoutVariation !== "ALL" && t.layoutVariation !== layoutVariation)
        return false;
      if (resultType !== "ALL" && t.resultType !== resultType) return false;
      if (aspectRatio !== "ALL" && t.aspectRatio !== aspectRatio) return false;
      if (
        sport !== "ALL" &&
        (t.sport || "").toLowerCase() !== sport.toLowerCase()
      ) {
        return false;
      }
      if (
        q &&
        !t.name.toLowerCase().includes(q) &&
        !(t.description || "").toLowerCase().includes(q) &&
        !(t.sport || "").toLowerCase().includes(q) &&
        !(t.contentType || "").toLowerCase().includes(q) &&
        !(t.layoutVariation || "").toLowerCase().includes(q) &&
        !(t.resultType || "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [
    templates,
    collectionFilter,
    category,
    contentType,
    layoutVariation,
    resultType,
    aspectRatio,
    sport,
    search,
  ]);

  if (!user) return null;

  const allowManage = canManageTemplatesAndBranding(user.role);

  async function handleDelete(id: string) {
    const res = await fetch(`/api/templates?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setTemplates((prev) => prev.filter((t) => t.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Badge variant="orange" className="mb-2">
            {templates.length} SPORTS MEDIA TEMPLATES
          </Badge>
          <h1 className="font-display text-4xl font-extrabold uppercase text-white">
            Template Library
          </h1>
          <p className="text-sm text-zinc-400">
            Browse by Category → Content Type / Result Type → Layout Variation →
            Open in Fabric.js Editor.
          </p>
        </div>
        {canUseStudio(user.role) && (
          <Link href="/studio/editor">
            <Button>
              <Sparkles className="h-4 w-4" />
              Open Blank Editor
            </Button>
          </Link>
        )}
      </div>

      {/* Special Collections Banner */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#FF5A1F]/30 bg-[#FF5A1F]/5 p-3">
        <span className="text-xs font-bold uppercase tracking-wider text-[#FF7A47] px-2">
          Special Collections:
        </span>
        <button
          onClick={() => setCollectionFilter("ALL")}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            collectionFilter === "ALL"
              ? "bg-zinc-100 text-zinc-950"
              : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white"
          }`}
        >
          All Templates
        </button>
        <button
          onClick={() => {
            setCollectionFilter("SPOURAL_2027");
            setCategory("ALL");
            setContentType("ALL");
            setLayoutVariation("ALL");
          }}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            collectionFilter === "SPOURAL_2027"
              ? "bg-[#FF5A1F] text-zinc-950"
              : "bg-zinc-900 text-[#FF7A47] border border-[#FF5A1F]/40 hover:bg-[#FF5A1F]/15"
          }`}
        >
          SPOURAL&apos;27 — Annual Sports &amp; Cultural Fest 2027
        </button>
        <button
          onClick={() => setOnlyFavourites((v) => !v)}
          className={`ml-auto rounded-full px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
            onlyFavourites
              ? "bg-amber-400 text-zinc-950"
              : "bg-zinc-900 text-zinc-300 border border-zinc-800 hover:border-amber-400/50"
          }`}
        >
          <Star className="h-3.5 w-3.5" />
          Favourites ({favourites.length})
        </button>
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
        <button
          onClick={() => {
            setCategory("ALL");
            setContentType("ALL");
            setLayoutVariation("ALL");
            setResultType("ALL");
          }}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            category === "ALL"
              ? "bg-[#FF5A1F] text-zinc-950"
              : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white"
          }`}
        >
          All Categories ({templates.length})
        </button>
        {TEMPLATE_CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => {
              setCategory(c.id);
              setContentType("ALL");
              setLayoutVariation("ALL");
              setResultType("ALL");
            }}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              category === c.id
                ? "bg-[#FF5A1F] text-zinc-950"
                : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Dedicated Match Result Type Selector */}
      {category === "MATCH_RESULTS" && (
        <Card className="p-4 space-y-2 border-[#FF5A1F]/30">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF7A47]">
            Select Match Result Type
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setResultType("ALL")}
              className={`rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer ${
                resultType === "ALL"
                  ? "bg-[#FF5A1F] text-zinc-950"
                  : "bg-[#0B0B0E] text-zinc-400 border border-zinc-800 hover:text-white"
              }`}
            >
              All Results
            </button>
            {RESULT_TYPES.map((rt) => (
              <button
                key={rt}
                onClick={() => setResultType(rt)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer ${
                  resultType === rt
                    ? "bg-[#FF5A1F] text-zinc-950"
                    : "bg-[#0B0B0E] text-zinc-400 border border-zinc-800 hover:text-white"
                }`}
              >
                {rt}
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* Search & Hierarchical Filters */}
      <Card className="p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-4 relative">
          <Search className="h-4 w-4 text-zinc-500 absolute left-3.5 top-3" />
          <Input
            placeholder="Search cricket scorecard, football victory..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="md:col-span-2">
          <Select value={sport} onChange={(e) => setSport(e.target.value)}>
            <option value="ALL">All Sports</option>
            {SUPPORTED_SPORTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </div>
        <div className="md:col-span-2">
          <Select
            value={contentType}
            onChange={(e) => {
              setContentType(e.target.value);
              setLayoutVariation("ALL");
            }}
          >
            <option value="ALL">All Content Types</option>
            {availableContentTypes.map((ct) => (
              <option key={ct} value={ct}>
                {ct}
              </option>
            ))}
          </Select>
        </div>
        <div className="md:col-span-2">
          <Select
            value={layoutVariation}
            onChange={(e) => setLayoutVariation(e.target.value)}
          >
            <option value="ALL">All Layouts</option>
            {availableLayouts.map((lv) => (
              <option key={lv} value={lv}>
                {lv}
              </option>
            ))}
          </Select>
        </div>
        <div className="md:col-span-2">
          <Select
            value={aspectRatio}
            onChange={(e) => setAspectRatio(e.target.value)}
          >
            <option value="ALL">All Formats</option>
            <option value="1:1">1:1 (1080×1080)</option>
            <option value="4:5">4:5 (1080×1350)</option>
            <option value="9:16">9:16 (1080×1920)</option>
          </Select>
        </div>
      </Card>

      {/* Templates Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-80 rounded-2xl bg-zinc-900/70 animate-pulse border border-zinc-800"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="font-display text-2xl font-bold uppercase text-white">
            No Matching Templates
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            Try clearing some filters to explore all {templates.length} sports
            templates.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.map((tpl) => (
            <Card
              key={tpl.id}
              className="overflow-hidden flex flex-col group hover:border-[#FF5A1F]/50 transition-all"
            >
              <div className="relative aspect-[4/5] bg-zinc-950 overflow-hidden">
                <TemplateThumbnail
                  template={tpl}
                  className="group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                  <Badge variant="orange">{tpl.aspectRatio}</Badge>
                  {tpl.sport && <Badge variant="muted">{tpl.sport}</Badge>}
                  {tpl.isPopular && <Badge variant="warning">Popular</Badge>}
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewTpl(tpl)}
                  className="absolute bottom-3 right-3 rounded-lg bg-black/80 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#FF5A1F] hover:text-zinc-950 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Eye className="h-3 w-3" />
                  Preview
                </button>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase text-[#FF7A47] truncate">
                    {tpl.category.replace(/_/g, " ")}
                    {tpl.layoutVariation ? ` • ${tpl.layoutVariation}` : ""}
                  </p>
                  <h2 className="font-display text-xl font-bold uppercase text-white mt-0.5 truncate">
                    {tpl.name}
                  </h2>
                  <p className="text-xs text-zinc-500 mt-1">
                    {tpl.width} × {tpl.height} px
                    {tpl.resultType ? ` • ${tpl.resultType}` : ""}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between gap-2">
                  {canUseStudio(user.role) ? (
                    <Link
                      href={`/studio/editor?templateId=${tpl.id}`}
                      className="flex-1"
                    >
                      <Button variant="secondary" size="sm" className="w-full">
                        Use in Editor
                      </Button>
                    </Link>
                  ) : (
                    <span className="text-xs text-zinc-500">View Only</span>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleFavourite(tpl.id)}
                    title={
                      favourites.includes(tpl.id)
                        ? "Remove from Favourites"
                        : "Add to Favourites"
                    }
                    className={`rounded-lg p-1.5 transition-colors cursor-pointer ${
                      favourites.includes(tpl.id)
                        ? "text-amber-400 bg-amber-400/10"
                        : "text-zinc-500 hover:bg-zinc-800 hover:text-amber-300"
                    }`}
                  >
                    <Star className="h-4 w-4" />
                  </button>
                  {allowManage && !tpl.isBuiltIn && (
                    <button
                      onClick={() => handleDelete(tpl.id)}
                      className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-950/60 hover:text-red-400 cursor-pointer"
                      title="Delete Custom Template"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Template Quick Preview Modal */}
      {previewTpl && (
        <div
          onClick={() => setPreviewTpl(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 animate-maidan-fade"
        >
          <Card
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[92vh] overflow-y-auto grid grid-cols-1 md:grid-cols-12 animate-maidan-modal"
          >
            <div className="md:col-span-7 bg-zinc-950 p-5 flex items-center justify-center max-h-[78vh]">
              <TemplateThumbnail template={previewTpl} />
            </div>
            <div className="md:col-span-5 p-6 flex flex-col justify-between border-t md:border-t-0 md:border-l border-zinc-800">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="orange">{previewTpl.sport || "Sports"}</Badge>
                    {previewTpl.collection === "SPOURAL_2027" && (
                      <Badge variant="warning">SPOURAL&apos;27</Badge>
                    )}
                  </div>
                  <button
                    onClick={() => setPreviewTpl(null)}
                    className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div>
                  <h2 className="font-display text-3xl font-extrabold uppercase text-white leading-tight">
                    {previewTpl.name}
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1.5">
                    {previewTpl.description}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <InfoTile
                    label="Category"
                    value={previewTpl.category.replace(/_/g, " ")}
                  />
                  <InfoTile
                    label="Dimensions"
                    value={`${previewTpl.width} × ${previewTpl.height} (${previewTpl.aspectRatio})`}
                    accent
                  />
                  {previewTpl.contentType && (
                    <InfoTile
                      label="Content Type"
                      value={previewTpl.contentType}
                    />
                  )}
                  {previewTpl.layoutVariation && (
                    <InfoTile
                      label="Layout"
                      value={previewTpl.layoutVariation}
                    />
                  )}
                </div>
              </div>

              <div className="mt-6 space-y-2">
                {canUseStudio(user.role) && (
                  <Link
                    href={`/studio/editor?templateId=${previewTpl.id}`}
                    className="block"
                  >
                    <Button size="lg" className="w-full">
                      <Sparkles className="h-4 w-4" />
                      Edit Template in Studio
                    </Button>
                  </Link>
                )}
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => toggleFavourite(previewTpl.id)}
                >
                  <Star className="h-4 w-4 text-amber-400" />
                  {favourites.includes(previewTpl.id)
                    ? "Remove from Favourites"
                    : "Save to Favourites"}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
