import React from "react";
import { PublicShell } from "@/components/public/PublicShell";
import { getCurrentUser } from "@/lib/auth";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  return <PublicShell user={user}>{children}</PublicShell>;
}
