import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import {
  generateDriveAuthUrl,
  getGoogleDriveConfigStatus,
} from "@/lib/google-drive";

export const OAUTH_STATE_COOKIE = "maidan_drive_oauth_state";

export async function GET() {
  const { user, errorResponse } = await requireApiAuth(["SUPER_ADMIN"]);
  if (errorResponse || !user) return errorResponse!;

  const status = getGoogleDriveConfigStatus();
  if (!status.oauthConfigured) {
    return NextResponse.json(
      {
        error:
          "Google OAuth client credentials (GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET, GOOGLE_OAUTH_REDIRECT_URI) are not configured.",
      },
      { status: 503 }
    );
  }

  const state = crypto.randomBytes(24).toString("hex");
  const authUrl = generateDriveAuthUrl(state);

  const res = NextResponse.redirect(authUrl);
  res.cookies.set(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 10,
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}
