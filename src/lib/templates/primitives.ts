import type { StudioTemplate, TemplateCategory } from "@/types";

export const TEMPLATE_CATEGORIES: { id: TemplateCategory; label: string }[] = [
  { id: "MATCHDAY", label: "Matchday" },
  { id: "MATCH_RESULTS", label: "Match Results" },
  { id: "SCORECARDS", label: "Scorecards" },
  { id: "PLAYER_OF_THE_MATCH", label: "Player of the Match" },
  { id: "STARTING_LINEUPS", label: "Starting Lineups" },
  { id: "TOURNAMENT", label: "Tournament" },
  { id: "FIXTURES", label: "Fixtures" },
  { id: "PLAYER_INTRODUCTION", label: "Player Introduction" },
  { id: "PLAYER_STATISTICS", label: "Player Statistics" },
  { id: "VICTORY_CELEBRATION", label: "Victory Celebration" },
  { id: "SPORTS_ANNOUNCEMENTS", label: "Sports Announcements" },
  { id: "RECRUITMENT", label: "Recruitment" },
  { id: "EVENT_PROMOTION", label: "Event Promotion" },
  { id: "INSTAGRAM_POSTS", label: "Instagram Posts" },
  { id: "INSTAGRAM_STORIES", label: "Instagram Stories" },
  { id: "REEL_COVERS", label: "Reel Covers" },
  { id: "SPONSOR_PROMOTIONS", label: "Sponsor Promotions" },
];

export const RESULT_TYPES = [
  "Victory / Won",
  "Defeat / Lost",
  "Draw",
  "Tie",
  "No Result",
  "Match Abandoned",
  "Match Postponed",
  "Match Cancelled",
  "Qualified",
  "Eliminated",
  "Champions",
  "Runner-up",
] as const;

export const SUPPORTED_SPORTS = [
  "Cricket",
  "Football",
  "Basketball",
  "Volleyball",
  "Badminton",
  "Kabaddi",
  "Athletics",
  "Other",
] as const;

export const STUDIO_PHOTOS = {
  stadium: "/studio-assets/stadium-floodlights.jpg",
  football: "/studio-assets/football-striker.jpg",
  volleyball: "/studio-assets/volleyball-spike.jpg",
  badminton: "/studio-assets/badminton-smash.jpg",
  kabaddi: "/studio-assets/kabaddi-raid.jpg",
  trophy: "/studio-assets/trophy-celebration.jpg",
} as const;

const PHOTO_DIMS: Record<string, { w: number; h: number }> = {
  [STUDIO_PHOTOS.stadium]: { w: 1200, h: 675 },
  [STUDIO_PHOTOS.football]: { w: 1200, h: 675 },
  [STUDIO_PHOTOS.kabaddi]: { w: 1200, h: 675 },
  [STUDIO_PHOTOS.trophy]: { w: 1200, h: 675 },
  [STUDIO_PHOTOS.volleyball]: { w: 1200, h: 800 },
  [STUDIO_PHOTOS.badminton]: { w: 1200, h: 800 },
};

export type FabricObj = Record<string, unknown>;

export interface GradientStop {
  offset: number;
  color: string;
}

export function linearGradient(
  stops: GradientStop[],
  direction: "vertical" | "horizontal" | "diagonal" = "vertical"
): FabricObj {
  const coords =
    direction === "horizontal"
      ? { x1: 0, y1: 0, x2: 1, y2: 0 }
      : direction === "diagonal"
      ? { x1: 0, y1: 0, x2: 1, y2: 1 }
      : { x1: 0, y1: 0, x2: 0, y2: 1 };

  return {
    type: "linear",
    gradientUnits: "percentage",
    coords,
    colorStops: stops,
  };
}

export function photo(
  src: string,
  left: number,
  top: number,
  targetWidth: number,
  targetHeight: number,
  extra: FabricObj = {}
): FabricObj {
  const nat = PHOTO_DIMS[src] || { w: 1200, h: 675 };
  const scale = Math.max(targetWidth / nat.w, targetHeight / nat.h);
  return {
    type: "Image",
    originX: "left",
    originY: "top",
    src,
    left,
    top,
    width: nat.w,
    height: nat.h,
    scaleX: Number(scale.toFixed(4)),
    scaleY: Number(scale.toFixed(4)),
    crossOrigin: "anonymous",
    ...extra,
  };
}

export function rect(
  left: number,
  top: number,
  width: number,
  height: number,
  fill: string | FabricObj,
  extra: FabricObj = {}
): FabricObj {
  return {
    type: "Rect",
    originX: "left",
    originY: "top",
    left,
    top,
    width,
    height,
    fill,
    ...extra,
  };
}

export function vignette(
  width: number,
  height: number,
  bottomColor = "rgba(9,9,11,0.96)",
  topColor = "rgba(9,9,11,0.18)"
): FabricObj {
  return rect(
    0,
    0,
    width,
    height,
    linearGradient(
      [
        { offset: 0, color: topColor },
        { offset: 0.45, color: "rgba(9,9,11,0.4)" },
        { offset: 1, color: bottomColor },
      ],
      "vertical"
    )
  );
}

export function circle(
  left: number,
  top: number,
  radius: number,
  fill: string | FabricObj,
  extra: FabricObj = {}
): FabricObj {
  return {
    type: "Circle",
    originX: "left",
    originY: "top",
    left,
    top,
    radius,
    fill,
    ...extra,
  };
}

export function triangle(
  left: number,
  top: number,
  width: number,
  height: number,
  fill: string | FabricObj,
  extra: FabricObj = {}
): FabricObj {
  return {
    type: "Triangle",
    originX: "left",
    originY: "top",
    left,
    top,
    width,
    height,
    fill,
    ...extra,
  };
}

export function text(
  content: string,
  left: number,
  top: number,
  width: number,
  fontSize: number,
  fill: string,
  extra: FabricObj = {}
): FabricObj {
  return {
    type: "Textbox",
    originX: "left",
    originY: "top",
    left,
    top,
    width,
    text: content,
    fontSize,
    fill,
    fontWeight: "bold",
    fontFamily: "Barlow Condensed, sans-serif",
    ...extra,
  };
}

export function makeTemplate(params: {
  id: string;
  name: string;
  category: TemplateCategory;
  collection?: string;
  contentType: string;
  layoutVariation: string;
  resultType?: string;
  sport: string;
  description: string;
  width: number;
  height: number;
  aspectRatio: string;
  background: string;
  objects: FabricObj[];
  isPopular?: boolean;
  isRecommended?: boolean;
  tags?: string[];
}): StudioTemplate {
  return {
    id: params.id,
    name: params.name,
    category: params.category,
    collection: params.collection,
    contentType: params.contentType,
    layoutVariation: params.layoutVariation,
    resultType: params.resultType,
    sport: params.sport,
    description: params.description,
    aspectRatio: params.aspectRatio,
    width: params.width,
    height: params.height,
    fabricJson: {
      version: "7.4.0",
      background: params.background,
      objects: params.objects,
    },
    previewUrl: "",
    createdBy: "MAIDAN STUDIO",
    isActive: true,
    isPopular: Boolean(params.isPopular),
    isRecommended: Boolean(params.isRecommended),
    isBuiltIn: true,
    tags: params.tags ?? [
      params.sport.toLowerCase(),
      params.contentType.toLowerCase(),
      params.layoutVariation.toLowerCase(),
    ],
    createdAt: "2026-12-01T00:00:00.000Z",
  };
}
