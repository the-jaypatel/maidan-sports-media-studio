import { notFound } from "next/navigation";
import { PublicShell } from "@/components/public/PublicShell";
import { MatchDetailWorkspace } from "@/components/spoural/MatchDetailWorkspace";
import { getCurrentUser } from "@/lib/auth";
import { getMasterFixturesFromDbOrCsv } from "@/lib/db";
import { sanitizePublicFixture } from "@/lib/live-match-bus";
import {
  getOfficialSpouralLeaderboard,
  mapOfficialMatchToFixture,
} from "@/lib/official-spoural-sync";
import { canCreateOrEditEvents, canUpdateScores } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export default async function MatchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);

  const [user, masterRes] = await Promise.all([
    getCurrentUser(),
    getMasterFixturesFromDbOrCsv(),
  ]);

  let found = masterRes.fixtures.find(
    (f) => f.id === decodedId || f.externalFixtureId === decodedId
  );

  if (!found && decodedId.startsWith("spoural-in-")) {
    const snap = await getOfficialSpouralLeaderboard(false);
    const officialMatch = snap.matches.find(
      (m) => `spoural-in-${m.id}` === decodedId
    );
    if (officialMatch) {
      found = mapOfficialMatchToFixture(officialMatch);
    }
  }

  if (!found) {
    notFound();
  }

  const canEdit = Boolean(user && canCreateOrEditEvents(user.role));
  const canScore = Boolean(user && canUpdateScores(user.role));

  return (
    <PublicShell user={user}>
      <MatchDetailWorkspace
        initialFixture={canEdit ? found : sanitizePublicFixture(found)}
        canEdit={canEdit}
        canScore={canScore}
      />
    </PublicShell>
  );
}
