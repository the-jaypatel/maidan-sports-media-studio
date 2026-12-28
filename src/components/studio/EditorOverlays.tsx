"use client";

import React from "react";
import type { AlignmentGuideLine, CustomGuide } from "@/lib/smart-alignment";

export function EditorOverlaySvg({
  docWidth,
  docHeight,
  zoom,
  showGrid,
  gridSize,
  showSafeMargins,
  safeMarginSize,
  activeGuides,
  customGuides,
  onMoveCustomGuide,
  onRemoveCustomGuide,
}: {
  docWidth: number;
  docHeight: number;
  zoom: number;
  showGrid: boolean;
  gridSize: number;
  showSafeMargins: boolean;
  safeMarginSize: number;
  activeGuides: AlignmentGuideLine[];
  customGuides: CustomGuide[];
  onMoveCustomGuide: (id: string, position: number) => void;
  onRemoveCustomGuide: (id: string) => void;
}) {
  const gridLinesX: number[] = [];
  const gridLinesY: number[] = [];
  if (showGrid && gridSize >= 10) {
    for (let x = gridSize; x < docWidth; x += gridSize) gridLinesX.push(x);
    for (let y = gridSize; y < docHeight; y += gridSize) gridLinesY.push(y);
  }

  const strokeScale = 1 / Math.max(0.2, zoom);

  return (
    <>
      {/* Non-interactive SVG overlay for Grid, Safe Margins & Smart Guides */}
      <svg
        viewBox={`0 0 ${docWidth} ${docHeight}`}
        className="pointer-events-none absolute inset-0 h-full w-full z-10"
      >
        {/* Grid */}
        {showGrid && (
          <g stroke="rgba(255,255,255,0.12)" strokeWidth={strokeScale}>
            {gridLinesX.map((x) => (
              <line key={`gx-${x}`} x1={x} y1={0} x2={x} y2={docHeight} />
            ))}
            {gridLinesY.map((y) => (
              <line key={`gy-${y}`} x1={0} y1={y} x2={docWidth} y2={y} />
            ))}
          </g>
        )}

        {/* Safe Margins */}
        {showSafeMargins &&
          docWidth > safeMarginSize * 2 &&
          docHeight > safeMarginSize * 2 && (
            <rect
              x={safeMarginSize}
              y={safeMarginSize}
              width={docWidth - safeMarginSize * 2}
              height={docHeight - safeMarginSize * 2}
              fill="none"
              stroke="#22D3EE"
              strokeOpacity={0.65}
              strokeWidth={1.5 * strokeScale}
              strokeDasharray={`${8 * strokeScale} ${6 * strokeScale}`}
            />
          )}

        {/* Custom Guides (visual lines) */}
        {customGuides.map((g) =>
          g.axis === "x" ? (
            <line
              key={`cg-line-${g.id}`}
              x1={g.position}
              y1={0}
              x2={g.position}
              y2={docHeight}
              stroke="#06B6D4"
              strokeWidth={1.25 * strokeScale}
              strokeDasharray={`${6 * strokeScale} ${4 * strokeScale}`}
            />
          ) : (
            <line
              key={`cg-line-${g.id}`}
              x1={0}
              y1={g.position}
              x2={docWidth}
              y2={g.position}
              stroke="#06B6D4"
              strokeWidth={1.25 * strokeScale}
              strokeDasharray={`${6 * strokeScale} ${4 * strokeScale}`}
            />
          )
        )}

        {/* Active Smart Alignment Guides (Canva Magenta/Purple) */}
        {activeGuides.map((g, i) =>
          g.axis === "x" ? (
            <line
              key={`sg-x-${i}`}
              x1={g.position}
              y1={0}
              x2={g.position}
              y2={docHeight}
              stroke="#D946EF"
              strokeWidth={1.5 * strokeScale}
            />
          ) : (
            <line
              key={`sg-y-${i}`}
              x1={0}
              y1={g.position}
              x2={docWidth}
              y2={g.position}
              stroke="#D946EF"
              strokeWidth={1.5 * strokeScale}
            />
          )
        )}
      </svg>

      {/* Interactive Custom Guide Drag Handles (at edges) */}
      {customGuides.map((g) => {
        const px = Math.round(g.position * zoom);
        if (g.axis === "x") {
          return (
            <div
              key={`cg-handle-${g.id}`}
              style={{ left: `${px}px` }}
              onMouseDown={(e) => {
                e.preventDefault();
                const startX = e.clientX;
                const startPos = g.position;
                const onMove = (ev: MouseEvent) => {
                  const next = Math.round(
                    Math.min(
                      docWidth,
                      Math.max(0, startPos + (ev.clientX - startX) / zoom)
                    )
                  );
                  onMoveCustomGuide(g.id, next);
                };
                const onUp = () => {
                  window.removeEventListener("mousemove", onMove);
                  window.removeEventListener("mouseup", onUp);
                };
                window.addEventListener("mousemove", onMove);
                window.addEventListener("mouseup", onUp);
              }}
              onDoubleClick={() => onRemoveCustomGuide(g.id)}
              title={`Vertical Guide (${g.position}px) — Drag to move, double-click to remove`}
              className="absolute top-0 -translate-x-1/2 z-20 cursor-ew-resize bg-cyan-500 text-zinc-950 text-[9px] font-bold px-1 rounded-b shadow select-none"
            >
              {g.position}
            </div>
          );
        }
        return (
          <div
            key={`cg-handle-${g.id}`}
            style={{ top: `${px}px` }}
            onMouseDown={(e) => {
              e.preventDefault();
              const startY = e.clientY;
              const startPos = g.position;
              const onMove = (ev: MouseEvent) => {
                const next = Math.round(
                  Math.min(
                    docHeight,
                    Math.max(0, startPos + (ev.clientY - startY) / zoom)
                  )
                );
                onMoveCustomGuide(g.id, next);
              };
              const onUp = () => {
                window.removeEventListener("mousemove", onMove);
                window.removeEventListener("mouseup", onUp);
              };
              window.addEventListener("mousemove", onMove);
              window.addEventListener("mouseup", onUp);
            }}
            onDoubleClick={() => onRemoveCustomGuide(g.id)}
            title={`Horizontal Guide (${g.position}px) — Drag to move, double-click to remove`}
            className="absolute left-0 -translate-y-1/2 z-20 cursor-ns-resize bg-cyan-500 text-zinc-950 text-[9px] font-bold px-1 rounded-r shadow select-none"
          >
            {g.position}
          </div>
        );
      })}
    </>
  );
}

