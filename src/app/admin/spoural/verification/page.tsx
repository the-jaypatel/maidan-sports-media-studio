import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { ScheduleVerificationView } from "@/components/spoural/ScheduleVerificationView";
import { getCurrentUser } from "@/lib/auth";
import {
  getMasterFixturesFromDbOrCsv,
  getScheduleConflictsFromDb,
} from "@/lib/db";
import { canManageSpouralContent } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export default async function ScheduleVerificationPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!canManageSpouralContent(user.role)) redirect("/dashboard");

  const [conflictsRes, masterRes] = await Promise.all([
    getScheduleConflictsFromDb(),
    getMasterFixturesFromDbOrCsv(),
  ]);

  return (
    <AppShell>
      <ScheduleVerificationView
        initialConflicts={conflictsRes.conflicts}
        source={conflictsRes.source}
        needsMigration={conflictsRes.needsMigration}
        masterImportedCount={masterRes.importedCount}
      />
    </AppShell>
  );
}
