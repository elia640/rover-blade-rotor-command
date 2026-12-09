import L from "leaflet";
import { constructionGeometry, constructionProgress, type ClearingTask, type ConstructionSettings } from "@/lib/planning";
import type { LatLng } from "@/lib/c2";

/** Shared browser-only rendering; committed layers are never draggable. */
export function drawConstructionArea(group: L.LayerGroup, points: LatLng[], settings: ConstructionSettings, task?: ClearingTask) {
  const geometry = constructionGeometry(points, settings);
  if (!geometry) return;
  const coordinates = (items: LatLng[]) => items.map((p) => [p.lat, p.lng] as [number, number]);
  L.polygon(coordinates(geometry.corners), { color: "var(--route-clearing)", fillColor: "var(--route-clearing)", fillOpacity: 0.22, weight: 2, interactive: false, className: "construction-work-area" }).addTo(group);
  if (task) {
    const { completed } = constructionProgress(task);
    geometry.strips.forEach((strip, index) => {
      const done = index < completed;
      L.polygon(coordinates(strip), { color: done ? "var(--construction-complete)" : "var(--route-clearing)", fillColor: done ? "var(--construction-complete)" : "var(--route-clearing)", fillOpacity: done ? 0.6 : 0.1, weight: 1, dashArray: done ? undefined : "5 4", interactive: false, className: done ? "construction-strip completed" : "construction-strip remaining" }).bindTooltip(`Strip ${index + 1}: ${done ? "Completed" : "Remaining"}`).addTo(group);
    });
  }
  L.polyline(coordinates(geometry.edge), { color: "var(--route-clearing)", weight: 8, interactive: false, className: "construction-belt-edge" }).addTo(group);
  L.marker([geometry.center.lat, geometry.center.lng], { interactive: false, icon: L.divIcon({ className: "", iconSize: [44, 44], iconAnchor: [22, 22], html: `<span aria-label="Construction direction" style="display:block;width:44px;height:44px;color:var(--foreground)"><svg viewBox="0 0 44 44" width="44" height="44" aria-hidden="true"><path transform="rotate(${geometry.angle} 22 22)" d="M22 4 8 20h9v19h10V20h9Z" fill="currentColor" stroke="var(--panel)" stroke-width="1" /></svg></span>` }) }).addTo(group);
}
