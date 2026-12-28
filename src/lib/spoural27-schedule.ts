import type { Fixture, FixtureCategory } from "@/types";

export const SPOURAL_27_FEST_NAME =
  "SPOURAL 2027 — Annual Sports & Cultural Fest";
export const SPOURAL_27_REPORTING_TIME = "9:10 AM–9:30 AM";
export const SPOURAL_27_MATCH_START_TIME = "9:30 AM";
export const SPOURAL_27_SOURCE_DOCUMENT =
  "SPOURAL'27 Sports Final Schedule.pdf";
export const SPOURAL_27_SOURCE_PUBLIC_URL =
  "/docs/SPOURAL_27_Sports_Final_Schedule.pdf";

export const SPOURAL_27_CALENDAR_DAYS: {
  date: string;
  shortLabel: string;
  fullLabel: string;
  isEmptyDay?: boolean;
}[] = [
  { date: "2026-12-29", shortLabel: "29 DEC", fullLabel: "Tue, 29 Dec 2026" },
  { date: "2026-12-30", shortLabel: "30 DEC", fullLabel: "Wed, 30 Dec 2026" },
  { date: "2026-12-31", shortLabel: "31 DEC", fullLabel: "Thu, 31 Dec 2026" },
  { date: "2027-01-01", shortLabel: "01 JAN", fullLabel: "Fri, 1 Jan 2027", isEmptyDay: true },
  { date: "2027-01-02", shortLabel: "02 JAN", fullLabel: "Sat, 2 Jan 2027", isEmptyDay: true },
  { date: "2027-01-03", shortLabel: "03 JAN", fullLabel: "Sun, 3 Jan 2027", isEmptyDay: true },
  { date: "2027-01-04", shortLabel: "04 JAN", fullLabel: "Mon, 4 Jan 2027" },
  { date: "2027-01-05", shortLabel: "05 JAN", fullLabel: "Tue, 5 Jan 2027" },
  { date: "2027-01-06", shortLabel: "06 JAN", fullLabel: "Wed, 6 Jan 2027" },
  { date: "2027-01-07", shortLabel: "07 JAN", fullLabel: "Thu, 7 Jan 2027" },
  { date: "2027-01-08", shortLabel: "08 JAN", fullLabel: "Fri, 8 Jan 2027" },
  { date: "2027-01-09", shortLabel: "09 JAN", fullLabel: "Sat, 9 Jan 2027" },
  { date: "2027-01-10", shortLabel: "10 JAN", fullLabel: "Sun, 10 Jan 2027", isEmptyDay: true },
  {
    date: "2027-01-11",
    shortLabel: "11 JAN",
    fullLabel: "Mon, 11 Jan 2027",
    isEmptyDay: true,
  },
];

interface OfficialEventDef {
  srNo: number;
  eventName: string;
  sport: string;
  category: FixtureCategory;
  categoryDetail: string;
  venue: string;
  pointsDisplay: string;
  schedule: { date: string; stageCode: string }[];
  isUncertain?: boolean;
  uncertaintyNote?: string;
}

function stageLabelFromCode(code: string): string {
  if (code.startsWith("F")) return "Final";
  if (code.startsWith("S")) return "Semi-Final";
  return "Match";
}

