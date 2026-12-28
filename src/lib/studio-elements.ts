import * as fabric from "fabric";

export type SponsorStyleId =
  | "minimal"
  | "dark_sports"
  | "premium_gold"
  | "broadcasting"
  | "modern_grid"
  | "glass"
  | "colorful";

export type SponsorArrangement =
  | "horizontal"
  | "vertical"
  | "grid_2x2"
  | "grid_3x2"
  | "side_by_side_single";

export type SponsorHierarchy =
  | "Title Sponsor"
  | "Powered By"
  | "Associate Sponsor"
  | "Official Partner"
  | "Sports Partner"
  | "Media Partner"
  | "Supporting Partners";

export const SPONSOR_HIERARCHIES: SponsorHierarchy[] = [
  "Title Sponsor",
  "Powered By",
  "Associate Sponsor",
  "Official Partner",
  "Sports Partner",
  "Media Partner",
  "Supporting Partners",
];

export interface SponsorSlot {
  id: string;
  name: string;
  logoUrl?: string;
}

export interface SponsorLayoutConfig {
  count: number;
  style: SponsorStyleId;
  arrangement: SponsorArrangement;
  hierarchyLabel: SponsorHierarchy;
  showLabel: boolean;
  logoSize: number;
  spacing: number;
  padding: number;
  cornerRadius: number;
  bgColor: string;
  borderColor: string;
  textColor: string;
  fontFamily: string;
  alignment: "left" | "center" | "right";
  slots: SponsorSlot[];
}

export const SPONSOR_STYLE_PRESETS: Record<
  SponsorStyleId,
  {
    label: string;
    bgColor: string;
    borderColor: string;
    textColor: string;
    accentColor: string;
    slotBg: string;
  }
> = {
  minimal: {
    label: "Minimal",
    bgColor: "#FFFFFF",
    borderColor: "#E4E4E7",
    textColor: "#18181B",
    accentColor: "#FF5A1F",
    slotBg: "#F4F4F5",
  },
  dark_sports: {
    label: "Dark Sports",
    bgColor: "#111117",
    borderColor: "#27272A",
    textColor: "#FFFFFF",
    accentColor: "#FF5A1F",
    slotBg: "#181822",
  },
  premium_gold: {
    label: "Premium Gold",
    bgColor: "#0D0B08",
    borderColor: "#FACC15",
    textColor: "#FEF08A",
    accentColor: "#FACC15",
    slotBg: "#1A160B",
  },
  broadcasting: {
    label: "Broadcasting",
    bgColor: "#0A0E17",
    borderColor: "#FF5A1F",
    textColor: "#FFFFFF",
    accentColor: "#FF5A1F",
    slotBg: "#141B2D",
  },
  modern_grid: {
    label: "Modern Grid",
    bgColor: "#13131A",
    borderColor: "#3F3F46",
    textColor: "#F4F4F5",
    accentColor: "#06B6D4",
    slotBg: "#1C1C26",
  },
  glass: {
    label: "Glass",
    bgColor: "rgba(255,255,255,0.12)",
    borderColor: "rgba(255,255,255,0.28)",
    textColor: "#FFFFFF",
    accentColor: "#FF7A47",
    slotBg: "rgba(255,255,255,0.08)",
  },
  colorful: {
    label: "Colorful",
    bgColor: "#FF5A1F",
    borderColor: "#FFFFFF",
    textColor: "#09090B",
    accentColor: "#09090B",
    slotBg: "rgba(255,255,255,0.22)",
  },
};

export function createDefaultSponsorConfig(
  overrides: Partial<SponsorLayoutConfig> = {}
): SponsorLayoutConfig {
  const style = overrides.style || "dark_sports";
  const styleMeta = SPONSOR_STYLE_PRESETS[style];
  const count = overrides.count ?? 3;
  const slots: SponsorSlot[] =
    overrides.slots && overrides.slots.length > 0
      ? overrides.slots
      : Array.from({ length: count }, (_, i) => ({
          id: `slot-${i + 1}`,
          name: `Sponsor ${i + 1}`,
        }));

  return {
    count,
    style,
    arrangement: overrides.arrangement || "horizontal",
    hierarchyLabel: overrides.hierarchyLabel || "Official Partner",
    showLabel: overrides.showLabel ?? true,
    logoSize: overrides.logoSize ?? 120,
    spacing: overrides.spacing ?? 20,
    padding: overrides.padding ?? 24,
    cornerRadius: overrides.cornerRadius ?? 16,
    bgColor: overrides.bgColor || styleMeta.bgColor,
    borderColor: overrides.borderColor || styleMeta.borderColor,
    textColor: overrides.textColor || styleMeta.textColor,
    fontFamily: overrides.fontFamily || "Barlow Condensed, sans-serif",
    alignment: overrides.alignment || "center",
    slots,
  };
}

