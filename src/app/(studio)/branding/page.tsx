"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Palette, Plus, Shield, Trash2, Upload } from "lucide-react";
import { useSession } from "@/components/providers/SessionContext";
import { DetailSheet } from "@/components/ui/DetailSheet";
import {
  Badge,
  Button,
  Card,
  InfoTile,
  Input,
  Select,
} from "@/components/ui/primitives";
import { canManageTemplatesAndBranding } from "@/lib/rbac";
import type { BrandAsset, BrandAssetCategory } from "@/types";

export default function BrandingPage() {
  const { user } = useSession();
  const [assets, setAssets] = useState<BrandAsset[]>([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<BrandAssetCategory>("SPONSOR");
  const [value, setValue] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [hierarchy, setHierarchy] = useState("Official Partner");
  const [saving, setSaving] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<BrandAsset | null>(null);

  useEffect(() => {
    fetch("/api/branding", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setAssets(d.assets || []));
  }, []);

  const clubAssets = useMemo(
    () =>
      assets.filter(
        (a) => a.category !== "SPONSOR" && a.category !== "SPONSOR_PRESET"
      ),
    [assets]
  );

  const sponsorAssets = useMemo(
    () => assets.filter((a) => a.category === "SPONSOR"),
    [assets]
  );

  const presetAssets = useMemo(
    () => assets.filter((a) => a.category === "SPONSOR_PRESET"),
    [assets]
  );

  if (!user) return null;
  const allowManage = canManageTemplatesAndBranding(user.role);

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPreviewUrl(reader.result);
        if (!value) setValue(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/branding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          category,
          value: value || name,
          previewUrl: previewUrl || undefined,
          metadata:
            category === "SPONSOR" ? { hierarchy } : undefined,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setAssets((prev) => [data.asset, ...prev]);
        setName("");
        setValue("");
        setPreviewUrl("");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/branding?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setAssets((prev) => prev.filter((a) => a.id !== id));
      setSelectedAsset(null);
    }
  }

  function renderAssetCard(asset: BrandAsset) {
    const imgSrc =
      asset.previewUrl ||
      (asset.value.startsWith("data:") || asset.value.startsWith("http")
        ? asset.value
        : "");
    return (
      <Card
        key={asset.id}
        className="p-5 flex flex-col justify-between hover:border-zinc-700 hover:-translate-y-0.5 transition-all cursor-pointer"
      >
        <div onClick={() => setSelectedAsset(asset)}>
          <div className="flex items-center justify-between mb-3">
            <Badge variant={asset.category === "SPONSOR" ? "orange" : "muted"}>
              {asset.category.replace(/_/g, " ")}
            </Badge>
            <Palette className="h-4 w-4 text-[#FF5A1F]" />
          </div>

          {imgSrc ? (
            <div className="h-24 rounded-xl border border-zinc-800 bg-zinc-950 flex items-center justify-center p-3 mb-3">
              <img
                src={imgSrc}
                alt={asset.name}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          ) : null}

          <h3 className="font-semibold text-white">{asset.name}</h3>
          <div className="mt-2 flex items-center gap-2.5">
            {asset.category === "COLOR_PALETTE" && (
              <span
                className="h-6 w-6 rounded-lg border border-zinc-700 shrink-0"
                style={{ backgroundColor: asset.value }}
              />
            )}
            {!imgSrc && (
              <code className="text-xs text-[#FF7A47] font-mono break-all line-clamp-2">
                {asset.value}
              </code>
            )}
          </div>
        </div>
        {asset.metadata && Object.keys(asset.metadata).length > 0 && (
          <div className="mt-4 pt-3 border-t border-zinc-800/80 text-xs text-zinc-500">
            {Object.entries(asset.metadata)
              .map(([k, v]) => `${k}: ${v}`)
              .join(" • ")}
          </div>
        )}
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <Badge variant="orange" className="mb-2">
          CLUB IDENTITY &amp; SPONSOR ECOSYSTEM
        </Badge>
        <h1 className="font-display text-4xl font-extrabold uppercase text-white">
          Club Branding &amp; Sponsors
        </h1>
        <p className="text-sm text-zinc-400">
          Official logos, watermarks, athletic typography, color tokens, and reusable sponsor assets for MAIDAN SPORTS CLUB — The Sports Club of the AIML Department.
        </p>
      </div>

      {/* Identity Showcase */}
      <Card className="p-6 sm:p-8 bg-gradient-to-r from-[#121216] to-[#1B120E] border-zinc-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-[#FF5A1F] text-zinc-950 font-display text-4xl font-extrabold flex items-center justify-center shadow-[0_0_30px_rgba(255,90,31,0.35)]">
              M
            </div>
            <div>
              <h2 className="font-display text-3xl font-extrabold uppercase text-white">
                MAIDAN SPORTS CLUB
              </h2>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#FF7A47] uppercase">
                CAPTURE. CREATE. CELEBRATE.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#09090B] border border-zinc-700" title="#09090B" />
            <div className="h-10 w-10 rounded-xl bg-[#121215] border border-zinc-700" title="#121215" />
            <div className="h-10 w-10 rounded-xl bg-[#FF5A1F]" title="#FF5A1F" />
            <div className="h-10 w-10 rounded-xl bg-white" title="#FFFFFF" />
          </div>
        </div>
      </Card>

      {/* Club Branding Section */}
      <div className="space-y-3">
        <h2 className="font-display text-2xl font-bold uppercase text-white">
          Club Branding Assets ({clubAssets.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {clubAssets.map(renderAssetCard)}
        </div>
      </div>

      {/* Sponsors Section */}
      <div className="space-y-3">
        <h2 className="font-display text-2xl font-bold uppercase text-white">
          Reusable Sponsors ({sponsorAssets.length})
        </h2>
        {sponsorAssets.length === 0 ? (
          <Card className="p-6 text-sm text-zinc-500 border-dashed">
            No sponsor logos saved yet. Add sponsors below or directly from the Creative Studio Elements panel.
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sponsorAssets.map(renderAssetCard)}
          </div>
        )}
      </div>

      {/* Saved Sponsor Presets */}
      {presetAssets.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-display text-2xl font-bold uppercase text-white">
            Saved Sponsor Arrangement Presets ({presetAssets.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {presetAssets.map(renderAssetCard)}
          </div>
        </div>
      )}

      {allowManage && (
        <Card className="p-6 max-w-2xl">
          <h3 className="font-display text-xl font-bold uppercase text-white mb-4">
            Add Branding or Sponsor Asset
          </h3>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Asset / Sponsor Name"
                required
              />
              <Select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as BrandAssetCategory)
                }
              >
                <option value="SPONSOR">Sponsor</option>
                <option value="LOGO">Official Club Logo</option>
                <option value="BADGE">Badge</option>
                <option value="WATERMARK">Watermark</option>
                <option value="COLOR_PALETTE">Color Palette</option>
                <option value="FONT">Font Token</option>
              </Select>
            </div>
            {category === "SPONSOR" && (
              <Select
                value={hierarchy}
                onChange={(e) => setHierarchy(e.target.value)}
              >
                <option value="Title Sponsor">Title Sponsor</option>
                <option value="Powered By">Powered By</option>
                <option value="Associate Sponsor">Associate Sponsor</option>
                <option value="Official Partner">Official Partner</option>
                <option value="Sports Partner">Sports Partner</option>
                <option value="Media Partner">Media Partner</option>
                <option value="Supporting Partners">Supporting Partners</option>
              </Select>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Hex code, text value, or image URL"
                required={!previewUrl}
              />
              <label className="h-10 rounded-xl border border-dashed border-zinc-700 bg-zinc-950 px-3 flex items-center justify-center gap-2 text-xs text-zinc-300 hover:border-[#FF5A1F] cursor-pointer">
                <Upload className="h-4 w-4 text-[#FF5A1F]" />
                {previewUrl ? "Logo Uploaded" : "Upload Logo Image"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
            <Button type="submit" disabled={saving}>
              <Plus className="h-4 w-4" />
              {saving ? "Saving..." : "Save Asset"}
            </Button>
          </form>
        </Card>
      )}

      {/* Rich Asset / Sponsor Detail Sheet */}
      <DetailSheet
        open={Boolean(selectedAsset)}
        onClose={() => setSelectedAsset(null)}
        title={selectedAsset?.name || ""}
        subtitle={
          selectedAsset
            ? `Updated ${new Date(selectedAsset.updatedAt).toLocaleDateString()}`
            : undefined
        }
        badges={
          selectedAsset ? (
            <Badge variant="orange">
              {selectedAsset.category.replace(/_/g, " ")}
            </Badge>
          ) : undefined
        }
        maxWidthClass="max-w-xl"
      >
        {selectedAsset && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 flex items-center justify-center min-h-[140px]">
              {selectedAsset.previewUrl ||
              selectedAsset.value.startsWith("data:") ||
              selectedAsset.value.startsWith("http") ? (
                <img
                  src={selectedAsset.previewUrl || selectedAsset.value}
                  alt={selectedAsset.name}
                  className="max-h-36 max-w-full object-contain"
                />
              ) : selectedAsset.category === "COLOR_PALETTE" ? (
                <div
                  className="h-20 w-36 rounded-xl border border-zinc-700"
                  style={{ backgroundColor: selectedAsset.value }}
                />
              ) : (
                <Shield className="h-12 w-12 text-[#FF5A1F]" />
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InfoTile
                label="Category"
                value={selectedAsset.category.replace(/_/g, " ")}
              />
              <InfoTile
                label="Hierarchy / Metadata"
                value={
                  selectedAsset.metadata?.hierarchy ||
                  selectedAsset.metadata?.style ||
                  "Standard"
                }
                accent
              />
            </div>
            {allowManage && (
              <div className="pt-3 border-t border-zinc-800 flex justify-end">
                <Button
                  variant="danger"
                  onClick={() => handleDelete(selectedAsset.id)}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Asset
                </Button>
              </div>
            )}
          </div>
        )}
      </DetailSheet>
    </div>
  );
}
