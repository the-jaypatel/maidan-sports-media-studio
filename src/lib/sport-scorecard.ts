import type { Fixture } from "@/types";

export type SportScoreType =
  | "cricket"
  | "football"
  | "basketball"
  | "volleyball"
  | "table-tennis"
  | "chess"
  | "handball"
  | "kho-kho"
  | "tug-of-war"
  | "frisbee"
  | "pickleball";

export function detectSportType(sport: string): SportScoreType {
  const s = sport.toLowerCase();
  if (s.includes("cricket")) return "cricket";
  if (s.includes("football")) return "football";
  if (s.includes("basketball")) return "basketball";
  if (s.includes("volleyball")) return "volleyball";
  if (s.includes("table tennis")) return "table-tennis";
  if (s.includes("chess")) return "chess";
  if (s.includes("handball")) return "handball";
  if (s.includes("kho")) return "kho-kho";
  if (s.includes("tug of war")) return "tug-of-war";
  if (s.includes("frisbee")) return "frisbee";
  if (s.includes("pickle")) return "pickleball";
  return "football";
}

export interface CricketInningsStats {
  runs: number;
  wickets: number;
  balls: number;
  fours: number;
  sixes: number;
  wides: number;
  noBalls: number;
  byes: number;
  legByes: number;
}

export interface CricketBatter {
  name: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
}

export interface CricketBowler {
  name: string;
  balls: number;
  maidens: number;
  runs: number;
  wickets: number;
}

export interface CricketScoreState {
  oversLimit: number;
  wicketsLimit: number;
  battingSide: "A" | "B";
  innings: 1 | 2;
  target: number | null;
  teamA: CricketInningsStats;
  teamB: CricketInningsStats;
  striker: CricketBatter;
  nonStriker: CricketBatter;
  bowler: CricketBowler;
}

export interface SetScoreRow {
  set: number;
  a: number;
  b: number;
}

export interface SportScoreState {
  sportType: SportScoreType;
  cricket?: CricketScoreState;
  // Football / Handball / Basketball / Kho-Kho / Frisbee
  scoreA: number;
  scoreB: number;
  period: string;
  clockMinute: number;
  foulsA: number;
  foulsB: number;
  yellowA: number;
  yellowB: number;
  redA: number;
  redB: number;
  // Set / Round sports (Volleyball, TT, Pickleball, Tug of War)
  setsA: number;
  setsB: number;
  currentSet: number;
  pointsToWin: number;
  bestOf: number;
  servingSide: "A" | "B";
  setHistory: SetScoreRow[];
  // Chess
  chessBoard: string;
  chessResult: "" | "1 - 0" | "0 - 1" | "½ - ½";
  // Undo snapshot (single-level or stack up to 15)
  undoStack?: string[];
}

function emptyInnings(): CricketInningsStats {
  return {
    runs: 0,
    wickets: 0,
    balls: 0,
    fours: 0,
    sixes: 0,
    wides: 0,
    noBalls: 0,
    byes: 0,
    legByes: 0,
  };
}

export function formatOvers(balls: number): string {
  const ov = Math.floor(balls / 6);
  const rem = balls % 6;
  return `${ov}.${rem}`;
}

export function calcRunRate(runs: number, balls: number): string {
  if (balls <= 0) return "0.00";
  return (runs / (balls / 6)).toFixed(2);
}

export function getInitialScoreState(fixture: Fixture): SportScoreState {
  const sportType = detectSportType(fixture.sport);
  const saved = fixture.scoreDetails as Partial<SportScoreState> | undefined;
  if (saved && saved.sportType === sportType) {
    return {
      ...saved,
      sportType,
      scoreA: Number(saved.scoreA ?? 0),
      scoreB: Number(saved.scoreB ?? 0),
      period: saved.period || defaultPeriodFor(sportType),
      clockMinute: Number(saved.clockMinute ?? 0),
      foulsA: Number(saved.foulsA ?? 0),
      foulsB: Number(saved.foulsB ?? 0),
      yellowA: Number(saved.yellowA ?? 0),
      yellowB: Number(saved.yellowB ?? 0),
      redA: Number(saved.redA ?? 0),
      redB: Number(saved.redB ?? 0),
      setsA: Number(saved.setsA ?? 0),
      setsB: Number(saved.setsB ?? 0),
      currentSet: Number(saved.currentSet ?? 1),
      pointsToWin: Number(saved.pointsToWin ?? defaultPointsToWin(sportType)),
      bestOf: Number(saved.bestOf ?? 3),
      servingSide: saved.servingSide === "B" ? "B" : "A",
      setHistory: Array.isArray(saved.setHistory) ? saved.setHistory : [],
      chessBoard: saved.chessBoard || "Board 1",
      chessResult: saved.chessResult || "",
      cricket:
        sportType === "cricket"
          ? saved.cricket || defaultCricketState()
          : undefined,
      undoStack: Array.isArray(saved.undoStack) ? saved.undoStack : [],
    };
  }

  return {
    sportType,
    scoreA: 0,
    scoreB: 0,
    period: defaultPeriodFor(sportType),
    clockMinute: 0,
    foulsA: 0,
    foulsB: 0,
    yellowA: 0,
    yellowB: 0,
    redA: 0,
    redB: 0,
    setsA: 0,
    setsB: 0,
    currentSet: 1,
    pointsToWin: defaultPointsToWin(sportType),
    bestOf: 3,
    servingSide: "A",
    setHistory: [],
    chessBoard: "Board 1",
    chessResult: "",
    cricket: sportType === "cricket" ? defaultCricketState() : undefined,
    undoStack: [],
  };
}

