import { google } from "googleapis";
import { Readable } from "node:stream";
import type { StorageWarningLevel } from "@/types";

export const MAIDAN_DRIVE_FOLDER_NAME = "MAIDAN SPORTS CLUB MEDIA";

const DRIVE_SCOPES = ["https://www.googleapis.com/auth/drive"];

export function getGoogleDriveConfigStatus() {
  const hasClientId = Boolean(process.env.GOOGLE_OAUTH_CLIENT_ID);
  const hasClientSecret = Boolean(process.env.GOOGLE_OAUTH_CLIENT_SECRET);
  const hasRedirectUri = Boolean(process.env.GOOGLE_OAUTH_REDIRECT_URI);
  const hasRefreshToken = Boolean(process.env.GOOGLE_DRIVE_REFRESH_TOKEN);
  const hasRootFolderId = Boolean(process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID);

  const missing: string[] = [];
  if (!hasClientId) missing.push("GOOGLE_OAUTH_CLIENT_ID");
  if (!hasClientSecret) missing.push("GOOGLE_OAUTH_CLIENT_SECRET");
  if (!hasRedirectUri) missing.push("GOOGLE_OAUTH_REDIRECT_URI");
  if (!hasRefreshToken) missing.push("GOOGLE_DRIVE_REFRESH_TOKEN");
  if (!hasRootFolderId) missing.push("GOOGLE_DRIVE_ROOT_FOLDER_ID");

  const oauthConfigured = hasClientId && hasClientSecret && hasRedirectUri;

  return {
    configured: oauthConfigured && hasRefreshToken && hasRootFolderId,
    oauthConfigured,
    hasRefreshToken,
    hasRootFolderId,
    missing,
    rootFolderId: process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID || null,
  };
}

export function isGoogleDriveConfigured(): boolean {
  return getGoogleDriveConfigStatus().configured;
}

export function createOAuth2Client() {
  const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_OAUTH_REDIRECT_URI;

  if (!clientId || !clientSecret || !redirectUri) {
    throw new Error(
      "Google OAuth 2.0 client credentials (GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET, GOOGLE_OAUTH_REDIRECT_URI) are not configured."
    );
  }

  return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
}

export function generateDriveAuthUrl(state: string): string {
  const oauth2Client = createOAuth2Client();
  return oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: true,
    scope: DRIVE_SCOPES,
    state,
  });
}

function getDriveAuth() {
  const refreshToken = process.env.GOOGLE_DRIVE_REFRESH_TOKEN;
  if (!refreshToken) {
    throw new Error(
      "GOOGLE_DRIVE_REFRESH_TOKEN is not configured. Connect Google Drive as Super Admin."
    );
  }

  const oauth2Client = createOAuth2Client();
  oauth2Client.setCredentials({ refresh_token: refreshToken });
  return oauth2Client;
}

function getDriveClient() {
  return google.drive({ version: "v3", auth: getDriveAuth() });
}

export async function ensureMaidanRootFolder(
  authClient: InstanceType<typeof google.auth.OAuth2>
): Promise<{ folderId: string; created: boolean }> {
  const drive = google.drive({ version: "v3", auth: authClient });

  const searchRes = await drive.files.list({
    q: `mimeType = 'application/vnd.google-apps.folder' and name = '${MAIDAN_DRIVE_FOLDER_NAME}' and trashed = false`,
    fields: "files(id, name)",
    spaces: "drive",
    pageSize: 5,
  });

  const existing = searchRes.data.files?.[0];
  if (existing?.id) {
    return { folderId: existing.id, created: false };
  }

  const createRes = await drive.files.create({
    requestBody: {
      name: MAIDAN_DRIVE_FOLDER_NAME,
      mimeType: "application/vnd.google-apps.folder",
    },
    fields: "id, name",
  });

  if (!createRes.data.id) {
    throw new Error(
      `Failed to create "${MAIDAN_DRIVE_FOLDER_NAME}" folder in Google Drive.`
    );
  }

  return { folderId: createRes.data.id, created: true };
}

export function computeWarningLevel(
  usagePercent: number | null,
  threshold80 = 80,
  threshold90 = 90
): StorageWarningLevel {
  if (usagePercent === null) return "NONE";
  if (usagePercent >= 100) return "EXHAUSTED";
  if (usagePercent >= threshold90) return "WARNING_90";
  if (usagePercent >= threshold80) return "WARNING_80";
  return "NONE";
}

export async function getDriveQuotaFromApi(): Promise<{
  totalBytes: number | null;
  usedBytes: number;
  availableBytes: number | null;
  isSharedDrive: boolean;
} | null> {
  if (!isGoogleDriveConfigured()) return null;

  try {
    const drive = getDriveClient();
    const rootFolderId = process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID!;

    const [aboutRes, folderRes] = await Promise.all([
      drive.about.get({ fields: "storageQuota" }),
      drive.files
        .get({
          fileId: rootFolderId,
          fields: "id, driveId",
          supportsAllDrives: true,
        })
        .catch(() => null),
    ]);

    const quota = aboutRes.data.storageQuota;
    const isSharedDrive = Boolean(folderRes?.data?.driveId);
    const totalBytes = quota?.limit ? Number(quota.limit) : null;
    const usedBytes = Number(quota?.usage ?? 0);
    const availableBytes =
      totalBytes !== null ? Math.max(0, totalBytes - usedBytes) : null;

    return {
      totalBytes,
      usedBytes,
      availableBytes,
      isSharedDrive,
    };
  } catch (error) {
    console.error("Failed to fetch Google Drive quota:", error);
    return null;
  }
}

