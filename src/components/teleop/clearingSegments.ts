import L from "leaflet";
import { segmentStatuses, type ClearingTask } from "@/lib/planning";

const BADGE: Record<"done" | "unknown", { label: string; glyph: string; style: string }> = {
  done: { label: "Segment completed", glyph: "✓", style: "background:var(--success);color:var(--panel);border:1.5px solid var(--panel)" },
  unknown: { label: "Segment result unknown", glyph: "?", style: "background:color-mix(in oklab, var(--panel) 85%, transparent);color:var(--foreground);border:1.5px dashed var(--muted-foreground)" },
};

/** Browser-only overlay shared by both lazy Leaflet map hosts: green completed clearing segments with a check, "?" where the result is unknown. */
export function drawClearingSegments(group: L.LayerGroup, task: ClearingTask, weight: number, size: number) {
  if (task.kind && task.kind !== "clearing") return;
  segmentStatuses(task).forEach((status, index) => {
    const a = task.route.points[index], b = task.route.points[index + 1];
    if (!a || !b || status === "pending" || (a.lat === b.lat && a.lng === b.lng)) return;
    if (status === "done") L.polyline([[a.lat, a.lng], [b.lat, b.lng]], { color: "var(--success)", weight, interactive: false, className: "clearing-segment-done" }).addTo(group);
    const badge = BADGE[status];
    // A quarter along the segment, clear of the material-direction marker at its midpoint.
    L.marker([a.lat + (b.lat - a.lat) * 0.25, a.lng + (b.lng - a.lng) * 0.25], { interactive: false, icon: L.divIcon({ className: "", iconSize: [size, size], iconAnchor: [size / 2, size / 2], html: `<span role="img" aria-label="${badge.label} (${index + 1})" title="${badge.label}" style="display:grid;place-items:center;width:${size}px;height:${size}px;border-radius:50%;font:700 ${Math.round(size * 0.62)}px/1 sans-serif;box-shadow:0 1px 4px rgb(0 0 0 / .5);${badge.style}">${badge.glyph}</span>` }) }).addTo(group);
  });
}
