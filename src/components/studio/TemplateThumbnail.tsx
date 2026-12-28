"use client";

import React from "react";
import type { StudioTemplate } from "@/types";

type FabricObj = Record<string, unknown>;

export function TemplateThumbnail({
  template,
  className = "",
}: {
  template: StudioTemplate;
  className?: string;
}) {
  // If a custom DB template has a PNG data URL / image URL, render it directly
  if (
    template.previewUrl &&
    !template.previewUrl.startsWith("data:image/svg+xml")
  ) {
    return (
      <img
        src={template.previewUrl}
        alt={template.name}
        className={`h-full w-full object-contain ${className}`}
      />
    );
  }

  const json = template.fabricJson as {
    background?: string;
    objects?: FabricObj[];
  };
  const bg = json.background || "#09090B";
  const objects = Array.isArray(json.objects) ? json.objects : [];
  const grads: React.ReactNode[] = [];

  const rendered = objects.map((obj, idx) => {
    const type = String(obj.type || "").toLowerCase();
    const left = Number(obj.left ?? 0);
    const top = Number(obj.top ?? 0);
    const opacity = obj.opacity !== undefined ? Number(obj.opacity) : 1;
    const angle = Number(obj.angle ?? 0);
    const transform = angle
      ? `rotate(${angle} ${left} ${top})`
      : undefined;

    if (type === "image") {
      const src = String(obj.src || "");
      const w = Number(obj.width ?? 1200) * Number(obj.scaleX ?? 1);
      const h = Number(obj.height ?? 675) * Number(obj.scaleY ?? 1);
      return (
        <image
          key={idx}
          href={src}
          x={left}
          y={top}
          width={w}
          height={h}
          preserveAspectRatio="xMidYMid slice"
          opacity={opacity}
          transform={transform}
        />
      );
    }

    // Handle Fabric linearGradient fill
    let fillAttr = typeof obj.fill === "string" ? obj.fill : "#FFFFFF";
    if (obj.fill && typeof obj.fill === "object") {
      const g = obj.fill as {
        coords?: { x1?: number; y1?: number; x2?: number; y2?: number };
        colorStops?: { offset: number; color: string }[];
      };
      const gradId = `g-${template.id}-${idx}`;
      grads.push(
        <linearGradient
          key={gradId}
          id={gradId}
          x1={`${(g.coords?.x1 ?? 0) * 100}%`}
          y1={`${(g.coords?.y1 ?? 0) * 100}%`}
          x2={`${(g.coords?.x2 ?? 0) * 100}%`}
          y2={`${(g.coords?.y2 ?? 1) * 100}%`}
        >
          {(g.colorStops || []).map((stop, sIdx) => (
            <stop
              key={sIdx}
              offset={`${stop.offset * 100}%`}
              stopColor={stop.color}
            />
          ))}
        </linearGradient>
      );
      fillAttr = `url(#${gradId})`;
    }

    if (type === "rect") {
      const w = Number(obj.width ?? 100);
      const h = Number(obj.height ?? 100);
      const rx = Number(obj.rx ?? 0);
      const stroke = obj.stroke ? String(obj.stroke) : undefined;
      const strokeWidth = obj.strokeWidth ? Number(obj.strokeWidth) : undefined;
      return (
        <rect
          key={idx}
          x={left}
          y={top}
          width={w}
          height={h}
          rx={rx}
          fill={fillAttr}
          fillOpacity={opacity}
          stroke={stroke}
          strokeWidth={strokeWidth}
          transform={transform}
        />
      );
    }

    if (type === "circle") {
      const r = Number(obj.radius ?? 40);
      const stroke = obj.stroke ? String(obj.stroke) : undefined;
      const strokeWidth = obj.strokeWidth ? Number(obj.strokeWidth) : undefined;
      return (
        <circle
          key={idx}
          cx={left + r}
          cy={top + r}
          r={r}
          fill={fillAttr}
          fillOpacity={opacity}
          stroke={stroke}
          strokeWidth={strokeWidth}
          transform={transform}
        />
      );
    }

    if (type === "triangle") {
      const w = Number(obj.width ?? 80);
      const h = Number(obj.height ?? 80);
      const pts = `${left + w / 2},${top} ${left + w},${top + h} ${left},${
        top + h
      }`;
      return (
        <polygon
          key={idx}
          points={pts}
          fill={fillAttr}
          fillOpacity={opacity}
          transform={transform}
        />
      );
    }

    if (type === "textbox" || type === "text") {
      const fs = Number(obj.fontSize ?? 32);
      const rawText = String(obj.text ?? "");
      const lines = rawText.split("\n").slice(0, 6);
      const align = String(obj.textAlign ?? "left");
      const w = Number(obj.width ?? 400);
      const anchor =
        align === "center" ? "middle" : align === "right" ? "end" : "start";
      const xPos =
        align === "center"
          ? left + w / 2
          : align === "right"
          ? left + w
          : left;
      const lh = Number(obj.lineHeight ?? 1.08);
      return (
        <text
          key={idx}
          x={xPos}
          y={top}
          fill={fillAttr}
          fillOpacity={opacity}
          fontFamily="var(--font-barlow-condensed), Arial, sans-serif"
          fontWeight="800"
          fontSize={fs}
          textAnchor={anchor}
          transform={transform}
        >
          {lines.map((line, i) => (
            <tspan key={i} x={xPos} dy={i === 0 ? fs * 0.88 : fs * lh}>
              {line}
            </tspan>
          ))}
        </text>
      );
    }

    return null;
  });

  return (
    <svg
      viewBox={`0 0 ${template.width} ${template.height}`}
      className={`h-full w-full ${className}`}
    >
      <defs>{grads}</defs>
      <rect width={template.width} height={template.height} fill={bg} />
      {rendered}
    </svg>
  );
}
