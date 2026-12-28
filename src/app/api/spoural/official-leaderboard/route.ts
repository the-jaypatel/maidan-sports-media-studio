import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { getOfficialSpouralLeaderboard } from "@/lib/official-spoural-sync";
import { canManageSpouralContent } from "@/lib/rbac";

export async function GET() {
  const snapshot = await getOfficialSpouralLeaderboard(false);
  return NextResponse.json(snapshot);
}

export async function POST() {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canManageSpouralContent(user.role)) {
    return NextResponse.json(
      {
        error:
          "Forbidden: Only Super Admin and Media Admin can trigger manual sync.",
      },
      { status: 403 }
    );
  }

  const snapshot = await getOfficialSpouralLeaderboard(true);
  return NextResponse.json(snapshot);
}
