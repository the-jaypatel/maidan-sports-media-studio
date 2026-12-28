"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  HardDrive,
  History,
  Save,
  ShieldAlert,
} from "lucide-react";
import { useSession } from "@/components/providers/SessionContext";
import { Badge, Button, Card, Input } from "@/components/ui/primitives";
import { canManageStorage, canViewStorageDetails } from "@/lib/rbac";
import { formatBytes, formatDateTime, formatMbOrGb } from "@/lib/utils";
import type { AuditLog, StorageQuotaInfo, StorageSettings } from "@/types";

function StorageManagementContent() {
  const searchParams = useSearchParams();
  const driveConnected = searchParams.get("drive_connected") === "1";
  const driveError = searchParams.get("drive_error");

  const { user, refreshSession } = useSession();
  const [quota, setQuota] = useState<StorageQuotaInfo | null>(null);
  const [settings, setSettings] = useState<StorageSettings | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/storage", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setQuota(data.quota);
      setSettings(data.settings);
      setAuditLogs(data.auditLogs || []);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (!user) return null;

  if (!canViewStorageDetails(user.role)) {
    return (
      <Card className="p-10 text-center max-w-xl mx-auto mt-10">
        <ShieldAlert className="h-10 w-10 text-[#FF5A1F] mx-auto mb-3" />
        <h1 className="font-display text-3xl font-bold uppercase text-white">
          Access Restricted
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Storage Management is restricted to Super Admins and Media Admins.
        </p>
      </Card>
    );
  }

  const isSuperAdmin = canManageStorage(user.role);

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settings || !isSuperAdmin) return;
    setSaving(true);
    setMsg("");
    try {
      const res = await fetch("/api/storage", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          singlePhotoLimitMb: Number(settings.singlePhotoLimitMb),
          singleVideoLimitMb: Number(settings.singleVideoLimitMb),
          photoBatchLimitMb: Number(settings.photoBatchLimitMb),
          videoBatchLimitMb: Number(settings.videoBatchLimitMb),
          allowClubMemberDownloads: settings.allowClubMemberDownloads,
          warningThreshold80: Number(settings.warningThreshold80),
          warningThreshold90: Number(settings.warningThreshold90),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setQuota(data.quota);
        setSettings(data.settings);
        setAuditLogs(data.auditLogs || []);
        setMsg("Storage limits & club settings updated.");
        await refreshSession();
      } else {
        setMsg(data.error || "Update failed.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="orange" className="mb-2">
          SHARED GOOGLE DRIVE POOL
        </Badge>
        <h1 className="font-display text-4xl font-extrabold uppercase text-white">
          Storage Management
        </h1>
        <p className="text-sm text-zinc-400">
          Monitor shared club Google Drive capacity, configure upload limits,
          and inspect upload/deletion activity.
        </p>
      </div>

      {driveConnected && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-4 py-3 text-xs text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>
            Personal Google Drive connected! Root folder{" "}
            <strong className="text-white">MAIDAN SPORTS CLUB MEDIA</strong> is
            linked and credentials have been saved server-side.
          </span>
        </div>
      )}

      {driveError && (
        <div className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-xs text-red-200">
          Google Drive OAuth error: <code className="text-white">{driveError}</code>
        </div>
      )}

      {msg && (
        <div className="rounded-xl border border-[#FF5A1F]/40 bg-[#FF5A1F]/10 px-4 py-2.5 text-xs text-zinc-100">
          {msg}
        </div>
      )}

      {/* Quota Overview */}
      {quota && (
        <Card className="p-6 space-y-5">
          {!quota.configured && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-950/40 p-4 text-xs text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="font-bold uppercase text-amber-300">
                  Google Drive OAuth Connection Required
                </p>
                <p>
                  Missing server configuration:{" "}
                  <code className="text-white">
                    {quota.missingConfig.join(", ")}
                  </code>
                </p>
              </div>
              {isSuperAdmin && (
                <a href="/api/google-drive/connect" className="shrink-0">
                  <Button size="sm">
                    <ExternalLink className="h-3.5 w-3.5" />
                    Connect Personal Google Drive
                  </Button>
                </a>
              )}
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-[#FF5A1F]/15 border border-[#FF5A1F]/30 flex items-center justify-center">
                <HardDrive className="h-5 w-5 text-[#FF5A1F]" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold uppercase text-white">
                  {formatBytes(quota.usedBytes)}{" "}
                  {quota.totalBytes !== null
                    ? `/ ${formatBytes(quota.totalBytes)}`
                    : "Used"}
                </h2>
                <p className="text-xs text-zinc-400">
                  {quota.availableBytes !== null
                    ? `${formatBytes(quota.availableBytes)} available • `
                    : ""}
                  Source:{" "}
                  {quota.source === "GOOGLE_DRIVE"
                    ? quota.isSharedDrive
                      ? "Google Shared Drive API"
                      : "Google Drive API"
                    : "Google Drive Unconfigured"}
                </p>
              </div>
            </div>
            <Badge
              variant={
                !quota.configured
                  ? "muted"
                  : quota.warningLevel === "EXHAUSTED"
                  ? "danger"
                  : quota.warningLevel === "WARNING_90" ||
                    quota.warningLevel === "WARNING_80"
                  ? "warning"
                  : "success"
              }
            >
              {!quota.configured
                ? "UNCONFIGURED"
                : quota.usagePercent !== null
                ? `${quota.usagePercent}% USED • ${quota.warningLevel}`
                : "ACTIVE"}
            </Badge>
          </div>

          <div className="h-3 w-full rounded-full bg-zinc-800 overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                quota.warningLevel === "EXHAUSTED"
                  ? "bg-red-500"
                  : quota.warningLevel === "WARNING_90"
                  ? "bg-amber-500"
                  : quota.warningLevel === "WARNING_80"
                  ? "bg-yellow-500"
                  : "bg-[#FF5A1F]"
              }`}
              style={{
                width: `${
                  quota.usagePercent !== null
                    ? Math.min(100, quota.usagePercent)
                    : 0
                }%`,
              }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl bg-[#0B0B0E] border border-zinc-800 p-3">
              <span className="text-zinc-500">
                Photos ({quota.photoCount})
              </span>
              <p className="text-sm font-bold text-white mt-0.5">
                {formatBytes(quota.photoBytes)}
              </p>
            </div>
            <div className="rounded-xl bg-[#0B0B0E] border border-zinc-800 p-3">
              <span className="text-zinc-500">
                Videos ({quota.videoCount})
              </span>
              <p className="text-sm font-bold text-white mt-0.5">
                {formatBytes(quota.videoBytes)}
              </p>
            </div>
            <div className="rounded-xl bg-[#0B0B0E] border border-zinc-800 p-3">
              <span className="text-zinc-500">
                Studio Designs ({quota.designCount})
              </span>
              <p className="text-sm font-bold text-white mt-0.5">
                {formatBytes(quota.designBytes)}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Configurable Upload Limits */}
      {settings && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-2xl font-bold uppercase text-white">
                Upload Limits & Permissions
              </h2>
              <p className="text-xs text-zinc-400">
                {isSuperAdmin
                  ? "Super Admin can configure club-wide upload limits and download permissions."
                  : "Read-only view. Only Super Admin can modify storage settings."}
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                  Single Photo (MB)
                </label>
                <Input
                  type="number"
                  disabled={!isSuperAdmin}
                  value={settings.singlePhotoLimitMb}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      singlePhotoLimitMb: Number(e.target.value),
                    })
                  }
                />
                <span className="text-[11px] text-zinc-500">
                  Current: {formatMbOrGb(settings.singlePhotoLimitMb)}
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                  Single Video (MB)
                </label>
                <Input
                  type="number"
                  disabled={!isSuperAdmin}
                  value={settings.singleVideoLimitMb}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      singleVideoLimitMb: Number(e.target.value),
                    })
                  }
                />
                <span className="text-[11px] text-zinc-500">
                  Current: {formatMbOrGb(settings.singleVideoLimitMb)}
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                  Photo Batch (MB)
                </label>
                <Input
                  type="number"
                  disabled={!isSuperAdmin}
                  value={settings.photoBatchLimitMb}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      photoBatchLimitMb: Number(e.target.value),
                    })
                  }
                />
                <span className="text-[11px] text-zinc-500">
                  Current: {formatMbOrGb(settings.photoBatchLimitMb)}
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                  Video Batch (MB)
                </label>
                <Input
                  type="number"
                  disabled={!isSuperAdmin}
                  value={settings.videoBatchLimitMb}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      videoBatchLimitMb: Number(e.target.value),
                    })
                  }
                />
                <span className="text-[11px] text-zinc-500">
                  Current: {formatMbOrGb(settings.videoBatchLimitMb)}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-zinc-800/80">
              <label className="flex items-center gap-2.5 text-sm text-zinc-200 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!isSuperAdmin}
                  checked={settings.allowClubMemberDownloads}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      allowClubMemberDownloads: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-[#FF5A1F]"
                />
                Allow Club Members to download media
              </label>

              {isSuperAdmin && (
                <Button type="submit" disabled={saving}>
                  <Save className="h-4 w-4" />
                  {saving ? "Saving..." : "Save Storage Policy"}
                </Button>
              )}
            </div>
          </form>
        </Card>
      )}

      {/* Audit Logs */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <History className="h-5 w-5 text-[#FF5A1F]" />
          <h2 className="font-display text-2xl font-bold uppercase text-white">
            Upload & Deletion Audit Log
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-500 uppercase">
                <th className="py-2.5 pr-4">Action</th>
                <th className="py-2.5 pr-4">Target</th>
                <th className="py-2.5 pr-4">Actor</th>
                <th className="py-2.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {auditLogs.map((log) => (
                <tr key={log.id} className="text-zinc-300">
                  <td className="py-3 pr-4">
                    <Badge
                      variant={
                        log.action === "DELETE"
                          ? "danger"
                          : log.action === "UPLOAD" || log.action === "EXPORT_DESIGN"
                          ? "orange"
                          : "muted"
                      }
                    >
                      {log.action}
                    </Badge>
                  </td>
                  <td className="py-3 pr-4 font-medium text-white">
                    {log.targetName}
                  </td>
                  <td className="py-3 pr-4 text-zinc-400">
                    {log.actorEmail} ({log.actorRole})
                  </td>
                  <td className="py-3 text-zinc-500">
                    {formatDateTime(log.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

export default function StorageManagementPage() {
  return (
    <Suspense
      fallback={
        <div className="text-sm text-zinc-400">
          Loading storage management...
        </div>
      }
    >
      <StorageManagementContent />
    </Suspense>
  );
}
