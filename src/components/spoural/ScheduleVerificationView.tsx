"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Database,
  FileWarning,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
} from "lucide-react";
import { Badge, Button, Card } from "@/components/ui/primitives";
import type { ConflictVerificationStatus, ScheduleConflict } from "@/types";

const STATUS_META: Record<
  ConflictVerificationStatus,
  { label: string; badgeClass: string }
> = {
  PENDING_REVIEW: {
    label: "Pending Review",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  AWAITING_CONFIRMATION: {
    label: "Awaiting Official Confirmation",
    badgeClass: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  },
  VERIFIED: {
    label: "Verified",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  RESOLVED: {
    label: "Resolved",
    badgeClass: "bg-teal-500/15 text-teal-300 border-teal-500/30",
  },
};

export function ScheduleVerificationView({
  initialConflicts,
  source,
  needsMigration,
  masterImportedCount,
}: {
  initialConflicts: ScheduleConflict[];
  source: "DATABASE" | "REPORT_FALLBACK";
  needsMigration: boolean;
  masterImportedCount: number;
}) {
  const [conflicts, setConflicts] =
    useState<ScheduleConflict[]>(initialConflicts);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<
    Record<
      string,
      {
        status: ConflictVerificationStatus;
        confirmedValue: string;
        resolutionNotes: string;
      }
    >
  >(() => {
    const map: Record<
      string,
      {
        status: ConflictVerificationStatus;
        confirmedValue: string;
        resolutionNotes: string;
      }
    > = {};
    initialConflicts.forEach((c) => {
      map[c.conflictKey] = {
        status: c.status,
        confirmedValue: c.confirmedValue || "",
        resolutionNotes: c.resolutionNotes || "",
      };
    });
    return map;
  });

  const filtered = useMemo(() => {
    return conflicts.filter((c) => {
      if (statusFilter !== "ALL" && c.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = [
          c.item,
          c.sport || "",
          c.category || "",
          c.versionA,
          c.versionB,
          c.sourceB,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [conflicts, statusFilter, search]);

  const counts = useMemo(() => {
    return {
      total: conflicts.length,
      pending: conflicts.filter((c) => c.status === "PENDING_REVIEW").length,
      awaiting: conflicts.filter((c) => c.status === "AWAITING_CONFIRMATION")
        .length,
      resolved: conflicts.filter(
        (c) => c.status === "VERIFIED" || c.status === "RESOLVED"
      ).length,
    };
  }, [conflicts]);

  async function handleMasterImport() {
    setImporting(true);
    setImportMessage(null);
    try {
      const res = await fetch("/api/fixtures/import-master", {
        method: "POST",
      });
      const json = await res.json();
      if (!res.ok) {
        setImportMessage(`Error: ${json.error || "Import failed"}`);
      } else {
        setImportMessage(
          `Reconciled: +${json.fixturesInserted} sports (${json.fixturesSkipped} existing), +${json.culturalInserted} cultural (${json.culturalSkipped} existing), +${json.conflictsInserted} conflicts (${json.conflictsSkipped} existing).`
        );
      }
    } catch {
      setImportMessage("Network error while reconciling master dataset.");
    } finally {
      setImporting(false);
    }
  }

  async function handleSaveConflict(conflict: ScheduleConflict) {
    const draft = drafts[conflict.conflictKey];
    if (!draft) return;
    setSavingId(conflict.conflictKey);
    try {
      const res = await fetch("/api/spoural/conflicts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conflictKey: conflict.conflictKey,
          status: draft.status,
          confirmedValue: draft.confirmedValue,
          resolutionNotes: draft.resolutionNotes,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setImportMessage(`Save failed: ${json.error || "Unknown error"}`);
        return;
      }
      setConflicts((prev) =>
        prev.map((c) =>
          c.conflictKey === conflict.conflictKey
            ? {
                ...c,
                status: draft.status,
                confirmedValue: draft.confirmedValue,
                resolutionNotes: draft.resolutionNotes,
              }
            : c
        )
      );
      setImportMessage(`Saved verification status for "${conflict.item}".`);
    } catch {
      setImportMessage("Network error while saving conflict.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#FF7A47]">
            <ShieldCheck className="h-4 w-4" />
            SPOURAL&apos;27 Schedule Verification &amp; Master Reconciliation
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Schedule Conflicts &amp; Source Audit ({counts.total})
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Review the {counts.total} conflicts preserved from{" "}
            <code className="text-zinc-200">
              SPOURAL-2027-master-schedule.md
            </code>{" "}
            Section 8. Original PDF values are never silently overwritten.
          </p>
        </div>

        <Button
          onClick={handleMasterImport}
          disabled={importing}
          className="bg-[#FF5A1F] hover:bg-[#FF5A1F]/90 text-zinc-950 font-semibold shrink-0"
        >
          <RefreshCw
            className={`h-4 w-4 mr-2 ${importing ? "animate-spin" : ""}`}
          />
          {importing
            ? "Reconciling Dataset..."
            : "Reconcile Master Dataset (398+33+21)"}
        </Button>
      </div>

      {/* Status Notice */}
      {(needsMigration || source === "REPORT_FALLBACK" || importMessage) && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs flex items-start gap-3 ${
            importMessage?.startsWith("Error") ||
            importMessage?.startsWith("Save failed")
              ? "border-red-500/40 bg-red-500/10 text-red-200"
              : "border-amber-500/30 bg-amber-500/10 text-amber-200"
          }`}
        >
          <Database className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="space-y-1">
            {importMessage ? (
              <p className="font-medium">{importMessage}</p>
            ) : (
              <p>
                Showing{" "}
                {source === "DATABASE"
                  ? "live Supabase records"
                  : "verified report/CSV dataset"}{" "}
                ({masterImportedCount}/398 sports fixtures currently in
                Supabase).{" "}
                {needsMigration &&
                  "Run supabase/phase10_spoural27_master_dataset.sql in Supabase SQL Editor, then click Reconcile Master Dataset."}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-zinc-800 bg-zinc-900/70 p-4">
          <div className="text-xs text-zinc-400">Total Conflicts</div>
          <div className="text-2xl font-extrabold text-white mt-1">
            {counts.total}
          </div>
        </Card>
        <Card className="border-zinc-800 bg-zinc-900/70 p-4">
          <div className="text-xs text-zinc-400">Pending Review</div>
          <div className="text-2xl font-extrabold text-amber-400 mt-1">
            {counts.pending}
          </div>
        </Card>
        <Card className="border-zinc-800 bg-zinc-900/70 p-4">
          <div className="text-xs text-zinc-400">Awaiting Confirmation</div>
          <div className="text-2xl font-extrabold text-blue-400 mt-1">
            {counts.awaiting}
          </div>
        </Card>
        <Card className="border-zinc-800 bg-zinc-900/70 p-4">
          <div className="text-xs text-zinc-400">Verified / Resolved</div>
          <div className="text-2xl font-extrabold text-emerald-400 mt-1">
            {counts.resolved}
          </div>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { key: "ALL", label: `All (${counts.total})` },
            { key: "PENDING_REVIEW", label: `Pending (${counts.pending})` },
            {
              key: "AWAITING_CONFIRMATION",
              label: `Awaiting (${counts.awaiting})`,
            },
            { key: "VERIFIED", label: "Verified" },
            { key: "RESOLVED", label: "Resolved" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === tab.key
                  ? "bg-[#FF5A1F] text-zinc-950"
                  : "border border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="h-3.5 w-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sport, conflict, PDF..."
            className="rounded-lg border border-zinc-800 bg-zinc-900/80 pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-[#FF5A1F] focus:outline-none"
          />
        </div>
      </div>

      {/* Conflicts List */}
      <div className="space-y-4">
        {filtered.map((c, idx) => {
          const draft = drafts[c.conflictKey] || {
            status: c.status,
            confirmedValue: c.confirmedValue || "",
            resolutionNotes: c.resolutionNotes || "",
          };
          const meta = STATUS_META[c.status];

          return (
            <Card
              key={c.conflictKey}
              className="border-zinc-800 bg-zinc-900/70 p-5 space-y-4"
            >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono text-zinc-500">
                        #{idx + 1}
                      </span>
                      <h3 className="text-base font-bold text-white">
                        {c.item}
                      </h3>
                      {c.sport && <Badge variant="default">{c.sport}</Badge>}
                      {c.category && (
                        <Badge variant="default">{c.category}</Badge>
                      )}
                    </div>
                  </div>
                  <Badge className={meta.badgeClass}>
                    {c.status === "VERIFIED" || c.status === "RESOLVED" ? (
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                    ) : c.status === "AWAITING_CONFIRMATION" ? (
                      <Clock className="h-3 w-3 mr-1" />
                    ) : (
                      <AlertTriangle className="h-3 w-3 mr-1" />
                    )}
                    {meta.label}
                  </Badge>
                </div>

                {/* Version A vs Version B */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3.5 space-y-1.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                      <FileWarning className="h-3.5 w-3.5" />
                      Version A (Overall / Header)
                    </div>
                    <p className="text-xs text-zinc-200">{c.versionA}</p>
                    {c.sourceA && (
                      <p className="text-[11px] text-zinc-500">{c.sourceA}</p>
                    )}
                  </div>
                  <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3.5 space-y-1.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-300 flex items-center gap-1.5">
                      <FileWarning className="h-3.5 w-3.5" />
                      Version B (Individual Fixture / PDF)
                    </div>
                    <p className="text-xs text-zinc-200">{c.versionB}</p>
                    <p className="text-[11px] text-zinc-500">{c.sourceB}</p>
                  </div>
                </div>

                {/* Resolution Controls */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-zinc-800/70 items-end">
                  <div className="md:col-span-3 space-y-1">
                    <label className="text-[11px] font-medium text-zinc-400">
                      Verification Status
                    </label>
                    <select
                      value={draft.status}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [c.conflictKey]: {
                            ...draft,
                            status: e.target
                              .value as ConflictVerificationStatus,
                          },
                        }))
                      }
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-white focus:border-[#FF5A1F] focus:outline-none"
                    >
                      <option value="PENDING_REVIEW">Pending Review</option>
                      <option value="AWAITING_CONFIRMATION">
                        Awaiting Official Confirmation
                      </option>
                      <option value="VERIFIED">Verified</option>
                      <option value="RESOLVED">Resolved</option>
                    </select>
                  </div>

                  <div className="md:col-span-4 space-y-1">
                    <label className="text-[11px] font-medium text-zinc-400">
                      Confirmed Official Value (Optional)
                    </label>
                    <input
                      type="text"
                      value={draft.confirmedValue}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [c.conflictKey]: {
                            ...draft,
                            confirmedValue: e.target.value,
                          },
                        }))
                      }
                      placeholder="e.g., 29 & 30 Dec 2026 confirmed"
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-white placeholder:text-zinc-600 focus:border-[#FF5A1F] focus:outline-none"
                    />
                  </div>

                  <div className="md:col-span-3 space-y-1">
                    <label className="text-[11px] font-medium text-zinc-400">
                      Resolution Notes
                    </label>
                    <input
                      type="text"
                      value={draft.resolutionNotes}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [c.conflictKey]: {
                            ...draft,
                            resolutionNotes: e.target.value,
                          },
                        }))
                      }
                      placeholder="Confirmed with coordinator..."
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-white placeholder:text-zinc-600 focus:border-[#FF5A1F] focus:outline-none"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Button
                      size="sm"
                      onClick={() => handleSaveConflict(c)}
                      disabled={savingId === c.conflictKey}
                      className="w-full bg-zinc-800 hover:bg-zinc-700 text-white"
                    >
                      <Save className="h-3.5 w-3.5 mr-1.5" />
                      {savingId === c.conflictKey ? "Saving..." : "Save"}
                    </Button>
                  </div>
                </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
