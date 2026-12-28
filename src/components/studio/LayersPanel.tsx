"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowDownToLine,
  ArrowUp,
  ArrowUpToLine,
  Circle as CircleIcon,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  GripVertical,
  Image as ImageIcon,
  Layers as LayersIcon,
  Lock,
  MoreVertical,
  Shapes,
  Square,
  Trash2,
  Triangle as TriangleIcon,
  Type,
  Unlock,
} from "lucide-react";

export interface LayerItem {
  index: number;
  type: string;
  label: string;
  locked: boolean;
  visible: boolean;
  isActive: boolean;
}

interface LayersPanelProps {
  layers: LayerItem[];
  onSelectLayer: (
    canvasIndex: number,
    modifiers: { ctrlOrMeta: boolean; shift: boolean }
  ) => void;
  onReorderLayer: (fromCanvasIndex: number, toCanvasIndex: number) => void;
  onToggleVisibility: (canvasIndex: number) => void;
  onToggleLock: (canvasIndex: number) => void;
  onRenameLayer: (canvasIndex: number, newName: string) => void;
  onDuplicateLayer: (canvasIndex: number) => void;
  onDeleteLayer: (canvasIndex: number) => void;
  onDeleteSelected: () => void;
  onArrangeLayer: (
    canvasIndex: number,
    action: "front" | "forward" | "backward" | "back"
  ) => void;
}

function getLayerIcon(type: string) {
  const t = type.toLowerCase();
  if (t.includes("text")) return Type;
  if (t === "image") return ImageIcon;
  if (t === "circle") return CircleIcon;
  if (t === "triangle") return TriangleIcon;
  if (t === "rect") return Square;
  if (t === "group") return LayersIcon;
  return Shapes;
}

