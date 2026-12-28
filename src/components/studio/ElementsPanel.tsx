"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  Plus,
  Search,
  Shield,
  Sparkles,
  Trash2,
  Type,
  Upload,
} from "lucide-react";
import {
  createDefaultSponsorConfig,
  SPONSOR_HIERARCHIES,
  SPONSOR_STYLE_PRESETS,
  type SponsorHierarchy,
  type SponsorLayoutConfig,
  type SponsorStyleId,
} from "@/lib/studio-elements";
import type { BrandAsset } from "@/types";

type ElementCategory =
  | "ALL"
  | "SHAPES"
  | "LINES"
  | "FRAMES"
  | "BRANDING"
  | "TEAM_LOGOS"
  | "SPORTS_GRAPHICS"
  | "SPONSORS"
  | "SPONSOR_LAYOUTS"
  | "DECORATIONS";

const ELEMENT_CATEGORIES: { id: ElementCategory; label: string }[] = [
  { id: "ALL", label: "All" },
  { id: "BRANDING", label: "Club Branding" },
  { id: "SPONSORS", label: "Sponsors" },
  { id: "SPONSOR_LAYOUTS", label: "Sponsor Layouts" },
  { id: "TEAM_LOGOS", label: "Team Logos" },
  { id: "SPORTS_GRAPHICS", label: "Sports Graphics" },
  { id: "SHAPES", label: "Basic Shapes" },
  { id: "LINES", label: "Lines & Arrows" },
  { id: "FRAMES", label: "Frames" },
  { id: "DECORATIONS", label: "Decorations" },
];

interface ElementsPanelProps {
  brandAssets: BrandAsset[];
  canManageBranding: boolean;
  onAddTextPreset: (preset: "heading" | "subheading" | "body" | "brand") => void;
  onAddShape: (kind: "rect" | "card" | "circle" | "triangle" | "line") => void;
  onAddBrandingKind: (kind: Parameters<typeof import("@/lib/studio-elements").buildBrandingFabricObject>[0]) => void;
  onInsertBrandAssetImage: (asset: BrandAsset) => void;
  onInsertSponsorLayout: (config: SponsorLayoutConfig) => void;
  onSaveBrandAsset: (payload: {
    name: string;
    category: BrandAsset["category"];
    value: string;
    previewUrl?: string;
    metadata?: Record<string, string>;
  }) => Promise<void>;
  onDeleteBrandAsset: (id: string) => Promise<void>;
}

