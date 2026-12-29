"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Trophy } from "lucide-react";
import { Badge, Card, EmptyState, Skeleton } from "@/components/ui/primitives";
import { useLiveMatchRealtime } from "@/lib/use-spoural-realtime";
import type { Fixture, SpouralHallOfFameEntry } from "@/types";

export default function PublicResultsPage() {
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [hof, setHof] = useState<SpouralHallOfFameEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchResults = () =>
    fetch("/api/public/spoural", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { fixtures: [], hallOfFame: [] }))
      .then((d) => {
        setFixtures(d.fixtures || []);
        setHof(d.hallOfFame || []);
      });

  useEffect(() => {
    fetchResults().finally(() => setLoading(false));
  }, []);

  useLiveMatchRealtime(
    (updated) => {
      setFixtures((prev) => {
        const exists = prev.some(
          (f) =>
            f.id === updated.id ||
            (updated.externalFixtureId &&
              f.externalFixtureId === updated.externalFixtureId)
        );
        return exists
          ? prev.map((f) =>
              f.id === updated.id ||
              (updated.externalFixtureId &&
                f.externalFixtureId === updated.externalFixtureId)
                ? updated
                : f
            )
          : [updated, ...prev];
      });
    },
    fetchResults
  );

  const completed = fixtures.filter((f) => f.status === "COMPLETED");

  return (
    <div className="space-y-8">
      <div>
        <Badge variant="orange" className="mb-2">
          VERIFIED RESULTS &amp; HALL OF FAME
        </Badge>
        <h1 className="font-display text-4xl font-extrabold uppercase text-white">
          Results &amp; Champions
        </h1>
      </div>

      {loading ? (
        <Skeleton className="h-48 rounded-2xl" />
      ) : (
        <>
          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              Completed Matches ({completed.length})
            </h2>
            {completed.length === 0 ? (
              <EmptyState
                icon={<Trophy className="h-6 w-6 text-zinc-400" />}
                title="No Completed Results Yet"
                description="Official final scores and winners will appear here as SPOURAL'27 matches conclude."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {completed.map((f) => (
                  <Link
                    key={f.id}
                    href={`/spoural/matches/${encodeURIComponent(f.id)}`}
                    className="block"
                  >
                    <Card className="p-5 space-y-2 hover:border-[#FF5A1F]/40 transition-colors">
                      <div className="flex justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="orange">
                            {f.sport} {f.categoryDetail || f.category}
                          </Badge>
                          {f.sourceDocument === "Official spoural.in API" && (
                            <Badge variant="success">Official spoural.in</Badge>
                          )}
                        </div>
                        <Badge variant="success">COMPLETED</Badge>
                      </div>
                      <h3 className="font-display text-2xl font-bold uppercase text-white">
                        {f.eventName}
                      </h3>
                      <div className="text-sm font-bold text-white">
                        <span
                          className={
                            (f.teamA || "").toUpperCase().includes("AIML")
                              ? "text-[#FF7A47]"
                              : ""
                          }
                        >
                          {f.teamA || "TBD"}
                        </span>{" "}
                        vs{" "}
                        <span
                          className={
                            (f.teamB || "").toUpperCase().includes("AIML")
                              ? "text-[#FF7A47]"
                              : ""
                          }
                        >
                          {f.teamB || "TBD"}
                        </span>{" "}
                        •{" "}
                        <span className="text-emerald-400">
                          {f.scoreSummary || "Final"}
                        </span>
                      </div>
                      {f.winner && (
                        <div className="text-xs font-bold text-amber-300">
                          WINNER: {f.winner}
                        </div>
                      )}
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              Hall of Fame ({hof.length})
            </h2>
            {hof.length === 0 ? (
              <EmptyState
                icon={<Trophy className="h-6 w-6 text-zinc-400" />}
                title="Hall of Fame Awaits Champions"
                description="Verified champions, runners-up, and standout performers will appear here."
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {hof.map((h) => (
                  <Card key={h.id} className="p-5 space-y-2">
                    <div className="flex justify-between">
                      <Badge variant="orange">{h.sport}</Badge>
                      <Badge variant="warning">
                        {h.placement.replace(/_/g, " ")}
                      </Badge>
                    </div>
                    <h3 className="font-display text-2xl font-bold uppercase text-white">
                      {h.winnerName}
                    </h3>
                    <p className="text-xs text-zinc-400">{h.title}</p>
                  </Card>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
