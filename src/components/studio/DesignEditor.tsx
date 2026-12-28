"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import * as fabric from "fabric";
import {
  AlignCenter,
  AlignHorizontalJustifyCenter,
  AlignHorizontalJustifyEnd,
  AlignHorizontalJustifyStart,
  AlignLeft,
  AlignRight,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
  AlignVerticalJustifyStart,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Bold,
  Circle as CircleIcon,
  Columns3,
  Copy,
  Crop,
  Download,
  Eye,
  ImagePlus,
  Italic,
  Layers,
  LayoutTemplate,
  Lock,
  Redo2,
  Rows3,
  Save,
  Shapes,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
  Triangle as TriangleIcon,
  Type,
  Undo2,
  Unlock,
  Upload,
  UploadCloud,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useSession } from "@/components/providers/SessionContext";
import {
  EditorOverlaySvg,
  HorizontalRuler,
  VerticalRuler,
} from "@/components/studio/EditorOverlays";
import { ElementsPanel } from "@/components/studio/ElementsPanel";
import {
  LayersPanel,
  type LayerItem,
} from "@/components/studio/LayersPanel";
import { TemplateThumbnail } from "@/components/studio/TemplateThumbnail";
import { Badge, Button, Input, Select } from "@/components/ui/primitives";
import { canManageTemplatesAndBranding, canUseStudio } from "@/lib/rbac";
import {
  computeSmartSnap,
  type AlignmentGuideLine,
  type CustomGuide,
} from "@/lib/smart-alignment";
import {
  buildBrandingFabricObject,
  buildSponsorLayoutGroup,
  SPONSOR_HIERARCHIES,
  SPONSOR_STYLE_PRESETS,
  type SponsorHierarchy,
  type SponsorLayoutConfig,
  type SponsorStyleId,
} from "@/lib/studio-elements";
import type { BrandAsset, MediaItem, StudioTemplate } from "@/types";

type LeftTab = "templates" | "elements" | "media" | "uploads" | "layers";

const LAYER_SERIALIZE_PROPS = [
  "layerName",
  "sponsorConfig",
  "lockMovementX",
  "lockMovementY",
  "lockRotation",
  "lockScalingX",
  "lockScalingY",
  "hasControls",
  "selectable",
  "evented",
  "visible",
  "editable",
];

function getDefaultLayerName(
  obj: fabric.FabricObject,
  index: number,
  docWidth: number,
  docHeight: number
): string {
  const custom = (obj as fabric.FabricObject & { layerName?: string }).layerName;
  if (custom && custom.trim()) return custom.trim();

  if ("text" in obj && typeof obj.text === "string") {
    const clean = obj.text.replace(/\s+/g, " ").trim();
    const fs = (obj as fabric.Textbox).fontSize ?? 24;
    if (fs >= 80) return clean ? `Main Heading: ${clean.slice(0, 18)}` : "Main Heading";
    if (/score|pts|\d+\s*[-/]\s*\d+/i.test(clean)) {
      return `Score Text: ${clean.slice(0, 18)}`;
    }
    if (/date|dec|jan|am|pm|\d{4}/i.test(clean)) {
      return `Event Info: ${clean.slice(0, 18)}`;
    }
    return clean ? `Text: ${clean.slice(0, 22)}` : "Text Layer";
  }

  const w = (obj.width ?? 0) * (obj.scaleX ?? 1);
  const h = (obj.height ?? 0) * (obj.scaleY ?? 1);
  if (obj.type === "image") {
    return index === 0 || w >= docWidth * 0.7 ? "Background Image" : "Player Photo";
  }
  if (obj.type === "rect" || obj.type === "circle" || obj.type === "triangle") {
    return w >= docWidth * 0.85 && h >= docHeight * 0.85
      ? "Background Overlay"
      : "Decorative Shape";
  }
  if (obj.type === "group") return "Grouped Elements";
  return obj.type.toUpperCase();
}

const COLOR_SWATCHES = [
  "#FF5A1F",
  "#FFFFFF",
  "#09090B",
  "#141418",
  "#F59E0B",
  "#10B981",
  "#06B6D4",
  "#EF4444",
  "#A1A1AA",
];

