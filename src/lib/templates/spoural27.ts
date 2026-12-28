import type { StudioTemplate } from "@/types";
import {
  circle,
  linearGradient,
  makeTemplate,
  photo,
  rect,
  STUDIO_PHOTOS,
  text,
  triangle,
  vignette,
} from "./primitives";

const COLLECTION = "SPOURAL_2027";

export const SPOURAL_27_TEMPLATES: StudioTemplate[] = [
  // 1. Official Fest Announcement (1080x1350)
  makeTemplate({
    id: "spoural27-fest-announcement",
    name: "SPOURAL'27 — Official Fest Announcement",
    category: "EVENT_PROMOTION",
    collection: COLLECTION,
    contentType: "Fest Branding",
    layoutVariation: "Official Fest Poster",
    sport: "Other",
    description:
      "Annual Sports & Cultural Fest 2027 (SPOURAL'27) announcement poster (29 Dec 2026 – 11 Jan 2027).",
    width: 1080,
    height: 1350,
    aspectRatio: "4:5",
    background: "#07070A",
    isPopular: true,
    isRecommended: true,
    objects: [
      photo(STUDIO_PHOTOS.stadium, 0, 0, 1080, 960, { opacity: 0.78 }),
      vignette(1080, 1350, "rgba(7,7,10,0.99)", "rgba(7,7,10,0.22)"),
      text("2027", 540, 120, 520, 260, "rgba(255,90,31,0.12)", {
        textAlign: "right",
      }),
      rect(0, 0, 1080, 14, "#FF5A1F"),
      rect(0, 0, 14, 1350, "#FF5A1F"),
      rect(72, 68, 360, 44, "#FF5A1F", { rx: 6, ry: 6 }),
      text("MAIDAN • AIML DEPARTMENT", 92, 79, 320, 21, "#09090B", {
        fontFamily: "Inter, sans-serif",
      }),
      text("ANNUAL SPORTS &\nCULTURAL FEST", 72, 430, 936, 74, "#FFFFFF", {
        lineHeight: 0.94,
      }),
      text("SPOURAL'27", 68, 592, 944, 168, "#FF5A1F", {
        lineHeight: 0.88,
      }),
      rect(72, 790, 220, 6, "#FF5A1F"),
      rect(292, 792, 716, 2, "rgba(255,255,255,0.18)"),
      text("29 DECEMBER 2026  —  11 JANUARY 2027", 72, 824, 936, 40, "#FFFFFF"),
      rect(72, 906, 452, 146, "rgba(18,18,26,0.95)", {
        rx: 14,
        ry: 14,
        stroke: "#27272A",
        strokeWidth: 2,
      }),
      rect(72, 906, 8, 146, "#FF5A1F", { rx: 4, ry: 4 }),
      text("REPORTING TIME", 104, 932, 380, 20, "#FF7A47", {
        fontFamily: "Inter, sans-serif",
      }),
      text("9:10 AM – 9:30 AM", 104, 974, 380, 40, "#FFFFFF"),
      rect(556, 906, 452, 146, "rgba(18,18,26,0.95)", {
        rx: 14,
        ry: 14,
        stroke: "#27272A",
        strokeWidth: 2,
      }),
      rect(556, 906, 8, 146, "#FACC15", { rx: 4, ry: 4 }),
      text("MATCH START", 588, 932, 380, 20, "#FACC15", {
        fontFamily: "Inter, sans-serif",
      }),
      text("9:30 AM SHARP", 588, 974, 380, 40, "#FFFFFF"),
      rect(72, 1094, 936, 68, "rgba(255,90,31,0.12)", {
        rx: 10,
        ry: 10,
        stroke: "rgba(255,90,31,0.35)",
        strokeWidth: 1,
      }),
      text(
        "36 OFFICIAL EVENTS  •  BOYS  •  GIRLS  •  FACULTY  •  MIXED",
        96,
        1116,
        888,
        24,
        "#FFE4D6",
        { fontFamily: "Inter, sans-serif", textAlign: "center" }
      ),
      text(
        "CAPTURE. CREATE. CELEBRATE. • MAIDAN SPORTS MEDIA STUDIO",
        72,
        1258,
        936,
        20,
        "#71717A",
        { fontFamily: "Inter, sans-serif" }
      ),
    ],
  }),

  // 2. Day-Wise Schedule Graphic (1080x1350)
  makeTemplate({
    id: "spoural27-daywise-schedule",
    name: "SPOURAL'27 — Day-Wise Match Schedule",
    category: "FIXTURES",
    collection: COLLECTION,
    contentType: "Sports Schedule",
    layoutVariation: "Day-Wise Schedule",
    sport: "Other",
    description:
      "Broadcast-grade daily schedule board with stage badges, venue tags, and official match timings.",
    width: 1080,
    height: 1350,
    aspectRatio: "4:5",
    background: "#090A0F",
    isPopular: true,
    isRecommended: true,
    objects: [
      photo(STUDIO_PHOTOS.stadium, 0, 0, 1080, 340, { opacity: 0.35 }),
      rect(
        0,
        0,
        1080,
        270,
        linearGradient(
          [
            { offset: 0, color: "rgba(255,90,31,0.95)" },
            { offset: 1, color: "rgba(153,27,27,0.92)" },
          ],
          "diagonal"
        )
      ),
      rect(64, 40, 290, 36, "#09090B", { rx: 6, ry: 6 }),
      text("SPOURAL 2027 • MAIDAN", 80, 48, 258, 18, "#FF7A47", {
        fontFamily: "Inter, sans-serif",
      }),
      text("DAY-WISE SCHEDULE", 64, 88, 952, 82, "#FFFFFF"),
      text(
        "DATE: 29 DEC 2026   |   REPORT: 9:10–9:30 AM   |   START: 9:30 AM",
        64,
        192,
        952,
        22,
        "#FFE4D6",
        { fontFamily: "Inter, sans-serif" }
      ),
      rect(64, 304, 952, 52, "#161822", { rx: 8, ry: 8 }),
      text("EVENT & CATEGORY", 92, 319, 420, 19, "#FF7A47", {
        fontFamily: "Inter, sans-serif",
      }),
      text("STAGE", 530, 319, 120, 19, "#FF7A47", {
        fontFamily: "Inter, sans-serif",
      }),
      text("VENUE", 676, 319, 320, 19, "#FF7A47", {
        fontFamily: "Inter, sans-serif",
      }),
      // Row 1
      rect(64, 378, 952, 140, "#12131B", {
        rx: 14,
        ry: 14,
        stroke: "#27272A",
        strokeWidth: 2,
      }),
      rect(64, 378, 10, 140, "#FF5A1F", { rx: 4, ry: 4 }),
      text("FOOTBALL BOYS", 96, 404, 410, 38, "#FFFFFF"),
      text("BOYS CATEGORY  •  PTS: 10-7-5", 96, 456, 410, 19, "#A1A1AA", {
        fontFamily: "Inter, sans-serif",
      }),
      rect(526, 416, 86, 56, "rgba(255,90,31,0.16)", {
        rx: 10,
        ry: 10,
        stroke: "#FF5A1F",
        strokeWidth: 1,
      }),
      text("M", 532, 426, 74, 34, "#FF7A47", { textAlign: "center" }),
      text("Hospital Ground", 676, 426, 320, 26, "#E4E4E7", {
        fontFamily: "Inter, sans-serif",
      }),
      // Row 2
      rect(64, 540, 952, 140, "#12131B", {
        rx: 14,
        ry: 14,
        stroke: "#27272A",
        strokeWidth: 2,
      }),
      rect(64, 540, 10, 140, "#FF5A1F", { rx: 4, ry: 4 }),
      text("KABADDI BOYS", 96, 566, 410, 38, "#FFFFFF"),
      text("BOYS CATEGORY  •  PTS: 10-7-5", 96, 618, 410, 19, "#A1A1AA", {
        fontFamily: "Inter, sans-serif",
      }),
      rect(526, 578, 86, 56, "rgba(255,90,31,0.16)", {
        rx: 10,
        ry: 10,
        stroke: "#FF5A1F",
        strokeWidth: 1,
      }),
      text("M", 532, 588, 74, 34, "#FF7A47", { textAlign: "center" }),
      text("Indoor Sports, Dinsha Patel", 676, 588, 320, 26, "#E4E4E7", {
        fontFamily: "Inter, sans-serif",
      }),
      // Row 3 editable slot
      rect(64, 702, 952, 140, "#0F1016", {
        rx: 14,
        ry: 14,
        stroke: "#27272A",
        strokeWidth: 2,
      }),
      rect(64, 702, 10, 140, "#3F3F46", { rx: 4, ry: 4 }),
      text("EDITABLE MATCH SLOT", 96, 728, 410, 32, "#A1A1AA"),
      text("DUPLICATE ROW TO ADD MORE", 96, 776, 410, 18, "#71717A", {
        fontFamily: "Inter, sans-serif",
      }),
      text("M / S / F-1", 514, 750, 120, 24, "#71717A"),
      text("Campus Venue", 676, 750, 320, 24, "#71717A", {
        fontFamily: "Inter, sans-serif",
      }),
      rect(64, 1222, 952, 64, "#14141B", { rx: 12, ry: 12 }),
      text(
        "LEGEND:  M = MATCH   |   S = SEMI-FINAL   |   F-1 = FINAL",
        88,
        1242,
        904,
        22,
        "#D4D4D8",
        { fontFamily: "Inter, sans-serif", textAlign: "center" }
      ),
    ],
  }),

  // 3. Today's Matches (1080x1350) — auto-populated from Fixtures!
  makeTemplate({
    id: "spoural27-todays-matches",
    name: "SPOURAL'27 — Today's Match Announcement",
    category: "MATCHDAY",
    collection: COLLECTION,
    contentType: "Match Announcement",
    layoutVariation: "Today's Matches",
    sport: "Other",
    description:
      "ESPN-style broadcast matchday poster auto-populated with event name, stage, venue, reporting time, and start time.",
    width: 1080,
    height: 1350,
    aspectRatio: "4:5",
    background: "#08080C",
    isPopular: true,
    isRecommended: true,
    objects: [
      photo(STUDIO_PHOTOS.stadium, 0, 0, 1080, 900, { opacity: 0.62 }),
      vignette(1080, 1350, "rgba(8,8,12,0.99)", "rgba(8,8,12,0.25)"),
      triangle(740, 0, 340, 340, "rgba(255,90,31,0.18)"),
      rect(0, 0, 18, 1350, "#FF5A1F"),
      text("MATCHDAY", 68, 220, 944, 180, "rgba(255,255,255,0.06)"),
      rect(68, 68, 340, 44, "#FF5A1F", { rx: 6, ry: 6 }),
      text("SPOURAL'27 • MATCHDAY", 88, 79, 300, 21, "#09090B", {
        fontFamily: "Inter, sans-serif",
      }),
      text("EVENT_NAME", 68, 340, 944, 104, "#FFFFFF", { lineHeight: 0.94 }),
      rect(68, 524, 180, 6, "#FF5A1F"),
      text("CATEGORY_LABEL  •  STAGE_LABEL", 68, 554, 944, 34, "#FF7A47"),
      text("TEAM_LINE", 68, 624, 944, 48, "#F4F4F5"),
      rect(68, 756, 944, 316, "rgba(15,15,22,0.94)", {
        rx: 20,
        ry: 20,
        stroke: "#27272A",
        strokeWidth: 2,
      }),
      rect(68, 756, 944, 8, "#FF5A1F", { rx: 4, ry: 4 }),
      text("MATCH DATE", 104, 798, 400, 19, "#FF7A47", {
        fontFamily: "Inter, sans-serif",
      }),
      text("EVENT_DATE", 104, 828, 400, 38, "#FFFFFF"),
      text("VENUE", 548, 798, 430, 19, "#FF7A47", {
        fontFamily: "Inter, sans-serif",
      }),
      text("EVENT_VENUE", 548, 828, 430, 34, "#FFFFFF"),
      rect(104, 904, 872, 1, "rgba(255,255,255,0.12)"),
      text("REPORTING TIME", 104, 934, 400, 19, "#A1A1AA", {
        fontFamily: "Inter, sans-serif",
      }),
      text("9:10 AM–9:30 AM", 104, 964, 400, 34, "#FFFFFF"),
      text("MATCH START", 548, 934, 430, 19, "#A1A1AA", {
        fontFamily: "Inter, sans-serif",
      }),
      text("9:30 AM", 548, 964, 430, 34, "#FACC15"),
      text(
        "ANNUAL SPORTS & CULTURAL FEST 2027  •  MAIDAN STUDIO",
        68,
        1254,
        944,
        20,
        "#A1A1AA",
        { fontFamily: "Inter, sans-serif" }
      ),
    ],
  }),

  // 4. Semi-Final Announcement (1080x1350)
  makeTemplate({
    id: "spoural27-semifinal-announcement",
    name: "SPOURAL'27 — Semi-Final Announcement",
    category: "TOURNAMENT",
    collection: COLLECTION,
    contentType: "Match Announcement",
    layoutVariation: "Semi-Final",
    sport: "Cricket",
    description:
      "High-contrast amber knockout semi-final announcement graphic for SPOURAL'27.",
    width: 1080,
    height: 1350,
    aspectRatio: "4:5",
    background: "#0B0B10",
    objects: [
      photo(STUDIO_PHOTOS.football, 0, 0, 1080, 820, { opacity: 0.6 }),
      vignette(1080, 1350, "#0B0B10", "rgba(11,11,16,0.2)"),
      text("S-2", 680, 70, 340, 220, "rgba(245,158,11,0.12)", {
        textAlign: "right",
      }),
      rect(0, 0, 1080, 14, "#F59E0B"),
      rect(68, 72, 290, 44, "#F59E0B", { rx: 6, ry: 6 }),
      text("KNOCKOUT STAGE • S-2", 88, 83, 250, 20, "#09090B", {
        fontFamily: "Inter, sans-serif",
      }),
      text("SEMI-FINAL", 68, 410, 944, 136, "#F59E0B"),
      text("EVENT_NAME", 68, 566, 944, 74, "#FFFFFF"),
      text("TEAM_LINE", 68, 680, 944, 42, "#E4E4E7"),
      rect(68, 800, 944, 232, "rgba(20,20,27,0.95)", {
        rx: 20,
        ry: 20,
        stroke: "#F59E0B",
        strokeWidth: 2,
      }),
      rect(68, 800, 12, 232, "#F59E0B", { rx: 4, ry: 4 }),
      text("EVENT_DATE  •  START 9:30 AM", 108, 844, 868, 38, "#FFFFFF"),
      text("EVENT_VENUE", 108, 906, 868, 34, "#F59E0B"),
      text("REPORTING: 9:10 AM–9:30 AM  •  STAGE_LABEL", 108, 964, 868, 22, "#A1A1AA", {
        fontFamily: "Inter, sans-serif",
      }),
      text("SPOURAL 2027 • MAIDAN", 68, 1252, 944, 22, "#71717A", {
        fontFamily: "Inter, sans-serif",
      }),
    ],
  }),

  // 5. Final Announcement (1080x1350)
  makeTemplate({
    id: "spoural27-final-announcement",
    name: "SPOURAL'27 — Grand Final Announcement",
    category: "TOURNAMENT",
    collection: COLLECTION,
    contentType: "Match Announcement",
    layoutVariation: "Grand Final",
    sport: "Cricket",
    description:
      "Championship Final (F-1) gold-and-obsidian broadcast poster for SPOURAL'27 finals.",
    width: 1080,
    height: 1350,
    aspectRatio: "4:5",
    background: "#07070A",
    isPopular: true,
    objects: [
      photo(STUDIO_PHOTOS.trophy, 0, 0, 1080, 900, { opacity: 0.65 }),
      vignette(1080, 1350, "#07070A", "rgba(7,7,10,0.2)"),
      text("F-1", 670, 80, 340, 220, "rgba(250,204,21,0.12)", {
        textAlign: "right",
      }),
      rect(0, 0, 1080, 16, "#FACC15"),
      rect(0, 1334, 1080, 16, "#FACC15"),
      rect(68, 72, 260, 44, "#FACC15", { rx: 6, ry: 6 }),
      text("GRAND FINAL • F-1", 88, 83, 220, 20, "#09090B", {
        fontFamily: "Inter, sans-serif",
      }),
      text("THE FINAL", 68, 430, 944, 148, "#FACC15"),
      text("EVENT_NAME", 68, 594, 944, 72, "#FFFFFF"),
      text("TEAM_LINE", 68, 704, 944, 42, "#E4E4E7"),
      rect(68, 820, 944, 230, "rgba(18,18,22,0.95)", {
        rx: 20,
        ry: 20,
        stroke: "#FACC15",
        strokeWidth: 2,
      }),
      text("EVENT_DATE  •  MATCH START 9:30 AM", 104, 862, 872, 38, "#FFFFFF"),
      text("EVENT_VENUE", 104, 922, 872, 34, "#FACC15"),
      text("REPORTING TIME: 9:10 AM–9:30 AM  •  WINNER TAKES ALL", 104, 980, 872, 22, "#A1A1AA", {
        fontFamily: "Inter, sans-serif",
      }),
    ],
  }),

  // 6. Faculty Matchday Poster (1080x1350)
  makeTemplate({
    id: "spoural27-faculty-matchday",
    name: "SPOURAL'27 — Faculty Sports Edition",
    category: "MATCHDAY",
    collection: COLLECTION,
    contentType: "Faculty & Mixed",
    layoutVariation: "Faculty Matchday",
    sport: "Cricket",
    description:
      "Executive emerald-and-gold graphic tailored for Faculty Cricket, Volleyball, Badminton, Table Tennis, Box Cricket & Pickleball.",
    width: 1080,
    height: 1350,
    aspectRatio: "4:5",
    background: "#051210",
    objects: [
      rect(
        0,
        0,
        1080,
        1350,
        linearGradient(
          [
            { offset: 0, color: "#0D3B32" },
            { offset: 0.55, color: "#071815" },
            { offset: 1, color: "#040B0A" },
          ],
          "vertical"
        )
      ),
      circle(660, -140, 280, "rgba(16,185,129,0.16)"),
      rect(0, 0, 18, 1350, "#10B981"),
      rect(72, 80, 340, 44, "#10B981", { rx: 6, ry: 6 }),
      text("FACULTY EDITION • SPOURAL'27", 92, 91, 300, 20, "#04120E", {
        fontFamily: "Inter, sans-serif",
      }),
      text("EVENT_NAME", 72, 230, 936, 102, "#FFFFFF", { lineHeight: 0.94 }),
      rect(72, 430, 180, 6, "#FACC15"),
      text("CATEGORY_LABEL  •  STAGE_LABEL", 72, 462, 936, 34, "#34D399"),
      text("TEAM_LINE", 72, 536, 936, 44, "#D1FAE5"),
      rect(72, 676, 936, 340, "rgba(10,32,27,0.94)", {
        rx: 22,
        ry: 22,
        stroke: "#10B981",
        strokeWidth: 2,
      }),
      text("SCHEDULED DATE", 112, 720, 400, 20, "#34D399", {
        fontFamily: "Inter, sans-serif",
      }),
      text("EVENT_DATE", 112, 752, 400, 38, "#FFFFFF"),
      text("VENUE", 540, 720, 430, 20, "#34D399", {
        fontFamily: "Inter, sans-serif",
      }),
      text("EVENT_VENUE", 540, 752, 430, 34, "#FFFFFF"),
      rect(112, 838, 856, 1, "rgba(52,211,153,0.22)"),
      text("REPORTING: 9:10 AM–9:30 AM", 112, 874, 440, 26, "#A7F3D0", {
        fontFamily: "Inter, sans-serif",
      }),
      text("MATCH START: 9:30 AM", 540, 874, 430, 26, "#FACC15", {
        fontFamily: "Inter, sans-serif",
      }),
      text("FACULTY SPORTS EDITION • SPOURAL 2027", 72, 1246, 936, 22, "#6EE7B7", {
        fontFamily: "Inter, sans-serif",
      }),
    ],
  }),

  // 7. Mixed Events Graphic (1080x1080)
  makeTemplate({
    id: "spoural27-mixed-events",
    name: "SPOURAL'27 — Mixed Teams (Tug of War & Frisbee)",
    category: "MATCHDAY",
    collection: COLLECTION,
    contentType: "Faculty & Mixed",
    layoutVariation: "Mixed Events",
    sport: "Other",
    description:
      "Electric cyan-and-orange square showdown poster tailored for Mix Tug of War (B&G) and Frisbee (Mix).",
    width: 1080,
    height: 1080,
    aspectRatio: "1:1",
    background: "#090B12",
    objects: [
      rect(
        0,
        0,
        1080,
        1080,
        linearGradient(
          [
            { offset: 0, color: "#0E172A" },
            { offset: 1, color: "#09090D" },
          ],
          "diagonal"
        )
      ),
      rect(0, 0, 26, 1080, "#06B6D4"),
      rect(1054, 0, 26, 1080, "#FF5A1F"),
      rect(76, 72, 310, 44, "#06B6D4", { rx: 6, ry: 6 }),
      text("MIXED CATEGORY • SPOURAL'27", 96, 83, 270, 19, "#09090B", {
        fontFamily: "Inter, sans-serif",
      }),
      text("MIXED\nSHOWDOWN", 76, 166, 920, 118, "#FFFFFF", {
        lineHeight: 0.92,
      }),
      text("EVENT_NAME", 76, 424, 920, 64, "#22D3EE"),
      text("TEAM_LINE", 76, 504, 920, 32, "#E2E8F0"),
      rect(76, 580, 920, 290, "#121826", {
        rx: 20,
        ry: 20,
        stroke: "#1E293B",
        strokeWidth: 2,
      }),
      text("EVENT_DATE  •  START 9:30 AM", 112, 624, 840, 36, "#FFFFFF"),
      text("EVENT_VENUE", 112, 688, 840, 34, "#FF7A47"),
      text(
        "REPORTING: 9:10 AM–9:30 AM  •  POINTS: POINTS_DISPLAY",
        112,
        764,
        840,
        22,
        "#94A3B8",
        { fontFamily: "Inter, sans-serif" }
      ),
    ],
  }),

  // 8. Boys vs Girls Split Schedule (1080x1350)
  makeTemplate({
    id: "spoural27-boys-girls-schedule",
    name: "SPOURAL'27 — Boys' & Girls' Category Schedule",
    category: "FIXTURES",
    collection: COLLECTION,
    contentType: "Sports Schedule",
    layoutVariation: "Category Split",
    sport: "Other",
    description:
      "Dual-column split-screen schedule separating Boys' and Girls' events with dates.",
    width: 1080,
    height: 1350,
    aspectRatio: "4:5",
    background: "#0B0B0F",
    objects: [
      rect(0, 0, 540, 1350, "#101118"),
      rect(540, 0, 540, 1350, "#161018"),
      rect(538, 160, 4, 1060, "rgba(255,255,255,0.12)"),
      rect(
        0,
        0,
        1080,
        166,
        linearGradient(
          [
            { offset: 0, color: "#FF5A1F" },
            { offset: 1, color: "#EA580C" },
          ],
          "horizontal"
        )
      ),
      text("SPOURAL 2027 • CATEGORY SCHEDULE", 64, 34, 952, 22, "#09090B", {
        fontFamily: "Inter, sans-serif",
      }),
      text("BOYS & GIRLS EVENTS", 64, 68, 952, 68, "#FFFFFF"),
      rect(56, 200, 260, 46, "rgba(255,90,31,0.16)", { rx: 8, ry: 8 }),
      text("BOYS' EVENTS", 74, 206, 240, 34, "#FF7A47"),
      text(
        "• Cricket Boys (4/01–9/01)\n• Football Boys (29/12)\n• Chess Boys (5/01–6/01)\n• Volleyball Boys (5/01)\n• Tug of War Boys (7/01)\n• Badminton [B] (31/12)\n• Basketball Boys (7/01)\n• Table Tennis Boys (31/12, 4/01)\n• Kabaddi Boys (29/12)\n• Handball Boys (31/12)\n• Kho Kho Boys (7/01)\n• Pickleball Boys (5/01)",
        56,
        280,
        430,
        25,
        "#E4E4E7",
        { fontFamily: "Inter, sans-serif", lineHeight: 1.6 }
      ),
      rect(596, 200, 260, 46, "rgba(244,114,182,0.16)", { rx: 8, ry: 8 }),
      text("GIRLS' EVENTS", 614, 206, 240, 34, "#F472B6"),
      text(
        "• Cricket Girls (4/01–9/01)\n• Football Girls (30/12)\n• Chess Girls (5/01–6/01)\n• Volleyball Girls (6/01)\n• Tug of War Girls (6/01)\n• Badminton [G] (4/01)\n• Basketball Girls (8/01)\n• Table Tennis Girls (31/12, 4/01)\n• Kabaddi Girls (30/12)\n• Handball Girls (4/01)\n• Kho–Kho Girls (8/01)\n• Pickleball Girls (6/01)",
        596,
        280,
        430,
        25,
        "#E4E4E7",
        { fontFamily: "Inter, sans-serif", lineHeight: 1.6 }
      ),
      rect(0, 1236, 1080, 114, "#09090D"),
      text(
        "ALL EVENTS: REPORTING 9:10–9:30 AM  •  MATCH START 9:30 AM",
        64,
        1274,
        952,
        22,
        "#A1A1AA",
        { fontFamily: "Inter, sans-serif", textAlign: "center" }
      ),
    ],
  }),

  // 9. Victory / Match Result (1080x1350)
  makeTemplate({
    id: "spoural27-victory-result",
    name: "SPOURAL'27 — Official Match Result",
    category: "MATCH_RESULTS",
    collection: COLLECTION,
    contentType: "Results & Achievements",
    layoutVariation: "Official Result",
    resultType: "Victory / Won",
    sport: "Other",
    description:
      "Auto-populated SPOURAL'27 broadcast result poster for Victory, Champions, or Final Result posts.",
    width: 1080,
    height: 1350,
    aspectRatio: "4:5",
    background: "#080A0D",
    isRecommended: true,
    objects: [
      photo(STUDIO_PHOTOS.trophy, 0, 0, 1080, 780, { opacity: 0.6 }),
      vignette(1080, 1350, "#080A0D", "rgba(8,10,13,0.2)"),
      rect(0, 0, 1080, 14, "#10B981"),
      rect(68, 72, 290, 44, "#10B981", { rx: 6, ry: 6 }),
      text("SPOURAL'27 • FULL TIME", 88, 83, 250, 20, "#09090B", {
        fontFamily: "Inter, sans-serif",
      }),
      text("MATCH RESULT", 68, 416, 944, 120, "#10B981"),
      text("EVENT_NAME", 68, 554, 944, 66, "#FFFFFF"),
      text("CATEGORY_LABEL  •  STAGE_LABEL", 68, 642, 944, 30, "#FF7A47"),
      rect(68, 734, 944, 304, "rgba(18,22,28,0.95)", {
        rx: 22,
        ry: 22,
        stroke: "#10B981",
        strokeWidth: 2,
      }),
      text("TEAM_LINE", 104, 774, 872, 42, "#FFFFFF"),
      text("SCORE_SUMMARY", 104, 852, 872, 58, "#10B981"),
      rect(104, 932, 872, 70, "rgba(250,204,21,0.12)", {
        rx: 12,
        ry: 12,
        stroke: "rgba(250,204,21,0.4)",
        strokeWidth: 1,
      }),
      text("WINNER_LINE", 126, 950, 828, 34, "#FACC15"),
      text("EVENT_DATE  •  EVENT_VENUE", 68, 1244, 944, 22, "#A1A1AA", {
        fontFamily: "Inter, sans-serif",
      }),
    ],
  }),

  // 10. Instagram Story — Daily Fixtures (1080x1920)
  makeTemplate({
    id: "spoural27-story-fixtures",
    name: "SPOURAL'27 — Instagram Story Match Alert",
    category: "INSTAGRAM_STORIES",
    collection: COLLECTION,
    contentType: "Social Story",
    layoutVariation: "Story Match Alert",
    sport: "Other",
    description:
      "Vertical 9:16 Instagram Story & Reel Cover respecting IG UI safe margins for daily SPOURAL'27 match alerts.",
    width: 1080,
    height: 1920,
    aspectRatio: "9:16",
    background: "#09090B",
    objects: [
      photo(STUDIO_PHOTOS.kabaddi, 0, 0, 1080, 1220, { opacity: 0.65 }),
      vignette(1080, 1920, "#09090B", "rgba(9,9,11,0.2)"),
      rect(0, 0, 14, 1920, "#FF5A1F"),
      rect(80, 180, 320, 48, "#FF5A1F", { rx: 8, ry: 8 }),
      text("SPOURAL 2027 • LIVE", 104, 193, 272, 22, "#09090B", {
        fontFamily: "Inter, sans-serif",
      }),
      text("TODAY AT\nMAIDAN", 80, 720, 920, 132, "#FFFFFF", {
        lineHeight: 0.9,
      }),
      text("EVENT_NAME", 80, 1006, 920, 70, "#FF7A47"),
      text("CATEGORY_LABEL • STAGE_LABEL", 80, 1094, 920, 30, "#E4E4E7"),
      rect(80, 1170, 920, 360, "rgba(18,18,26,0.95)", {
        rx: 24,
        ry: 24,
        stroke: "#27272A",
        strokeWidth: 2,
      }),
      rect(80, 1170, 920, 8, "#FF5A1F", { rx: 4, ry: 4 }),
      text("EVENT_DATE", 120, 1218, 840, 42, "#FFFFFF"),
      text("EVENT_VENUE", 120, 1286, 840, 34, "#FF7A47"),
      text("REPORTING: 9:10 AM–9:30 AM", 120, 1372, 840, 28, "#A1A1AA", {
        fontFamily: "Inter, sans-serif",
      }),
      text("MATCH START: 9:30 AM", 120, 1422, 840, 30, "#FACC15", {
        fontFamily: "Inter, sans-serif",
      }),
    ],
  }),

  // 11. Opening / Closing Ceremony Poster (1080x1350)
  makeTemplate({
    id: "spoural27-ceremony-poster",
    name: "SPOURAL'27 — Opening & Closing Ceremony",
    category: "EVENT_PROMOTION",
    collection: COLLECTION,
    contentType: "Fest Branding",
    layoutVariation: "Ceremony Poster",
    sport: "Other",
    description:
      "Editable ceremony poster for SPOURAL'27 Opening Ceremony (29 Dec) or Closing Ceremony (11 Jan).",
    width: 1080,
    height: 1350,
    aspectRatio: "4:5",
    background: "#0B0B10",
    objects: [
      photo(STUDIO_PHOTOS.stadium, 0, 0, 1080, 900, { opacity: 0.6 }),
      vignette(1080, 1350, "#0B0B10", "rgba(11,11,16,0.2)"),
      rect(0, 0, 1080, 16, "#FACC15"),
      rect(72, 72, 340, 44, "#FACC15", { rx: 6, ry: 6 }),
      text("MAIDAN • SPOURAL 2027", 94, 83, 296, 20, "#09090B", {
        fontFamily: "Inter, sans-serif",
      }),
      text("OPENING\nCEREMONY", 72, 436, 936, 136, "#FFFFFF", {
        lineHeight: 0.9,
      }),
      rect(72, 724, 240, 6, "#FACC15"),
      text("29 DECEMBER 2026  •  MAIN SPORTS GROUND", 72, 758, 936, 38, "#FACC15"),
      text(
        "ANNUAL SPORTS & CULTURAL FEST  •  29 DEC 2026 – 11 JAN 2027",
        72,
        838,
        936,
        24,
        "#D4D4D8",
        { fontFamily: "Inter, sans-serif" }
      ),
    ],
  }),

  // 12. Indoor Sports Schedule (Dinsha Patel) (1080x1350)
  makeTemplate({
    id: "spoural27-indoor-schedule",
    name: "SPOURAL'27 — Indoor Sports (Dinsha Patel)",
    category: "FIXTURES",
    collection: COLLECTION,
    contentType: "Sports Schedule",
    layoutVariation: "Venue-Wise Schedule",
    sport: "Badminton",
    description:
      "Venue-specific schedule graphic for Indoor Sports, Dinsha Patel.",
    width: 1080,
    height: 1350,
    aspectRatio: "4:5",
    background: "#0B0E14",
    objects: [
      photo(STUDIO_PHOTOS.badminton, 0, 0, 1080, 560, { opacity: 0.5 }),
      vignette(1080, 1350, "#0B0E14", "rgba(11,14,20,0.3)"),
      rect(72, 68, 250, 38, "#FF5A1F", { rx: 6, ry: 6 }),
      text("VENUE SPOTLIGHT", 90, 77, 214, 20, "#09090B", {
        fontFamily: "Inter, sans-serif",
      }),
      text("INDOOR SPORTS\nDINSHA PATEL", 72, 130, 936, 92, "#FFFFFF", {
        lineHeight: 0.92,
      }),
      text(
        "CHESS  •  BADMINTON  •  BASKETBALL  •  TABLE TENNIS  •  KABADDI",
        72,
        352,
        936,
        24,
        "#94A3B8",
        { fontFamily: "Inter, sans-serif" }
      ),
      rect(72, 430, 936, 680, "rgba(18,22,32,0.95)", {
        rx: 22,
        ry: 22,
        stroke: "#1E293B",
        strokeWidth: 2,
      }),
      rect(72, 430, 10, 680, "#FF5A1F", { rx: 4, ry: 4 }),
      text(
        "• 29/12: Kabaddi Boys\n• 30/12: Kabaddi Girls\n• 31/12: Badminton [B], Table Tennis (B & G)\n• 4/01: Badminton [G], Faculty Badminton, TT (B, G, Faculty)\n• 5/01: Chess (Boys & Girls)\n• 6/01: Chess (Boys, Girls & Faculty)\n• 7/01: Basketball Boys\n• 8/01: Basketball Girls",
        114,
        480,
        856,
        27,
        "#E2E8F0",
        { fontFamily: "Inter, sans-serif", lineHeight: 1.78 }
      ),
      text(
        "REPORTING: 9:10 AM–9:30 AM  •  START: 9:30 AM",
        72,
        1240,
        936,
        22,
        "#FF7A47",
        { fontFamily: "Inter, sans-serif" }
      ),
    ],
  }),
];
