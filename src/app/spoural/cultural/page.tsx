import { PublicShell } from "@/components/public/PublicShell";
import { CulturalScheduleView } from "@/components/spoural/CulturalScheduleView";
import { getCurrentUser } from "@/lib/auth";
import { getCulturalEventsFromDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function SpouralCulturalPage() {
  const [user, culturalRes] = await Promise.all([
    getCurrentUser(),
    getCulturalEventsFromDb(),
  ]);

  const verifiedAimlCultural = culturalRes.events.filter(
    (ev) => Boolean(ev.aimlEvidence && ev.aimlEvidence.trim().length > 0)
  );

  return (
    <PublicShell user={user}>
      <CulturalScheduleView events={verifiedAimlCultural} />
    </PublicShell>
  );
}
