"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

interface DetailSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  badges?: React.ReactNode;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export function DetailSheet({
  open,
  onClose,
  title,
  subtitle,
  badges,
  maxWidthClass = "max-w-3xl",
  children,
}: DetailSheetProps) {
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-5 animate-maidan-fade"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidthClass} max-h-[92vh] flex flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-[#111116] shadow-[0_24px_80px_rgba(0,0,0,0.75)] animate-maidan-modal`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-zinc-800/80 bg-[#14141B] px-5 py-4">
          <div className="min-w-0 space-y-1.5">
            {badges && <div className="flex flex-wrap items-center gap-1.5">{badges}</div>}
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-white leading-tight break-words">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-zinc-400 break-words">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-2 text-zinc-400 hover:border-zinc-700 hover:text-white transition-colors shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}
