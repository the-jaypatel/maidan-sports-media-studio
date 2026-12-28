"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  Play,
  Radio,
  RotateCcw,
  Settings2,
  Trophy,
  X,
} from "lucide-react";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";
import {
  calcRunRate,
  formatOvers,
  formatScoreSummary,
  getInitialScoreState,
  popUndoSnapshot,
  pushUndoSnapshot,
  type CricketInningsStats,
  type SportScoreState,
} from "@/lib/sport-scorecard";
import type { Fixture, FixtureStatus } from "@/types";

function isAiml(name?: string) {
  return Boolean(name && name.toUpperCase().includes("AIML"));
}

export function SportScorecard({
  fixture,
  readOnly = true,
  onFixtureUpdated,
}: {
  fixture: Fixture;
  readOnly?: boolean;
  onFixtureUpdated?: (updated: Fixture) => void;
}) {
  const [state, setState] = useState<SportScoreState>(() =>
    getInitialScoreState(fixture)
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showRules, setShowRules] = useState(false);
  const [confirmComplete, setConfirmComplete] = useState(false);
  const [selectedWinner, setSelectedWinner] = useState(fixture.winner || "");
  const [resultNotes, setResultNotes] = useState(fixture.resultNotes || "");
  const [eventPlayer, setEventPlayer] = useState("");
  const [eventMinute, setEventMinute] = useState("");

  useEffect(() => {
    setState(getInitialScoreState(fixture));
    setSelectedWinner(fixture.winner || "");
    setResultNotes(fixture.resultNotes || "");
  }, [fixture]);

  const teamAName = fixture.teamA || "TBD";
  const teamBName = fixture.teamB || "TBD";
  const sportType = state.sportType;

  async function persistState(
    nextState: SportScoreState,
    opts?: {
      status?: FixtureStatus;
      winner?: string | null;
      timelineLabel?: string;
      timelineDetail?: string;
    }
  ) {
    if (saving) return;
    setSaving(true);
    setErrorMsg(null);
    setFeedback(null);
    setState(nextState);

    const summary = formatScoreSummary(nextState, teamAName, teamBName);
    try {
      const res = await fetch(
        `/api/spoural/matches/${encodeURIComponent(fixture.id)}/score`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status: opts?.status || fixture.status,
            scoreSummary: summary,
            winner:
              opts?.winner !== undefined
                ? opts.winner
                : fixture.winner || null,
            resultNotes: resultNotes || null,
            scoreDetails: nextState as unknown as Record<string, unknown>,
            timelineEntry: opts?.timelineLabel
              ? {
                  label: opts.timelineLabel,
                  detail: opts.timelineDetail || summary,
                }
              : undefined,
          }),
        }
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(json.error || "Failed to save score.");
        return;
      }
      if (json.fixture && onFixtureUpdated) {
        onFixtureUpdated(json.fixture);
      }
      setFeedback("Scoreboard updated & synchronized live.");
    } catch {
      setErrorMsg("Network error while updating score.");
    } finally {
      setSaving(false);
    }
  }

  function handleUndo() {
    const restored = popUndoSnapshot(state);
    if (!restored) return;
    persistState(restored, {
      timelineLabel: "Undo Last Action",
      timelineDetail: "Reverted previous scoring action",
    });
  }

  // ---- CRICKET ACTIONS ----
  function applyCricketBall(
    kind:
      | "RUNS"
      | "WIDE"
      | "NOBALL"
      | "BYE"
      | "LEGBYE"
      | "WICKET",
    runsVal = 0
  ) {
    if (!state.cricket) return;
    const snap = pushUndoSnapshot(state);
    const c = structuredClone(snap.cricket!);
    const inn: CricketInningsStats =
      c.battingSide === "A" ? c.teamA : c.teamB;

    if (kind === "RUNS") {
      inn.runs += runsVal;
      inn.balls += 1;
      if (runsVal === 4) inn.fours += 1;
      if (runsVal === 6) inn.sixes += 1;

      c.striker.runs += runsVal;
      c.striker.balls += 1;
      if (runsVal === 4) c.striker.fours += 1;
      if (runsVal === 6) c.striker.sixes += 1;

      c.bowler.balls += 1;
      c.bowler.runs += runsVal;

      if (runsVal % 2 === 1) {
        const tmp = c.striker;
        c.striker = c.nonStriker;
        c.nonStriker = tmp;
      }
    } else if (kind === "WIDE") {
      inn.runs += 1 + runsVal;
      inn.wides += 1 + runsVal;
      c.bowler.runs += 1 + runsVal;
    } else if (kind === "NOBALL") {
      inn.runs += 1 + runsVal;
      inn.noBalls += 1;
      c.striker.runs += runsVal;
      c.bowler.runs += 1 + runsVal;
    } else if (kind === "BYE") {
      inn.runs += runsVal;
      inn.byes += runsVal;
      inn.balls += 1;
      c.striker.balls += 1;
      c.bowler.balls += 1;
    } else if (kind === "LEGBYE") {
      inn.runs += runsVal;
      inn.legByes += runsVal;
      inn.balls += 1;
      c.striker.balls += 1;
      c.bowler.balls += 1;
    } else if (kind === "WICKET") {
      inn.wickets += 1;
      inn.balls += 1;
      c.striker.balls += 1;
      c.bowler.balls += 1;
      c.bowler.wickets += 1;
      c.striker = {
        name: `Batter ${inn.wickets + 2}`,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
      };
    }

    // End of over strike rotation
    if (
      (kind === "RUNS" || kind === "BYE" || kind === "LEGBYE" || kind === "WICKET") &&
      inn.balls > 0 &&
      inn.balls % 6 === 0
    ) {
      const tmp = c.striker;
      c.striker = c.nonStriker;
      c.nonStriker = tmp;
    }

    const label =
      kind === "WICKET"
        ? "WICKET!"
        : kind === "WIDE"
          ? "Wide"
          : kind === "NOBALL"
            ? "No Ball"
            : kind === "BYE"
              ? `Bye (${runsVal})`
              : kind === "LEGBYE"
                ? `Leg Bye (${runsVal})`
                : runsVal === 4
                  ? "FOUR!"
                  : runsVal === 6
                    ? "SIX!"
                    : `${runsVal} run(s)`;

    persistState(
      { ...snap, cricket: c },
      { timelineLabel: label }
    );
  }

  function switchCricketInnings() {
    if (!state.cricket) return;
    const snap = pushUndoSnapshot(state);
    const c = structuredClone(snap.cricket!);
    const firstInn = c.battingSide === "A" ? c.teamA : c.teamB;
    c.target = firstInn.runs + 1;
    c.innings = 2;
    c.battingSide = c.battingSide === "A" ? "B" : "A";
    c.striker = { name: "Batter 1", runs: 0, balls: 0, fours: 0, sixes: 0 };
    c.nonStriker = { name: "Batter 2", runs: 0, balls: 0, fours: 0, sixes: 0 };
    c.bowler = { name: "Bowler 1", balls: 0, maidens: 0, runs: 0, wickets: 0 };
    persistState(
      { ...snap, cricket: c, period: "2nd Innings" },
      {
        timelineLabel: "2nd Innings Started",
        timelineDetail: `Target: ${c.target} runs`,
      }
    );
  }

  // ---- RENDER BROADCAST HEADER ----
  const isLive = fixture.status === "LIVE";
  const isCompleted = fixture.status === "COMPLETED";

  return (
    <div className="space-y-4">
      {/* Broadcast Scoreboard Card */}
      <Card className="overflow-hidden border-zinc-800 bg-gradient-to-b from-[#13141B] via-[#0D0E14] to-[#09090D] shadow-2xl">
        {/* Top Broadcast Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 bg-zinc-950/70 px-5 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FF7A47]">
              MATCH CENTRE
            </span>
            <span className="text-zinc-700">•</span>
            <Badge variant="orange">{fixture.sport}</Badge>
            <Badge variant="default">
              {fixture.categoryDetail || fixture.category}
            </Badge>
            {fixture.matchNo && <Badge variant="muted">{fixture.matchNo}</Badge>}
          </div>
          <div className="flex items-center gap-2">
            {isLive ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF5A1F]/40 bg-[#FF5A1F]/15 px-3 py-1 text-[11px] font-bold text-[#FF7A47]">
                <span className="h-2 w-2 rounded-full bg-[#FF5A1F] animate-pulse" />
                LIVE
              </span>
            ) : (
              <Badge variant={isCompleted ? "success" : "default"}>
                {fixture.status}
              </Badge>
            )}
          </div>
        </div>

        {/* Sport-Specific Broadcast Display */}
        <div className="p-5 sm:p-7 space-y-5">
          {sportType === "cricket" && state.cricket ? (
            <CricketBroadcastBody
              teamAName={teamAName}
              teamBName={teamBName}
              cricket={state.cricket}
            />
          ) : sportType === "volleyball" ||
            sportType === "table-tennis" ||
            sportType === "pickleball" ||
            sportType === "tug-of-war" ? (
            <SetRoundBroadcastBody
              teamAName={teamAName}
              teamBName={teamBName}
              state={state}
              isTugOfWar={sportType === "tug-of-war"}
            />
          ) : sportType === "chess" ? (
            <ChessBroadcastBody
              teamAName={teamAName}
              teamBName={teamBName}
              state={state}
            />
          ) : (
            <ClockScoreBroadcastBody
              teamAName={teamAName}
              teamBName={teamBName}
              state={state}
              sportType={sportType}
            />
          )}

          {/* Winner Banner */}
          {fixture.winner && (
            <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 flex items-center justify-center gap-2 text-xs font-bold text-amber-300">
              <Trophy className="h-4 w-4" />
              WINNER: {fixture.winner}
            </div>
          )}

          {/* Venue & Timing Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-zinc-800/70 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#FF5A1F]" />
              {fixture.venue}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-zinc-500" />
              {fixture.dateRaw || fixture.scheduledDate || "Date TBA"} •{" "}
              {fixture.matchStartTime}
            </span>
          </div>
        </div>
      </Card>

      {/* Authorized Scorekeeper Controls */}
      {!readOnly && (
        <Card className="p-5 sm:p-6 border-zinc-800 bg-zinc-900/80 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-xl font-bold uppercase text-white flex items-center gap-2">
                <Radio className="h-5 w-5 text-[#FF5A1F]" />
                {fixture.sport} Scorekeeper Controls
              </h3>
              <p className="text-xs text-zinc-400">
                Every action saves to Supabase and broadcasts live to public
                visitors.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {fixture.status === "SCHEDULED" && (
                <Button
                  size="sm"
                  disabled={saving}
                  onClick={() =>
                    persistState(state, {
                      status: "LIVE",
                      timelineLabel: "Match Started",
                    })
                  }
                  className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold"
                >
                  <Play className="h-3.5 w-3.5 mr-1" />
                  START MATCH
                </Button>
              )}
              <Button
                size="sm"
                variant="secondary"
                disabled={saving || !state.undoStack?.length}
                onClick={handleUndo}
              >
                <RotateCcw className="h-3.5 w-3.5 mr-1" />
                Undo ({state.undoStack?.length || 0})
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowRules((v) => !v)}
              >
                <Settings2 className="h-3.5 w-3.5 mr-1" />
                Rules
              </Button>
            </div>
          </div>

          {feedback && (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {feedback}
            </div>
          )}
          {errorMsg && (
            <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {errorMsg}
            </div>
          )}

          {/* Configurable Rules Panel */}
          {showRules && (
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {sportType === "cricket" && state.cricket ? (
                <>
                  <div>
                    <label className="text-[11px] text-zinc-400">
                      Overs Limit
                    </label>
                    <Input
                      type="number"
                      min={1}
                      max={50}
                      value={state.cricket.oversLimit}
                      onChange={(e) =>
                        setState({
                          ...state,
                          cricket: {
                            ...state.cricket!,
                            oversLimit: Number(e.target.value) || 10,
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-zinc-400">
                      Striker Name
                    </label>
                    <Input
                      value={state.cricket.striker.name}
                      onChange={(e) =>
                        setState({
                          ...state,
                          cricket: {
                            ...state.cricket!,
                            striker: {
                              ...state.cricket!.striker,
                              name: e.target.value,
                            },
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-zinc-400">
                      Bowler Name
                    </label>
                    <Input
                      value={state.cricket.bowler.name}
                      onChange={(e) =>
                        setState({
                          ...state,
                          cricket: {
                            ...state.cricket!,
                            bowler: {
                              ...state.cricket!.bowler,
                              name: e.target.value,
                            },
                          },
                        })
                      }
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="text-[11px] text-zinc-400">
                      Best Of (Sets/Pulls)
                    </label>
                    <Input
                      type="number"
                      min={1}
                      max={7}
                      value={state.bestOf}
                      onChange={(e) =>
                        setState({
                          ...state,
                          bestOf: Number(e.target.value) || 3,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-zinc-400">
                      Points To Win Set
                    </label>
                    <Input
                      type="number"
                      min={1}
                      max={50}
                      value={state.pointsToWin}
                      onChange={(e) =>
                        setState({
                          ...state,
                          pointsToWin: Number(e.target.value) || 21,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-zinc-400">
                      Chess Board #
                    </label>
                    <Input
                      value={state.chessBoard}
                      onChange={(e) =>
                        setState({ ...state, chessBoard: e.target.value })
                      }
                    />
                  </div>
                </>
              )}
            </div>
          )}

          {/* Sport-Specific Scoring Pad */}
          {sportType === "cricket" && state.cricket && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {[0, 1, 2, 3, 4, 5, 6].map((r) => (
                  <Button
                    key={r}
                    size="sm"
                    variant={r === 4 || r === 6 ? "primary" : "secondary"}
                    disabled={saving}
                    onClick={() => applyCricketBall("RUNS", r)}
                    className="min-w-[48px] font-extrabold"
                  >
                    {r}
                  </Button>
                ))}
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={saving}
                  onClick={() => applyCricketBall("WIDE", 0)}
                >
                  Wide
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={saving}
                  onClick={() => applyCricketBall("NOBALL", 0)}
                >
                  No Ball
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={saving}
                  onClick={() => applyCricketBall("BYE", 1)}
                >
                  Bye +1
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={saving}
                  onClick={() => applyCricketBall("LEGBYE", 1)}
                >
                  Leg Bye +1
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  disabled={saving}
                  onClick={() => applyCricketBall("WICKET")}
                >
                  Wicket
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={saving}
                  onClick={() => {
                    const c = structuredClone(state.cricket!);
                    const tmp = c.striker;
                    c.striker = c.nonStriker;
                    c.nonStriker = tmp;
                    persistState({ ...state, cricket: c });
                  }}
                >
                  Swap Strike
                </Button>
                {state.cricket.innings === 1 && (
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={saving}
                    onClick={switchCricketInnings}
                  >
                    End 1st Innings &amp; Start 2nd
                  </Button>
                )}
              </div>
            </div>
          )}

          {(sportType === "football" || sportType === "handball") && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <Input
                  value={eventPlayer}
                  onChange={(e) => setEventPlayer(e.target.value)}
                  placeholder="Player name (optional)"
                />
                <Input
                  value={eventMinute}
                  onChange={(e) => setEventMinute(e.target.value)}
                  placeholder="Minute (e.g. 42')"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  disabled={saving}
                  onClick={() => {
                    const snap = pushUndoSnapshot(state);
                    persistState(
                      { ...snap, scoreA: snap.scoreA + 1 },
                      {
                        timelineLabel: `Goal — ${teamAName}`,
                        timelineDetail: [eventPlayer, eventMinute]
                          .filter(Boolean)
                          .join(" • "),
                      }
                    );
                  }}
                >
                  +1 Goal {teamAName}
                </Button>
                <Button
                  size="sm"
                  disabled={saving}
                  onClick={() => {
                    const snap = pushUndoSnapshot(state);
                    persistState(
                      { ...snap, scoreB: snap.scoreB + 1 },
                      {
                        timelineLabel: `Goal — ${teamBName}`,
                        timelineDetail: [eventPlayer, eventMinute]
                          .filter(Boolean)
                          .join(" • "),
                      }
                    );
                  }}
                >
                  +1 Goal {teamBName}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={saving}
                  onClick={() => {
                    const snap = pushUndoSnapshot(state);
                    persistState(
                      { ...snap, yellowA: snap.yellowA + 1 },
                      {
                        timelineLabel: `Yellow Card — ${teamAName}`,
                        timelineDetail: [eventPlayer, eventMinute]
                          .filter(Boolean)
                          .join(" • "),
                      }
                    );
                  }}
                >
                  Yellow ({teamAName})
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={saving}
                  onClick={() => {
                    const snap = pushUndoSnapshot(state);
                    persistState(
                      { ...snap, yellowB: snap.yellowB + 1 },
                      {
                        timelineLabel: `Yellow Card — ${teamBName}`,
                        timelineDetail: [eventPlayer, eventMinute]
                          .filter(Boolean)
                          .join(" • "),
                      }
                    );
                  }}
                >
                  Yellow ({teamBName})
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  disabled={saving}
                  onClick={() => {
                    const snap = pushUndoSnapshot(state);
                    persistState(
                      { ...snap, redA: snap.redA + 1 },
                      {
                        timelineLabel: `Red Card — ${teamAName}`,
                        timelineDetail: [eventPlayer, eventMinute]
                          .filter(Boolean)
                          .join(" • "),
                      }
                    );
                  }}
                >
                  Red ({teamAName})
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  disabled={saving}
                  onClick={() => {
                    const snap = pushUndoSnapshot(state);
                    persistState(
                      { ...snap, redB: snap.redB + 1 },
                      {
                        timelineLabel: `Red Card — ${teamBName}`,
                        timelineDetail: [eventPlayer, eventMinute]
                          .filter(Boolean)
                          .join(" • "),
                      }
                    );
                  }}
                >
                  Red ({teamBName})
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  "First Half",
                  "Half Time",
                  "Second Half",
                  "Extra Time",
                  "Full Time",
                ].map((p) => (
                  <Button
                    key={p}
                    size="sm"
                    variant={state.period === p ? "primary" : "ghost"}
                    disabled={saving}
                    onClick={() =>
                      persistState(
                        { ...pushUndoSnapshot(state), period: p },
                        { timelineLabel: p }
                      )
                    }
                  >
                    {p}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {sportType === "basketball" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3].map((pts) => (
                  <Button
                    key={`a-${pts}`}
                    size="sm"
                    disabled={saving}
                    onClick={() => {
                      const snap = pushUndoSnapshot(state);
                      persistState(
                        { ...snap, scoreA: snap.scoreA + pts },
                        { timelineLabel: `+${pts} ${teamAName}` }
                      );
                    }}
                  >
                    +{pts} {teamAName}
                  </Button>
                ))}
                {[1, 2, 3].map((pts) => (
                  <Button
                    key={`b-${pts}`}
                    size="sm"
                    variant="secondary"
                    disabled={saving}
                    onClick={() => {
                      const snap = pushUndoSnapshot(state);
                      persistState(
                        { ...snap, scoreB: snap.scoreB + pts },
                        { timelineLabel: `+${pts} ${teamBName}` }
                      );
                    }}
                  >
                    +{pts} {teamBName}
                  </Button>
                ))}
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={saving}
                  onClick={() => {
                    const snap = pushUndoSnapshot(state);
                    persistState({ ...snap, foulsA: snap.foulsA + 1 });
                  }}
                >
                  Foul {teamAName} ({state.foulsA})
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={saving}
                  onClick={() => {
                    const snap = pushUndoSnapshot(state);
                    persistState({ ...snap, foulsB: snap.foulsB + 1 });
                  }}
                >
                  Foul {teamBName} ({state.foulsB})
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {["Q1", "Q2", "Q3", "Q4", "OT"].map((q) => (
                  <Button
                    key={q}
                    size="sm"
                    variant={state.period === q ? "primary" : "ghost"}
                    disabled={saving}
                    onClick={() =>
                      persistState(
                        { ...pushUndoSnapshot(state), period: q },
                        { timelineLabel: `Quarter ${q}` }
                      )
                    }
                  >
                    {q}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {(sportType === "volleyball" ||
            sportType === "table-tennis" ||
            sportType === "pickleball") && (
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                disabled={saving}
                onClick={() => {
                  const snap = pushUndoSnapshot(state);
                  persistState(
                    { ...snap, scoreA: snap.scoreA + 1, servingSide: "A" },
                    { timelineLabel: `Point ${teamAName}` }
                  );
                }}
              >
                +1 Point {teamAName}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={saving}
                onClick={() => {
                  const snap = pushUndoSnapshot(state);
                  persistState(
                    { ...snap, scoreB: snap.scoreB + 1, servingSide: "B" },
                    { timelineLabel: `Point ${teamBName}` }
                  );
                }}
              >
                +1 Point {teamBName}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={saving || (state.scoreA === 0 && state.scoreB === 0)}
                onClick={() => {
                  const snap = pushUndoSnapshot(state);
                  const wonA = snap.scoreA > snap.scoreB;
                  const nextSets = [
                    ...snap.setHistory,
                    { set: snap.currentSet, a: snap.scoreA, b: snap.scoreB },
                  ];
                  persistState(
                    {
                      ...snap,
                      setsA: snap.setsA + (wonA ? 1 : 0),
                      setsB: snap.setsB + (wonA ? 0 : 1),
                      setHistory: nextSets,
                      currentSet: snap.currentSet + 1,
                      scoreA: 0,
                      scoreB: 0,
                      period: `Set ${snap.currentSet + 1}`,
                    },
                    {
                      timelineLabel: `Set ${snap.currentSet} Won by ${wonA ? teamAName : teamBName}`,
                    }
                  );
                }}
              >
                Complete Set {state.currentSet}
              </Button>
            </div>
          )}

          {sportType === "tug-of-war" && (
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                disabled={saving}
                onClick={() => {
                  const snap = pushUndoSnapshot(state);
                  persistState(
                    {
                      ...snap,
                      setsA: snap.setsA + 1,
                      currentSet: snap.currentSet + 1,
                      setHistory: [
                        ...snap.setHistory,
                        { set: snap.currentSet, a: 1, b: 0 },
                      ],
                    },
                    { timelineLabel: `Pull ${snap.currentSet} Won by ${teamAName}` }
                  );
                }}
              >
                {teamAName} Wins Pull
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={saving}
                onClick={() => {
                  const snap = pushUndoSnapshot(state);
                  persistState(
                    {
                      ...snap,
                      setsB: snap.setsB + 1,
                      currentSet: snap.currentSet + 1,
                      setHistory: [
                        ...snap.setHistory,
                        { set: snap.currentSet, a: 0, b: 1 },
                      ],
                    },
                    { timelineLabel: `Pull ${snap.currentSet} Won by ${teamBName}` }
                  );
                }}
              >
                {teamBName} Wins Pull
              </Button>
            </div>
          )}

          {sportType === "chess" && (
            <div className="flex flex-wrap gap-2">
              {(["1 - 0", "0 - 1", "½ - ½"] as const).map((resVal) => (
                <Button
                  key={resVal}
                  size="sm"
                  variant={state.chessResult === resVal ? "primary" : "secondary"}
                  disabled={saving}
                  onClick={() => {
                    const snap = pushUndoSnapshot(state);
                    persistState(
                      { ...snap, chessResult: resVal, period: "Result Recorded" },
                      { timelineLabel: `Chess Result: ${resVal}` }
                    );
                  }}
                >
                  {resVal === "1 - 0"
                    ? `White Win (${teamAName})`
                    : resVal === "0 - 1"
                      ? `Black Win (${teamBName})`
                      : "Draw (½ - ½)"}
                </Button>
              ))}
            </div>
          )}

          {(sportType === "kho-kho" || sportType === "frisbee") && (
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                disabled={saving}
                onClick={() => {
                  const snap = pushUndoSnapshot(state);
                  persistState(
                    { ...snap, scoreA: snap.scoreA + 1 },
                    { timelineLabel: `+1 Point ${teamAName}` }
                  );
                }}
              >
                +1 Point {teamAName}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={saving}
                onClick={() => {
                  const snap = pushUndoSnapshot(state);
                  persistState(
                    { ...snap, scoreB: snap.scoreB + 1 },
                    { timelineLabel: `+1 Point ${teamBName}` }
                  );
                }}
              >
                +1 Point {teamBName}
              </Button>
              <Input
                value={state.period}
                onChange={(e) => setState({ ...state, period: e.target.value })}
                placeholder="Innings / Turn / Half"
                className="max-w-[200px]"
              />
              <Button
                size="sm"
                variant="ghost"
                disabled={saving}
                onClick={() => persistState(state)}
              >
                Save Period
              </Button>
            </div>
          )}

          {/* Complete Match Action */}
          <div className="pt-4 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-zinc-400">
              Complete the match only after verifying the final result.
            </span>
            <Button
              size="sm"
              disabled={saving}
              onClick={() => setConfirmComplete(true)}
              className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold"
            >
              <CheckCircle2 className="h-4 w-4 mr-1.5" />
              COMPLETE &amp; PUBLISH RESULT
            </Button>
          </div>
        </Card>
      )}

      {/* Confirmation Dialog for Match Completion */}
      {confirmComplete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <Card className="w-full max-w-md p-6 space-y-4 border-emerald-500/40">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold uppercase text-white">
                Confirm Match Completion
              </h3>
              <button
                type="button"
                onClick={() => setConfirmComplete(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-zinc-300">
              Final score:{" "}
              <strong className="text-emerald-400">
                {formatScoreSummary(state, teamAName, teamBName)}
              </strong>
            </p>
            <div>
              <label className="text-xs text-zinc-400">Verified Winner</label>
              <Select
                value={selectedWinner}
                onChange={(e) => setSelectedWinner(e.target.value)}
              >
                <option value="">Select verified winner...</option>
                <option value={teamAName}>{teamAName}</option>
                <option value={teamBName}>{teamBName}</option>
                <option value="Draw / Tie">Draw / Tie</option>
              </Select>
            </div>
            <div>
              <label className="text-xs text-zinc-400">Result Notes</label>
              <Input
                value={resultNotes}
                onChange={(e) => setResultNotes(e.target.value)}
                placeholder="Official result verification note..."
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="secondary"
                onClick={() => setConfirmComplete(false)}
              >
                Cancel
              </Button>
              <Button
                disabled={saving}
                onClick={async () => {
                  setConfirmComplete(false);
                  await persistState(state, {
                    status: "COMPLETED",
                    winner: selectedWinner || null,
                    timelineLabel: "Match Completed",
                    timelineDetail: selectedWinner
                      ? `Winner: ${selectedWinner}`
                      : undefined,
                  });
                }}
                className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold"
              >
                Publish Final Result
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

function CricketBroadcastBody({
  teamAName,
  teamBName,
  cricket,
}: {
  teamAName: string;
  teamBName: string;
  cricket: NonNullable<SportScoreState["cricket"]>;
}) {
  const activeInn = cricket.battingSide === "A" ? cricket.teamA : cricket.teamB;
  const activeTeamName = cricket.battingSide === "A" ? teamAName : teamBName;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-4 flex items-center justify-between">
          <div>
            <div
              className={`font-display text-xl font-extrabold uppercase ${
                isAiml(teamAName) ? "text-[#FF7A47]" : "text-white"
              }`}
            >
              {teamAName}
            </div>
            <div className="text-[11px] text-zinc-400">
              Overs: {formatOvers(cricket.teamA.balls)} / {cricket.oversLimit} •
              RR: {calcRunRate(cricket.teamA.runs, cricket.teamA.balls)}
            </div>
          </div>
          <div className="font-display text-3xl font-extrabold text-white">
            {cricket.teamA.runs}/{cricket.teamA.wickets}
          </div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-4 flex items-center justify-between">
          <div>
            <div
              className={`font-display text-xl font-extrabold uppercase ${
                isAiml(teamBName) ? "text-[#FF7A47]" : "text-white"
              }`}
            >
              {teamBName}
            </div>
            <div className="text-[11px] text-zinc-400">
              Overs: {formatOvers(cricket.teamB.balls)} / {cricket.oversLimit} •
              RR: {calcRunRate(cricket.teamB.runs, cricket.teamB.balls)}
            </div>
          </div>
          <div className="font-display text-3xl font-extrabold text-white">
            {cricket.teamB.runs}/{cricket.teamB.wickets}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-3">
          <div className="text-[10px] uppercase text-zinc-500">
            Batting ({activeTeamName})
          </div>
          <div className="font-semibold text-white mt-1">
            *{cricket.striker.name}: {cricket.striker.runs} (
            {cricket.striker.balls})
          </div>
          <div className="text-zinc-400">
            {cricket.nonStriker.name}: {cricket.nonStriker.runs} (
            {cricket.nonStriker.balls})
          </div>
        </div>
        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-3">
          <div className="text-[10px] uppercase text-zinc-500">Bowling</div>
          <div className="font-semibold text-white mt-1">
            {cricket.bowler.name}: {cricket.bowler.wickets}-
            {cricket.bowler.runs} ({formatOvers(cricket.bowler.balls)} ov)
          </div>
          <div className="text-zinc-400">
            Econ: {calcRunRate(cricket.bowler.runs, cricket.bowler.balls)}
          </div>
        </div>
        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-3">
          <div className="text-[10px] uppercase text-zinc-500">
            Innings {cricket.innings} • Extras
          </div>
          <div className="font-semibold text-white mt-1">
            Target: {cricket.target ? `${cricket.target} runs` : "Not set"}
          </div>
          <div className="text-zinc-400">
            Wd {activeInn.wides} • Nb {activeInn.noBalls} • B {activeInn.byes} •
            Lb {activeInn.legByes}
          </div>
        </div>
      </div>
    </div>
  );
}

function SetRoundBroadcastBody({
  teamAName,
  teamBName,
  state,
  isTugOfWar,
}: {
  teamAName: string;
  teamBName: string;
  state: SportScoreState;
  isTugOfWar: boolean;
}) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 items-center gap-4 text-center">
        <div
          className={`font-display text-2xl sm:text-3xl font-extrabold uppercase ${
            isAiml(teamAName) ? "text-[#FF7A47]" : "text-white"
          }`}
        >
          {teamAName}
        </div>
        <div>
          <div className="font-display text-4xl sm:text-5xl font-extrabold text-white">
            {state.setsA} <span className="text-zinc-600">—</span> {state.setsB}
          </div>
          <div className="text-[11px] uppercase tracking-wider text-zinc-400 mt-1">
            {isTugOfWar
              ? `Pulls Won (Best of ${state.bestOf})`
              : `Sets Won • Current Set ${state.currentSet}: ${state.scoreA} – ${state.scoreB}`}
          </div>
        </div>
        <div
          className={`font-display text-2xl sm:text-3xl font-extrabold uppercase ${
            isAiml(teamBName) ? "text-[#FF7A47]" : "text-white"
          }`}
        >
          {teamBName}
        </div>
      </div>

      {state.setHistory.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2">
          {state.setHistory.map((s) => (
            <span
              key={s.set}
              className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1 text-xs font-semibold text-zinc-300"
            >
              {isTugOfWar ? `Pull ${s.set}` : `Set ${s.set}`}:{" "}
              <strong className="text-white">
                {s.a}–{s.b}
              </strong>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function ChessBroadcastBody({
  teamAName,
  teamBName,
  state,
}: {
  teamAName: string;
  teamBName: string;
  state: SportScoreState;
}) {
  return (
    <div className="grid grid-cols-3 items-center gap-4 text-center">
      <div>
        <div className="text-[10px] uppercase text-zinc-500 mb-1">White</div>
        <div
          className={`font-display text-2xl font-extrabold uppercase ${
            isAiml(teamAName) ? "text-[#FF7A47]" : "text-white"
          }`}
        >
          {teamAName}
        </div>
      </div>
      <div>
        <div className="text-[11px] text-zinc-400 mb-1">
          {state.chessBoard}
        </div>
        <div className="font-display text-3xl font-extrabold text-emerald-400">
          {state.chessResult || "VS"}
        </div>
      </div>
      <div>
        <div className="text-[10px] uppercase text-zinc-500 mb-1">Black</div>
        <div
          className={`font-display text-2xl font-extrabold uppercase ${
            isAiml(teamBName) ? "text-[#FF7A47]" : "text-white"
          }`}
        >
          {teamBName}
        </div>
      </div>
    </div>
  );
}

function ClockScoreBroadcastBody({
  teamAName,
  teamBName,
  state,
  sportType,
}: {
  teamAName: string;
  teamBName: string;
  state: SportScoreState;
  sportType: string;
}) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 items-center gap-4 text-center">
        <div>
          <div
            className={`font-display text-2xl sm:text-3xl font-extrabold uppercase ${
              isAiml(teamAName) ? "text-[#FF7A47]" : "text-white"
            }`}
          >
            {teamAName}
          </div>
          {(sportType === "football" || sportType === "basketball") && (
            <div className="text-[11px] text-zinc-400 mt-1">
              {sportType === "football"
                ? `YC ${state.yellowA} • RC ${state.redA}`
                : `Fouls ${state.foulsA}`}
            </div>
          )}
        </div>
        <div>
          <div className="font-display text-4xl sm:text-5xl font-extrabold text-white">
            {state.scoreA} <span className="text-zinc-600">—</span>{" "}
            {state.scoreB}
          </div>
          <div className="text-xs font-semibold text-[#FF7A47] mt-1">
            {state.period}
          </div>
        </div>
        <div>
          <div
            className={`font-display text-2xl sm:text-3xl font-extrabold uppercase ${
              isAiml(teamBName) ? "text-[#FF7A47]" : "text-white"
            }`}
          >
            {teamBName}
          </div>
          {(sportType === "football" || sportType === "basketball") && (
            <div className="text-[11px] text-zinc-400 mt-1">
              {sportType === "football"
                ? `YC ${state.yellowB} • RC ${state.redB}`
                : `Fouls ${state.foulsB}`}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
