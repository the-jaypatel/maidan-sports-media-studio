"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Download,
  Loader2,
  RotateCw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Button } from "@/components/ui/primitives";

export function withPreviewWidth(url: string, width: number): string {
  if (!url || !url.includes("/stream")) return url;
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}w=${width}`;
}

export function ResponsiveMediaThumb({
  src,
  alt,
  className = "",
  width = 600,
}: {
  src: string;
  alt: string;
  className?: string;
  width?: number;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const resolvedSrc = `${withPreviewWidth(src, width)}${
    retryCount > 0 ? `&retry=${retryCount}` : ""
  }`;

  return (
    <div className="relative w-full h-full bg-zinc-950 overflow-hidden">
      {!loaded && !failed && (
        <div className="absolute inset-0 animate-pulse bg-zinc-900 flex items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-zinc-500" />
        </div>
      )}

      {failed ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-zinc-950 p-3 text-center">
          <AlertTriangle className="h-5 w-5 text-amber-400" />
          <span className="text-[11px] text-zinc-400">Preview failed</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setFailed(false);
              setLoaded(false);
              setRetryCount((n) => n + 1);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:border-[#FF5A1F]"
          >
            <RotateCw className="h-3 w-3" />
            Retry
          </button>
        </div>
      ) : (
        <img
          src={resolvedSrc}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => {
            setLoaded(false);
            setFailed(true);
          }}
          className={`w-full h-full object-cover transition-opacity duration-200 ${
            loaded ? "opacity-100" : "opacity-0"
          } ${className}`}
        />
      )}
    </div>
  );
}

export function FullscreenMediaViewer({
  src,
  alt,
  type,
  downloadUrl,
  onClose,
}: {
  src: string;
  alt: string;
  type: "PHOTO" | "VIDEO" | string;
  downloadUrl?: string;
  onClose: () => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [zoom, setZoom] = useState(1);

  const previewSrc =
    type === "VIDEO"
      ? src
      : `${withPreviewWidth(src, 1600)}${
          retryCount > 0 ? `&retry=${retryCount}` : ""
        }`;

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/95 flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={alt}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-zinc-800/80 bg-zinc-950/90 shrink-0">
        <div className="text-sm font-semibold text-white truncate">{alt}</div>
        <div className="flex items-center gap-2 shrink-0">
          {type !== "VIDEO" && (
            <>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-200 hover:text-white"
                aria-label="Zoom out"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(3, Number((z + 0.5).toFixed(1))))}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-200 hover:text-white"
                aria-label="Zoom in"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
            </>
          )}
          {downloadUrl && (
            <a href={downloadUrl} download>
              <Button size="sm" variant="secondary">
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Download</span>
              </Button>
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 text-white hover:border-[#FF5A1F]"
            aria-label="Close preview"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Main Viewport */}
      <div className="relative flex-1 overflow-auto flex items-center justify-center p-4 touch-pan-x touch-pan-y">
        {type === "VIDEO" ? (
          <video
            src={previewSrc}
            controls
            playsInline
            className="max-h-[82dvh] max-w-full w-auto rounded-xl bg-black"
          />
        ) : failed ? (
          <div className="flex flex-col items-center gap-3 text-center">
            <AlertTriangle className="h-8 w-8 text-amber-400" />
            <p className="text-sm text-zinc-300">
              Unable to load full-screen preview.
            </p>
            <Button
              size="sm"
              onClick={() => {
                setFailed(false);
                setLoaded(false);
                setRetryCount((n) => n + 1);
              }}
            >
              <RotateCw className="h-4 w-4 mr-1.5" />
              Retry Preview
            </Button>
          </div>
        ) : (
          <>
            {!loaded && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-[#FF5A1F]" />
              </div>
            )}
            <img
              src={previewSrc}
              alt={alt}
              onLoad={() => setLoaded(true)}
              onError={() => {
                setLoaded(false);
                setFailed(true);
              }}
              onDoubleClick={() => setZoom((z) => (z > 1 ? 1 : 2))}
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: "center center",
              }}
              className={`max-h-[82dvh] max-w-full w-auto h-auto object-contain rounded-lg transition-transform duration-200 ${
                loaded ? "opacity-100" : "opacity-0"
              }`}
            />
          </>
        )}
      </div>
    </div>
  );
}
