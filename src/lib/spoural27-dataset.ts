import fs from "node:fs";
import path from "node:path";
import type {
  CulturalEvent,
  Fixture,
  FixtureCategory,
  ScheduleConflict,
} from "@/types";
import { INTER_INSTITUTE_FOOTBALL_CONFLICT } from "@/lib/inter-institute-football-2027";
import { SPOURAL_27_FEST_NAME } from "@/lib/spoural27-schedule";

export interface RawSportsFixtureRow {
  fixture_id: string;
  sport: string;
  category: string;
  date_raw: string;
  date_iso: string;
  start_time_raw: string;
  end_time_raw: string;
  venue: string;
  team1: string;
  team2: string;
  match_no: string;
  stage_printed: string;
  stage_inferred: string;
  aiml_evidence: string;
  aiml_status: string;
  instructions: string;
  confidence: string;
  notes: string;
  source_file: string;
  source_page: string;
}

export interface RawOverallScheduleRow {
  sport: string;
  category: string;
  date_raw: string;
  date_iso: string;
  start_time_raw: string;
  end_time_raw: string;
  venue: string;
  stage: string;
  instructions: string;
  notes: string;
  source_file: string;
  source_page: string;
}

export interface RawCulturalRow {
  event: string;
  category: string;
  date_raw: string;
  date_iso: string;
  day_raw: string;
  start_time_raw: string;
  end_time_raw: string;
  venue: string;
  teams_departments: string;
  stage_round: string;
  reporting_time: string;
  registration_deadline: string;
  instructions: string;
  aiml_evidence: string;
  confidence: string;
  notes: string;
  source_file: string;
  source_page: string;
}

const CSV_FILE_PATHS: Record<string, string> = {
  "sports_fixtures.csv": path.join(
    /*turbopackIgnore: true*/ process.cwd(),
    "sports_fixtures.csv"
  ),
  "aiml_sports_fixtures.csv": path.join(
    /*turbopackIgnore: true*/ process.cwd(),
    "aiml_sports_fixtures.csv"
  ),
  "overall_sports_schedule.csv": path.join(
    /*turbopackIgnore: true*/ process.cwd(),
    "overall_sports_schedule.csv"
  ),
  "cultural_schedule.csv": path.join(
    /*turbopackIgnore: true*/ process.cwd(),
    "cultural_schedule.csv"
  ),
};

function parseCsvFile<T>(filename: string): T[] {
  const fullPath = CSV_FILE_PATHS[filename];
  if (!fullPath || !fs.existsSync(fullPath)) return [];
  const text = fs.readFileSync(fullPath, "utf8");
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') {
        inQuotes = false;
      } else {
        field += c;
      }
    } else {
      if (c === '"') {
        inQuotes = true;
      } else if (c === ",") {
        row.push(field);
        field = "";
      } else if (c === "\r") {
        continue;
      } else if (c === "\n") {
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
      } else {
        field += c;
      }
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows
    .slice(1)
    .filter((r) => r.some((cell) => cell.trim() !== ""))
    .map((r) => {
      const obj: Record<string, string> = {};
      headers.forEach((h, idx) => {
        obj[h] = (r[idx] ?? "").trim();
      });
      return obj as T;
    });
}

function mapCategory(raw: string): FixtureCategory {
  const upper = raw.trim().toUpperCase();
  if (upper === "BOYS") return "BOYS";
  if (upper === "GIRLS") return "GIRLS";
  if (upper === "FACULTY") return "FACULTY";
  return "MIXED";
}

function isConditionalRow(row: RawSportsFixtureRow): boolean {
  if (row.aiml_status === "confirmed_opening_fixture") return false;
  if (row.aiml_status === "conditional_progression_if_aiml_wins") return true;
  const t1 = row.team1.toLowerCase();
  const t2 = row.team2.toLowerCase();
  return (
    t1.startsWith("winner") ||
    t2.startsWith("winner") ||
    t1.includes("loser of") ||
    t2.includes("loser of")
  );
}