export async function buildSponsorLayoutGroup(
  rawConfig: SponsorLayoutConfig,
  left = 100,
  top = 100
): Promise<fabric.Group> {
  const config = {
    ...rawConfig,
    slots: Array.from({ length: rawConfig.count }, (_, i) => {
      return (
        rawConfig.slots[i] || {
          id: `slot-${i + 1}`,
          name: `Sponsor ${i + 1}`,
        }
      );
    }),
  };

  const styleMeta = SPONSOR_STYLE_PRESETS[config.style];
  const {
    count,
    arrangement,
    logoSize,
    spacing,
    padding,
    cornerRadius,
    bgColor,
    borderColor,
    textColor,
    fontFamily,
    showLabel,
    hierarchyLabel,
    alignment,
  } = config;

  const cols =
    arrangement === "vertical"
      ? 1
      : arrangement === "grid_2x2"
      ? 2
      : arrangement === "grid_3x2"
      ? 3
      : arrangement === "side_by_side_single"
      ? 1
      : count;
  const rows = Math.ceil(count / cols);

  const slotW =
    arrangement === "side_by_side_single" ? logoSize * 2.4 : logoSize + 24;
  const slotH =
    arrangement === "side_by_side_single" ? logoSize * 0.9 : logoSize * 0.72 + 34;

  const headerHeight = showLabel ? 36 : 0;
  const contentW = cols * slotW + Math.max(0, cols - 1) * spacing;
  const contentH = rows * slotH + Math.max(0, rows - 1) * spacing;
  const totalW = contentW + padding * 2;
  const totalH = contentH + padding * 2 + headerHeight;

  const children: fabric.FabricObject[] = [];

  // Container background
  children.push(
    new fabric.Rect({
      left: 0,
      top: 0,
      width: totalW,
      height: totalH,
      fill: bgColor,
      stroke: borderColor,
      strokeWidth: 2,
      rx: cornerRadius,
      ry: cornerRadius,
      originX: "left",
      originY: "top",
    })
  );

  // Broadcasting top accent bar
  if (config.style === "broadcasting" || config.style === "premium_gold") {
    children.push(
      new fabric.Rect({
        left: 0,
        top: 0,
        width: totalW,
        height: 5,
        fill: styleMeta.accentColor,
        rx: cornerRadius,
        ry: cornerRadius,
        originX: "left",
        originY: "top",
      })
    );
  }

  // Hierarchy label
  if (showLabel) {
    children.push(
      new fabric.Textbox(hierarchyLabel.toUpperCase(), {
        left: padding,
        top: padding - 2,
        width: contentW,
        fontSize: 18,
        fontWeight: "bold",
        fontFamily,
        fill: styleMeta.accentColor,
        textAlign: alignment,
        originX: "left",
        originY: "top",
      })
    );
  }

  // Sponsor slots
  for (let i = 0; i < count; i++) {
    const slot = config.slots[i];
    const col = i % cols;
    const row = Math.floor(i / cols);
    const sx = padding + col * (slotW + spacing);
    const sy = padding + headerHeight + row * (slotH + spacing);

    children.push(
      new fabric.Rect({
        left: sx,
        top: sy,
        width: slotW,
        height: slotH,
        fill: styleMeta.slotBg,
        stroke: borderColor,
        strokeWidth: 1,
        rx: Math.max(6, Math.round(cornerRadius * 0.6)),
        ry: Math.max(6, Math.round(cornerRadius * 0.6)),
        originX: "left",
        originY: "top",
      })
    );

    if (slot.logoUrl) {
      try {
        const img = await fabric.FabricImage.fromURL(slot.logoUrl, {
          crossOrigin: "anonymous",
        });
        const maxImgW =
          arrangement === "side_by_side_single" ? logoSize * 0.85 : slotW - 20;
        const maxImgH =
          arrangement === "side_by_side_single" ? slotH - 16 : slotH - 36;
        const scale = Math.min(
          maxImgW / (img.width || maxImgW),
          maxImgH / (img.height || maxImgH)
        );
        img.set({
          originX: "left",
          originY: "top",
          scaleX: scale,
          scaleY: scale,
          left:
            arrangement === "side_by_side_single"
              ? sx + 12
              : sx + (slotW - (img.width || 60) * scale) / 2,
          top:
            arrangement === "side_by_side_single"
              ? sy + (slotH - (img.height || 60) * scale) / 2
              : sy + 8,
        });
        children.push(img);
      } catch {
        // Fallback if image URL fails to load
      }
    } else {
      // Clean placeholder mark when no logo uploaded yet
      const boxW =
        arrangement === "side_by_side_single" ? logoSize * 0.65 : slotW - 28;
      const boxH =
        arrangement === "side_by_side_single" ? slotH - 22 : slotH - 42;
      children.push(
        new fabric.Rect({
          left:
            arrangement === "side_by_side_single" ? sx + 12 : sx + 14,
          top: sy + 10,
          width: boxW,
          height: boxH,
          fill: "rgba(255,255,255,0.04)",
          stroke: "rgba(255,255,255,0.22)",
          strokeDashArray: [4, 4],
          strokeWidth: 1,
          rx: 6,
          ry: 6,
          originX: "left",
          originY: "top",
        })
      );
    }

    children.push(
      new fabric.Textbox(slot.name.toUpperCase(), {
        left:
          arrangement === "side_by_side_single"
            ? sx + logoSize * 0.95
            : sx + 8,
        top:
          arrangement === "side_by_side_single"
            ? sy + slotH / 2 - 11
            : sy + slotH - 26,
        width:
          arrangement === "side_by_side_single"
            ? slotW - logoSize - 10
            : slotW - 16,
        fontSize: arrangement === "side_by_side_single" ? 20 : 14,
        fontWeight: "bold",
        fontFamily,
        fill: textColor,
        textAlign: arrangement === "side_by_side_single" ? "left" : "center",
        originX: "left",
        originY: "top",
      })
    );
  }

  const group = new fabric.Group(children, {
    left,
    top,
    originX: "left",
    originY: "top",
  });

  (
    group as fabric.Group & {
      layerName?: string;
      sponsorConfig?: SponsorLayoutConfig;
    }
  ).layerName = `Sponsors: ${hierarchyLabel} (${count})`;
  (
    group as fabric.Group & {
      sponsorConfig?: SponsorLayoutConfig;
    }
  ).sponsorConfig = config;

  return group;
}

