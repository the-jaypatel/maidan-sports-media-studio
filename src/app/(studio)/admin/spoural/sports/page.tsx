"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShieldAlert, Trophy } from "lucide-react";
import { useSession } from "@/components/providers/SessionContext";
import { Badge, Button, Card, Skeleton } from "@/components/ui/primitives";
import { canManageSpouralContent } from "@/lib/rbac";
import { slugify } from "@/lib/utils";
import type { Fixture } from "@/types";

const FEATURED_SPORTS = [
  "Chess",
  "Tug of War",
  "Table Tennis",
  "Handball",
  "Frisbee",
  "Kho Kho",
  "Box Cricket",
  "Pickleball",
  "Cricket",
  "Football",
  "Volleyball",
  "Basketball",
  "Badminton",
  "Kabaddi",
];

export default function SportManagementDashboardPage() {
  const { user } = useSession();
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/fixtures?scope=aiml", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { fixtures: [] }))
      .then((d) => setFixtures(d.fixtures || []))
      .finally(() => setLoading(false));
  }, []);

  const sportCards = useMemo(() => {
    const confirmedOnly = fixtures.filter((f) => !f.isConditional);
    const dynamicSports = Array.from(
      new Set(confirmedOnly.map((f) => f.sport))
    );
    const ordered = dynamicSports.sort((a, b) => a.localeCompare(b));
    return ordered.map((sportName) => {
      const confirmedList = confirmedOnly.filter(
        (f) => f.sport.toLowerCase() === sportName.toLowerCase()
      );
      const conditionalList = fixtures.filter(
        (f) =>
          f.isConditional &&
          f.sport.toLowerCase() === sportName.toLowerCase()
      );
      return {
        name: sportName,
        slug: slugify(sportName),
        total: confirmedList.length,
        upcoming: confirmedList.filter((f) => f.status === "SCHEDULED").length,
        live: confirmedList.filter((f) => f.status === "LIVE").length,
        completed: confirmedList.filter((f) => f.status === "COMPLETED").length,
        conditional: conditionalList.length,
      };
    });
  }, [fixtures]);

  if (!user) return null;

  if (!canManageSpouralContent(user.role)) {
    return (
      <Card className="p-10 text-center max-w-lg mx-auto mt-10">
        <ShieldAlert className="h-10 w-10 text-red-400 mx-auto mb-3" />
        <h1 className="font-display text-2xl font-bold uppercase text-white">
          Restricted Access
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Only Super Admin and Media Admin can manage sport-wise matches and live scores.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="orange" className="mb-2">
          CSPIT-AIML ONLY • MAIDAN SPORTS CLUB
        </Badge>
        <h1 className="font-display text-4xl font-extrabold uppercase text-white">
          AIML Sport Management
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Manage confirmed CSPIT-AIML &amp; CE+AIML SPOURAL&apos;27 matches, edit details, and operate live scorecards. Conditional quarter-finals are tracked separately.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <Skeleton key={i} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {sportCards.map((s) => (
            <Card
              key={s.slug}
              className="p-5 flex flex-col justify-between gap-4 hover:border-[#FF5A1F]/60 transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="h-10 w-10 rounded-xl bg-[#FF5A1F]/15 border border-[#FF5A1F]/30 flex items-center justify-center text-[#FF5A1F]">
                    <Trophy className="h-5 w-5" />
                  </div>
                  {s.live > 0 && <Badge variant="orange">{s.live} LIVE</Badge>}
                </div>
                <h2 className="font-display text-2xl font-extrabold uppercase text-white">
                  {s.name}
                </h2>
                <div className="mt-3 grid grid-cols-2 gap-1.5 text-xs text-zinc-400">
                  <div>
                    Confirmed: <strong className="text-white">{s.total}</strong>
                  </div>
                  <div>
                    Upcoming:{" "}
                    <strong className="text-zinc-200">{s.upcoming}</strong>
                  </div>
                  <div>
                    Live: <strong className="text-[#FF7A47]">{s.live}</strong>
                  </div>
                  <div>
                    Done:{" "}
                    <strong className="text-emerald-400">{s.completed}</strong>
                  </div>
                  <div className="col-span-2 text-amber-300/90">
                    Conditional QF: <strong>{s.conditional}</strong>
                  </div>
                </div>
              </div>

              <Link href={`/admin/spoural/sports/${s.slug}`}>
                <Button variant="secondary" size="sm" className="w-full">
                  Manage Matches
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
