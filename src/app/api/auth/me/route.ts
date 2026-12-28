import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  getClubStorageQuotaFromDb,
  getStorageSettingsFromDb,
} from "@/lib/db";
import { getSupabaseConfigStatus } from "@/lib/supabase/server";

export async function GET() {
  const config = getSupabaseConfigStatus();
  if (!config.configured) {
    return NextResponse.json(
      {
        user: null,
        error: `Supabase is not configured. Missing: ${config.missing.join(", ")}.`,
        missingConfig: config.missing,
      },
      { status: 503 }
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  const [quota, storageSettings] = await Promise.all([
    getClubStorageQuotaFromDb(),
    getStorageSettingsFromDb(),
  ]);

  return NextResponse.json({
    user,
    quota,
    storageSettings,
  });
}