export const SPOURAL_27_OFFICIAL_EVENTS: OfficialEventDef[] = [
  {
    srNo: 1,
    eventName: "Cricket Boys",
    sport: "Cricket",
    category: "BOYS",
    categoryDetail: "Boys",
    venue: "CHARUSAT Main Ground",
    pointsDisplay: "10-7-5",
    schedule: [
      { date: "2027-01-04", stageCode: "M-4" },
      { date: "2027-01-05", stageCode: "M-3" },
      { date: "2027-01-06", stageCode: "M-3" },
      { date: "2027-01-07", stageCode: "M-3" },
      { date: "2027-01-08", stageCode: "S-2" },
      { date: "2027-01-09", stageCode: "F-1" },
    ],
    isUncertain: true,
    uncertaintyNote:
      "Shares CHARUSAT Main Ground on 4/01–9/01 with Faculty Cricket; slot order not specified in PDF.",
  },
  {
    srNo: 2,
    eventName: "Cricket Girls",
    sport: "Cricket",
    category: "GIRLS",
    categoryDetail: "Girls",
    venue: "Dinsha Patel Sports Complex",
    pointsDisplay: "10-7-5",
    schedule: [
      { date: "2027-01-04", stageCode: "M-3" },
      { date: "2027-01-05", stageCode: "M-3" },
      { date: "2027-01-06", stageCode: "M-3" },
      { date: "2027-01-07", stageCode: "M-3" },
      { date: "2027-01-08", stageCode: "S-2" },
      { date: "2027-01-09", stageCode: "F-1" },
    ],
  },
  {
    srNo: 3,
    eventName: "Faculty Cricket",
    sport: "Cricket",
    category: "FACULTY",
    categoryDetail: "Faculty",
    venue: "CHARUSAT Main Ground",
    pointsDisplay: "",
    schedule: [
      { date: "2027-01-04", stageCode: "M-3" },
      { date: "2027-01-05", stageCode: "M-3" },
      { date: "2027-01-06", stageCode: "M-3" },
      { date: "2027-01-07", stageCode: "M-3" },
      { date: "2027-01-08", stageCode: "S-2" },
      { date: "2027-01-09", stageCode: "F-1" },
    ],
    isUncertain: true,
    uncertaintyNote:
      "Points cell is blank in PDF; shares CHARUSAT Main Ground on 4/01–9/01 with Cricket Boys.",
  },
  {
    srNo: 4,
    eventName: "Football Boys",
    sport: "Football",
    category: "BOYS",
    categoryDetail: "Boys",
    venue: "Hospital Ground",
    pointsDisplay: "10-7-5",
    schedule: [{ date: "2026-12-29", stageCode: "M" }],
  },
  {
    srNo: 5,
    eventName: "Football Girls",
    sport: "Football",
    category: "GIRLS",
    categoryDetail: "Girls",
    venue: "Hospital Ground",
    pointsDisplay: "10-7-5",
    schedule: [{ date: "2026-12-30", stageCode: "M" }],
  },
  {
    srNo: 6,
    eventName: "Chess Faculty",
    sport: "Chess",
    category: "FACULTY",
    categoryDetail: "Faculty",
    venue: "Indoor Sports, Dinsha Patel",
    pointsDisplay: "--",
    schedule: [{ date: "2027-01-06", stageCode: "M" }],
  },
  {
    srNo: 7,
    eventName: "Chess Boys",
    sport: "Chess",
    category: "BOYS",
    categoryDetail: "Boys",
    venue: "Indoor Sports, Dinsha Patel",
    pointsDisplay: "10-7-5",
    schedule: [
      { date: "2027-01-05", stageCode: "M" },
      { date: "2027-01-06", stageCode: "M" },
    ],
  },
  {
    srNo: 8,
    eventName: "Chess Girls",
    sport: "Chess",
    category: "GIRLS",
    categoryDetail: "Girls",
    venue: "Indoor Sports, Dinsha Patel",
    pointsDisplay: "10-7-5",
    schedule: [
      { date: "2027-01-05", stageCode: "M" },
      { date: "2027-01-06", stageCode: "M" },
    ],
  },
  {
    srNo: 9,
    eventName: "Volleyball Boys",
    sport: "Volleyball",
    category: "BOYS",
    categoryDetail: "Boys",
    venue: "Indoor Volleyball Court",
    pointsDisplay: "10-7-5",
    schedule: [{ date: "2027-01-05", stageCode: "M" }],
  },
  {
    srNo: 10,
    eventName: "Volleyball Girls",
    sport: "Volleyball",
    category: "GIRLS",
    categoryDetail: "Girls",
    venue: "Indoor Volleyball Court",
    pointsDisplay: "10-7-5",
    schedule: [{ date: "2027-01-06", stageCode: "M" }],
  },
  {
    srNo: 11,
    eventName: "Faculty [M] Volleyball",
    sport: "Volleyball",
    category: "FACULTY",
    categoryDetail: "Faculty (Men)",
    venue: "Indoor Volleyball Court",
    pointsDisplay: "--",
    schedule: [{ date: "2027-01-06", stageCode: "M" }],
  },
  {
    srNo: 12,
    eventName: "Tug of War Boys",
    sport: "Tug of War",
    category: "BOYS",
    categoryDetail: "Boys",
    venue: "Outdoor Tug of War Ground",
    pointsDisplay: "10-7-5",
    schedule: [{ date: "2027-01-07", stageCode: "M" }],
  },
  {
    srNo: 13,
    eventName: "Tug of War Girls",
    sport: "Tug of War",
    category: "GIRLS",
    categoryDetail: "Girls",
    venue: "Outdoor Tug of War Ground",
    pointsDisplay: "10-7-5",
    schedule: [{ date: "2027-01-06", stageCode: "M" }],
  },
  {
    srNo: 14,
    eventName: "Mix Tug of War (B&G)",
    sport: "Tug of War",
    category: "MIXED",
    categoryDetail: "Mixed (Boys & Girls)",
    venue: "Outdoor Tug of War Ground",
    pointsDisplay: "10-7-5",
    schedule: [{ date: "2027-01-08", stageCode: "M" }],
  },
  {
    srNo: 15,
    eventName: "Faculty Tug of War (M&F)",
    sport: "Tug of War",
    category: "FACULTY",
    categoryDetail: "Faculty (Men & Women)",
    venue: "Outdoor Tug of War Ground",
    pointsDisplay: "--",
    schedule: [{ date: "2027-01-08", stageCode: "M" }],
  },
  {
    srNo: 16,
    eventName: "Faculty Badminton (M&F)",
    sport: "Badminton",
    category: "FACULTY",
    categoryDetail: "Faculty (Men & Women)",
    venue: "Indoor Sports, Dinsha Patel",
    pointsDisplay: "--",
    schedule: [{ date: "2027-01-04", stageCode: "M" }],
  },
  {
    srNo: 17,
    eventName: "Badminton [B]",
    sport: "Badminton",
    category: "BOYS",
    categoryDetail: "Boys",
    venue: "Indoor Sports, Dinsha Patel",
    pointsDisplay: "10-7-5",
    schedule: [{ date: "2026-12-31", stageCode: "M" }],
  },
  {
    srNo: 18,
    eventName: "Badminton [G]",
    sport: "Badminton",
    category: "GIRLS",
    categoryDetail: "Girls",
    venue: "Indoor Sports, Dinsha Patel",
    pointsDisplay: "10-7-5",
    schedule: [{ date: "2027-01-04", stageCode: "M" }],
  },
  {
    srNo: 19,
    eventName: "Basketball Boys",
    sport: "Basketball",
    category: "BOYS",
    categoryDetail: "Boys",
    venue: "Indoor Sports, Dinsha Patel",
    pointsDisplay: "10-7-5",
    schedule: [{ date: "2027-01-07", stageCode: "M" }],
  },
  {
    srNo: 20,
    eventName: "Basketball Girls",
    sport: "Basketball",
    category: "GIRLS",
    categoryDetail: "Girls",
    venue: "Indoor Sports, Dinsha Patel",
    pointsDisplay: "10-7-5",
    schedule: [{ date: "2027-01-08", stageCode: "M" }],
  },
  {
    srNo: 21,
    eventName: "Table Tennis Boys",
    sport: "Table Tennis",
    category: "BOYS",
    categoryDetail: "Boys",
    venue: "Indoor Sports, Dinsha Patel",
    pointsDisplay: "5-3-1",
    schedule: [
      { date: "2026-12-31", stageCode: "M" },
      { date: "2027-01-04", stageCode: "M" },
    ],
  },
  {
    srNo: 22,
    eventName: "Table Tennis Girls",
    sport: "Table Tennis",
    category: "GIRLS",
    categoryDetail: "Girls",
    venue: "Indoor Sports, Dinsha Patel",
    pointsDisplay: "5-3-1",
    schedule: [
      { date: "2026-12-31", stageCode: "M" },
      { date: "2027-01-04", stageCode: "M" },
    ],
  },
  {
    srNo: 23,
    eventName: "Faculty Tennis Table M&F",
    sport: "Table Tennis",
    category: "FACULTY",
    categoryDetail: "Faculty (Men & Women)",
    venue: "Indoor Sports, Dinsha Patel",
    pointsDisplay: "--",
    schedule: [{ date: "2027-01-04", stageCode: "M" }],
  },
  {
    srNo: 24,
    eventName: "Kabaddi Boys",
    sport: "Kabaddi",
    category: "BOYS",
    categoryDetail: "Boys",
    venue: "Indoor Sports, Dinsha Patel",
    pointsDisplay: "10-7-5",
    schedule: [{ date: "2026-12-29", stageCode: "M" }],
  },
  {
    srNo: 25,
    eventName: "Kabaddi Girls",
    sport: "Kabaddi",
    category: "GIRLS",
    categoryDetail: "Girls",
    venue: "Indoor Sports, Dinsha Patel",
    pointsDisplay: "10-7-5",
    schedule: [{ date: "2026-12-30", stageCode: "M" }],
  },
  {
    srNo: 26,
    eventName: "Handball boys",
    sport: "Handball",
    category: "BOYS",
    categoryDetail: "Boys",
    venue: "Outdoor Handball Court",
    pointsDisplay: "10-7-5",
    schedule: [{ date: "2026-12-31", stageCode: "M" }],
  },
  {
    srNo: 27,
    eventName: "Handball girls",
    sport: "Handball",
    category: "GIRLS",
    categoryDetail: "Girls",
    venue: "Outdoor Handball Court",
    pointsDisplay: "10-7-5",
    schedule: [{ date: "2027-01-04", stageCode: "M" }],
  },
  {
    srNo: 28,
    eventName: "Frisbee (Mix)",
    sport: "Frisbee",
    category: "MIXED",
    categoryDetail: "Mixed",
    venue: "CHARUSAT Main Ground",
    pointsDisplay: "10-7-5",
    schedule: [{ date: "2027-01-09", stageCode: "M" }],
  },
  {
    srNo: 29,
    eventName: "Kho Kho boys",
    sport: "Kho Kho",
    category: "BOYS",
    categoryDetail: "Boys",
    venue: "Dinsha Patel Sports Complex",
    pointsDisplay: "-",
    schedule: [{ date: "2027-01-07", stageCode: "M" }],
    isUncertain: true,
    uncertaintyNote: "Points marked as '-' in official PDF.",
  },
  {
    srNo: 30,
    eventName: "Kho –Kho girls",
    sport: "Kho Kho",
    category: "GIRLS",
    categoryDetail: "Girls",
    venue: "Dinsha Patel Sports Complex",
    pointsDisplay: "--",
    schedule: [{ date: "2027-01-08", stageCode: "M" }],
    isUncertain: true,
    uncertaintyNote: "Points marked as '--' in official PDF.",
  },
  {
    srNo: 31,
    eventName: "Box Cricket (M) faculty",
    sport: "Box Cricket",
    category: "FACULTY",
    categoryDetail: "Faculty (Men)",
    venue: "Dinsha Patel Sports Complex",
    pointsDisplay: "--",
    schedule: [{ date: "2027-01-05", stageCode: "M" }],
  },
  {
    srNo: 32,
    eventName: "Box Cricket (F) faculty",
    sport: "Box Cricket",
    category: "FACULTY",
    categoryDetail: "Faculty (Women)",
    venue: "Dinsha Patel Sports Complex",
    pointsDisplay: "--",
    schedule: [{ date: "2027-01-05", stageCode: "M" }],
  },
  {
    srNo: 33,
    eventName: "Pickleball (M) faculty",
    sport: "Pickleball",
    category: "FACULTY",
    categoryDetail: "Faculty (Men)",
    venue: "Dinsha Patel Sports Complex",
    pointsDisplay: "--",
    schedule: [{ date: "2027-01-07", stageCode: "M" }],
  },
  {
    srNo: 34,
    eventName: "Pickleball (F) faculty",
    sport: "Pickleball",
    category: "FACULTY",
    categoryDetail: "Faculty (Women)",
    venue: "Dinsha Patel Sports Complex",
    pointsDisplay: "--",
    schedule: [{ date: "2027-01-07", stageCode: "M" }],
  },
  {
    srNo: 35,
    eventName: "Pickleball boys",
    sport: "Pickleball",
    category: "BOYS",
    categoryDetail: "Boys",
    venue: "Dinsha Patel Sports Complex",
    pointsDisplay: "--",
    schedule: [{ date: "2027-01-05", stageCode: "M" }],
    isUncertain: true,
    uncertaintyNote: "Points marked as '--' in official PDF.",
  },
  {
    srNo: 36,
    eventName: "Pickleball girls",
    sport: "Pickleball",
    category: "GIRLS",
    categoryDetail: "Girls",
    venue: "Dinsha Patel Sports Complex",
    pointsDisplay: "--",
    schedule: [{ date: "2027-01-06", stageCode: "M" }],
    isUncertain: true,
    uncertaintyNote: "Points marked as '--' in official PDF.",
  },
];

export function buildOfficialSpoural27Fixtures(): Fixture[] {
  const now = new Date().toISOString();
  const list: Fixture[] = [];

  for (const ev of SPOURAL_27_OFFICIAL_EVENTS) {
    for (const slot of ev.schedule) {
      list.push({
        id: `spoural27-sr${ev.srNo}-${slot.date}-${slot.stageCode}`,
        festName: SPOURAL_27_FEST_NAME,
        srNo: ev.srNo,
        eventName: ev.eventName,
        sport: ev.sport,
        category: ev.category,
        categoryDetail: ev.categoryDetail,
        scheduledDate: slot.date,
        reportingTime: SPOURAL_27_REPORTING_TIME,
        matchStartTime: SPOURAL_27_MATCH_START_TIME,
        stageCode: slot.stageCode,
        stageLabel: stageLabelFromCode(slot.stageCode),
        venue: ev.venue,
        pointsDisplay: ev.pointsDisplay,
        status: "SCHEDULED",
        isUncertain: Boolean(ev.isUncertain),
        uncertaintyNote: ev.uncertaintyNote,
        sourceDocument: SPOURAL_27_SOURCE_DOCUMENT,
        createdAt: now,
        updatedAt: now,
      });
    }
  }

  return list;
}