export function LayersPanel({
  layers,
  onSelectLayer,
  onReorderLayer,
  onToggleVisibility,
  onToggleLock,
  onRenameLayer,
  onDuplicateLayer,
  onDeleteLayer,
  onDeleteSelected,
  onArrangeLayer,
}: LayersPanelProps) {
  const [dragFromIdx, setDragFromIdx] = useState<number | null>(null);
  const [dropTarget, setDropTarget] = useState<{
    canvasIndex: number;
    position: "above" | "below";
  } | null>(null);

  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState("");
  const [menuOpenIndex, setMenuOpenIndex] = useState<number | null>(null);

  const rowRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const activeCount = layers.filter((l) => l.isActive).length;

  // Auto-scroll first active layer into view when canvas selection changes
  useEffect(() => {
    const firstActive = layers.find((l) => l.isActive);
    if (!firstActive) return;
    const el = rowRefs.current.get(firstActive.index);
    if (el) {
      el.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [layers]);

  // Close context menu on outside click
  useEffect(() => {
    if (menuOpenIndex === null) return;
    function close() {
      setMenuOpenIndex(null);
    }
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [menuOpenIndex]);

  function startRename(layer: LayerItem) {
    setEditingIndex(layer.index);
    setEditingValue(layer.label);
    setMenuOpenIndex(null);
  }

  function commitRename(canvasIndex: number) {
    const trimmed = editingValue.trim();
    if (trimmed) {
      onRenameLayer(canvasIndex, trimmed);
    }
    setEditingIndex(null);
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-2">
        <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
          Layers ({layers.length})
        </p>
        {activeCount > 1 && (
          <button
            type="button"
            onClick={onDeleteSelected}
            title="Delete all selected layers"
            className="flex items-center gap-1 rounded-md bg-red-500/15 px-2 py-0.5 text-[10px] font-semibold text-red-400 hover:bg-red-500/25 cursor-pointer"
          >
            <Trash2 className="h-3 w-3" />
            Delete ({activeCount})
          </button>
        )}
      </div>

      {layers.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 p-4 text-center text-xs text-zinc-500">
          Canvas is empty. Add text, shapes, or images to manage layers.
        </div>
      ) : (
        <div className="space-y-1 overflow-y-auto pr-0.5">
          {layers.map((layer) => {
            const Icon = getLayerIcon(layer.type);
            const isDragging = dragFromIdx === layer.index;
            const isDropAbove =
              dropTarget?.canvasIndex === layer.index &&
              dropTarget.position === "above";
            const isDropBelow =
              dropTarget?.canvasIndex === layer.index &&
              dropTarget.position === "below";

            return (
              <div
                key={layer.index}
                ref={(el) => {
                  if (el) rowRefs.current.set(layer.index, el);
                  else rowRefs.current.delete(layer.index);
                }}
                draggable={editingIndex !== layer.index}
                onDragStart={(e) => {
                  setDragFromIdx(layer.index);
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", String(layer.index));
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragFromIdx === null || dragFromIdx === layer.index) {
                    return;
                  }
                  const rect = e.currentTarget.getBoundingClientRect();
                  const isUpperHalf =
                    e.clientY - rect.top < rect.height / 2;
                  setDropTarget({
                    canvasIndex: layer.index,
                    position: isUpperHalf ? "above" : "below",
                  });
                }}
                onDragLeave={() => {
                  if (dropTarget?.canvasIndex === layer.index) {
                    setDropTarget(null);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragFromIdx !== null && dragFromIdx !== layer.index) {
                    // Remember: list is reversed (top of list = highest canvas index)
                    // Dropping "above" a layer means placing it at higher Z-index than target;
                    // Dropping "below" means placing it at lower Z-index than target.
                    const rect = e.currentTarget.getBoundingClientRect();
                    const isUpperHalf =
                      e.clientY - rect.top < rect.height / 2;
                    let targetIdx = layer.index;
                    if (dragFromIdx < layer.index) {
                      targetIdx = isUpperHalf ? layer.index : Math.max(0, layer.index - 1);
                    } else {
                      targetIdx = isUpperHalf ? layer.index + 1 : layer.index;
                    }
                    onReorderLayer(dragFromIdx, targetIdx);
                  }
                  setDragFromIdx(null);
                  setDropTarget(null);
                }}
                onDragEnd={() => {
                  setDragFromIdx(null);
                  setDropTarget(null);
                }}
                onClick={(e) => {
                  if (editingIndex === layer.index) return;
                  onSelectLayer(layer.index, {
                    ctrlOrMeta: e.ctrlKey || e.metaKey,
                    shift: e.shiftKey,
                  });
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setMenuOpenIndex(layer.index);
                }}
                className={`group relative flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs border transition-colors select-none cursor-pointer ${
                  layer.isActive
                    ? "border-[#FF5A1F] bg-[#FF5A1F]/15 text-white"
                    : "border-zinc-800/80 bg-[#131318] text-zinc-300 hover:border-zinc-700 hover:bg-[#181820]"
                } ${!layer.visible ? "opacity-50" : ""} ${
                  isDragging ? "opacity-40" : ""
                } ${isDropAbove ? "border-t-2 border-t-[#FF5A1F]" : ""} ${
                  isDropBelow ? "border-b-2 border-b-[#FF5A1F]" : ""
                }`}
              >
                <GripVertical className="h-3.5 w-3.5 text-zinc-600 group-hover:text-zinc-400 shrink-0 cursor-grab" />
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 ${
                    layer.isActive ? "text-[#FF7A47]" : "text-zinc-400"
                  }`}
                />

                {editingIndex === layer.index ? (
                  <input
                    autoFocus
                    value={editingValue}
                    onChange={(e) => setEditingValue(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    onBlur={() => commitRename(layer.index)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commitRename(layer.index);
                      if (e.key === "Escape") setEditingIndex(null);
                    }}
                    className="flex-1 min-w-0 rounded bg-zinc-950 px-1.5 py-0.5 text-xs text-white border border-[#FF5A1F] outline-none"
                  />
                ) : (
                  <span
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      startRename(layer);
                    }}
                    title={`${layer.label} (double-click to rename)`}
                    className="flex-1 min-w-0 truncate font-medium"
                  >
                    {layer.label}
                  </span>
                )}

                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    title={layer.visible ? "Hide layer" : "Show layer"}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleVisibility(layer.index);
                    }}
                    className={`rounded p-1 hover:bg-zinc-800 cursor-pointer ${
                      layer.visible
                        ? "text-zinc-500 opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                        : "text-amber-400 opacity-100"
                    }`}
                  >
                    {layer.visible ? (
                      <Eye className="h-3 w-3" />
                    ) : (
                      <EyeOff className="h-3 w-3" />
                    )}
                  </button>

                  <button
                    type="button"
                    title={layer.locked ? "Unlock layer" : "Lock layer"}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleLock(layer.index);
                    }}
                    className={`rounded p-1 hover:bg-zinc-800 cursor-pointer ${
                      layer.locked
                        ? "text-[#FF5A1F] opacity-100"
                        : "text-zinc-500 opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                    }`}
                  >
                    {layer.locked ? (
                      <Lock className="h-3 w-3" />
                    ) : (
                      <Unlock className="h-3 w-3" />
                    )}
                  </button>

                  <button
                    type="button"
                    title="Layer actions"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpenIndex(
                        menuOpenIndex === layer.index ? null : layer.index
                      );
                    }}
                    className="rounded p-1 text-zinc-500 hover:bg-zinc-800 hover:text-white cursor-pointer"
                  >
                    <MoreVertical className="h-3 w-3" />
                  </button>
                </div>

                {/* Context / Three-dot Menu */}
                {menuOpenIndex === layer.index && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-1 top-8 z-50 w-44 rounded-xl border border-zinc-700 bg-[#14141B] py-1 shadow-2xl text-xs text-zinc-200"
                  >
                    <button
                      type="button"
                      onClick={() => startRename(layer)}
                      className="flex w-full items-center gap-2 px-3 py-1.5 hover:bg-zinc-800 cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5 text-zinc-400" />
                      Rename
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDuplicateLayer(layer.index);
                        setMenuOpenIndex(null);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-1.5 hover:bg-zinc-800 cursor-pointer"
                    >
                      <Copy className="h-3.5 w-3.5 text-zinc-400" />
                      Duplicate
                    </button>
                    <div className="my-1 border-t border-zinc-800" />
                    <button
                      type="button"
                      onClick={() => {
                        onArrangeLayer(layer.index, "front");
                        setMenuOpenIndex(null);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-1.5 hover:bg-zinc-800 cursor-pointer"
                    >
                      <ArrowUpToLine className="h-3.5 w-3.5 text-zinc-400" />
                      Bring to front
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onArrangeLayer(layer.index, "forward");
                        setMenuOpenIndex(null);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-1.5 hover:bg-zinc-800 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5 text-zinc-400" />
                      Bring forward
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onArrangeLayer(layer.index, "backward");
                        setMenuOpenIndex(null);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-1.5 hover:bg-zinc-800 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5 text-zinc-400" />
                      Send backward
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onArrangeLayer(layer.index, "back");
                        setMenuOpenIndex(null);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-1.5 hover:bg-zinc-800 cursor-pointer"
                    >
                      <ArrowDownToLine className="h-3.5 w-3.5 text-zinc-400" />
                      Send to back
                    </button>
                    <div className="my-1 border-t border-zinc-800" />
                    <button
                      type="button"
                      onClick={() => {
                        onToggleLock(layer.index);
                        setMenuOpenIndex(null);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-1.5 hover:bg-zinc-800 cursor-pointer"
                    >
                      {layer.locked ? (
                        <>
                          <Unlock className="h-3.5 w-3.5 text-zinc-400" />
                          Unlock
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5 text-zinc-400" />
                          Lock
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onToggleVisibility(layer.index);
                        setMenuOpenIndex(null);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-1.5 hover:bg-zinc-800 cursor-pointer"
                    >
                      {layer.visible ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5 text-zinc-400" />
                          Hide
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5 text-zinc-400" />
                          Show
                        </>
                      )}
                    </button>
                    <div className="my-1 border-t border-zinc-800" />
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteLayer(layer.index);
                        setMenuOpenIndex(null);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-1.5 text-red-400 hover:bg-red-500/15 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
