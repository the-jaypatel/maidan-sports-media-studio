import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth, writeSupabaseAuditLog } from "@/lib/auth";
import {
  createOAuth2Client,
  ensureMaidanRootFolder,
  MAIDAN_DRIVE_FOLDER_NAME,
} from "@/lib/google-drive";
import { OAUTH_STATE_COOKIE } from "../connect/route";

function upsertEnvLocal(updates: Record<string, string>) {
  const envPath = path.join(process.cwd(), ".env.local");
  let content = "";
  if (fs.existsSync(envPath)) {
    content = fs.readFileSync(envPath, "utf-8");
  }

  const lines = content.split(/\r?\n/);
  const remaining = { ...updates };

  const nextLines = lines.map((line) => {
    for (const [key, val] of Object.entries(remaining)) {
      if (line.startsWith(`${key}=`)) {
        delete remaining[key];
        return `${key}=${val}`;
      }
    }
    return line;
  });

  for (const [key, val] of Object.entries(remaining)) {
    nextLines.push(`${key}=${val}`);
  }

  const finalContent = nextLines
    .filter((l, idx, arr) => !(idx === arr.length - 1 && l === ""))
    .join("\n")
    .concat("\n");

  fs.writeFileSync(envPath, finalContent, "utf-8");
}

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth(["SUPER_ADMIN"]);
  if (errorResponse || !user) return errorResponse!;

  const origin =
    process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const oauthError = req.nextUrl.searchParams.get("error");

  if (oauthError) {
    return NextResponse.redirect(
      `${origin}/storage?drive_error=${encodeURIComponent(oauthError)}`
    );
  }

  const cookieStore = await cookies();
  const expectedState = cookieStore.get(OAUTH_STATE_COOKIE)?.value;

  if (!code || !state || !expectedState) {
    return NextResponse.redirect(
      `${origin}/storage?drive_error=invalid_oauth_state`
    );
  }

  const stateBuf = Buffer.from(state);
  const expectedBuf = Buffer.from(expectedState);
  if (
    stateBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(stateBuf, expectedBuf)
  ) {
    return NextResponse.redirect(
      `${origin}/storage?drive_error=state_mismatch`
    );
  }

  try {
    const oauth2Client = createOAuth2Client();
    const { tokens } = await oauth2Client.getToken(code);

    const refreshToken =
      tokens.refresh_token || process.env.GOOGLE_DRIVE_REFRESH_TOKEN;
    if (!refreshToken) {
      return NextResponse.redirect(
        `${origin}/storage?drive_error=missing_refresh_token`
      );
    }

    oauth2Client.setCredentials({
      access_token: tokens.access_token ?? undefined,
      refresh_token: refreshToken,
    });

    const { folderId, created } = await ensureMaidanRootFolder(oauth2Client);

    // Store credentials server-side in .env.local and runtime env (never sent to browser)
    process.env.GOOGLE_DRIVE_REFRESH_TOKEN = refreshToken;
    process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID = folderId;

    upsertEnvLocal({
      GOOGLE_DRIVE_REFRESH_TOKEN: refreshToken,
      GOOGLE_DRIVE_ROOT_FOLDER_ID: folderId,
    });

    await writeSupabaseAuditLog({
      actor: user,
      action: "STORAGE_UPDATE",
      targetType: "GOOGLE_DRIVE_OAUTH",
      targetId: folderId,
      targetName: MAIDAN_DRIVE_FOLDER_NAME,
      details: {
        event: "DRIVE_OAUTH_CONNECTED",
        folderCreated: created,
      },
    });

    const res = NextResponse.redirect(
      `${origin}/storage?drive_connected=1`
    );
    res.cookies.delete(OAUTH_STATE_COOKIE);
    return res;
  } catch {
    const res = NextResponse.redirect(
      `${origin}/storage?drive_error=oauth_exchange_failed`
    );
    res.cookies.delete(OAUTH_STATE_COOKIE);
    return res;
  }
}