export async function createResumableUploadSession(params: {
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  folderId?: string;
  origin?: string;
}): Promise<{ uploadUrl: string }> {
  if (!isGoogleDriveConfigured()) {
    throw new Error("Google Drive OAuth credentials are not configured.");
  }

  const auth = getDriveAuth();
  const tokenRes = await auth.getAccessToken();
  const accessToken = tokenRes.token;
  if (!accessToken) {
    throw new Error("Failed to obtain Google Drive OAuth access token.");
  }

  const parentFolderId =
    params.folderId || process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID!;

  const headers: Record<string, string> = {
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/json; charset=UTF-8",
    "X-Upload-Content-Type": params.mimeType,
    "X-Upload-Content-Length": String(params.fileSizeBytes),
  };

  if (params.origin) {
    headers["Origin"] = params.origin;
  }

  const initRes = await fetch(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true",
    {
      method: "POST",
      headers,
      body: JSON.stringify({
        name: params.fileName,
        parents: [parentFolderId],
      }),
    }
  );

  if (!initRes.ok) {
    const errText = await initRes.text().catch(() => "");
    throw new Error(
      `Google Drive resumable session failed (${initRes.status}): ${errText}`
    );
  }

  const uploadUrl = initRes.headers.get("location");
  if (!uploadUrl) {
    throw new Error(
      "Google Drive did not return a resumable upload session URL."
    );
  }

  return { uploadUrl };
}

export async function verifyDriveFile(driveFileId: string): Promise<{
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  durationSeconds?: number;
  thumbnailLink?: string;
}> {
  if (!isGoogleDriveConfigured()) {
    throw new Error("Google Drive OAuth credentials are not configured.");
  }

  const drive = getDriveClient();
  const res = await drive.files.get({
    fileId: driveFileId,
    fields:
      "id, name, mimeType, size, thumbnailLink, imageMediaMetadata(width, height), videoMediaMetadata(width, height, durationMillis)",
    supportsAllDrives: true,
  });

  if (!res.data.id) {
    throw new Error("Uploaded file not found in Google Drive.");
  }

  const imgMeta = res.data.imageMediaMetadata;
  const vidMeta = res.data.videoMediaMetadata;

  return {
    id: res.data.id,
    name: res.data.name || "Untitled",
    mimeType: res.data.mimeType || "application/octet-stream",
    sizeBytes: Number(res.data.size || 0),
    width: imgMeta?.width ?? vidMeta?.width ?? undefined,
    height: imgMeta?.height ?? vidMeta?.height ?? undefined,
    durationSeconds: vidMeta?.durationMillis
      ? Math.round(Number(vidMeta.durationMillis) / 1000)
      : undefined,
    thumbnailLink: res.data.thumbnailLink ?? undefined,
  };
}

export async function uploadBufferToDrive(params: {
  buffer: Buffer;
  fileName: string;
  mimeType: string;
  folderId?: string;
}): Promise<{
  driveFileId: string;
  webViewLink?: string;
}> {
  if (!isGoogleDriveConfigured()) {
    throw new Error("Google Drive OAuth credentials are not configured.");
  }

  const drive = getDriveClient();
  const parentFolderId =
    params.folderId || process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID!;

  const response = await drive.files.create({
    requestBody: {
      name: params.fileName,
      parents: [parentFolderId],
    },
    media: {
      mimeType: params.mimeType,
      body: Readable.from(params.buffer),
    },
    fields: "id, webViewLink",
    supportsAllDrives: true,
  });

  if (!response.data.id) {
    throw new Error(
      "Google Drive upload succeeded without returning a file ID."
    );
  }

  return {
    driveFileId: response.data.id,
    webViewLink: response.data.webViewLink ?? undefined,
  };
}

export async function deleteFileFromDrive(driveFileId: string): Promise<void> {
  if (!isGoogleDriveConfigured()) {
    throw new Error("Google Drive OAuth credentials are not configured.");
  }

  const drive = getDriveClient();
  await drive.files.delete({
    fileId: driveFileId,
    supportsAllDrives: true,
  });
}

export async function getDriveFileResponse(params: {
  driveFileId: string;
  rangeHeader?: string | null;
}): Promise<Response> {
  if (!isGoogleDriveConfigured()) {
    throw new Error("Google Drive OAuth credentials are not configured.");
  }

  const auth = getDriveAuth();
  const tokenRes = await auth.getAccessToken();
  const accessToken = tokenRes.token;
  if (!accessToken) {
    throw new Error("Failed to obtain Google Drive OAuth access token.");
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${accessToken}`,
  };
  if (params.rangeHeader) {
    headers["Range"] = params.rangeHeader;
  }

  return fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
      params.driveFileId
    )}?alt=media&supportsAllDrives=true`,
    { headers }
  );
}