export function ElementsPanel({
  brandAssets,
  canManageBranding,
  onAddTextPreset,
  onAddShape,
  onAddBrandingKind,
  onInsertBrandAssetImage,
  onInsertSponsorLayout,
  onSaveBrandAsset,
  onDeleteBrandAsset,
}: ElementsPanelProps) {
  const [cat, setCat] = useState<ElementCategory>("ALL");
  const [search, setSearch] = useState("");
  const [selectedSponsorIds, setSelectedSponsorIds] = useState<string[]>([]);
  const [showAddSponsor, setShowAddSponsor] = useState(false);
  const [newSponsorName, setNewSponsorName] = useState("");
  const [newSponsorHierarchy, setNewSponsorHierarchy] =
    useState<SponsorHierarchy>("Official Partner");
  const [newSponsorLogo, setNewSponsorLogo] = useState("");
  const [savingSponsor, setSavingSponsor] = useState(false);

  const q = search.trim().toLowerCase();

  const officialClubAssets = useMemo(
    () =>
      brandAssets.filter(
        (a) =>
          a.category === "LOGO" ||
          a.category === "BADGE" ||
          a.category === "WATERMARK"
      ),
    [brandAssets]
  );

  const sponsorAssets = useMemo(
    () => brandAssets.filter((a) => a.category === "SPONSOR"),
    [brandAssets]
  );

  const savedPresets = useMemo(
    () => brandAssets.filter((a) => a.category === "SPONSOR_PRESET"),
    [brandAssets]
  );

  const showSection = (section: ElementCategory, keywords: string[]) => {
    if (cat !== "ALL" && cat !== section) return false;
    if (!q) return true;
    return keywords.some((k) => k.toLowerCase().includes(q));
  };

  function toggleSponsorSelect(id: string) {
    setSelectedSponsorIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function handleInsertSelectedSponsors() {
    const chosen = sponsorAssets.filter((s) =>
      selectedSponsorIds.includes(s.id)
    );
    if (chosen.length === 0) return;
    const cfg = createDefaultSponsorConfig({
      count: chosen.length,
      style: "dark_sports",
      arrangement: chosen.length >= 4 ? "grid_2x2" : "horizontal",
      hierarchyLabel:
        (chosen[0]?.metadata?.hierarchy as SponsorHierarchy) ||
        "Official Partner",
      slots: chosen.map((s) => ({
        id: s.id,
        name: s.name,
        logoUrl: s.previewUrl || (s.value.startsWith("data:") || s.value.startsWith("http") ? s.value : undefined),
      })),
    });
    onInsertSponsorLayout(cfg);
    setSelectedSponsorIds([]);
  }

  function handleSponsorLogoFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setNewSponsorLogo(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function handleCreateSponsor(e: React.FormEvent) {
    e.preventDefault();
    if (!newSponsorName.trim()) return;
    setSavingSponsor(true);
    try {
      await onSaveBrandAsset({
        name: newSponsorName.trim(),
        category: "SPONSOR",
        value: newSponsorLogo || newSponsorName.trim(),
        previewUrl: newSponsorLogo || undefined,
        metadata: { hierarchy: newSponsorHierarchy },
      });
      setNewSponsorName("");
      setNewSponsorLogo("");
      setShowAddSponsor(false);
    } finally {
      setSavingSponsor(false);
    }
  }

  const sponsorLayoutCards: {
    label: string;
    sub: string;
    config: SponsorLayoutConfig;
  }[] = [
    {
      label: "Single Title Sponsor",
      sub: "Logo + name below",
      config: createDefaultSponsorConfig({
        count: 1,
        style: "premium_gold",
        hierarchyLabel: "Title Sponsor",
        logoSize: 150,
      }),
    },
    {
      label: "Single Side-by-Side",
      sub: "Logo beside name",
      config: createDefaultSponsorConfig({
        count: 1,
        style: "dark_sports",
        arrangement: "side_by_side_single",
        hierarchyLabel: "Powered By",
        logoSize: 130,
      }),
    },
    {
      label: "2 Sponsors Row",
      sub: "Minimal White",
      config: createDefaultSponsorConfig({
        count: 2,
        style: "minimal",
        arrangement: "horizontal",
        hierarchyLabel: "Associate Sponsor",
      }),
    },
    {
      label: "3 Sponsors Footer",
      sub: "Broadcasting Strip",
      config: createDefaultSponsorConfig({
        count: 3,
        style: "broadcasting",
        arrangement: "horizontal",
        hierarchyLabel: "Official Partner",
      }),
    },
    {
      label: "4 Sponsors Row",
      sub: "Glass Strip",
      config: createDefaultSponsorConfig({
        count: 4,
        style: "glass",
        arrangement: "horizontal",
        hierarchyLabel: "Supporting Partners",
        logoSize: 96,
      }),
    },
    {
      label: "2×2 Sponsor Grid",
      sub: "Modern Grid",
      config: createDefaultSponsorConfig({
        count: 4,
        style: "modern_grid",
        arrangement: "grid_2x2",
        hierarchyLabel: "Sports Partner",
      }),
    },
    {
      label: "3×2 Sponsor Grid",
      sub: "Dark Sports",
      config: createDefaultSponsorConfig({
        count: 6,
        style: "dark_sports",
        arrangement: "grid_3x2",
        hierarchyLabel: "Supporting Partners",
        logoSize: 96,
      }),
    },
    {
      label: "Vertical Sidebar",
      sub: "Colorful Accent",
      config: createDefaultSponsorConfig({
        count: 3,
        style: "colorful",
        arrangement: "vertical",
        hierarchyLabel: "Media Partner",
      }),
    },
  ];

  return (
    <div className="space-y-3">
      {/* Search */}
      <div className="relative">
        <Search className="h-3.5 w-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search branding, sponsors, shapes..."
          className="w-full rounded-lg border border-zinc-800 bg-zinc-950 pl-8 pr-2.5 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-[#FF5A1F] outline-none"
        />
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-1">
        {ELEMENT_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCat(c.id)}
            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors cursor-pointer ${
              cat === c.id
                ? "bg-[#FF5A1F] text-zinc-950"
                : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* 1. CLUB BRANDING */}
      {showSection("BRANDING", [
        "club branding",
        "maidan",
        "logo",
        "tagline",
        "watermark",
        "identity",
      ]) && (
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#FF7A47]">
              Club Branding
            </p>
            <span className="text-[10px] text-zinc-500">MAIDAN</span>
          </div>

          {officialClubAssets.length > 0 ? (
            <div className="grid grid-cols-2 gap-2">
              {officialClubAssets.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => onInsertBrandAssetImage(asset)}
                  className="rounded-xl border border-zinc-800 bg-[#14141B] p-2 text-left hover:border-[#FF5A1F] transition-colors cursor-pointer"
                >
                  <div className="h-12 rounded-lg bg-zinc-950 flex items-center justify-center overflow-hidden mb-1.5">
                    {asset.previewUrl ||
                    asset.value.startsWith("data:") ||
                    asset.value.startsWith("http") ? (
                      <img
                        src={asset.previewUrl || asset.value}
                        alt={asset.name}
                        className="max-h-10 max-w-full object-contain"
                      />
                    ) : (
                      <Shield className="h-5 w-5 text-[#FF5A1F]" />
                    )}
                  </div>
                  <div className="text-[11px] font-semibold text-white truncate">
                    {asset.name}
                  </div>
                  <div className="text-[9px] text-zinc-500 uppercase">
                    Official {asset.category}
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-zinc-800 bg-zinc-950/60 p-2 text-[10px] text-zinc-500">
              No official image logos uploaded in Branding yet. Upload your club PNG/SVG in Branding, or use editable MAIDAN typography lockups below.
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onAddBrandingKind("club_text_dark")}
              className="rounded-xl border border-zinc-800 bg-[#0B0B10] p-2 text-left hover:border-[#FF5A1F] cursor-pointer"
            >
              <div className="text-[10px] font-extrabold text-white leading-tight">
                MAIDAN CLUB
              </div>
              <div className="text-[9px] text-[#FF7A47]">Dark Lockup</div>
            </button>
            <button
              type="button"
              onClick={() => onAddBrandingKind("club_text_light")}
              className="rounded-xl border border-zinc-700 bg-white p-2 text-left hover:border-[#FF5A1F] cursor-pointer"
            >
              <div className="text-[10px] font-extrabold text-zinc-950 leading-tight">
                MAIDAN CLUB
              </div>
              <div className="text-[9px] text-[#FF5A1F]">Light Lockup</div>
            </button>
            <button
              type="button"
              onClick={() => onAddBrandingKind("club_tagline")}
              className="rounded-xl border border-zinc-800 bg-[#14141B] p-2 text-left hover:border-[#FF5A1F] cursor-pointer"
            >
              <div className="inline-block rounded-full bg-[#FF5A1F] px-2 py-0.5 text-[8px] font-bold text-zinc-950">
                CAPTURE. CREATE.
              </div>
              <div className="text-[9px] text-zinc-400 mt-1">Tagline Pill</div>
            </button>
            <button
              type="button"
              onClick={() => onAddBrandingKind("club_watermark")}
              className="rounded-xl border border-zinc-800 bg-[#14141B] p-2 text-left hover:border-[#FF5A1F] cursor-pointer"
            >
              <div className="text-[10px] font-bold text-zinc-500">
                MAIDAN • AIML DEPT
              </div>
              <div className="text-[9px] text-zinc-400 mt-1">Watermark</div>
            </button>
          </div>
        </div>
      )}

      {/* 2. SPONSORS & SAVED PRESETS */}
      {showSection("SPONSORS", [
        "sponsor",
        "partner",
        "preset",
        "title sponsor",
        "powered by",
      ]) && (
        <div className="space-y-2 pt-2 border-t border-zinc-800/80">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#FF7A47]">
              Sponsors ({sponsorAssets.length})
            </p>
            {canManageBranding && (
              <button
                type="button"
                onClick={() => setShowAddSponsor((v) => !v)}
                className="flex items-center gap-1 rounded-md bg-zinc-800 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-zinc-700 cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                Add Sponsor
              </button>
            )}
          </div>

          {showAddSponsor && canManageBranding && (
            <form
              onSubmit={handleCreateSponsor}
              className="rounded-xl border border-zinc-700 bg-zinc-950 p-2.5 space-y-2"
            >
              <input
                value={newSponsorName}
                onChange={(e) => setNewSponsorName(e.target.value)}
                placeholder="Sponsor name (e.g. Apex Sports)"
                required
                className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 text-xs text-white outline-none"
              />
              <select
                value={newSponsorHierarchy}
                onChange={(e) =>
                  setNewSponsorHierarchy(e.target.value as SponsorHierarchy)
                }
                className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 text-xs text-white outline-none"
              >
                {SPONSOR_HIERARCHIES.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
              <label className="flex items-center justify-center gap-1.5 rounded-md border border-dashed border-zinc-700 py-1.5 text-[11px] text-zinc-300 hover:border-[#FF5A1F] cursor-pointer">
                <Upload className="h-3.5 w-3.5 text-[#FF5A1F]" />
                {newSponsorLogo ? "Logo Ready (Replace)" : "Upload Sponsor Logo"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleSponsorLogoFile}
                  className="hidden"
                />
              </label>
              <button
                type="submit"
                disabled={savingSponsor}
                className="w-full rounded-md bg-[#FF5A1F] py-1 text-xs font-bold text-zinc-950 hover:bg-[#FF7A47] cursor-pointer"
              >
                {savingSponsor ? "Saving..." : "Save Sponsor"}
              </button>
            </form>
          )}

          {sponsorAssets.length > 0 ? (
            <>
              <div className="space-y-1.5">
                {sponsorAssets.map((sp) => {
                  const checked = selectedSponsorIds.includes(sp.id);
                  return (
                    <div
                      key={sp.id}
                      className={`flex items-center gap-2 rounded-lg border p-1.5 text-xs ${
                        checked
                          ? "border-[#FF5A1F] bg-[#FF5A1F]/10"
                          : "border-zinc-800 bg-[#14141B]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleSponsorSelect(sp.id)}
                        className={`h-4 w-4 rounded flex items-center justify-center border shrink-0 cursor-pointer ${
                          checked
                            ? "bg-[#FF5A1F] border-[#FF5A1F] text-zinc-950"
                            : "border-zinc-600"
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" />}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onInsertSponsorLayout(
                            createDefaultSponsorConfig({
                              count: 1,
                              style: "dark_sports",
                              hierarchyLabel:
                                (sp.metadata?.hierarchy as SponsorHierarchy) ||
                                "Official Partner",
                              slots: [
                                {
                                  id: sp.id,
                                  name: sp.name,
                                  logoUrl:
                                    sp.previewUrl ||
                                    (sp.value.startsWith("data:") ||
                                    sp.value.startsWith("http")
                                      ? sp.value
                                      : undefined),
                                },
                              ],
                            })
                          )
                        }
                        className="flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <div className="font-semibold text-white truncate">
                          {sp.name}
                        </div>
                        <div className="text-[9px] text-zinc-500">
                          {sp.metadata?.hierarchy || "Sponsor"} • Click to insert
                        </div>
                      </button>
                      {canManageBranding && (
                        <button
                          type="button"
                          onClick={() => onDeleteBrandAsset(sp.id)}
                          title="Delete sponsor"
                          className="p-1 text-zinc-500 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              {selectedSponsorIds.length > 0 && (
                <button
                  type="button"
                  onClick={handleInsertSelectedSponsors}
                  className="w-full rounded-lg bg-[#FF5A1F] py-1.5 text-xs font-bold text-zinc-950 hover:bg-[#FF7A47] cursor-pointer"
                >
                  Insert Selected ({selectedSponsorIds.length}) Together
                </button>
              )}
            </>
          ) : (
            <p className="text-[10px] text-zinc-500">
              No saved sponsors yet. Admins can upload reusable sponsor logos above.
            </p>
          )}

          {/* Saved Reusable Sponsor Presets */}
          {savedPresets.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <p className="text-[10px] font-bold uppercase text-zinc-400">
                Saved Sponsor Presets ({savedPresets.length})
              </p>
              {savedPresets.map((preset) => (
                <div
                  key={preset.id}
                  className="flex items-center justify-between rounded-lg border border-zinc-800 bg-[#14141B] px-2.5 py-1.5 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        const parsed = JSON.parse(
                          preset.value
                        ) as SponsorLayoutConfig;
                        onInsertSponsorLayout(parsed);
                      } catch {
                        // ignore malformed preset
                      }
                    }}
                    className="flex-1 text-left font-semibold text-white hover:text-[#FF7A47] truncate cursor-pointer"
                  >
                    {preset.name}
                  </button>
                  {canManageBranding && (
                    <button
                      type="button"
                      onClick={() => onDeleteBrandAsset(preset.id)}
                      className="p-1 text-zinc-500 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. SPONSOR LAYOUT PRESETS */}
      {showSection("SPONSOR_LAYOUTS", [
        "sponsor layout",
        "minimal",
        "dark sports",
        "premium gold",
        "broadcasting",
        "modern grid",
        "glass",
        "colorful",
        "grid",
        "strip",
      ]) && (
        <div className="space-y-2 pt-2 border-t border-zinc-800/80">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#FF7A47]">
            Sponsor Layouts (7 Styles)
          </p>
          <div className="grid grid-cols-2 gap-2">
            {sponsorLayoutCards.map((card) => {
              const st = SPONSOR_STYLE_PRESETS[card.config.style];
              return (
                <button
                  key={card.label}
                  type="button"
                  onClick={() => onInsertSponsorLayout(card.config)}
                  className="rounded-xl border border-zinc-800 bg-[#14141B] p-2 text-left hover:border-[#FF5A1F] transition-colors cursor-pointer"
                >
                  <div
                    className="h-10 rounded-lg flex items-center justify-center gap-1 px-1.5 mb-1.5 border"
                    style={{
                      backgroundColor: st.bgColor,
                      borderColor: st.borderColor,
                    }}
                  >
                    {Array.from({
                      length: Math.min(3, card.config.count),
                    }).map((_, idx) => (
                      <span
                        key={idx}
                        className="h-4 flex-1 rounded-sm"
                        style={{ backgroundColor: st.slotBg }}
                      />
                    ))}
                  </div>
                  <div className="text-[11px] font-semibold text-white truncate">
                    {card.label}
                  </div>
                  <div className="text-[9px] text-zinc-500 truncate">
                    {card.sub}
                  </div>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-1 pt-1">
            {(Object.keys(SPONSOR_STYLE_PRESETS) as SponsorStyleId[]).map(
              (styleId) => (
                <button
                  key={styleId}
                  type="button"
                  onClick={() =>
                    onInsertSponsorLayout(
                      createDefaultSponsorConfig({
                        count: 3,
                        style: styleId,
                        hierarchyLabel: "Official Partner",
                      })
                    )
                  }
                  className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[9px] font-semibold text-zinc-300 hover:border-[#FF5A1F] hover:text-white cursor-pointer"
                >
                  {SPONSOR_STYLE_PRESETS[styleId].label}
                </button>
              )
            )}
          </div>
        </div>
      )}

      {/* 4. TEAM LOGOS / IDENTITY BADGES */}
      {showSection("TEAM_LOGOS", [
        "team",
        "boys",
        "girls",
        "faculty",
        "mixed",
      ]) && (
        <div className="space-y-2 pt-2 border-t border-zinc-800/80">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Team Identity Badges
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { kind: "badge_boys", label: "Boys' Team", color: "#FF5A1F" },
                { kind: "badge_girls", label: "Girls' Team", color: "#EC4899" },
                { kind: "badge_faculty", label: "Faculty", color: "#10B981" },
                { kind: "badge_mixed", label: "Mixed Team", color: "#06B6D4" },
              ] as const
            ).map((b) => (
              <button
                key={b.kind}
                type="button"
                onClick={() => onAddBrandingKind(b.kind)}
                className="rounded-lg border border-zinc-800 bg-[#14141B] px-2.5 py-2 text-left hover:border-[#FF5A1F] cursor-pointer"
              >
                <span
                  className="inline-block h-2 w-2 rounded-full mr-1.5"
                  style={{ backgroundColor: b.color }}
                />
                <span className="text-[11px] font-semibold text-white">
                  {b.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 5. SPORTS GRAPHICS */}
      {showSection("SPORTS_GRAPHICS", [
        "cricket",
        "football",
        "volleyball",
        "basketball",
        "badminton",
        "kabaddi",
        "athletics",
        "sport",
      ]) && (
        <div className="space-y-2 pt-2 border-t border-zinc-800/80">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Sports Category Badges
          </p>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["sport_cricket", "Cricket"],
                ["sport_football", "Football"],
                ["sport_volleyball", "Volleyball"],
                ["sport_basketball", "Basketball"],
                ["sport_badminton", "Badminton"],
                ["sport_kabaddi", "Kabaddi"],
                ["sport_athletics", "Athletics"],
              ] as const
            ).map(([kind, label]) => (
              <button
                key={kind}
                type="button"
                onClick={() => onAddBrandingKind(kind)}
                className="rounded-lg border border-zinc-800 bg-[#14141B] px-2.5 py-1 text-[11px] font-semibold text-zinc-200 hover:border-[#FF5A1F] cursor-pointer"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 6. BASIC SHAPES & TYPOGRAPHY */}
      {showSection("SHAPES", [
        "shape",
        "rect",
        "card",
        "circle",
        "triangle",
        "text",
        "heading",
      ]) && (
        <div className="space-y-2 pt-2 border-t border-zinc-800/80">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Typography & Basic Shapes
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onAddTextPreset("heading")}
              className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#14141B] px-2.5 py-1.5 text-[11px] text-white hover:border-[#FF5A1F] cursor-pointer"
            >
              <Type className="h-3.5 w-3.5 text-[#FF5A1F]" />
              Heading
            </button>
            <button
              type="button"
              onClick={() => onAddTextPreset("subheading")}
              className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#14141B] px-2.5 py-1.5 text-[11px] text-zinc-200 hover:border-[#FF5A1F] cursor-pointer"
            >
              <Type className="h-3.5 w-3.5 text-zinc-400" />
              Subheading
            </button>
            <button
              type="button"
              onClick={() => onAddTextPreset("body")}
              className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#14141B] px-2.5 py-1.5 text-[11px] text-zinc-300 hover:border-[#FF5A1F] cursor-pointer"
            >
              <Type className="h-3.5 w-3.5 text-zinc-500" />
              Body Copy
            </button>
            <button
              type="button"
              onClick={() => onAddTextPreset("brand")}
              className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#14141B] px-2.5 py-1.5 text-[11px] text-[#FF7A47] hover:border-[#FF5A1F] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Brand Stamp
            </button>
            <button
              type="button"
              onClick={() => onAddShape("rect")}
              className="rounded-lg border border-zinc-800 bg-[#14141B] px-2.5 py-1.5 text-[11px] text-zinc-200 hover:border-[#FF5A1F] cursor-pointer"
            >
              Rectangle
            </button>
            <button
              type="button"
              onClick={() => onAddShape("card")}
              className="rounded-lg border border-zinc-800 bg-[#14141B] px-2.5 py-1.5 text-[11px] text-zinc-200 hover:border-[#FF5A1F] cursor-pointer"
            >
              Rounded Card
            </button>
            <button
              type="button"
              onClick={() => onAddShape("circle")}
              className="rounded-lg border border-zinc-800 bg-[#14141B] px-2.5 py-1.5 text-[11px] text-zinc-200 hover:border-[#FF5A1F] cursor-pointer"
            >
              Circle
            </button>
            <button
              type="button"
              onClick={() => onAddShape("triangle")}
              className="rounded-lg border border-zinc-800 bg-[#14141B] px-2.5 py-1.5 text-[11px] text-zinc-200 hover:border-[#FF5A1F] cursor-pointer"
            >
              Triangle
            </button>
          </div>
        </div>
      )}

      {/* 7. LINES & ARROWS */}
      {showSection("LINES", ["line", "arrow", "divider", "bar"]) && (
        <div className="space-y-2 pt-2 border-t border-zinc-800/80">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Lines &amp; Arrows
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => onAddBrandingKind("line_solid")}
              className="rounded-lg border border-zinc-800 bg-[#14141B] p-2 text-[10px] text-zinc-200 hover:border-[#FF5A1F] cursor-pointer"
            >
              Solid Bar
            </button>
            <button
              type="button"
              onClick={() => onAddBrandingKind("line_dashed")}
              className="rounded-lg border border-zinc-800 bg-[#14141B] p-2 text-[10px] text-zinc-200 hover:border-[#FF5A1F] cursor-pointer"
            >
              Dashed
            </button>
            <button
              type="button"
              onClick={() => onAddBrandingKind("arrow_right")}
              className="rounded-lg border border-zinc-800 bg-[#14141B] p-2 text-[10px] text-zinc-200 hover:border-[#FF5A1F] cursor-pointer"
            >
              Arrow →
            </button>
          </div>
        </div>
      )}

      {/* 8. FRAMES & DECORATIONS */}
      {(showSection("FRAMES", ["frame", "square", "circle"]) ||
        showSection("DECORATIONS", ["decor", "corner", "pill", "glass"])) && (
        <div className="space-y-2 pt-2 border-t border-zinc-800/80">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Frames &amp; Decorations
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onAddBrandingKind("frame_square")}
              className="rounded-lg border border-zinc-800 bg-[#14141B] px-2.5 py-1.5 text-[11px] text-zinc-200 hover:border-[#FF5A1F] cursor-pointer"
            >
              Square Frame
            </button>
            <button
              type="button"
              onClick={() => onAddBrandingKind("frame_circle")}
              className="rounded-lg border border-zinc-800 bg-[#14141B] px-2.5 py-1.5 text-[11px] text-zinc-200 hover:border-[#FF5A1F] cursor-pointer"
            >
              Circle Frame
            </button>
            <button
              type="button"
              onClick={() => onAddBrandingKind("decor_corner")}
              className="rounded-lg border border-zinc-800 bg-[#14141B] px-2.5 py-1.5 text-[11px] text-zinc-200 hover:border-[#FF5A1F] cursor-pointer"
            >
              Corner Slash
            </button>
            <button
              type="button"
              onClick={() => onAddBrandingKind("decor_pill")}
              className="rounded-lg border border-zinc-800 bg-[#14141B] px-2.5 py-1.5 text-[11px] text-zinc-200 hover:border-[#FF5A1F] cursor-pointer"
            >
              Glass Pill
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
