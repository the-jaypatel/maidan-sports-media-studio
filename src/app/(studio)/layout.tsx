import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { SessionProvider } from "@/components/providers/SessionContext";
import { getCurrentUser } from "@/lib/auth";
import {
  getClubStorageQuotaFromDb,
  getStorageSettingsFromDb,
} from "@/lib/db";

export default async function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const [quota, settings] = await Promise.all([
    getClubStorageQuotaFromDb(),
    getStorageSettingsFromDb(),
  ]);

  return (
    <SessionProvider
      initialUser={user}
      initialQuota={quota}
      initialSettings={settings}
    >
      <AppShell>{children}</AppShell>
    </SessionProvider>
  );
}