function slugifyKey(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function mapRawSportsRowToFixture(
  row: RawSportsFixtureRow,
  idx: number
): Fixture {
  const conditional = isConditionalRow(row);
  const stageLabel =
    row.stage_printed || row.stage_inferred || "Tournament Match";
  const hasAiml =
    row.aiml_evidence.length > 0 ||
    row.team1.toUpperCase().includes("AIML") ||
    row.team2.toUpperCase().includes("AIML");

  return {
    id: row.fixture_id || `master-fixture-${idx + 1}`,
    externalFixtureId: row.fixture_id,
    festName: SPOURAL_27_FEST_NAME,
    srNo: idx + 1,
    eventName: `${row.sport} (${row.category})`,
    sport: row.sport,
    category: mapCategory(row.category),
    categoryDetail: row.category,
    department: hasAiml ? "CSPIT-AIML" : undefined,
    scheduledDate: row.date_iso || "",
    dateRaw: row.date_raw,
    reportingTime: "9:10 AM–9:30 AM",
    matchStartTime: row.start_time_raw || "Time not announced",
    expectedEndTime: row.end_time_raw || undefined,
    matchNo: row.match_no || undefined,
    stageCode: row.match_no || "M",
    stageLabel,
    stageInferred: row.stage_inferred || undefined,
    venue: row.venue || "Venue TBA",
    pointsDisplay: "",
    status: "SCHEDULED",
    teamA: row.team1 || undefined,
    teamB: row.team2 || undefined,
    isConditional: conditional,
    qualificationCondition: conditional
      ? row.aiml_status === "conditional_progression_if_aiml_wins"
        ? "Conditional on AIML winning its opening fixture"
        : "Conditional on previous bracket match winner"
      : undefined,
    aimlStatus: row.aiml_status || undefined,
    aimlEvidence: row.aiml_evidence || undefined,
    sourceFile: row.source_file,
    sourcePage: row.source_page,
    verificationStatus: "VERIFIED",
    confidence: row.confidence || undefined,
    notes: row.notes || undefined,
    isUncertain: !row.date_iso || !row.start_time_raw || conditional,
    uncertaintyNote: !row.start_time_raw
      ? "Per-match start time not printed in source PDF"
      : conditional
        ? "Bracket progression conditional on prior round result"
        : undefined,
    sourceDocument: `${row.source_file} p.${row.source_page}`,
    createdAt: "2026-12-28T00:00:00.000Z",
    updatedAt: "2026-12-28T00:00:00.000Z",
  };
}

let cachedSportsFixtures: Fixture[] | null = null;
let cachedAimlFixtures: Fixture[] | null = null;
let cachedOverallSchedule: RawOverallScheduleRow[] | null = null;
let cachedCulturalEvents: CulturalEvent[] | null = null;

export function isAimlFixture(f: Fixture): boolean {
  if (f.aimlStatus || f.aimlEvidence) return true;
  if ((f.department || "").toUpperCase().includes("AIML")) return true;
  if ((f.teamA || "").toUpperCase().includes("AIML")) return true;
  if ((f.teamB || "").toUpperCase().includes("AIML")) return true;
  return false;
}

export function getMasterSportsFixtures(): Fixture[] {
  if (!cachedSportsFixtures) {
    const raw = parseCsvFile<RawSportsFixtureRow>("sports_fixtures.csv");
    cachedSportsFixtures = raw.map(mapRawSportsRowToFixture);
  }
  return cachedSportsFixtures;
}

export function getMasterAimlFixtures(): Fixture[] {
  if (!cachedAimlFixtures) {
    const raw = parseCsvFile<RawSportsFixtureRow>("aiml_sports_fixtures.csv");
    cachedAimlFixtures = raw.map(mapRawSportsRowToFixture);
  }
  return cachedAimlFixtures;
}

export function getMasterOverallSchedule(): RawOverallScheduleRow[] {
  if (!cachedOverallSchedule) {
    cachedOverallSchedule = parseCsvFile<RawOverallScheduleRow>(
      "overall_sports_schedule.csv"
    );
  }
  return cachedOverallSchedule;
}

export function getMasterCulturalEvents(): CulturalEvent[] {
  if (!cachedCulturalEvents) {
    const raw = parseCsvFile<RawCulturalRow>("cultural_schedule.csv");
    cachedCulturalEvents = raw.map((row, idx) => {
      const extId = `spoural-27-cultural-${idx + 1}-${slugifyKey(row.event)}`;
      return {
        id: extId,
        externalEventId: extId,
        festName: SPOURAL_27_FEST_NAME,
        eventName: row.event,
        category: row.category,
        dateRaw: row.date_raw,
        dateIso: row.date_iso || undefined,
        dayRaw: row.day_raw || undefined,
        startTimeRaw: row.start_time_raw || "Time not announced",
        endTimeRaw: row.end_time_raw || undefined,
        venue: row.venue && row.venue !== "-" ? row.venue : "Venue TBA",
        teamsDepartments: row.teams_departments || undefined,
        stageRound: row.stage_round || undefined,
        reportingTime: row.reporting_time || undefined,
        registrationDeadline: row.registration_deadline || undefined,
        instructions: row.instructions || undefined,
        aimlEvidence: row.aiml_evidence || undefined,
        confidence: row.confidence || undefined,
        notes: row.notes || undefined,
        sourceFile: row.source_file || "Cultural_Schedule.pdf",
        sourcePage: row.source_page || undefined,
        status: "SCHEDULED",
        createdAt: "2026-12-28T00:00:00.000Z",
        updatedAt: "2026-12-28T00:00:00.000Z",
      };
    });
  }
  return cachedCulturalEvents;
}

/**
 * All 21 identified schedule conflicts from SPOURAL-2027-master-schedule.md Section 8.
 * Preserved verbatim for administrator verification; never silently resolved.
 */
export function getMasterScheduleConflicts(): ScheduleConflict[] {
  const rawConflicts: Array<{
    key: string;
    item: string;
    sport: string;
    category: string;
    versionA: string;
    sourceA: string;
    versionB: string;
    sourceB: string;
  }> = [
    {
      key: "conflict-01-football-boys-dates",
      item: "Football Boys dates",
      sport: "Football",
      category: "Boys",
      versionA: "Overall: M on 29/12 only (p.1)",
      sourceA: "SPOURAL_27_Sports_Final_Schedule.pdf p.1",
      versionB: "Fixture header: 29 & 30 December, 2026",
      sourceB: "SPOURAL_27_Football_Boys_Fixture.pdf p.1",
    },
    {
      key: "conflict-02-volleyball-boys-dates",
      item: "Volleyball Boys dates",
      sport: "Volleyball",
      category: "Boys",
      versionA: "Overall: M on 6/01 only (p.1)",
      sourceA: "SPOURAL_27_Sports_Final_Schedule.pdf p.1",
      versionB: "Fixture header: 5&6 January 2027",
      sourceB: "SPOURAL_27_Volleyball_Boys_Fixture.pdf p.1",
    },
    {
      key: "conflict-03-volleyball-girls-dates",
      item: "Volleyball Girls dates",
      sport: "Volleyball",
      category: "Girls",
      versionA: "Overall: M on 7/01 only (p.1)",
      sourceA: "SPOURAL_27_Sports_Final_Schedule.pdf p.1",
      versionB: "Fixture header: 5th & 6th January,2027",
      sourceB: "SPOURAL_27_Volleyball_Girls_Fixture.pdf p.1",
    },
    {
      key: "conflict-04-tug-of-war-boys-date-venue",
      item: "Tug of War Boys date/venue",
      sport: "Tug of War",
      category: "Boys",
      versionA: "Overall: 8/01, Outdoor Tug of War Ground (p.1)",
      sourceA: "SPOURAL_27_Sports_Final_Schedule.pdf p.1",
      versionB: "Fixture: 7th January 2027, Dinsha Patel Sports Ground",
      sourceB: "SPOURAL_27_Tug_of_War_Boys_Fixture.pdf p.1",
    },
    {
      key: "conflict-05-tug-of-war-girls-date-venue",
      item: "Tug of War Girls date/venue",
      sport: "Tug of War",
      category: "Girls",
      versionA: "Overall: 7/01, Outdoor Tug of War Ground (p.1)",
      sourceA: "SPOURAL_27_Sports_Final_Schedule.pdf p.1",
      versionB: "Fixture: 6TH January 2027, CHARUSAT Dinsha Patel Sports Complex",
      sourceB: "SPOURAL_27_Tug_of_war__Girls_Fixture.pdf p.1",
    },
    {
      key: "conflict-06-mix-tug-of-war-venue",
      item: "Mix Tug of War venue",
      sport: "Tug of War",
      category: "Mix",
      versionA: "Overall: 8/01, Outdoor Tug of War Ground (p.1)",
      sourceA: "SPOURAL_27_Sports_Final_Schedule.pdf p.1",
      versionB: "Fixture: 8TH January 2027, CHARUSAT Dinsha Patel Sports Complex",
      sourceB: "SPOURAL_27_Tug_of_war__Mix__Fixture.pdf p.1",
    },
    {
      key: "conflict-07-basketball-boys-girls-dates",
      item: "Basketball Boys/Girls dates",
      sport: "Basketball",
      category: "Boys / Girls",
      versionA: "Overall: Boys M 7/01, Girls M 8/01 (p.2)",
      sourceA: "SPOURAL_27_Sports_Final_Schedule.pdf p.2",
      versionB: "Both fixture headers: 7 & 8 January 2027",
      sourceB: "SPOURAL_27_Basketball_Boys_Fixture.pdf p.1; SPOURAL_27_Basketball_Girls_Fixture.pdf p.1",
    },
    {
      key: "conflict-08-table-tennis-boys-girls-dates",
      item: "Table Tennis Boys/Girls dates",
      sport: "Table Tennis",
      category: "Boys / Girls",
      versionA: "Overall: M on 31/12 and 4/01 for both (p.2)",
      sourceA: "SPOURAL_27_Sports_Final_Schedule.pdf p.2",
      versionB: "Both fixture headers: 31st December 2026 only",
      sourceB: "SPOURAL_27_Table_tennis__Boys_Fixture.pdf p.1; SPOURAL_27_Table_tennis__Girls_Fixture.pdf p.1",
    },
    {
      key: "conflict-09-kabaddi-boys-girls-dates",
      item: "Kabaddi Boys/Girls dates",
      sport: "Kabaddi",
      category: "Boys / Girls",
      versionA: "Overall: Boys M 29/12, Girls M 30/12 (p.2)",
      sourceA: "SPOURAL_27_Sports_Final_Schedule.pdf p.2",
      versionB: "Both fixture headers: 29 & 30 December 2026",
      sourceB: "SPOURAL_27_Kabaddi__Boys_Fixture.pdf p.1; SPOURAL_27_Kabaddi_Girls_Fixture.pdf p.1",
    },
    {
      key: "conflict-10-handball-boys-girls-dates",
      item: "Handball Boys/Girls dates",
      sport: "Handball",
      category: "Boys / Girls",
      versionA: "Overall: boys M 31/12, girls M 4/01 (p.2)",
      sourceA: "SPOURAL_27_Sports_Final_Schedule.pdf p.2",
      versionB: "Both fixture headers: December 31 & 4 January 2027 (December year not printed)",
      sourceB: "SPOURAL_27_Handball_Boys_Fixture.pdf p.1; SPOURAL_27_Handball_Girls_Fixture.pdf p.1",
    },
    {
      key: "conflict-11-kho-kho-boys-date",
      item: "Kho-Kho Boys date",
      sport: "Kho-Kho",
      category: "Boys",
      versionA: "Overall: M on 7/01 (p.2)",
      sourceA: "SPOURAL_27_Sports_Final_Schedule.pdf p.2",
      versionB: "Fixture: 8 January 2027",
      sourceB: "SPOURAL_27_Kho-Kho_Boys_Fixture.pdf p.1",
    },
    {
      key: "conflict-12-kho-kho-girls-date",
      item: "Kho-Kho Girls date",
      sport: "Kho-Kho",
      category: "Girls",
      versionA: "Overall: M on 8/01 (p.2)",
      sourceA: "SPOURAL_27_Sports_Final_Schedule.pdf p.2",
      versionB: "Fixture: 9th January,2027",
      sourceB: "SPOURAL_27_Kho-Kho_Girls_Fixture.pdf p.1",
    },
    {
      key: "conflict-13-cricket-girls-venue",
      item: "Cricket Girls venue",
      sport: "Cricket",
      category: "Girls",
      versionA: "Overall: Dinsha Patel Sports Complex (p.1)",
      sourceA: "SPOURAL_27_Sports_Final_Schedule.pdf p.1",
      versionB: "Fixture header/schedule: CHARUSAT Main Ground",
      sourceB: "SPOURAL_27_Cricket_Girls_Fixture.pdf pp.1–2",
    },
    {
      key: "conflict-14-cricket-boys-girls-date-range",
      item: "Cricket Boys/Girls date range",
      sport: "Cricket",
      category: "Boys / Girls",
      versionA: "Headers: 4th To 11th January 2027",
      sourceA: "SPOURAL_27_Cricket_Boys_Fixture.pdf p.1",
      versionB: "Detailed schedules end with FINAL on 9/01/2027; overall 11/01 column blank",
      sourceB: "SPOURAL_27_Cricket_Boys_Fixture.pdf pp.1–2; SPOURAL_27_Cricket_Girls_Fixture.pdf pp.1–2; SPOURAL_27_Sports_Final_Schedule.pdf p.1",
    },
    {
      key: "conflict-15-cricket-boys-start-instruction",
      item: "Cricket Boys start instruction",
      sport: "Cricket",
      category: "Boys",
      versionA: "Header: Reporting 9:10–9:30 AM, Match Start 9:30 AM (p.2)",
      sourceA: "SPOURAL_27_Cricket_Boys_Fixture.pdf p.2",
      versionB: "All Boys matches timed 2:30–7:00 PM",
      sourceB: "SPOURAL_27_Cricket_Boys_Fixture.pdf p.2",
    },
    {
      key: "conflict-16-cricket-girls-overlaps",
      item: "Cricket Girls schedule overlaps",
      sport: "Cricket",
      category: "Girls",
      versionA: "M-7 and M-9 both 06/01/2027 9:30 AM; M-10 and M-12 both 07/01/2027 11:30 AM; stage blank for M-1–M-8",
      sourceA: "SPOURAL_27_Cricket_Girls_Fixture.pdf p.2",
      versionB: "Same venue header (CHARUSAT Main Ground)",
      sourceB: "SPOURAL_27_Cricket_Girls_Fixture.pdf p.2",
    },
    {
      key: "conflict-17-fest-end-date",
      item: "Fest end date",
      sport: "Fest-wide",
      category: "All",
      versionA: "Sports title: to 11th January 2027 (overall p.1)",
      sourceA: "SPOURAL_27_Sports_Final_Schedule.pdf p.1",
      versionB: "Cultural Day 3 is 13-01-2027 with closing ceremony",
      sourceB: "Cultural_Schedule.pdf p.3",
    },
    {
      key: "conflict-18-ultimate-frisbee-venue",
      item: "Ultimate Frisbee venue naming",
      sport: "Ultimate Frisbee",
      category: "Mix",
      versionA: "Overall Frisbee (Mix) 9/01: CHARUSAT Main Ground (p.2)",
      sourceA: "SPOURAL_27_Sports_Final_Schedule.pdf p.2",
      versionB: "Fixture: 9TH January 2027, CHARUSAT Cricket Ground",
      sourceB: "SPOURAL_27_Ultimate_Frisbee__Mix__Fixture.pdf p.1",
    },
    {
      key: "conflict-19-cricket-girls-vs-faculty-clashes",
      item: "Cricket Girls vs Faculty same-ground time clashes",
      sport: "Cricket",
      category: "Girls / Faculty",
      versionA: "Both detailed schedules print CHARUSAT Main Ground with identical start times 12 times across 04–08/01/2027 (incl. both semi-finals 08/01 9:30 & 11:30 AM); finals 9/01 Faculty 9:30 AM vs Girls 10:00 AM",
      sourceA: "SPOURAL_27_Cricket_Girls_Fixture.pdf p.2; SPOURAL_27_Cricket_Fcaulty_Fixture.pdf p.2",
      versionB: "Overall grid venue for Cricket Girls is Dinsha Patel Sports Complex, which would resolve the clash if correct — organiser confirmation needed",
      sourceB: "SPOURAL_27_Cricket_Girls_Fixture.pdf p.2; SPOURAL_27_Cricket_Fcaulty_Fixture.pdf p.2; SPOURAL_27_Sports_Final_Schedule.pdf p.1",
    },
    {
      key: "conflict-20-volleyball-venue-naming",
      item: "Volleyball venue naming",
      sport: "Volleyball",
      category: "Boys / Girls",
      versionA: "Overall: Indoor Volleyball Court (p.1)",
      sourceA: "SPOURAL_27_Sports_Final_Schedule.pdf p.1",
      versionB: "Fixture headers: Dinsha Patel Sports Complex (both Boys and Girls)",
      sourceB: "SPOURAL_27_Volleyball_Boys_Fixture.pdf p.1; SPOURAL_27_Volleyball_Girls_Fixture.pdf p.1",
    },
    {
      key: "conflict-21-indoor-venue-naming-variants",
      item: "Indoor venue naming variants",
      sport: "Multiple",
      category: "All",
      versionA: "Overall uses Indoor Sports, Dinsha Patel / Dinsha Patel Sports Complex / Outdoor Handball Court / Outdoor Tug of War Ground",
      sourceA: "SPOURAL_27_Sports_Final_Schedule.pdf pp.1–2",
      versionB: "Fixture headers use Dinsha Patel Sports Complex / Handball Court / Dinsha Patel Sports Ground variants for the same events",
      sourceB: "Fixture PDFs p.1 (see Section 3 per draw)",
    },
  ];

  return [...rawConflicts.map((c) => ({
    id: c.key,
    conflictKey: c.key,
    item: c.item,
    sport: c.sport,
    category: c.category,
    versionA: c.versionA,
    sourceA: c.sourceA,
    versionB: c.versionB,
    sourceB: c.sourceB,
    status: "PENDING_REVIEW" as const,
    createdAt: "2026-12-28T00:00:00.000Z",
    updatedAt: "2026-12-28T00:00:00.000Z",
  })), INTER_INSTITUTE_FOOTBALL_CONFLICT];
}