export function DesignEditor() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, refreshSession } = useSession();

  const initialDesignId = searchParams.get("designId");
  const initialTemplateId = searchParams.get("templateId");
  const initialWidth = Number(searchParams.get("width") || 1080);
  const initialHeight = Number(searchParams.get("height") || 1350);
  const initialTitle = searchParams.get("title") || "Untitled Maidan Design";

  const fixtureEventName = searchParams.get("eventName");
  const fixtureSport = searchParams.get("sport");
  const fixtureCategory = searchParams.get("category");
  const fixtureDate = searchParams.get("date");
  const fixtureVenue = searchParams.get("venue");
  const fixtureStage = searchParams.get("stage");
  const fixtureTeamA = searchParams.get("teamA");
  const fixtureTeamB = searchParams.get("teamB");
  const fixtureScore = searchParams.get("scoreSummary");
  const fixtureWinner = searchParams.get("winner");
  const fixturePoints = searchParams.get("pointsDisplay");

  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const fabricRef = useRef<fabric.Canvas | null>(null);
  const historyRef = useRef<string[]>([]);
  const historyIndexRef = useRef<number>(-1);
  const isRestoringRef = useRef<boolean>(false);
  const lastClickedLayerRef = useRef<number | null>(null);

  const [designId, setDesignId] = useState<string | null>(initialDesignId);
  const [designTitle, setDesignTitle] = useState(initialTitle);
  const [docWidth, setDocWidth] = useState(initialWidth);
  const [docHeight, setDocHeight] = useState(initialHeight);
  const [zoom, setZoom] = useState(0.42);
  const [bgColor, setBgColor] = useState("#0B0B0E");
  const [transparentBg, setTransparentBg] = useState(false);

  const [leftTab, setLeftTab] = useState<LeftTab>("templates");
  const [templates, setTemplates] = useState<StudioTemplate[]>([]);
  const [templateSearch, setTemplateSearch] = useState("");
  const [libraryPhotos, setLibraryPhotos] = useState<MediaItem[]>([]);
  const [brandAssets, setBrandAssets] = useState<BrandAsset[]>([]);
  const [layers, setLayers] = useState<LayerItem[]>([]);
  const [selSponsorConfig, setSelSponsorConfig] =
    useState<SponsorLayoutConfig | null>(null);
  const [presetNameInput, setPresetNameInput] = useState("");
  const [selImageMeta, setSelImageMeta] = useState<{
    naturalW: number;
    naturalH: number;
    displayW: number;
    displayH: number;
    maintainAspect: boolean;
  } | null>(null);
  const [exportPreset, setExportPreset] = useState<
    "DOC" | "IG_PORTRAIT" | "IG_SQUARE" | "IG_STORY" | "FHD" | "CUSTOM"
  >("DOC");
  const [exportCustomW, setExportCustomW] = useState(1080);
  const [exportCustomH, setExportCustomH] = useState(1350);
  const [exportJpegQuality, setExportJpegQuality] = useState(95);

  // Active object properties
  const [hasSelection, setHasSelection] = useState(false);
  const [selIsText, setSelIsText] = useState(false);
  const [selIsImage, setSelIsImage] = useState(false);
  const [selText, setSelText] = useState("");
  const [selFontFamily, setSelFontFamily] = useState(
    "Barlow Condensed, sans-serif"
  );
  const [selFontSize, setSelFontSize] = useState(48);
  const [selFontWeight, setSelFontWeight] = useState("bold");
  const [selFontStyle, setSelFontStyle] = useState("normal");
  const [selTextAlign, setSelTextAlign] = useState("left");
  const [selLineHeight, setSelLineHeight] = useState(1.1);
  const [selCharSpacing, setSelCharSpacing] = useState(0);
  const [selFill, setSelFill] = useState("#FFFFFF");
  const [selStroke, setSelStroke] = useState("#FF5A1F");
  const [selStrokeWidth, setSelStrokeWidth] = useState(0);
  const [selOpacity, setSelOpacity] = useState(1);
  const [selAngle, setSelAngle] = useState(0);
  const [selLocked, setSelLocked] = useState(false);

  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showViewMenu, setShowViewMenu] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [mobileSheet, setMobileSheet] = useState<
    | null
    | "templates"
    | "elements"
    | "media"
    | "uploads"
    | "layers"
    | "properties"
  >(null);

  // Smart Alignment, Grid, Rulers & Safe Margins
  const [snapToGuides, setSnapToGuides] = useState(true);
  const [showGrid, setShowGrid] = useState(false);
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [gridSize, setGridSize] = useState(40);
  const [showRulers, setShowRulers] = useState(false);
  const [showSafeMargins, setShowSafeMargins] = useState(false);
  const [safeMarginSize, setSafeMarginSize] = useState(60);
  const [activeGuides, setActiveGuides] = useState<AlignmentGuideLine[]>([]);
  const [customGuides, setCustomGuides] = useState<CustomGuide[]>([]);

  const snapStateRef = useRef({
    snapToGuides,
    snapToGrid,
    gridSize,
    docWidth,
    docHeight,
    zoom,
    customGuides,
  });
  useEffect(() => {
    snapStateRef.current = {
      snapToGuides,
      snapToGrid,
      gridSize,
      docWidth,
      docHeight,
      zoom,
      customGuides,
    };
  }, [
    snapToGuides,
    snapToGrid,
    gridSize,
    docWidth,
    docHeight,
    zoom,
    customGuides,
  ]);

  const syncLayers = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const activeObjs = canvas.getActiveObjects();
    const objs = canvas.getObjects();
    const list: LayerItem[] = objs
      .map((obj, idx) => {
        const isLocked = Boolean(obj.lockMovementX && obj.lockMovementY);
        const isVisible = obj.visible !== false;
        return {
          index: idx,
          type: obj.type,
          label: getDefaultLayerName(obj, idx, docWidth, docHeight),
          locked: isLocked,
          visible: isVisible,
          isActive: activeObjs.includes(obj),
        };
      })
      .reverse();
    setLayers(list);
  }, [docHeight, docWidth]);

  const syncSelectionProps = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const obj = canvas.getActiveObject();
    if (!obj) {
      setHasSelection(false);
      setSelIsText(false);
      setSelIsImage(false);
      setSelImageMeta(null);
      setSelSponsorConfig(null);
      syncLayers();
      return;
    }

    const spCfg = (
      obj as fabric.FabricObject & { sponsorConfig?: SponsorLayoutConfig }
    ).sponsorConfig;
    setSelSponsorConfig(spCfg ?? null);

    setHasSelection(true);
    setSelOpacity(obj.opacity ?? 1);
    setSelAngle(Math.round(obj.angle ?? 0));
    setSelLocked(Boolean(obj.lockMovementX && obj.lockMovementY));
    if (typeof obj.fill === "string") setSelFill(obj.fill);
    if (typeof obj.stroke === "string") setSelStroke(obj.stroke);
    setSelStrokeWidth(obj.strokeWidth ?? 0);

    if ("text" in obj && typeof obj.text === "string") {
      setSelIsText(true);
      setSelIsImage(false);
      setSelText(obj.text);
      const tObj = obj as fabric.Textbox;
      setSelFontFamily(tObj.fontFamily || "Barlow Condensed, sans-serif");
      setSelFontSize(tObj.fontSize || 48);
      setSelFontWeight(String(tObj.fontWeight || "bold"));
      setSelFontStyle(String(tObj.fontStyle || "normal"));
      setSelTextAlign(tObj.textAlign || "left");
      setSelLineHeight(tObj.lineHeight || 1.1);
      setSelCharSpacing(tObj.charSpacing || 0);
    } else if (obj.type === "image") {
      setSelIsText(false);
      setSelIsImage(true);
      const imgObj = obj as fabric.FabricImage;
      const el = imgObj.getElement() as HTMLImageElement | undefined;
      const naturalW = el?.naturalWidth || imgObj.width || 0;
      const naturalH = el?.naturalHeight || imgObj.height || 0;
      const displayW = Math.round((imgObj.width || 0) * (imgObj.scaleX || 1));
      const displayH = Math.round((imgObj.height || 0) * (imgObj.scaleY || 1));
      setSelImageMeta({
        naturalW,
        naturalH,
        displayW,
        displayH,
        maintainAspect: !obj.lockScalingX && !obj.lockScalingY,
      });
    } else {
      setSelIsText(false);
      setSelIsImage(false);
      setSelImageMeta(null);
    }
    syncLayers();
  }, [syncLayers]);

  const pushHistory = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas || isRestoringRef.current) return;
    const snapshot = JSON.stringify(canvas.toObject(LAYER_SERIALIZE_PROPS));
    const nextHistory = historyRef.current.slice(
      0,
      historyIndexRef.current + 1
    );
    if (nextHistory[nextHistory.length - 1] === snapshot) return;
    nextHistory.push(snapshot);
    if (nextHistory.length > 40) nextHistory.shift();
    historyRef.current = nextHistory;
    historyIndexRef.current = nextHistory.length - 1;
  }, []);

  // Load templates, media library photos, and branding/sponsor assets
  useEffect(() => {
    Promise.all([
      fetch("/api/templates", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : { templates: [] }
      ),
      fetch("/api/media?type=PHOTO", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : { items: [] }
      ),
      fetch("/api/branding", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : { assets: [] }
      ),
    ]).then(([tData, mData, bData]) => {
      setTemplates(tData.templates || []);
      setLibraryPhotos(mData.items || []);
      setBrandAssets(bData.assets || []);
    });
  }, []);

  // Initialize Fabric.js Canvas
  useEffect(() => {
    if (!canvasElRef.current) return;

    // Fabric.js v7 defaults originX/originY to "center"; enforce top-left
    // coordinates globally so templates, saved designs, and new objects align accurately.
    fabric.FabricObject.ownDefaults.originX = "left";
    fabric.FabricObject.ownDefaults.originY = "top";

    const initialZoom =
      typeof window !== "undefined" && window.innerWidth < 1024
        ? Math.max(0.2, Math.min(0.45, (window.innerWidth - 48) / initialWidth))
        : initialHeight > 1500
        ? 0.32
        : initialWidth > 1200
        ? 0.36
        : 0.42;
    setZoom(Number(initialZoom.toFixed(2)));

    const canvas = new fabric.Canvas(canvasElRef.current, {
      width: Math.round(initialWidth * initialZoom),
      height: Math.round(initialHeight * initialZoom),
      backgroundColor: "#0B0B0E",
      preserveObjectStacking: true,
      enableRetinaScaling: true,
      imageSmoothingEnabled: true,
      uniformScaling: true,
    });
    canvas.setViewportTransform([initialZoom, 0, 0, initialZoom, 0, 0]);
    canvas.calcOffset();
    fabricRef.current = canvas;

    canvas.on("selection:created", syncSelectionProps);
    canvas.on("selection:updated", syncSelectionProps);
    canvas.on("selection:cleared", () => {
      setActiveGuides([]);
      syncSelectionProps();
    });
    canvas.on("object:moving", (ev) => {
      const target = ev.target;
      if (!target) return;
      const cfg = snapStateRef.current;
      if (!cfg.snapToGuides && !cfg.snapToGrid) {
        setActiveGuides([]);
        return;
      }

      target.setCoords();
      const movingBox = target.getBoundingRect();
      const otherBoxes = canvas
        .getObjects()
        .filter((o) => o !== target && o.visible)
        .map((o) => {
          o.setCoords();
          return o.getBoundingRect();
        });

      const snap = computeSmartSnap({
        movingBox,
        otherBoxes,
        canvasWidth: cfg.docWidth,
        canvasHeight: cfg.docHeight,
        customGuides: cfg.customGuides,
        snapToGuides: cfg.snapToGuides,
        snapToGrid: cfg.snapToGrid,
        gridSize: cfg.gridSize,
        tolerance: 8 / Math.max(0.2, cfg.zoom),
      });

      if (snap.deltaX !== 0 || snap.deltaY !== 0) {
        target.set({
          left: (target.left ?? 0) + snap.deltaX,
          top: (target.top ?? 0) + snap.deltaY,
        });
        target.setCoords();
      }
      setActiveGuides(snap.guides);
    });
    canvas.on("mouse:up", () => {
      setActiveGuides([]);
    });
    canvas.on("object:added", () => {
      syncLayers();
      pushHistory();
    });
    canvas.on("object:modified", () => {
      setActiveGuides([]);
      syncSelectionProps();
      pushHistory();
    });
    canvas.on("object:removed", () => {
      syncSelectionProps();
      pushHistory();
    });

    // Starter elements if blank
    if (!initialDesignId && !initialTemplateId) {
      const bar = new fabric.Rect({
        left: 0,
        top: 0,
        width: initialWidth,
        height: 24,
        fill: "#FF5A1F",
      });
      const label = new fabric.Textbox("MAIDAN SPORTS CLUB • AIML DEPT", {
        left: 72,
        top: 80,
        width: initialWidth - 144,
        fontSize: 32,
        fontWeight: "bold",
        fill: "#FF5A1F",
        fontFamily: "Barlow Condensed, sans-serif",
      });
      const headline = new fabric.Textbox("CAPTURE.\nCREATE.\nCELEBRATE.", {
        left: 72,
        top: 160,
        width: initialWidth - 144,
        fontSize: 120,
        fontWeight: "bold",
        fill: "#FFFFFF",
        lineHeight: 0.94,
        fontFamily: "Barlow Condensed, sans-serif",
      });
      canvas.add(bar, label, headline);
      pushHistory();
    }

    return () => {
      canvas.dispose();
      fabricRef.current = null;
    };
  }, [
    initialDesignId,
    initialHeight,
    initialTemplateId,
    initialWidth,
    pushHistory,
    syncLayers,
    syncSelectionProps,
  ]);

  const applyCanvasSizeAndZoom = useCallback(
    (w: number, h: number, z: number) => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      canvas.setViewportTransform([z, 0, 0, z, 0, 0]);
      canvas.setDimensions({
        width: Math.round(w * z),
        height: Math.round(h * z),
      });
      canvas.getObjects().forEach((obj) => obj.setCoords());
      canvas.calcOffset();
      canvas.requestRenderAll();
    },
    []
  );

  const loadTemplate = useCallback(
    async (tpl: StudioTemplate) => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      isRestoringRef.current = true;
      try {
        const nextZoom = tpl.height > 1500 ? 0.32 : 0.42;
        setDocWidth(tpl.width);
        setDocHeight(tpl.height);
        setZoom(nextZoom);
        setDesignTitle(
          fixtureEventName && initialTitle !== "Untitled Maidan Design"
            ? initialTitle
            : tpl.name
        );
        const bg = String(
          (tpl.fabricJson as { background?: string }).background || "#0B0B0E"
        );
        setBgColor(bg);
        setTransparentBg(false);

        await canvas.loadFromJSON(tpl.fabricJson);

        if (fixtureEventName || fixtureVenue || fixtureDate) {
          const teamLine =
            fixtureTeamA || fixtureTeamB
              ? `${fixtureTeamA || "TEAM A"}  VS  ${fixtureTeamB || "TEAM B"}`
              : `${fixtureSport || "SPORTS"} • ${fixtureCategory || "OFFICIAL FIXTURE"}`;
          const replacements: Record<string, string> = {
            EVENT_NAME: (fixtureEventName || "SPOURAL'27 MATCH").toUpperCase(),
            CATEGORY_LABEL: (fixtureCategory || "").toUpperCase(),
            STAGE_LABEL: (fixtureStage || "MATCH").toUpperCase(),
            EVENT_DATE: fixtureDate || "29 DEC 2026 – 11 JAN 2027",
            EVENT_VENUE: fixtureVenue || "CAMPUS GROUND",
            TEAM_LINE: teamLine.toUpperCase(),
            SCORE_SUMMARY: fixtureScore || "SCORE TBD",
            WINNER_LINE: fixtureWinner
              ? `WINNER: ${fixtureWinner.toUpperCase()}`
              : "RESULT PENDING",
            POINTS_DISPLAY: fixturePoints || "10-7-5",
          };

          for (const obj of canvas.getObjects()) {
            const textObj = obj as fabric.Textbox;
            if (typeof textObj.text === "string") {
              let nextText = textObj.text;
              for (const [token, val] of Object.entries(replacements)) {
                if (nextText.includes(token)) {
                  nextText = nextText.replaceAll(token, val);
                }
              }
              if (nextText !== textObj.text) {
                textObj.set("text", nextText);
              }
            }
          }
          canvas.renderAll();
        }

        applyCanvasSizeAndZoom(tpl.width, tpl.height, nextZoom);
        syncLayers();
        setStatusMsg(
          fixtureEventName
            ? `Loaded "${tpl.name}" populated with ${fixtureEventName}.`
            : `Loaded template "${tpl.name}".`
        );
      } finally {
        isRestoringRef.current = false;
        pushHistory();
      }
    },
    [
      applyCanvasSizeAndZoom,
      fixtureCategory,
      fixtureDate,
      fixtureEventName,
      fixturePoints,
      fixtureScore,
      fixtureSport,
      fixtureStage,
      fixtureTeamA,
      fixtureTeamB,
      fixtureVenue,
      fixtureWinner,
      initialTitle,
      pushHistory,
      syncLayers,
    ]
  );

  // Load initial template if ?templateId=...
  useEffect(() => {
    if (!initialTemplateId || !templates.length || !fabricRef.current) return;
    const tpl = templates.find((t) => t.id === initialTemplateId);
    if (tpl) {
      loadTemplate(tpl);
    }
  }, [initialTemplateId, templates, loadTemplate]);

  // Load saved design if ?designId=...
  useEffect(() => {
    if (!initialDesignId || !fabricRef.current) return;
    fetch(`/api/designs/${initialDesignId}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then(async (data) => {
        if (!data?.design || !fabricRef.current) return;
        const d = data.design;
        isRestoringRef.current = true;
        try {
          const nextZoom = d.height > 1500 ? 0.32 : 0.42;
          setDesignId(d.id);
          setDesignTitle(d.title);
          setDocWidth(d.width);
          setDocHeight(d.height);
          setZoom(nextZoom);
          setBgColor(d.backgroundColor || "#0B0B0E");
          setTransparentBg(d.backgroundColor === "transparent");
          await fabricRef.current.loadFromJSON(d.fabricJson);
          applyCanvasSizeAndZoom(d.width, d.height, nextZoom);
          syncLayers();
        } finally {
          isRestoringRef.current = false;
          pushHistory();
        }
      });
  }, [applyCanvasSizeAndZoom, initialDesignId, pushHistory, syncLayers]);

  if (!user || !canUseStudio(user.role)) return null;

  async function handleUndo() {
    const canvas = fabricRef.current;
    if (!canvas || historyIndexRef.current <= 0) return;
    isRestoringRef.current = true;
    try {
      historyIndexRef.current -= 1;
      await canvas.loadFromJSON(historyRef.current[historyIndexRef.current]);
      applyCanvasSizeAndZoom(docWidth, docHeight, zoom);
      syncSelectionProps();
    } finally {
      isRestoringRef.current = false;
    }
  }

  async function handleRedo() {
    const canvas = fabricRef.current;
    if (
      !canvas ||
      historyIndexRef.current >= historyRef.current.length - 1
    ) {
      return;
    }
    isRestoringRef.current = true;
    try {
      historyIndexRef.current += 1;
      await canvas.loadFromJSON(historyRef.current[historyIndexRef.current]);
      applyCanvasSizeAndZoom(docWidth, docHeight, zoom);
      syncSelectionProps();
    } finally {
      isRestoringRef.current = false;
    }
  }

  function changeZoom(nextZoom: number) {
    const clamped = Math.min(1.2, Math.max(0.2, Number(nextZoom.toFixed(2))));
    setZoom(clamped);
    applyCanvasSizeAndZoom(docWidth, docHeight, clamped);
  }

  function updateBackground(color: string, isTransparent = false) {
    const canvas = fabricRef.current;
    if (!canvas) return;
    setTransparentBg(isTransparent);
    if (!isTransparent) setBgColor(color);
    canvas.backgroundColor = isTransparent ? "" : color;
    canvas.renderAll();
    pushHistory();
  }

  function addTextPreset(preset: "heading" | "subheading" | "body" | "brand") {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const configs = {
      heading: {
        text: "BOLD HEADLINE",
        fontSize: 96,
        fill: "#FFFFFF",
        fontFamily: "Barlow Condensed, sans-serif",
      },
      subheading: {
        text: "MATCHDAY SUBHEADING",
        fontSize: 48,
        fill: "#FF5A1F",
        fontFamily: "Barlow Condensed, sans-serif",
      },
      body: {
        text: "Add match details, venue, or player stats here.",
        fontSize: 32,
        fill: "#D4D4D8",
        fontFamily: "Inter, sans-serif",
      },
      brand: {
        text: "MAIDAN SPORTS CLUB • AIML DEPT",
        fontSize: 28,
        fill: "#FF5A1F",
        fontFamily: "Barlow Condensed, sans-serif",
      },
    }[preset];

    const tb = new fabric.Textbox(configs.text, {
      left: 80,
      top: 220,
      width: docWidth - 160,
      fontSize: configs.fontSize,
      fontWeight: "bold",
      fill: configs.fill,
      fontFamily: configs.fontFamily,
    });
    canvas.add(tb);
    canvas.setActiveObject(tb);
    canvas.renderAll();
  }

  function addShape(kind: "rect" | "card" | "circle" | "triangle" | "line") {
    const canvas = fabricRef.current;
    if (!canvas) return;
    let obj: fabric.FabricObject;
    if (kind === "rect") {
      obj = new fabric.Rect({
        left: 120,
        top: 300,
        width: 360,
        height: 220,
        fill: "#FF5A1F",
      });
    } else if (kind === "card") {
      obj = new fabric.Rect({
        left: 100,
        top: 320,
        width: 520,
        height: 300,
        rx: 24,
        ry: 24,
        fill: "#16161C",
        stroke: "#FF5A1F",
        strokeWidth: 4,
      });
    } else if (kind === "circle") {
      obj = new fabric.Circle({
        left: 240,
        top: 360,
        radius: 140,
        fill: "#FF5A1F",
      });
    } else if (kind === "triangle") {
      obj = new fabric.Triangle({
        left: 240,
        top: 340,
        width: 260,
        height: 220,
        fill: "#FF5A1F",
      });
    } else {
      obj = new fabric.Rect({
        left: 80,
        top: 500,
        width: docWidth - 160,
        height: 8,
        fill: "#FF5A1F",
      });
    }
    canvas.add(obj);
    canvas.setActiveObject(obj);
    canvas.renderAll();
    syncSelectionProps();
    pushHistory();
  }

  function handleAddBrandingKind(
    kind: Parameters<typeof buildBrandingFabricObject>[0]
  ) {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const obj = buildBrandingFabricObject(kind);
    canvas.add(obj);
    canvas.setActiveObject(obj);
    canvas.renderAll();
    syncSelectionProps();
    pushHistory();
  }

  async function handleInsertBrandAssetImage(asset: BrandAsset) {
    const src =
      asset.previewUrl ||
      (asset.value.startsWith("data:") || asset.value.startsWith("http")
        ? asset.value
        : "");
    if (!src) {
      handleAddBrandingKind("club_text_dark");
      return;
    }
    const canvas = fabricRef.current;
    if (!canvas) return;
    const img = await fabric.FabricImage.fromURL(src, {
      crossOrigin: "anonymous",
    });
    img.scaleToWidth(Math.min(320, docWidth * 0.3));
    img.set({
      left: 120,
      top: 120,
      originX: "left",
      originY: "top",
    });
    (img as fabric.FabricImage & { layerName?: string }).layerName =
      asset.name;
    canvas.add(img);
    canvas.setActiveObject(img);
    canvas.renderAll();
    syncSelectionProps();
    pushHistory();
  }

  async function handleInsertSponsorLayout(config: SponsorLayoutConfig) {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const group = await buildSponsorLayoutGroup(
      config,
      Math.max(40, Math.round(docWidth * 0.08)),
      Math.max(40, Math.round(docHeight * 0.72))
    );
    canvas.add(group);
    canvas.setActiveObject(group);
    canvas.renderAll();
    syncSelectionProps();
    pushHistory();
  }

  async function handleUpdateSelectedSponsorConfig(
    patch: Partial<SponsorLayoutConfig>
  ) {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !active || !selSponsorConfig) return;

    const nextConfig: SponsorLayoutConfig = {
      ...selSponsorConfig,
      ...patch,
    };

    const nextGroup = await buildSponsorLayoutGroup(
      nextConfig,
      active.left ?? 100,
      active.top ?? 100
    );
    nextGroup.set({
      angle: active.angle ?? 0,
      scaleX: active.scaleX ?? 1,
      scaleY: active.scaleY ?? 1,
      opacity: active.opacity ?? 1,
    });

    const objs = canvas.getObjects();
    const idx = objs.indexOf(active);
    canvas.remove(active);
    canvas.add(nextGroup);
    if (idx >= 0) {
      canvas.moveObjectTo(nextGroup, idx);
    }
    canvas.setActiveObject(nextGroup);
    canvas.renderAll();
    syncSelectionProps();
    pushHistory();
  }

  async function handleSaveBrandAsset(payload: {
    name: string;
    category: BrandAsset["category"];
    value: string;
    previewUrl?: string;
    metadata?: Record<string, string>;
  }) {
    const res = await fetch("/api/branding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.asset) {
        setBrandAssets((prev) => [data.asset, ...prev]);
        setStatusMsg(`Saved "${data.asset.name}".`);
      }
    }
  }

  async function handleDeleteBrandAsset(id: string) {
    const res = await fetch(`/api/branding?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setBrandAssets((prev) => prev.filter((a) => a.id !== id));
    }
  }

  async function handleSaveSponsorPreset() {
    if (!selSponsorConfig) return;
    const title =
      presetNameInput.trim() ||
      `MAIDAN ${selSponsorConfig.hierarchyLabel} (${selSponsorConfig.count})`;
    await handleSaveBrandAsset({
      name: title,
      category: "SPONSOR_PRESET",
      value: JSON.stringify(selSponsorConfig),
      metadata: { style: selSponsorConfig.style },
    });
    setPresetNameInput("");
  }

  async function insertImageFromUrl(url: string) {
    const canvas = fabricRef.current;
    if (!canvas) return;
    try {
      const img = await fabric.FabricImage.fromURL(url, {
        crossOrigin: "anonymous",
      });
      const natW = img.width || 720;
      const targetW = Math.min(natW, Math.round(docWidth * 0.7));
      img.scaleToWidth(targetW);
      img.set({
        left: 140,
        top: 240,
        originX: "left",
        originY: "top",
        imageSmoothing: true,
      });
      canvas.add(img);
      canvas.setActiveObject(img);
      canvas.renderAll();
      syncSelectionProps();
      pushHistory();
    } catch {
      setStatusMsg("Could not load image onto canvas.");
    }
  }

  function handleDeviceImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const isSvg =
      file.type === "image/svg+xml" ||
      file.name.toLowerCase().endsWith(".svg");

    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== "string") return;
      if (isSvg) {
        const canvas = fabricRef.current;
        if (!canvas) return;
        try {
          const parsed = await fabric.loadSVGFromString(reader.result);
          const objs = parsed.objects.filter(
            (o): o is fabric.FabricObject => Boolean(o)
          );
          const svgGroup = fabric.util.groupSVGElements(objs, parsed.options);
          svgGroup.scaleToWidth(Math.min(360, docWidth * 0.35));
          svgGroup.set({
            left: 160,
            top: 160,
            originX: "left",
            originY: "top",
          });
          (svgGroup as fabric.FabricObject & { layerName?: string }).layerName =
            `Vector SVG: ${file.name}`;
          canvas.add(svgGroup);
          canvas.setActiveObject(svgGroup);
          canvas.renderAll();
          syncSelectionProps();
          pushHistory();
        } catch {
          setStatusMsg("Could not parse SVG vector file.");
        }
      } else {
        insertImageFromUrl(reader.result);
      }
    };
    if (isSvg) reader.readAsText(file);
    else reader.readAsDataURL(file);
    e.target.value = "";
  }

  function updateActiveProp(key: string, value: unknown) {
    const canvas = fabricRef.current;
    const obj = canvas?.getActiveObject();
    if (!canvas || !obj) return;
    obj.set(key as keyof fabric.FabricObject, value as never);
    canvas.renderAll();
    syncSelectionProps();
  }

  function cropImageSquare() {
    const canvas = fabricRef.current;
    const obj = canvas?.getActiveObject();
    if (!canvas || !obj || obj.type !== "image") return;
    const img = obj as fabric.FabricImage;
    const size = Math.min(img.width || 400, img.height || 400);
    img.set({
      cropX: Math.max(0, ((img.width || size) - size) / 2),
      cropY: Math.max(0, ((img.height || size) - size) / 2),
      width: size,
      height: size,
    });
    canvas.renderAll();
    pushHistory();
  }

  function toggleLockSelected() {
    const canvas = fabricRef.current;
    const obj = canvas?.getActiveObject();
    if (!canvas || !obj) return;
    const nextLocked = !(obj.lockMovementX && obj.lockMovementY);
    obj.set({
      lockMovementX: nextLocked,
      lockMovementY: nextLocked,
      lockRotation: nextLocked,
      lockScalingX: nextLocked,
      lockScalingY: nextLocked,
      hasControls: !nextLocked,
    });
    if ("editable" in obj) {
      (obj as fabric.Textbox).set("editable", !nextLocked);
    }
    setSelLocked(nextLocked);
    canvas.renderAll();
    syncLayers();
    pushHistory();
  }

  async function duplicateSelected() {
    const canvas = fabricRef.current;
    const obj = canvas?.getActiveObject();
    if (!canvas || !obj) return;
    const cloned = await obj.clone(LAYER_SERIALIZE_PROPS);
    cloned.set({
      left: (obj.left ?? 0) + 32,
      top: (obj.top ?? 0) + 32,
    });
    canvas.add(cloned);
    canvas.setActiveObject(cloned);
    canvas.renderAll();
    syncLayers();
    pushHistory();
  }

  function deleteSelected() {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !active) return;
    if (active.type === "activeselection") {
      const objs = (active as fabric.ActiveSelection).getObjects();
      canvas.discardActiveObject();
      for (const item of objs) {
        canvas.remove(item);
      }
    } else {
      canvas.remove(active);
      canvas.discardActiveObject();
    }
    canvas.renderAll();
    syncSelectionProps();
    pushHistory();
  }

  function handleSelectLayer(
    canvasIndex: number,
    modifiers: { ctrlOrMeta: boolean; shift: boolean }
  ) {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const objs = canvas.getObjects();
    const target = objs[canvasIndex];
    if (!target || target.visible === false) return;

    if (modifiers.shift && lastClickedLayerRef.current !== null) {
      const start = Math.min(lastClickedLayerRef.current, canvasIndex);
      const end = Math.max(lastClickedLayerRef.current, canvasIndex);
      const rangeObjs = objs
        .slice(start, end + 1)
        .filter((o) => o.visible !== false);
      if (rangeObjs.length > 1) {
        canvas.discardActiveObject();
        const sel = new fabric.ActiveSelection(rangeObjs, { canvas });
        canvas.setActiveObject(sel);
      } else if (rangeObjs.length === 1) {
        canvas.setActiveObject(rangeObjs[0]);
      }
    } else if (modifiers.ctrlOrMeta) {
      const current = canvas.getActiveObjects();
      const exists = current.includes(target);
      const next = exists
        ? current.filter((o) => o !== target)
        : [...current, target];
      canvas.discardActiveObject();
      if (next.length > 1) {
        const sel = new fabric.ActiveSelection(next, { canvas });
        canvas.setActiveObject(sel);
      } else if (next.length === 1) {
        canvas.setActiveObject(next[0]);
      }
      lastClickedLayerRef.current = canvasIndex;
    } else {
      canvas.setActiveObject(target);
      lastClickedLayerRef.current = canvasIndex;
    }

    canvas.renderAll();
    syncSelectionProps();
  }

  function handleReorderLayer(fromIdx: number, toIdx: number) {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const objs = canvas.getObjects();
    const obj = objs[fromIdx];
    if (!obj) return;
    const clamped = Math.max(0, Math.min(objs.length - 1, toIdx));
    canvas.moveObjectTo(obj, clamped);
    canvas.renderAll();
    syncLayers();
    pushHistory();
  }

  function handleToggleLayerVisibility(canvasIndex: number) {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const obj = canvas.getObjects()[canvasIndex];
    if (!obj) return;
    const nextVisible = obj.visible === false;
    obj.set({
      visible: nextVisible,
      selectable: nextVisible,
      evented: nextVisible,
    });
    if (!nextVisible && canvas.getActiveObjects().includes(obj)) {
      canvas.discardActiveObject();
    }
    canvas.renderAll();
    syncSelectionProps();
    pushHistory();
  }

  function handleToggleLayerLock(canvasIndex: number) {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const obj = canvas.getObjects()[canvasIndex];
    if (!obj) return;
    const nextLocked = !(obj.lockMovementX && obj.lockMovementY);
    obj.set({
      lockMovementX: nextLocked,
      lockMovementY: nextLocked,
      lockRotation: nextLocked,
      lockScalingX: nextLocked,
      lockScalingY: nextLocked,
      hasControls: !nextLocked,
    });
    if ("editable" in obj) {
      (obj as fabric.Textbox).set("editable", !nextLocked);
    }
    canvas.renderAll();
    syncSelectionProps();
    pushHistory();
  }

  function handleRenameLayer(canvasIndex: number, newName: string) {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const obj = canvas.getObjects()[canvasIndex];
    if (!obj) return;
    (obj as fabric.FabricObject & { layerName?: string }).layerName = newName;
    syncLayers();
    pushHistory();
  }

  async function handleDuplicateLayer(canvasIndex: number) {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const obj = canvas.getObjects()[canvasIndex];
    if (!obj) return;
    const cloned = await obj.clone(LAYER_SERIALIZE_PROPS);
    const baseName = getDefaultLayerName(obj, canvasIndex, docWidth, docHeight);
    (cloned as fabric.FabricObject & { layerName?: string }).layerName =
      `${baseName} Copy`;
    cloned.set({
      left: (obj.left ?? 0) + 28,
      top: (obj.top ?? 0) + 28,
    });
    canvas.add(cloned);
    canvas.setActiveObject(cloned);
    canvas.renderAll();
    syncSelectionProps();
    pushHistory();
  }

  function handleDeleteLayer(canvasIndex: number) {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const obj = canvas.getObjects()[canvasIndex];
    if (!obj) return;
    if (canvas.getActiveObjects().includes(obj)) {
      canvas.discardActiveObject();
    }
    canvas.remove(obj);
    canvas.renderAll();
    syncSelectionProps();
    pushHistory();
  }

  function handleArrangeLayer(
    canvasIndex: number,
    action: "front" | "forward" | "backward" | "back"
  ) {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const obj = canvas.getObjects()[canvasIndex];
    if (!obj) return;
    if (action === "front") canvas.bringObjectToFront(obj);
    else if (action === "forward") canvas.bringObjectForward(obj);
    else if (action === "backward") canvas.sendObjectBackwards(obj);
    else canvas.sendObjectToBack(obj);
    canvas.renderAll();
    syncLayers();
    pushHistory();
  }

  function moveLayer(direction: "forward" | "backward") {
    const canvas = fabricRef.current;
    const obj = canvas?.getActiveObject();
    if (!canvas || !obj) return;
    if (direction === "forward") canvas.bringObjectForward(obj);
    else canvas.sendObjectBackwards(obj);
    canvas.renderAll();
    syncLayers();
    pushHistory();
  }

  function alignSelected(
    mode:
      | "left"
      | "centerH"
      | "right"
      | "top"
      | "centerV"
      | "bottom"
      | "distributeH"
      | "distributeV"
  ) {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !active) return;

    if (active.type === "activeselection") {
      const sel = active as fabric.ActiveSelection;
      const objs = sel.getObjects();
      if (!objs.length) return;

      const selBox = sel.getBoundingRect();

      if (mode === "distributeH" && objs.length >= 3) {
        const sorted = [...objs].sort(
          (a, b) => a.getBoundingRect().left - b.getBoundingRect().left
        );
        const first = sorted[0].getBoundingRect();
        const last = sorted[sorted.length - 1].getBoundingRect();
        const span = last.left - first.left;
        const step = span / (sorted.length - 1);
        sorted.forEach((o, i) => {
          const b = o.getBoundingRect();
          const targetLeft = first.left + step * i;
          o.set("left", (o.left ?? 0) + (targetLeft - b.left));
          o.setCoords();
        });
      } else if (mode === "distributeV" && objs.length >= 3) {
        const sorted = [...objs].sort(
          (a, b) => a.getBoundingRect().top - b.getBoundingRect().top
        );
        const first = sorted[0].getBoundingRect();
        const last = sorted[sorted.length - 1].getBoundingRect();
        const span = last.top - first.top;
        const step = span / (sorted.length - 1);
        sorted.forEach((o, i) => {
          const b = o.getBoundingRect();
          const targetTop = first.top + step * i;
          o.set("top", (o.top ?? 0) + (targetTop - b.top));
          o.setCoords();
        });
      } else {
        for (const o of objs) {
          o.setCoords();
          const b = o.getBoundingRect();
          if (mode === "left") o.set("left", (o.left ?? 0) + (selBox.left - b.left));
          if (mode === "centerH")
            o.set(
              "left",
              (o.left ?? 0) + (selBox.left + selBox.width / 2 - (b.left + b.width / 2))
            );
          if (mode === "right")
            o.set(
              "left",
              (o.left ?? 0) + (selBox.left + selBox.width - (b.left + b.width))
            );
          if (mode === "top") o.set("top", (o.top ?? 0) + (selBox.top - b.top));
          if (mode === "centerV")
            o.set(
              "top",
              (o.top ?? 0) + (selBox.top + selBox.height / 2 - (b.top + b.height / 2))
            );
          if (mode === "bottom")
            o.set(
              "top",
              (o.top ?? 0) + (selBox.top + selBox.height - (b.top + b.height))
            );
          o.setCoords();
        }
      }
      sel.setCoords();
      canvas.requestRenderAll();
      pushHistory();
      return;
    }

    // Single object alignment relative to canvas
    active.setCoords();
    const box = active.getBoundingRect();
    let dx = 0;
    let dy = 0;
    if (mode === "left") dx = 0 - box.left;
    if (mode === "centerH") dx = docWidth / 2 - (box.left + box.width / 2);
    if (mode === "right") dx = docWidth - (box.left + box.width);
    if (mode === "top") dy = 0 - box.top;
    if (mode === "centerV") dy = docHeight / 2 - (box.top + box.height / 2);
    if (mode === "bottom") dy = docHeight - (box.top + box.height);

    active.set({
      left: (active.left ?? 0) + dx,
      top: (active.top ?? 0) + dy,
    });
    active.setCoords();
    canvas.requestRenderAll();
    syncSelectionProps();
    pushHistory();
  }

  async function handleSaveDesign() {
    const canvas = fabricRef.current;
    if (!canvas) return;
    setSaving(true);
    setStatusMsg("");
    try {
      const thumbnailUrl = canvas.toDataURL({
        format: "png",
        multiplier: 0.4,
      });
      const payload = {
        title: designTitle,
        width: docWidth,
        height: docHeight,
        aspectRatio: `${docWidth}:${docHeight}`,
        backgroundColor: transparentBg ? "transparent" : bgColor,
        fabricJson: canvas.toObject(LAYER_SERIALIZE_PROPS),
        thumbnailUrl,
      };

      const res = await fetch(
        designId ? `/api/designs/${designId}` : "/api/designs",
        {
          method: designId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.error || "Failed to save design.");
        return;
      }
      if (!designId && data.design?.id) {
        setDesignId(data.design.id);
        router.replace(`/studio/editor?designId=${data.design.id}`);
      }
      setStatusMsg(`Saved "${designTitle}" to Supabase.`);
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveAsTemplate() {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const previewUrl = canvas.toDataURL({ format: "png", multiplier: 0.4 });
    const res = await fetch("/api/templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: designTitle,
        category: "MATCHDAY",
        aspectRatio: `${docWidth}:${docHeight}`,
        width: docWidth,
        height: docHeight,
        fabricJson: canvas.toObject(LAYER_SERIALIZE_PROPS),
        previewUrl,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setTemplates((prev) => [data.template, ...prev]);
      setStatusMsg(`Saved "${designTitle}" as a shared club template.`);
    }
  }

  function getTargetExportDimensions(): { w: number; h: number } {
    switch (exportPreset) {
      case "IG_PORTRAIT":
        return { w: 1080, h: 1350 };
      case "IG_SQUARE":
        return { w: 1080, h: 1080 };
      case "IG_STORY":
        return { w: 1080, h: 1920 };
      case "FHD":
        return { w: 1920, h: 1080 };
      case "CUSTOM":
        return {
          w: Math.max(100, Math.min(4096, exportCustomW || docWidth)),
          h: Math.max(100, Math.min(4096, exportCustomH || docHeight)),
        };
      case "DOC":
      default:
        return { w: docWidth, h: docHeight };
    }
  }

  function renderExactExportDataUrl(
    format: "png" | "jpeg",
    transparent: boolean,
    targetW: number,
    targetH: number
  ): string | null {
    const canvas = fabricRef.current;
    if (!canvas) return null;

    const prevBg = canvas.backgroundColor;
    const prevRetina = canvas.enableRetinaScaling;

    try {
      if (transparent && format === "png") {
        canvas.backgroundColor = "";
      } else if (format === "jpeg" && !canvas.backgroundColor) {
        canvas.backgroundColor = "#0B0B0E";
      }

      // Reset viewportTransform to 1:1 logical document coordinates so export
      // never suffers from screen zoom rounding or CSS preview scaling.
      canvas.enableRetinaScaling = false;
      canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
      canvas.setDimensions({ width: docWidth, height: docHeight });
      canvas.renderAll();

      const multiplier = Math.max(targetW / docWidth, targetH / docHeight);
      return canvas.toDataURL({
        format,
        quality: format === "jpeg" ? exportJpegQuality / 100 : 1,
        multiplier,
      });
    } finally {
      canvas.enableRetinaScaling = prevRetina;
      canvas.backgroundColor = prevBg;
      applyCanvasSizeAndZoom(docWidth, docHeight, zoom);
    }
  }

  function exportLocal(format: "png" | "jpeg", transparent = false) {
    const { w, h } = getTargetExportDimensions();
    const dataUrl = renderExactExportDataUrl(format, transparent, w, h);
    if (!dataUrl) return;

    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `${designTitle.replace(/[^a-z0-9-_]/gi, "_")}_${w}x${h}.${
      format === "jpeg" ? "jpg" : "png"
    }`;
    a.click();
    setShowExportMenu(false);
    setStatusMsg(`Exported ${w}×${h} ${format.toUpperCase()}.`);
  }

  function exportAsPdf() {
    const { w, h } = getTargetExportDimensions();
    const dataUrl = renderExactExportDataUrl("png", false, w, h);
    if (!dataUrl) return;

    const win = window.open("", "_blank");
    if (!win) {
      setStatusMsg("Please allow pop-ups to export high-resolution PDF.");
      return;
    }
    win.document.write(
      `<!doctype html><html><head><title>${designTitle}</title><style>@page{margin:0;size:${w}px ${h}px;}body{margin:0;background:#000;display:flex;align-items:center;justify-content:center;}img{width:100%;height:auto;display:block;}</style></head><body><img src="${dataUrl}" onload="window.print()" /></body></html>`
    );
    win.document.close();
    setShowExportMenu(false);
  }

  async function exportToClubDrive() {
    if (!fabricRef.current) return;
    setExporting(true);
    setShowExportMenu(false);
    setStatusMsg("");
    try {
      const { w, h } = getTargetExportDimensions();
      const dataUrl = renderExactExportDataUrl("png", false, w, h);
      if (!dataUrl) return;
      const res = await fetch("/api/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: designTitle,
          description: `Exported from MAIDAN Creative Studio (${w}x${h})`,
          type: "DESIGN",
          dataUrl,
          tags: ["studio", "design", "maidan"],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.error || "Drive export failed.");
        return;
      }
      setStatusMsg(`Exported "${designTitle}" to Google Drive & Media Library!`);
      await refreshSession();
    } finally {
      setExporting(false);
    }
  }

  const filteredTemplates = templates.filter((t) =>
    t.name.toLowerCase().includes(templateSearch.trim().toLowerCase())
  );

  return (
    <div className="flex flex-col h-[calc(100dvh-4rem)] lg:h-[calc(100vh-5rem)] -m-4 sm:-m-6 lg:-m-8 bg-[#09090B] overflow-x-hidden">
      {/* Top Editor Toolbar */}
      <header className="h-14 shrink-0 border-b border-zinc-800 bg-[#0D0D11] px-2.5 sm:px-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/studio"
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
            title="Back to Studio Dashboard"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <Input
            value={designTitle}
            onChange={(e) => setDesignTitle(e.target.value)}
            className="h-8 w-44 sm:w-64 text-xs font-semibold bg-[#131318]"
          />
          <Badge variant="muted" className="hidden md:inline-flex">
            {docWidth} × {docHeight}
          </Badge>
        </div>

        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="sm" onClick={handleUndo} title="Undo">
            <Undo2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={handleRedo} title="Redo">
            <Redo2 className="h-4 w-4" />
          </Button>

          <div className="hidden sm:flex items-center gap-1 mx-2 rounded-lg border border-zinc-800 bg-[#131318] px-2 py-1 text-xs">
            <button
              type="button"
              onClick={() => changeZoom(zoom - 0.1)}
              className="text-zinc-400 hover:text-white cursor-pointer"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="w-11 text-center font-mono text-[11px]">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => changeZoom(zoom + 0.1)}
              className="text-zinc-400 hover:text-white cursor-pointer"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowViewMenu((v) => !v)}
              title="View: Guides, Grid, Rulers & Safe Margins"
            >
              <Eye className="h-3.5 w-3.5 text-[#FF5A1F]" />
              <span className="hidden sm:inline">View</span>
            </Button>
            {showViewMenu && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl border border-zinc-800 bg-[#131318] p-3 shadow-2xl z-50 space-y-2.5 text-xs">
                <label className="flex items-center justify-between text-zinc-200 cursor-pointer">
                  <span>Smart Guides & Snap</span>
                  <input
                    type="checkbox"
                    checked={snapToGuides}
                    onChange={(e) => setSnapToGuides(e.target.checked)}
                    className="accent-[#FF5A1F]"
                  />
                </label>

                <div className="border-t border-zinc-800 pt-2 space-y-2">
                  <label className="flex items-center justify-between text-zinc-200 cursor-pointer">
                    <span>Show Grid</span>
                    <input
                      type="checkbox"
                      checked={showGrid}
                      onChange={(e) => setShowGrid(e.target.checked)}
                      className="accent-[#FF5A1F]"
                    />
                  </label>
                  <label className="flex items-center justify-between text-zinc-300 cursor-pointer">
                    <span>Snap to Grid</span>
                    <input
                      type="checkbox"
                      checked={snapToGrid}
                      onChange={(e) => setSnapToGrid(e.target.checked)}
                      className="accent-[#FF5A1F]"
                    />
                  </label>
                  <div className="flex items-center justify-between text-zinc-400">
                    <span>Grid Spacing</span>
                    <Select
                      value={gridSize}
                      onChange={(e) => setGridSize(Number(e.target.value))}
                      className="h-7 w-20 text-[11px]"
                    >
                      <option value={20}>20 px</option>
                      <option value={40}>40 px</option>
                      <option value={60}>60 px</option>
                      <option value={80}>80 px</option>
                      <option value={100}>100 px</option>
                    </Select>
                  </div>
                </div>

                <div className="border-t border-zinc-800 pt-2 space-y-2">
                  <label className="flex items-center justify-between text-zinc-200 cursor-pointer">
                    <span>Show Rulers</span>
                    <input
                      type="checkbox"
                      checked={showRulers}
                      onChange={(e) => setShowRulers(e.target.checked)}
                      className="accent-[#FF5A1F]"
                    />
                  </label>
                  {customGuides.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full text-[11px]"
                      onClick={() => setCustomGuides([])}
                    >
                      Clear Custom Guides ({customGuides.length})
                    </Button>
                  )}
                </div>

                <div className="border-t border-zinc-800 pt-2 space-y-2">
                  <label className="flex items-center justify-between text-zinc-200 cursor-pointer">
                    <span>Safe Margins</span>
                    <input
                      type="checkbox"
                      checked={showSafeMargins}
                      onChange={(e) => setShowSafeMargins(e.target.checked)}
                      className="accent-[#FF5A1F]"
                    />
                  </label>
                  {showSafeMargins && (
                    <div className="flex items-center justify-between text-zinc-400">
                      <span>Margin</span>
                      <Select
                        value={safeMarginSize}
                        onChange={(e) =>
                          setSafeMarginSize(Number(e.target.value))
                        }
                        className="h-7 w-20 text-[11px]"
                      >
                        <option value={40}>40 px</option>
                        <option value={60}>60 px</option>
                        <option value={80}>80 px</option>
                        <option value={100}>100 px</option>
                        <option value={120}>120 px</option>
                      </Select>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleSaveDesign}
            disabled={saving}
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save"}
          </Button>

          {canManageTemplatesAndBranding(user.role) && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleSaveAsTemplate}
              className="hidden lg:inline-flex"
            >
              <LayoutTemplate className="h-3.5 w-3.5" />
              Save Template
            </Button>
          )}

          <div className="relative">
            <Button
              size="sm"
              onClick={() => setShowExportMenu((v) => !v)}
              disabled={exporting}
            >
              <Download className="h-3.5 w-3.5" />
              {exporting ? "Exporting..." : "Export"}
            </Button>
            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl border border-zinc-800 bg-[#131318] p-3 shadow-2xl z-50 space-y-2.5 text-xs">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">
                    Output Dimensions
                  </label>
                  <Select
                    value={exportPreset}
                    onChange={(e) =>
                      setExportPreset(e.target.value as typeof exportPreset)
                    }
                    className="h-8 text-xs"
                  >
                    <option value="DOC">
                      Current ({docWidth} × {docHeight})
                    </option>
                    <option value="IG_PORTRAIT">
                      Instagram Portrait (1080 × 1350)
                    </option>
                    <option value="IG_SQUARE">
                      Instagram Square (1080 × 1080)
                    </option>
                    <option value="IG_STORY">
                      Instagram Story / Reel (1080 × 1920)
                    </option>
                    <option value="FHD">Full HD Landscape (1920 × 1080)</option>
                    <option value="CUSTOM">Custom Dimensions</option>
                  </Select>
                </div>

                {exportPreset === "CUSTOM" && (
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      type="number"
                      min={100}
                      max={4096}
                      value={exportCustomW}
                      onChange={(e) =>
                        setExportCustomW(Number(e.target.value) || 1080)
                      }
                      className="h-7 text-xs"
                      placeholder="Width"
                    />
                    <Input
                      type="number"
                      min={100}
                      max={4096}
                      value={exportCustomH}
                      onChange={(e) =>
                        setExportCustomH(Number(e.target.value) || 1350)
                      }
                      className="h-7 text-xs"
                      placeholder="Height"
                    />
                  </div>
                )}

                <div>
                  <div className="flex justify-between text-[10px] text-zinc-400 mb-1">
                    <span>JPEG Quality</span>
                    <span>{exportJpegQuality}%</span>
                  </div>
                  <input
                    type="range"
                    min={60}
                    max={100}
                    value={exportJpegQuality}
                    onChange={(e) =>
                      setExportJpegQuality(Number(e.target.value))
                    }
                    className="w-full accent-[#FF5A1F]"
                  />
                </div>

                <div className="border-t border-zinc-800 pt-1.5 space-y-1">
                  <button
                    type="button"
                    onClick={() => exportLocal("png", false)}
                    className="w-full text-left rounded-lg px-3 py-1.5 hover:bg-zinc-800 text-zinc-200 cursor-pointer"
                  >
                    Download PNG (Lossless)
                  </button>
                  <button
                    type="button"
                    onClick={() => exportLocal("png", true)}
                    className="w-full text-left rounded-lg px-3 py-1.5 hover:bg-zinc-800 text-zinc-200 cursor-pointer"
                  >
                    Download Transparent PNG
                  </button>
                  <button
                    type="button"
                    onClick={() => exportLocal("jpeg", false)}
                    className="w-full text-left rounded-lg px-3 py-1.5 hover:bg-zinc-800 text-zinc-200 cursor-pointer"
                  >
                    Download JPEG ({exportJpegQuality}%)
                  </button>
                  <button
                    type="button"
                    onClick={exportAsPdf}
                    className="w-full text-left rounded-lg px-3 py-1.5 hover:bg-zinc-800 text-zinc-200 cursor-pointer"
                  >
                    Export High-Res PDF
                  </button>
                </div>

                <div className="border-t border-zinc-800 pt-1.5">
                  <button
                    type="button"
                    onClick={exportToClubDrive}
                    className="w-full text-left rounded-lg px-3 py-1.5 hover:bg-[#FF5A1F]/15 text-[#FF7A47] font-semibold flex items-center gap-2 cursor-pointer"
                  >
                    <UploadCloud className="h-3.5 w-3.5" />
                    Export to Google Drive
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {statusMsg && (
        <div className="bg-[#FF5A1F]/15 border-b border-[#FF5A1F]/30 px-4 py-1.5 text-xs text-zinc-100 flex items-center justify-between">
          <span>{statusMsg}</span>
          <button
            onClick={() => setStatusMsg("")}
            className="text-zinc-400 hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 3-Column Studio Workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left Navigation Rail + Panel (Desktop) */}
        <aside className="hidden lg:flex w-72 shrink-0 border-r border-zinc-800 bg-[#0D0D11]">
          <div className="w-16 shrink-0 border-r border-zinc-800/80 py-3 flex flex-col items-center gap-2">
            {(
              [
                { id: "templates", label: "Templates", icon: LayoutTemplate },
                { id: "elements", label: "Elements", icon: Shapes },
                { id: "media", label: "Library", icon: ImagePlus },
                { id: "uploads", label: "Upload", icon: Upload },
                { id: "layers", label: "Layers", icon: Layers },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = leftTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLeftTab(tab.id)}
                  className={`w-12 py-2 rounded-xl flex flex-col items-center gap-1 text-[10px] font-semibold cursor-pointer ${
                    active
                      ? "bg-[#FF5A1F]/15 text-[#FF7A47]"
                      : "text-zinc-500 hover:text-zinc-200"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {leftTab === "templates" && (
              <>
                <Input
                  placeholder="Search templates..."
                  value={templateSearch}
                  onChange={(e) => setTemplateSearch(e.target.value)}
                  className="h-8 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  {filteredTemplates.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => loadTemplate(tpl)}
                      className="rounded-xl border border-zinc-800 bg-[#131318] overflow-hidden text-left hover:border-[#FF5A1F] cursor-pointer"
                    >
                      <div className="w-full aspect-[4/5] bg-zinc-950 overflow-hidden">
                        <TemplateThumbnail template={tpl} />
                      </div>
                      <p className="p-1.5 text-[10px] font-semibold text-zinc-200 truncate">
                        {tpl.name}
                      </p>
                    </button>
                  ))}
                </div>
              </>
            )}

            {leftTab === "elements" && (
              <ElementsPanel
                brandAssets={brandAssets}
                canManageBranding={canManageTemplatesAndBranding(user.role)}
                onAddTextPreset={addTextPreset}
                onAddShape={addShape}
                onAddBrandingKind={handleAddBrandingKind}
                onInsertBrandAssetImage={handleInsertBrandAssetImage}
                onInsertSponsorLayout={handleInsertSponsorLayout}
                onSaveBrandAsset={handleSaveBrandAsset}
                onDeleteBrandAsset={handleDeleteBrandAsset}
              />
            )}

            {leftTab === "media" && (
              <div className="space-y-2">
                <p className="text-[10px] font-bold uppercase text-zinc-500">
                  MAIDAN Media Library Photos
                </p>
                {libraryPhotos.length === 0 ? (
                  <p className="text-xs text-zinc-500">
                    No photos in Media Library yet.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {libraryPhotos.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => insertImageFromUrl(m.previewUrl)}
                        className="aspect-square rounded-lg overflow-hidden border border-zinc-800 hover:border-[#FF5A1F] cursor-pointer"
                      >
                        <img
                          src={m.thumbnailUrl}
                          alt={m.title}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {leftTab === "uploads" && (
              <div className="space-y-3">
                <p className="text-[10px] font-bold uppercase text-zinc-500">
                  Upload From Device
                </p>
                <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-700 bg-[#131318] p-6 text-center hover:border-[#FF5A1F] cursor-pointer">
                  <Upload className="h-6 w-6 text-[#FF5A1F] mb-2" />
                  <span className="text-xs font-semibold text-white">
                    Choose Image
                  </span>
                  <span className="text-[10px] text-zinc-500 mt-1">
                    PNG, JPG, WebP
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleDeviceImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            )}

            {leftTab === "layers" && (
              <LayersPanel
                layers={layers}
                onSelectLayer={handleSelectLayer}
                onReorderLayer={handleReorderLayer}
                onToggleVisibility={handleToggleLayerVisibility}
                onToggleLock={handleToggleLayerLock}
                onRenameLayer={handleRenameLayer}
                onDuplicateLayer={handleDuplicateLayer}
                onDeleteLayer={handleDeleteLayer}
                onDeleteSelected={deleteSelected}
                onArrangeLayer={handleArrangeLayer}
              />
            )}
          </div>
        </aside>

        {/* Central Canvas Area */}
        <main className="flex-1 overflow-auto bg-[#070709] flex p-3 sm:p-6 lg:p-8 touch-pan-x touch-pan-y">
          <div className="m-auto flex flex-col">
            {showRulers && (
              <div className="flex">
                <div className="w-5 h-5 bg-[#121217] border-b border-r border-zinc-700/80 shrink-0" />
                <HorizontalRuler
                  docWidth={docWidth}
                  zoom={zoom}
                  onAddGuide={(axis, pos) =>
                    setCustomGuides((prev) => [
                      ...prev,
                      { id: `g-${Date.now()}`, axis, position: pos },
                    ])
                  }
                />
              </div>
            )}

            <div className="flex">
              {showRulers && (
                <VerticalRuler
                  docHeight={docHeight}
                  zoom={zoom}
                  onAddGuide={(axis, pos) =>
                    setCustomGuides((prev) => [
                      ...prev,
                      { id: `g-${Date.now()}`, axis, position: pos },
                    ])
                  }
                />
              )}

              <div
                className="relative shadow-[0_25px_80px_rgba(0,0,0,0.85)] border border-zinc-700/80"
                style={
                  transparentBg
                    ? {
                        backgroundImage:
                          "linear-gradient(45deg, #1a1a1f 25%, transparent 25%), linear-gradient(-45deg, #1a1a1f 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1a1a1f 75%), linear-gradient(-45deg, transparent 75%, #1a1a1f 75%)",
                        backgroundSize: "20px 20px",
                        backgroundPosition:
                          "0 0, 0 10px, 10px -10px, -10px 0px",
                      }
                    : undefined
                }
              >
                <canvas ref={canvasElRef} />
                <EditorOverlaySvg
                  docWidth={docWidth}
                  docHeight={docHeight}
                  zoom={zoom}
                  showGrid={showGrid}
                  gridSize={gridSize}
                  showSafeMargins={showSafeMargins}
                  safeMarginSize={safeMarginSize}
                  activeGuides={activeGuides}
                  customGuides={customGuides}
                  onMoveCustomGuide={(id, pos) =>
                    setCustomGuides((prev) =>
                      prev.map((g) =>
                        g.id === id ? { ...g, position: pos } : g
                      )
                    )
                  }
                  onRemoveCustomGuide={(id) =>
                    setCustomGuides((prev) => prev.filter((g) => g.id !== id))
                  }
                />
              </div>
            </div>
          </div>
        </main>

        {/* Right Properties Inspector (Desktop) */}
        <aside className="hidden lg:block w-72 shrink-0 border-l border-zinc-800 bg-[#0D0D11] overflow-y-auto p-4 space-y-5">
          {!hasSelection ? (
            <div className="space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Canvas Settings
              </p>
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1.5">
                  Canvas Background
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {COLOR_SWATCHES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => updateBackground(c, false)}
                      className="h-6 w-6 rounded-full border border-zinc-700 cursor-pointer"
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
                <label className="flex items-center gap-2 text-xs text-zinc-300 mt-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={transparentBg}
                    onChange={(e) =>
                      updateBackground(bgColor, e.target.checked)
                    }
                    className="accent-[#FF5A1F]"
                  />
                  Transparent Background (PNG)
                </label>
              </div>

              <div className="pt-3 border-t border-zinc-800 space-y-2 text-xs">
                <span className="block text-[11px] text-zinc-500">
                  Dimension Presets
                </span>
                {[
                  { label: "Instagram Square (1080×1080)", w: 1080, h: 1080 },
                  { label: "Instagram Portrait (1080×1350)", w: 1080, h: 1350 },
                  { label: "Story / Reel (1080×1920)", w: 1080, h: 1920 },
                ].map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      const z = p.h > 1500 ? 0.32 : 0.42;
                      setDocWidth(p.w);
                      setDocHeight(p.h);
                      setZoom(z);
                      applyCanvasSizeAndZoom(p.w, p.h, z);
                    }}
                    className="w-full text-left rounded-lg border border-zinc-800 bg-[#131318] px-3 py-2 text-zinc-300 hover:border-[#FF5A1F] cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  Element Properties
                </p>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={toggleLockSelected}
                    className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white cursor-pointer"
                    title={selLocked ? "Unlock" : "Lock"}
                  >
                    {selLocked ? (
                      <Lock className="h-3.5 w-3.5 text-[#FF5A1F]" />
                    ) : (
                      <Unlock className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={duplicateSelected}
                    className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white cursor-pointer"
                    title="Duplicate"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={deleteSelected}
                    className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-950/60 hover:text-red-400 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {selIsText && (
                <div className="space-y-3 pb-3 border-b border-zinc-800">
                  <textarea
                    rows={3}
                    value={selText}
                    onChange={(e) => {
                      setSelText(e.target.value);
                      updateActiveProp("text", e.target.value);
                    }}
                    className="w-full rounded-xl border border-zinc-800 bg-[#0B0B0E] p-2.5 text-xs text-white focus:border-[#FF5A1F] focus:outline-none"
                  />

                  <Select
                    value={selFontFamily}
                    onChange={(e) => {
                      setSelFontFamily(e.target.value);
                      updateActiveProp("fontFamily", e.target.value);
                    }}
                    className="h-8 text-xs"
                  >
                    <option value="Barlow Condensed, sans-serif">
                      Barlow Condensed
                    </option>
                    <option value="Inter, sans-serif">Inter</option>
                    <option value="Georgia, serif">Georgia</option>
                    <option value="Courier New, monospace">Courier New</option>
                  </Select>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-zinc-500 mb-1">
                        Size
                      </label>
                      <Input
                        type="number"
                        min={10}
                        max={320}
                        value={selFontSize}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          setSelFontSize(v);
                          updateActiveProp("fontSize", v);
                        }}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-zinc-500 mb-1">
                        Line Height
                      </label>
                      <Input
                        type="number"
                        step={0.05}
                        min={0.7}
                        max={2.5}
                        value={selLineHeight}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          setSelLineHeight(v);
                          updateActiveProp("lineHeight", v);
                        }}
                        className="h-8 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-zinc-500 mb-1">
                      Letter Spacing ({selCharSpacing})
                    </label>
                    <input
                      type="range"
                      min={-100}
                      max={400}
                      step={10}
                      value={selCharSpacing}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        setSelCharSpacing(v);
                        updateActiveProp("charSpacing", v);
                      }}
                      className="w-full accent-[#FF5A1F]"
                    />
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      variant={selFontWeight === "bold" ? "primary" : "secondary"}
                      size="sm"
                      onClick={() => {
                        const next =
                          selFontWeight === "bold" ? "normal" : "bold";
                        setSelFontWeight(next);
                        updateActiveProp("fontWeight", next);
                      }}
                    >
                      <Bold className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant={selFontStyle === "italic" ? "primary" : "secondary"}
                      size="sm"
                      onClick={() => {
                        const next =
                          selFontStyle === "italic" ? "normal" : "italic";
                        setSelFontStyle(next);
                        updateActiveProp("fontStyle", next);
                      }}
                    >
                      <Italic className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant={selTextAlign === "left" ? "primary" : "secondary"}
                      size="sm"
                      onClick={() => {
                        setSelTextAlign("left");
                        updateActiveProp("textAlign", "left");
                      }}
                    >
                      <AlignLeft className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant={selTextAlign === "center" ? "primary" : "secondary"}
                      size="sm"
                      onClick={() => {
                        setSelTextAlign("center");
                        updateActiveProp("textAlign", "center");
                      }}
                    >
                      <AlignCenter className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant={selTextAlign === "right" ? "primary" : "secondary"}
                      size="sm"
                      onClick={() => {
                        setSelTextAlign("right");
                        updateActiveProp("textAlign", "right");
                      }}
                    >
                      <AlignRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              )}

              {selSponsorConfig && (
                <div className="pb-3 border-b border-zinc-800 space-y-2.5">
                  <p className="text-[10px] font-bold uppercase text-[#FF7A47]">
                    Sponsor Arrangement
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-zinc-500 mb-1">
                        Sponsors
                      </label>
                      <Input
                        type="number"
                        min={1}
                        max={6}
                        value={selSponsorConfig.count}
                        onChange={(e) =>
                          handleUpdateSelectedSponsorConfig({
                            count: Math.min(
                              6,
                              Math.max(1, Number(e.target.value) || 1)
                            ),
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-zinc-500 mb-1">
                        Style
                      </label>
                      <Select
                        value={selSponsorConfig.style}
                        onChange={(e) => {
                          const st = e.target.value as SponsorStyleId;
                          const preset = SPONSOR_STYLE_PRESETS[st];
                          handleUpdateSelectedSponsorConfig({
                            style: st,
                            bgColor: preset.bgColor,
                            borderColor: preset.borderColor,
                            textColor: preset.textColor,
                          });
                        }}
                      >
                        {(
                          Object.keys(SPONSOR_STYLE_PRESETS) as SponsorStyleId[]
                        ).map((id) => (
                          <option key={id} value={id}>
                            {SPONSOR_STYLE_PRESETS[id].label}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-zinc-500 mb-1">
                        Arrangement
                      </label>
                      <Select
                        value={selSponsorConfig.arrangement}
                        onChange={(e) =>
                          handleUpdateSelectedSponsorConfig({
                            arrangement: e.target.value as SponsorLayoutConfig["arrangement"],
                          })
                        }
                      >
                        <option value="horizontal">Horizontal</option>
                        <option value="vertical">Vertical</option>
                        <option value="grid_2x2">2×2 Grid</option>
                        <option value="grid_3x2">3×2 Grid</option>
                        <option value="side_by_side_single">
                          Single Side-by-Side
                        </option>
                      </Select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-zinc-500 mb-1">
                        Hierarchy Label
                      </label>
                      <Select
                        value={selSponsorConfig.hierarchyLabel}
                        onChange={(e) =>
                          handleUpdateSelectedSponsorConfig({
                            hierarchyLabel: e.target.value as SponsorHierarchy,
                          })
                        }
                      >
                        {SPONSOR_HIERARCHIES.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-zinc-500 mb-1">
                        Logo Size ({selSponsorConfig.logoSize}px)
                      </label>
                      <input
                        type="range"
                        min={60}
                        max={200}
                        value={selSponsorConfig.logoSize}
                        onChange={(e) =>
                          handleUpdateSelectedSponsorConfig({
                            logoSize: Number(e.target.value),
                          })
                        }
                        className="w-full accent-[#FF5A1F]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-zinc-500 mb-1">
                        Spacing ({selSponsorConfig.spacing}px)
                      </label>
                      <input
                        type="range"
                        min={6}
                        max={48}
                        value={selSponsorConfig.spacing}
                        onChange={(e) =>
                          handleUpdateSelectedSponsorConfig({
                            spacing: Number(e.target.value),
                          })
                        }
                        className="w-full accent-[#FF5A1F]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-zinc-500 mb-1">
                        Padding ({selSponsorConfig.padding}px)
                      </label>
                      <input
                        type="range"
                        min={8}
                        max={48}
                        value={selSponsorConfig.padding}
                        onChange={(e) =>
                          handleUpdateSelectedSponsorConfig({
                            padding: Number(e.target.value),
                          })
                        }
                        className="w-full accent-[#FF5A1F]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-zinc-500 mb-1">
                        Radius ({selSponsorConfig.cornerRadius}px)
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={32}
                        value={selSponsorConfig.cornerRadius}
                        onChange={(e) =>
                          handleUpdateSelectedSponsorConfig({
                            cornerRadius: Number(e.target.value),
                          })
                        }
                        className="w-full accent-[#FF5A1F]"
                      />
                    </div>
                  </div>

                  {/* Individual Slot Name & Logo Replacement */}
                  <div className="space-y-1.5 pt-1">
                    <label className="block text-[10px] font-bold uppercase text-zinc-500">
                      Sponsor Slots (Individual Replace)
                    </label>
                    {Array.from({ length: selSponsorConfig.count }).map(
                      (_, idx) => {
                        const slot = selSponsorConfig.slots[idx] || {
                          id: `slot-${idx + 1}`,
                          name: `Sponsor ${idx + 1}`,
                        };
                        return (
                          <div
                            key={slot.id}
                            className="flex items-center gap-1.5"
                          >
                            <Input
                              value={slot.name}
                              onChange={(e) => {
                                const nextSlots = Array.from(
                                  { length: selSponsorConfig.count },
                                  (__, j) =>
                                    selSponsorConfig.slots[j] || {
                                      id: `slot-${j + 1}`,
                                      name: `Sponsor ${j + 1}`,
                                    }
                                );
                                nextSlots[idx] = {
                                  ...slot,
                                  name: e.target.value,
                                };
                                handleUpdateSelectedSponsorConfig({
                                  slots: nextSlots,
                                });
                              }}
                              className="text-xs h-7"
                            />
                            <label
                              title="Replace this sponsor logo"
                              className="h-7 px-2 rounded-md border border-zinc-700 bg-zinc-900 flex items-center justify-center text-[10px] text-zinc-300 hover:border-[#FF5A1F] cursor-pointer shrink-0"
                            >
                              Logo
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  const reader = new FileReader();
                                  reader.onload = () => {
                                    if (typeof reader.result !== "string") return;
                                    const nextSlots = Array.from(
                                      { length: selSponsorConfig.count },
                                      (__, j) =>
                                        selSponsorConfig.slots[j] || {
                                          id: `slot-${j + 1}`,
                                          name: `Sponsor ${j + 1}`,
                                        }
                                    );
                                    nextSlots[idx] = {
                                      ...slot,
                                      logoUrl: reader.result,
                                    };
                                    handleUpdateSelectedSponsorConfig({
                                      slots: nextSlots,
                                    });
                                  };
                                  reader.readAsDataURL(file);
                                  e.target.value = "";
                                }}
                                className="hidden"
                              />
                            </label>
                          </div>
                        );
                      }
                    )}
                  </div>

                  {canManageTemplatesAndBranding(user.role) && (
                    <div className="flex gap-1.5 pt-1">
                      <Input
                        value={presetNameInput}
                        onChange={(e) => setPresetNameInput(e.target.value)}
                        placeholder="Preset name..."
                        className="h-7 text-xs"
                      />
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={handleSaveSponsorPreset}
                        className="shrink-0 h-7 text-[10px]"
                      >
                        Save Preset
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {selIsImage && (
                <div className="pb-3 border-b border-zinc-800 space-y-2.5">
                  {selImageMeta && (
                    <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 space-y-1.5 text-[11px]">
                      <div className="flex justify-between text-zinc-400">
                        <span>Original</span>
                        <span className="font-semibold text-white">
                          {selImageMeta.naturalW} × {selImageMeta.naturalH} px
                        </span>
                      </div>
                      <div className="flex justify-between text-zinc-400">
                        <span>Displayed</span>
                        <span className="font-semibold text-white">
                          {selImageMeta.displayW} × {selImageMeta.displayH} px
                        </span>
                      </div>
                      {(selImageMeta.displayW > selImageMeta.naturalW * 1.1 ||
                        selImageMeta.displayH > selImageMeta.naturalH * 1.1) && (
                        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-2 text-[10px] text-amber-200">
                          Low-resolution image: this image may appear blurry at the selected export size.
                        </div>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-1.5">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        const canvas = fabricRef.current;
                        const obj = canvas?.getActiveObject() as
                          | fabric.FabricImage
                          | undefined;
                        if (!canvas || !obj) return;
                        const scale = Math.min(
                          docWidth / (obj.width || docWidth),
                          docHeight / (obj.height || docHeight)
                        );
                        obj.set({
                          scaleX: scale,
                          scaleY: scale,
                          left: Math.round(
                            (docWidth - (obj.width || 0) * scale) / 2
                          ),
                          top: Math.round(
                            (docHeight - (obj.height || 0) * scale) / 2
                          ),
                        });
                        canvas.renderAll();
                        syncSelectionProps();
                        pushHistory();
                      }}
                    >
                      Fit Canvas
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        const canvas = fabricRef.current;
                        const obj = canvas?.getActiveObject() as
                          | fabric.FabricImage
                          | undefined;
                        if (!canvas || !obj) return;
                        const scale = Math.max(
                          docWidth / (obj.width || docWidth),
                          docHeight / (obj.height || docHeight)
                        );
                        obj.set({
                          scaleX: scale,
                          scaleY: scale,
                          left: Math.round(
                            (docWidth - (obj.width || 0) * scale) / 2
                          ),
                          top: Math.round(
                            (docHeight - (obj.height || 0) * scale) / 2
                          ),
                        });
                        canvas.renderAll();
                        syncSelectionProps();
                        pushHistory();
                      }}
                    >
                      Fill Canvas
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const canvas = fabricRef.current;
                        const obj = canvas?.getActiveObject() as
                          | fabric.FabricImage
                          | undefined;
                        if (!canvas || !obj) return;
                        obj.set({ scaleX: 1, scaleY: 1, cropX: 0, cropY: 0 });
                        canvas.renderAll();
                        syncSelectionProps();
                        pushHistory();
                      }}
                    >
                      Reset 1:1
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={cropImageSquare}
                    >
                      <Crop className="h-3.5 w-3.5 text-[#FF5A1F]" />
                      Crop 1:1
                    </Button>
                  </div>

                  {selImageMeta && (
                    <div className="grid grid-cols-2 gap-1.5">
                      <div>
                        <label className="block text-[9px] text-zinc-500 mb-0.5">
                          Width (px)
                        </label>
                        <Input
                          type="number"
                          min={20}
                          max={4096}
                          value={selImageMeta.displayW}
                          onChange={(e) => {
                            const canvas = fabricRef.current;
                            const obj = canvas?.getActiveObject() as
                              | fabric.FabricImage
                              | undefined;
                            const nextW = Math.max(20, Number(e.target.value) || 20);
                            if (!canvas || !obj || !obj.width) return;
                            const sx = nextW / obj.width;
                            obj.set("scaleX", sx);
                            if (selImageMeta.maintainAspect) {
                              obj.set("scaleY", sx);
                            }
                            canvas.renderAll();
                            syncSelectionProps();
                            pushHistory();
                          }}
                          className="h-7 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] text-zinc-500 mb-0.5">
                          Height (px)
                        </label>
                        <Input
                          type="number"
                          min={20}
                          max={4096}
                          value={selImageMeta.displayH}
                          onChange={(e) => {
                            const canvas = fabricRef.current;
                            const obj = canvas?.getActiveObject() as
                              | fabric.FabricImage
                              | undefined;
                            const nextH = Math.max(20, Number(e.target.value) || 20);
                            if (!canvas || !obj || !obj.height) return;
                            const sy = nextH / obj.height;
                            obj.set("scaleY", sy);
                            if (selImageMeta.maintainAspect) {
                              obj.set("scaleX", sy);
                            }
                            canvas.renderAll();
                            syncSelectionProps();
                            pushHistory();
                          }}
                          className="h-7 text-xs"
                        />
                      </div>
                      <label className="col-span-2 flex items-center justify-between text-[11px] text-zinc-300 cursor-pointer pt-0.5">
                        <span>Maintain Aspect Ratio</span>
                        <input
                          type="checkbox"
                          checked={selImageMeta.maintainAspect}
                          onChange={(e) =>
                            setSelImageMeta((prev) =>
                              prev
                                ? { ...prev, maintainAspect: e.target.checked }
                                : null
                            )
                          }
                          className="accent-[#FF5A1F]"
                        />
                      </label>
                    </div>
                  )}

                  <label className="w-full inline-flex items-center justify-center gap-2 h-8 px-3 text-xs rounded-lg bg-zinc-800 text-zinc-100 hover:bg-zinc-700 border border-zinc-700/80 cursor-pointer">
                    <ImagePlus className="h-3.5 w-3.5 text-[#FF5A1F]" />
                    Replace Photo (Device)
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = async () => {
                          const canvas = fabricRef.current;
                          const obj = canvas?.getActiveObject();
                          if (
                            typeof reader.result === "string" &&
                            canvas &&
                            obj &&
                            obj.type === "image"
                          ) {
                            const imgObj = obj as fabric.FabricImage;
                            const targetW =
                              (imgObj.width || 600) * (imgObj.scaleX || 1);
                            await imgObj.setSrc(reader.result, {
                              crossOrigin: "anonymous",
                            });
                            imgObj.scaleToWidth(targetW);
                            canvas.renderAll();
                            syncSelectionProps();
                            pushHistory();
                          }
                        };
                        reader.readAsDataURL(file);
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              )}

              {!selIsImage && (
                <div>
                  <label className="block text-[10px] text-zinc-500 mb-1.5">
                    Fill Color
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {COLOR_SWATCHES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          setSelFill(c);
                          updateActiveProp("fill", c);
                        }}
                        className={`h-6 w-6 rounded-full border cursor-pointer ${
                          selFill === c
                            ? "border-[#FF5A1F] ring-2 ring-[#FF5A1F]/40"
                            : "border-zinc-700"
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[10px] text-zinc-500 mb-1">
                  Opacity ({Math.round(selOpacity * 100)}%)
                </label>
                <input
                  type="range"
                  min={0.05}
                  max={1}
                  step={0.05}
                  value={selOpacity}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setSelOpacity(v);
                    updateActiveProp("opacity", v);
                  }}
                  className="w-full accent-[#FF5A1F]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-zinc-500 mb-1">
                    Rotation (°)
                  </label>
                  <Input
                    type="number"
                    min={-180}
                    max={360}
                    value={selAngle}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setSelAngle(v);
                      updateActiveProp("angle", v);
                    }}
                    className="h-8 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-500 mb-1">
                    Border Width
                  </label>
                  <Input
                    type="number"
                    min={0}
                    max={24}
                    value={selStrokeWidth}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setSelStrokeWidth(v);
                      updateActiveProp("strokeWidth", v);
                      if (v > 0 && !selStroke) {
                        setSelStroke("#FF5A1F");
                        updateActiveProp("stroke", "#FF5A1F");
                      }
                    }}
                    className="h-8 text-xs"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-zinc-800 space-y-2">
                <span className="block text-[10px] font-bold uppercase text-zinc-500">
                  Align & Distribute
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => alignSelected("left")}
                    title="Align Left"
                  >
                    <AlignHorizontalJustifyStart className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => alignSelected("centerH")}
                    title="Align Horizontal Center"
                  >
                    <AlignHorizontalJustifyCenter className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => alignSelected("right")}
                    title="Align Right"
                  >
                    <AlignHorizontalJustifyEnd className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => alignSelected("distributeH")}
                    title="Distribute Horizontally (3+ selected)"
                  >
                    <Columns3 className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => alignSelected("top")}
                    title="Align Top"
                  >
                    <AlignVerticalJustifyStart className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => alignSelected("centerV")}
                    title="Align Vertical Middle"
                  >
                    <AlignVerticalJustifyCenter className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => alignSelected("bottom")}
                    title="Align Bottom"
                  >
                    <AlignVerticalJustifyEnd className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => alignSelected("distributeV")}
                    title="Distribute Vertically (3+ selected)"
                  >
                    <Rows3 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              <div className="pt-2 border-t border-zinc-800 grid grid-cols-2 gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => moveLayer("forward")}
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                  Forward
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => moveLayer("backward")}
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                  Backward
                </Button>
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Mobile Bottom Sheet Drawer (<1024px) */}
      {mobileSheet && (
        <div className="lg:hidden fixed inset-x-0 bottom-[60px] z-40 max-h-[62vh] rounded-t-2xl border-t border-zinc-700 bg-[#111116] shadow-[0_-16px_50px_rgba(0,0,0,0.85)] flex flex-col animate-maidan-modal">
          <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              {mobileSheet === "properties"
                ? hasSelection
                  ? "Edit Selected Element"
                  : "Canvas & Background"
                : mobileSheet}
            </span>
            <button
              type="button"
              onClick={() => setMobileSheet(null)}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
            {mobileSheet === "templates" && (
              <>
                <Input
                  placeholder="Search templates..."
                  value={templateSearch}
                  onChange={(e) => setTemplateSearch(e.target.value)}
                  className="h-9 text-xs"
                />
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {filteredTemplates.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        loadTemplate(tpl);
                        setMobileSheet(null);
                      }}
                      className="rounded-xl border border-zinc-800 bg-[#131318] overflow-hidden text-left hover:border-[#FF5A1F] cursor-pointer"
                    >
                      <div className="w-full aspect-[4/5] bg-zinc-950 overflow-hidden">
                        <TemplateThumbnail template={tpl} />
                      </div>
                      <p className="p-1.5 text-[10px] font-semibold text-zinc-200 truncate">
                        {tpl.name}
                      </p>
                    </button>
                  ))}
                </div>
              </>
            )}

            {mobileSheet === "elements" && (
              <ElementsPanel
                brandAssets={brandAssets}
                canManageBranding={canManageTemplatesAndBranding(user.role)}
                onAddTextPreset={(p) => {
                  addTextPreset(p);
                  setMobileSheet(null);
                }}
                onAddShape={(k) => {
                  addShape(k);
                  setMobileSheet(null);
                }}
                onAddBrandingKind={(k) => {
                  handleAddBrandingKind(k);
                  setMobileSheet(null);
                }}
                onInsertBrandAssetImage={(a) => {
                  handleInsertBrandAssetImage(a);
                  setMobileSheet(null);
                }}
                onInsertSponsorLayout={(c) => {
                  handleInsertSponsorLayout(c);
                  setMobileSheet(null);
                }}
                onSaveBrandAsset={handleSaveBrandAsset}
                onDeleteBrandAsset={handleDeleteBrandAsset}
              />
            )}

            {mobileSheet === "media" && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {libraryPhotos.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      insertImageFromUrl(m.previewUrl);
                      setMobileSheet(null);
                    }}
                    className="rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950 aspect-square cursor-pointer"
                  >
                    <img
                      src={m.thumbnailUrl}
                      alt={m.title}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {mobileSheet === "uploads" && (
              <label className="block rounded-xl border border-dashed border-zinc-700 bg-[#131318] p-6 text-center cursor-pointer hover:border-[#FF5A1F]">
                <Upload className="h-6 w-6 text-[#FF5A1F] mx-auto mb-2" />
                <span className="text-xs font-semibold text-white block">
                  Upload Photo or Vector SVG
                </span>
                <input
                  type="file"
                  accept="image/*,.svg"
                  onChange={(e) => {
                    handleDeviceImageUpload(e);
                    setMobileSheet(null);
                  }}
                  className="hidden"
                />
              </label>
            )}

            {mobileSheet === "layers" && (
              <LayersPanel
                layers={layers}
                onSelectLayer={handleSelectLayer}
                onReorderLayer={handleReorderLayer}
                onToggleVisibility={handleToggleLayerVisibility}
                onToggleLock={handleToggleLayerLock}
                onRenameLayer={handleRenameLayer}
                onDuplicateLayer={handleDuplicateLayer}
                onDeleteLayer={handleDeleteLayer}
                onDeleteSelected={deleteSelected}
                onArrangeLayer={handleArrangeLayer}
              />
            )}

            {mobileSheet === "properties" && (
              <div className="space-y-4">
                {!hasSelection ? (
                  <>
                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1.5">
                        Canvas Background
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {COLOR_SWATCHES.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => updateBackground(c, false)}
                            className="h-8 w-8 rounded-full border border-zinc-700 cursor-pointer"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {[
                        { label: "Instagram Square (1080×1080)", w: 1080, h: 1080 },
                        { label: "Instagram Portrait (1080×1350)", w: 1080, h: 1350 },
                        { label: "Story / Reel (1080×1920)", w: 1080, h: 1920 },
                      ].map((p) => (
                        <Button
                          key={p.label}
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            const fitZ = Math.max(
                              0.2,
                              Math.min(0.45, (window.innerWidth - 48) / p.w)
                            );
                            setDocWidth(p.w);
                            setDocHeight(p.h);
                            setZoom(Number(fitZ.toFixed(2)));
                            applyCanvasSizeAndZoom(p.w, p.h, fitZ);
                            setMobileSheet(null);
                          }}
                        >
                          {p.label}
                        </Button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={toggleLockSelected}
                      >
                        {selLocked ? "Unlock" : "Lock"}
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={duplicateSelected}
                      >
                        Duplicate
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => {
                          deleteSelected();
                          setMobileSheet(null);
                        }}
                      >
                        Delete
                      </Button>
                    </div>
                    {selIsText && (
                      <div className="space-y-2">
                        <textarea
                          rows={3}
                          value={selText}
                          onChange={(e) => {
                            setSelText(e.target.value);
                            updateActiveProp("text", e.target.value);
                          }}
                          className="w-full rounded-xl border border-zinc-800 bg-[#0B0B0E] p-2.5 text-sm text-white"
                        />
                        <div className="flex flex-wrap gap-2">
                          {COLOR_SWATCHES.map((c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => {
                                setSelFill(c);
                                updateActiveProp("fill", c);
                              }}
                              className="h-7 w-7 rounded-full border border-zinc-700 cursor-pointer"
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => moveLayer("forward")}
                      >
                        Bring Forward
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => moveLayer("backward")}
                      >
                        Send Backward
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Bottom Editing Toolbar (<1024px) */}
      <nav className="lg:hidden h-[60px] shrink-0 border-t border-zinc-800 bg-[#0D0D11] px-1.5 flex items-center justify-around gap-1 z-30">
        {(
          [
            {
              id: "text" as const,
              label: "Text",
              icon: Type,
              action: () => addTextPreset("heading"),
            },
            {
              id: "elements" as const,
              label: "Elements",
              icon: Shapes,
              action: () =>
                setMobileSheet(mobileSheet === "elements" ? null : "elements"),
            },
            {
              id: "media" as const,
              label: "Images",
              icon: ImagePlus,
              action: () =>
                setMobileSheet(mobileSheet === "media" ? null : "media"),
            },
            {
              id: "uploads" as const,
              label: "Upload",
              icon: Upload,
              action: () =>
                setMobileSheet(mobileSheet === "uploads" ? null : "uploads"),
            },
            {
              id: "layers" as const,
              label: "Layers",
              icon: Layers,
              action: () =>
                setMobileSheet(mobileSheet === "layers" ? null : "layers"),
            },
            {
              id: "properties" as const,
              label: hasSelection ? "Edit" : "Canvas",
              icon: SlidersHorizontal,
              action: () =>
                setMobileSheet(
                  mobileSheet === "properties" ? null : "properties"
                ),
            },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = mobileSheet === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.action}
              className={`min-h-[44px] min-w-[44px] flex-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
                active
                  ? "bg-[#FF5A1F]/15 text-[#FF7A47]"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