export function buildBrandingFabricObject(
  kind:
    | "club_text_dark"
    | "club_text_light"
    | "club_tagline"
    | "club_watermark"
    | "badge_boys"
    | "badge_girls"
    | "badge_faculty"
    | "badge_mixed"
    | "sport_cricket"
    | "sport_football"
    | "sport_volleyball"
    | "sport_basketball"
    | "sport_badminton"
    | "sport_kabaddi"
    | "sport_athletics"
    | "line_solid"
    | "line_dashed"
    | "arrow_right"
    | "frame_square"
    | "frame_circle"
    | "decor_corner"
    | "decor_pill"
): fabric.FabricObject {
  switch (kind) {
    case "club_text_dark": {
      const bg = new fabric.Rect({
        left: 0,
        top: 0,
        width: 420,
        height: 92,
        fill: "#0B0B10",
        stroke: "#FF5A1F",
        strokeWidth: 2,
        rx: 14,
        ry: 14,
        originX: "left",
        originY: "top",
      });
      const title = new fabric.Textbox("MAIDAN SPORTS CLUB", {
        left: 20,
        top: 14,
        width: 380,
        fontSize: 38,
        fontWeight: "bold",
        fontFamily: "Barlow Condensed, sans-serif",
        fill: "#FFFFFF",
        originX: "left",
        originY: "top",
      });
      const sub = new fabric.Textbox("AIML DEPARTMENT  •  CAPTURE. CREATE. CELEBRATE.", {
        left: 20,
        top: 58,
        width: 380,
        fontSize: 15,
        fontWeight: "bold",
        fontFamily: "Inter, sans-serif",
        fill: "#FF7A47",
        originX: "left",
        originY: "top",
      });
      const g = new fabric.Group([bg, title, sub], {
        left: 120,
        top: 120,
        originX: "left",
        originY: "top",
      });
      (g as fabric.Group & { layerName?: string }).layerName =
        "MAIDAN Club Lockup (Dark)";
      return g;
    }

    case "club_text_light": {
      const bg = new fabric.Rect({
        left: 0,
        top: 0,
        width: 420,
        height: 92,
        fill: "#FFFFFF",
        stroke: "#E4E4E7",
        strokeWidth: 2,
        rx: 14,
        ry: 14,
        originX: "left",
        originY: "top",
      });
      const title = new fabric.Textbox("MAIDAN SPORTS CLUB", {
        left: 20,
        top: 14,
        width: 380,
        fontSize: 38,
        fontWeight: "bold",
        fontFamily: "Barlow Condensed, sans-serif",
        fill: "#09090B",
        originX: "left",
        originY: "top",
      });
      const sub = new fabric.Textbox("THE SPORTS CLUB OF THE AIML DEPARTMENT", {
        left: 20,
        top: 58,
        width: 380,
        fontSize: 15,
        fontWeight: "bold",
        fontFamily: "Inter, sans-serif",
        fill: "#FF5A1F",
        originX: "left",
        originY: "top",
      });
      const g = new fabric.Group([bg, title, sub], {
        left: 120,
        top: 120,
        originX: "left",
        originY: "top",
      });
      (g as fabric.Group & { layerName?: string }).layerName =
        "MAIDAN Club Lockup (Light)";
      return g;
    }

    case "club_tagline": {
      const pill = new fabric.Rect({
        left: 0,
        top: 0,
        width: 360,
        height: 44,
        fill: "#FF5A1F",
        rx: 22,
        ry: 22,
        originX: "left",
        originY: "top",
      });
      const txt = new fabric.Textbox("CAPTURE. CREATE. CELEBRATE.", {
        left: 16,
        top: 11,
        width: 328,
        fontSize: 20,
        fontWeight: "bold",
        fontFamily: "Barlow Condensed, sans-serif",
        fill: "#09090B",
        textAlign: "center",
        originX: "left",
        originY: "top",
      });
      const g = new fabric.Group([pill, txt], {
        left: 120,
        top: 140,
        originX: "left",
        originY: "top",
      });
      (g as fabric.Group & { layerName?: string }).layerName =
        "Club Tagline Badge";
      return g;
    }

    case "club_watermark": {
      const wm = new fabric.Textbox("MAIDAN SPORTS CLUB • AIML DEPARTMENT", {
        left: 100,
        top: 180,
        width: 480,
        fontSize: 26,
        fontWeight: "bold",
        fontFamily: "Barlow Condensed, sans-serif",
        fill: "rgba(255,255,255,0.28)",
        originX: "left",
        originY: "top",
      });
      (wm as fabric.Textbox & { layerName?: string }).layerName =
        "Club Watermark";
      return wm;
    }

    case "badge_boys":
    case "badge_girls":
    case "badge_faculty":
    case "badge_mixed": {
      const map = {
        badge_boys: { label: "BOYS' TEAM", bg: "#FF5A1F", fg: "#09090B" },
        badge_girls: { label: "GIRLS' TEAM", bg: "#EC4899", fg: "#FFFFFF" },
        badge_faculty: { label: "FACULTY EDITION", bg: "#10B981", fg: "#04120E" },
        badge_mixed: { label: "MIXED TEAM", bg: "#06B6D4", fg: "#09090B" },
      }[kind];
      const pill = new fabric.Rect({
        left: 0,
        top: 0,
        width: 220,
        height: 44,
        fill: map.bg,
        rx: 8,
        ry: 8,
        originX: "left",
        originY: "top",
      });
      const txt = new fabric.Textbox(map.label, {
        left: 12,
        top: 10,
        width: 196,
        fontSize: 22,
        fontWeight: "bold",
        fontFamily: "Barlow Condensed, sans-serif",
        fill: map.fg,
        textAlign: "center",
        originX: "left",
        originY: "top",
      });
      const g = new fabric.Group([pill, txt], {
        left: 120,
        top: 120,
        originX: "left",
        originY: "top",
      });
      (g as fabric.Group & { layerName?: string }).layerName =
        `Team Badge: ${map.label}`;
      return g;
    }

    case "sport_cricket":
    case "sport_football":
    case "sport_volleyball":
    case "sport_basketball":
    case "sport_badminton":
    case "sport_kabaddi":
    case "sport_athletics": {
      const label = kind.replace("sport_", "").toUpperCase();
      const box = new fabric.Rect({
        left: 0,
        top: 0,
        width: 210,
        height: 48,
        fill: "#14141B",
        stroke: "#FF5A1F",
        strokeWidth: 2,
        rx: 10,
        ry: 10,
        originX: "left",
        originY: "top",
      });
      const bar = new fabric.Rect({
        left: 0,
        top: 0,
        width: 10,
        height: 48,
        fill: "#FF5A1F",
        rx: 4,
        ry: 4,
        originX: "left",
        originY: "top",
      });
      const txt = new fabric.Textbox(label, {
        left: 22,
        top: 11,
        width: 176,
        fontSize: 24,
        fontWeight: "bold",
        fontFamily: "Barlow Condensed, sans-serif",
        fill: "#FFFFFF",
        originX: "left",
        originY: "top",
      });
      const g = new fabric.Group([box, bar, txt], {
        left: 120,
        top: 120,
        originX: "left",
        originY: "top",
      });
      (g as fabric.Group & { layerName?: string }).layerName =
        `Sport Badge: ${label}`;
      return g;
    }

    case "line_solid": {
      const r = new fabric.Rect({
        left: 120,
        top: 200,
        width: 420,
        height: 6,
        fill: "#FF5A1F",
        rx: 3,
        ry: 3,
        originX: "left",
        originY: "top",
      });
      (r as fabric.Rect & { layerName?: string }).layerName = "Accent Line";
      return r;
    }

    case "line_dashed": {
      const r = new fabric.Rect({
        left: 120,
        top: 200,
        width: 420,
        height: 2,
        fill: "transparent",
        stroke: "#FFFFFF",
        strokeDashArray: [12, 8],
        strokeWidth: 3,
        originX: "left",
        originY: "top",
      });
      (r as fabric.Rect & { layerName?: string }).layerName = "Dashed Divider";
      return r;
    }

    case "arrow_right": {
      const shaft = new fabric.Rect({
        left: 0,
        top: 14,
        width: 120,
        height: 8,
        fill: "#FF5A1F",
        originX: "left",
        originY: "top",
      });
      const head = new fabric.Triangle({
        left: 112,
        top: 0,
        width: 36,
        height: 36,
        fill: "#FF5A1F",
        angle: 90,
        originX: "left",
        originY: "top",
      });
      const g = new fabric.Group([shaft, head], {
        left: 120,
        top: 180,
        originX: "left",
        originY: "top",
      });
      (g as fabric.Group & { layerName?: string }).layerName = "Arrow Right";
      return g;
    }

    case "frame_square": {
      const f = new fabric.Rect({
        left: 140,
        top: 140,
        width: 360,
        height: 360,
        fill: "rgba(255,255,255,0.03)",
        stroke: "#FF5A1F",
        strokeWidth: 4,
        rx: 20,
        ry: 20,
        originX: "left",
        originY: "top",
      });
      (f as fabric.Rect & { layerName?: string }).layerName = "Photo Frame (Square)";
      return f;
    }

    case "frame_circle": {
      const c = new fabric.Circle({
        left: 140,
        top: 140,
        radius: 160,
        fill: "rgba(255,255,255,0.03)",
        stroke: "#FACC15",
        strokeWidth: 4,
        originX: "left",
        originY: "top",
      });
      (c as fabric.Circle & { layerName?: string }).layerName =
        "Photo Frame (Circle)";
      return c;
    }

    case "decor_corner": {
      const tri = new fabric.Triangle({
        left: 120,
        top: 120,
        width: 240,
        height: 240,
        fill: "rgba(255,90,31,0.22)",
        originX: "left",
        originY: "top",
      });
      (tri as fabric.Triangle & { layerName?: string }).layerName =
        "Corner Slash Decoration";
      return tri;
    }

    case "decor_pill":
    default: {
      const pill = new fabric.Rect({
        left: 120,
        top: 120,
        width: 260,
        height: 44,
        fill: "rgba(255,255,255,0.08)",
        stroke: "rgba(255,255,255,0.25)",
        strokeWidth: 1,
        rx: 22,
        ry: 22,
        originX: "left",
        originY: "top",
      });
      (pill as fabric.Rect & { layerName?: string }).layerName =
        "Glass Pill Container";
      return pill;
    }
  }
}
