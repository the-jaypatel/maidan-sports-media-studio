import type { Fixture, ScheduleConflict } from "@/types";

export const INTER_INSTITUTE_FOOTBALL_FEST_NAME =
  "Inter-Institute / Branch Football (Boys) Tournament 2027";

interface RawFootballMatch {
  matchNo: string;
  teamA: string;
  teamB: string;
  startTime: string;
  endTime: string;
  round: string;
  isConditional: boolean;
  isAiml?: boolean;
}

const MATCHES: RawFootballMatch[] = [
  {
    matchNo: "M1",
    teamA: "DEPSTAR-IT",
    teamB: "CSPIT-CSE",
    startTime: "9:20 AM",
    endTime: "9:52 AM",
    round: "Preliminary",
    isConditional: false,
  },
  {
    matchNo: "M2",
    teamA: "BDIAS",
    teamB: "PDPIAS",
    startTime: "9:52 AM",
    endTime: "10:24 AM",
    round: "Round of 16",
    isConditional: false,
  },
  {
    matchNo: "M3",
    teamA: "CMPICA",
    teamB: "HIIM & CLASS",
    startTime: "10:24 AM",
    endTime: "10:56 AM",
    round: "Round of 16",
    isConditional: false,
  },
  {
    matchNo: "M4",
    teamA: "RPCP",
    teamB: "ARIP",
    startTime: "10:56 AM",
    endTime: "11:28 AM",
    round: "Round of 16",
    isConditional: false,
  },
  {
    matchNo: "M5",
    teamA: "CSPIT-AIML",
    teamB: "MTIN",
    startTime: "11:28 AM",
    endTime: "12:00 PM",
    round: "Round of 16",
    isConditional: false,
    isAiml: true,
  },
  {
    matchNo: "M6",
    teamA: "DEPSTAR-CE",
    teamB: "CSPIT-CE",
    startTime: "12:00 PM",
    endTime: "12:32 PM",
    round: "Round of 16",
    isConditional: false,
  },
  {
    matchNo: "M7",
    teamA: "CSPIT-EC",
    teamB: "CSPIT-ME",
    startTime: "12:32 PM",
    endTime: "1:04 PM",
    round: "Round of 16",
    isConditional: false,
  },
  {
    matchNo: "M8",
    teamA: "CSPIT-IT",
    teamB: "DEPSTAR-CSE",
    startTime: "1:04 PM",
    endTime: "1:36 PM",
    round: "Round of 16",
    isConditional: false,
  },
  {
    matchNo: "M9",
    teamA: "CSPIT-CL+EE",
    teamB: "Winner M1",
    startTime: "1:36 PM",
    endTime: "2:08 PM",
    round: "Round of 16",
    isConditional: true,
  },
  {
    matchNo: "M10",
    teamA: "Winner M2",
    teamB: "Winner M3",
    startTime: "2:08 PM",
    endTime: "2:40 PM",
    round: "Quarter Final 1",
    isConditional: true,
  },
  {
    matchNo: "M11",
    teamA: "Winner M4",
    teamB: "Winner M5",
    startTime: "2:40 PM",
    endTime: "3:12 PM",
    round: "Quarter Final 2",
    isConditional: true,
  },
  {
    matchNo: "M12",
    teamA: "Winner M6",
    teamB: "Winner M7",
    startTime: "3:12 PM",
    endTime: "3:44 PM",
    round: "Quarter Final 3",
    isConditional: true,
  },
  {
    matchNo: "M13",
    teamA: "Winner M8",
    teamB: "Winner M9",
    startTime: "3:44 PM",
    endTime: "4:16 PM",
    round: "Quarter Final 4",
    isConditional: true,
  },
  {
    matchNo: "M14",
    teamA: "Winner M10",
    teamB: "Winner M11",
    startTime: "4:16 PM",
    endTime: "4:48 PM",
    round: "Semi Final 1",
    isConditional: true,
  },
  {
    matchNo: "M15",
    teamA: "Winner M12",
    teamB: "Winner M13",
    startTime: "4:48 PM",
    endTime: "5:20 PM",
    round: "Semi Final 2",
    isConditional: true,
  },
  {
    matchNo: "M16",
    teamA: "Loser M14",
    teamB: "Loser M15",
    startTime: "5:20 PM",
    endTime: "5:52 PM",
    round: "Third Place",
    isConditional: true,
  },
  {
    matchNo: "M17",
    teamA: "Winner M14",
    teamB: "Winner M15",
    startTime: "5:52 PM",
    endTime: "6:24 PM",
    round: "Final",
    isConditional: true,
  },
];

