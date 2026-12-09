import { ArrowLeft, ArrowRight } from "lucide-react";
import type { LatLng } from "@/lib/c2";
import { materialArrowAngle, MATERIAL_DIRECTION_LABELS, type MaterialDirection } from "@/lib/planning";

const AUTO_SVG = (size: number) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h5M21 12h-5M5 9.5 3 12l2 2.5M19 9.5l2 2.5-2 2.5"/><path d="M9.5 16 12 8l2.5 8M10.3 13.5h3.4"/></svg>`;
const NONE_SVG = (size: number) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M6 18 18 6"/></svg>`;

/** Orthophoto marker: rotated arrow for Left/Right, badges for automatic and no clearing. */
export function materialMarkerHtml(a: LatLng, b: LatLng, direction: MaterialDirection, size: number): string {
  const title = `Material clearing: ${MATERIAL_DIRECTION_LABELS[direction]}`;
  if (direction === "Left" || direction === "Right") return `<div title="${title}" style="width:${size}px;height:${size}px;display:grid;place-items:center"><span style="display:block;transform:rotate(${materialArrowAngle(a, b, direction)}deg);color:var(--foreground);font-size:${Math.round(size * 0.7)}px;text-shadow:0 1px 4px black">↑</span></div>`;
  const inner = Math.round(size * 0.62);
  return `<div title="${title}" style="width:${size}px;height:${size}px;display:grid;place-items:center"><span style="display:grid;place-items:center;width:${inner}px;height:${inner}px;border-radius:50%;background:color-mix(in oklab, var(--panel) 80%, transparent);border:1.5px solid var(--route-clearing);color:${direction === "None" ? "var(--muted-foreground)" : "var(--foreground)"};box-shadow:0 1px 4px rgb(0 0 0 / .5)">${direction === "Auto" ? AUTO_SVG(Math.round(inner * 0.72)) : NONE_SVG(Math.round(inner * 0.72))}</span></div>`;
}

export function MaterialDirectionIcon({ direction, className }: { direction: MaterialDirection; className?: string }) {
  const label = MATERIAL_DIRECTION_LABELS[direction];
  if (direction === "Left") return <ArrowLeft role="img" aria-label={label} className={className} />;
  if (direction === "Right") return <ArrowRight role="img" aria-label={label} className={className} />;
  return <span role="img" aria-label={label} className={className} dangerouslySetInnerHTML={{ __html: direction === "Auto" ? AUTO_SVG(24) : NONE_SVG(24) }} />;
}