function defaultPeriodFor(sportType: SportScoreType): string {
  switch (sportType) {
    case "football":
    case "handball":
      return "First Half";
    case "basketball":
      return "Q1";
    case "kho-kho":
      return "Innings 1 — Turn 1";
    case "frisbee":
      return "1st Half";
    case "volleyball":
    case "table-tennis":
    case "pickleball":
      return "Set 1";
    case "tug-of-war":
      return "Round 1";
    case "chess":
      return "In Progress";
    default:
      return "1st Innings";
  }
}

function defaultPointsToWin(sportType: SportScoreType): number {
  if (sportType === "volleyball") return 25;
  if (sportType === "table-tennis" || sportType === "pickleball") return 11;
  if (sportType === "frisbee") return 13;
  return 21;
}

function defaultCricketState(): CricketScoreState {
  return {
    oversLimit: 10,
    wicketsLimit: 10,
    battingSide: "A",
    innings: 1,
    target: null,
    teamA: emptyInnings(),
    teamB: emptyInnings(),
    striker: { name: "Batter 1", runs: 0, balls: 0, fours: 0, sixes: 0 },
    nonStriker: { name: "Batter 2", runs: 0, balls: 0, fours: 0, sixes: 0 },
    bowler: { name: "Bowler 1", balls: 0, maidens: 0, runs: 0, wickets: 0 },
  };
}

export function pushUndoSnapshot(state: SportScoreState): SportScoreState {
  const { undoStack = [], ...rest } = state;
  const snapshot = JSON.stringify(rest);
  return {
    ...state,
    undoStack: [snapshot, ...undoStack].slice(0, 15),
  };
}

export function popUndoSnapshot(state: SportScoreState): SportScoreState | null {
  if (!state.undoStack || state.undoStack.length === 0) return null;
  const [latest, ...remaining] = state.undoStack;
  try {
    const restored = JSON.parse(latest) as SportScoreState;
    return {
      ...restored,
      undoStack: remaining,
    };
  } catch {
    return null;
  }
}

export function formatScoreSummary(
  state: SportScoreState,
  teamAName = "Team A",
  teamBName = "Team B"
): string {
  switch (state.sportType) {
    case "cricket": {
      const c = state.cricket || defaultCricketState();
      const aStr = `${c.teamA.runs}/${c.teamA.wickets} (${formatOvers(c.teamA.balls)} ov)`;
      const bStr =
        c.innings === 2 || c.teamB.balls > 0 || c.teamB.runs > 0
          ? ` vs ${teamBName} ${c.teamB.runs}/${c.teamB.wickets} (${formatOvers(c.teamB.balls)} ov)`
          : "";
      return `${teamAName} ${aStr}${bStr}`;
    }
    case "volleyball":
    case "table-tennis":
    case "pickleball": {
      const sets = state.setHistory
        .map((s) => `${s.a}-${s.b}`)
        .join(", ");
      const liveSet =
        state.scoreA > 0 || state.scoreB > 0
          ? ` [Set ${state.currentSet}: ${state.scoreA}-${state.scoreB}]`
          : "";
      return `Sets ${state.setsA} – ${state.setsB}${sets ? ` (${sets})` : ""}${liveSet}`;
    }
    case "tug-of-war": {
      return `Pulls ${state.setsA} – ${state.setsB} (Best of ${state.bestOf})`;
    }
    case "chess": {
      return state.chessResult || state.period || "In Progress";
    }
    default: {
      return `${state.scoreA} – ${state.scoreB} (${state.period})`;
    }
  }
}