export function getInterInstituteFootball2027Fixtures(): Fixture[] {
  return MATCHES.map((m, idx) => {
    const extId = `iib-fb-boys-2027-${m.matchNo.toLowerCase()}`;
    return {
      id: extId,
      externalFixtureId: extId,
      festName: INTER_INSTITUTE_FOOTBALL_FEST_NAME,
      srNo: idx + 1,
      eventName: `Football (Boys) — ${m.round}`,
      sport: "Football",
      category: "BOYS",
      categoryDetail: "Boys • Inter-Institute / Branch",
      department: m.isAiml ? "CSPIT-AIML" : undefined,
      scheduledDate: "2026-12-29",
      dateRaw: "Tuesday, 29 December 2026",
      reportingTime: "9:00 AM",
      matchStartTime: m.startTime,
      expectedEndTime: m.endTime,
      matchDuration: "32 min (15m + 2m HT + 15m)",
      matchNo: m.matchNo,
      stageCode: m.matchNo,
      stageLabel: m.round,
      venue: "CHARUSAT Hospital Ground",
      pointsDisplay: "",
      status: "SCHEDULED",
      teamA: m.teamA,
      teamB: m.teamB,
      matchFormat: "6-a-side (15m + 2m HT + 15m)",
      isConditional: m.isConditional,
      qualificationCondition: m.isConditional
        ? `Bracket dependency: ${m.teamA} vs ${m.teamB}`
        : undefined,
      aimlStatus: m.isAiml ? "confirmed_opening_fixture" : undefined,
      aimlEvidence: m.isAiml
        ? "Printed Bracket M5: CSPIT-AIML vs MTIN (11:28 AM–12:00 PM)"
        : undefined,
      sourceFile:
        "Inter-Institute / Branch Football (Boys) Tournament 2027 Printed Bracket",
      sourcePage: "1",
      verificationStatus: m.isAiml ? "PENDING_REVIEW" : "VERIFIED",
      isUncertain: Boolean(m.isAiml || m.isConditional),
      uncertaintyNote: m.isAiml
        ? "Discrepancy flagged: handwritten/rough sheet lists Match 3 (CSPIT CL+EE vs CSPIT-AIML at 10:00 AM). Provisional printed bracket M5 preserved pending admin verification."
        : m.isConditional
          ? "Bracket progression pending completion of prior round matches."
          : undefined,
      sourceDocument:
        "Inter-Institute / Branch Football (Boys) Tournament 2027 Printed Bracket",
      createdAt: "2026-12-29T00:00:00.000Z",
      updatedAt: "2026-12-29T00:00:00.000Z",
    };
  });
}

export const INTER_INSTITUTE_FOOTBALL_CONFLICT: ScheduleConflict = {
  id: "iib-fb-boys-2027-conflict-aiml-m5-vs-rough-m3",
  conflictKey: "iib-fb-boys-2027-conflict-aiml-m5-vs-rough-m3",
  item: "Inter-Institute Football (Boys) 2027 — AIML Match Time & Opponent",
  sport: "Football",
  category: "Boys",
  versionA:
    "Main Printed Bracket M5: CSPIT-AIML vs MTIN at 11:28 AM–12:00 PM (Round of 16, CHARUSAT Hospital Ground)",
  sourceA:
    "Inter-Institute / Branch Football (Boys) Tournament 2027 Printed Bracket",
  versionB:
    "Handwritten / Rough Match List Match 3: CSPIT CL+EE vs CSPIT-AIML at 10:00 AM",
  sourceB: "Handwritten / Rough Match List (unpublished until verified)",
  status: "PENDING_REVIEW",
  createdAt: "2026-12-29T00:00:00.000Z",
  updatedAt: "2026-12-29T00:00:00.000Z",
};