export function HorizontalRuler({
  docWidth,
  zoom,
  onAddGuide,
}: {
  docWidth: number;
  zoom: number;
  onAddGuide: (axis: "y", position: number) => void;
}) {
  const ticks: number[] = [];
  for (let x = 0; x <= docWidth; x += 100) ticks.push(x);

  return (
    <div
      style={{ width: `${Math.round(docWidth * zoom)}px` }}
      onMouseDown={(e) => {
        const startY = e.clientY;
        const onUp = (ev: MouseEvent) => {
          window.removeEventListener("mouseup", onUp);
          const diff = Math.round((ev.clientY - startY) / zoom);
          if (diff > 10) {
            onAddGuide("y", diff);
          } else {
            onAddGuide("y", 100);
          }
        };
        window.addEventListener("mouseup", onUp);
      }}
      title="Drag down to add a horizontal guide"
      className="relative h-5 bg-[#121217] border-b border-zinc-700/80 select-none cursor-ns-resize overflow-hidden"
    >
      {ticks.map((x) => (
        <div
          key={x}
          style={{ left: `${Math.round(x * zoom)}px` }}
          className="absolute top-0 bottom-0 border-l border-zinc-600 text-[9px] font-mono text-zinc-400 pl-0.5 leading-4"
        >
          {x}
        </div>
      ))}
    </div>
  );
}

export function VerticalRuler({
  docHeight,
  zoom,
  onAddGuide,
}: {
  docHeight: number;
  zoom: number;
  onAddGuide: (axis: "x", position: number) => void;
}) {
  const ticks: number[] = [];
  for (let y = 0; y <= docHeight; y += 100) ticks.push(y);

  return (
    <div
      style={{ height: `${Math.round(docHeight * zoom)}px` }}
      onMouseDown={(e) => {
        const startX = e.clientX;
        const onUp = (ev: MouseEvent) => {
          window.removeEventListener("mouseup", onUp);
          const diff = Math.round((ev.clientX - startX) / zoom);
          if (diff > 10) {
            onAddGuide("x", diff);
          } else {
            onAddGuide("x", 100);
          }
        };
        window.addEventListener("mouseup", onUp);
      }}
      title="Drag right to add a vertical guide"
      className="relative w-5 bg-[#121217] border-r border-zinc-700/80 select-none cursor-ew-resize overflow-hidden shrink-0"
    >
      {ticks.map((y) => (
        <div
          key={y}
          style={{ top: `${Math.round(y * zoom)}px` }}
          className="absolute left-0 right-0 border-t border-zinc-600 text-[8px] font-mono text-zinc-400 pl-0.5"
        >
          {y}
        </div>
      ))}
    </div>
  );
}
