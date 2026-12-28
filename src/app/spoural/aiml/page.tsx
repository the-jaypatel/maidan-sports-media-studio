import { PublicShell } from "@/components/public/PublicShell";
import { AimlTrackerView } from "@/components/spoural/AimlTrackerView";
import { getCurrentUser } from "@/lib/auth";
import { getMasterAimlFixturesFromDbOrCsv } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function SpouralAimlPage() {
  const [user, aimlRes] = await Promise.all([
    getCurrentUser(),
    getMasterAimlFixturesFromDbOrCsv(),
  ]);

  const confirmedFixtures = aimlRes.fixtures.filter(
    (f) => !f.isConditional
  );
  const conditionalFixtures = aimlRes.fixtures.filter(
    (f) => Boolean(f.isConditional)
  );

  return (
    <PublicShell user={user}>
      <AimlTrackerView
        confirmedFixtures={confirmedFixtures}
        conditionalFixtures={conditionalFixtures}
      />
    </PublicShell>
  );
}
