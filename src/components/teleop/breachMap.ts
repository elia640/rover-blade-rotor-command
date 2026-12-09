import L from "leaflet";
import { breachGeometry, type BreachSettings } from "@/lib/planning";
import type { LatLng } from "@/lib/c2";

/** Browser-only drawing shared by both lazy Leaflet map hosts. */
export function drawBreachArea(group: L.LayerGroup, points: LatLng[], settings: BreachSettings) {
  const geometry = breachGeometry(points, settings);
  if (!geometry) return;
  L.polygon(geometry.corners.map((p) => [p.lat, p.lng] as [number, number]), { color: "var(--route-clearing)", fillColor: "var(--route-clearing)", fillOpacity: 0.22, weight: 2, interactive: false, className: "breach-work-area" }).addTo(group);
  L.polyline(geometry.crossing.map((p) => [p.lat, p.lng] as [number, number]), { color: "var(--route-navigation)", weight: 4, interactive: false, className: "breach-crossing" }).addTo(group);
  const a = geometry.approach, b = geometry.exit;
  const east = (b.lng - a.lng) * Math.cos(a.lat * Math.PI / 180);
  const angle = Math.atan2(east, b.lat - a.lat) * 180 / Math.PI;
  L.marker([geometry.center.lat, geometry.center.lng], { interactive: false, icon: L.divIcon({ className: "", iconSize: [44, 44], iconAnchor: [22, 22], html: `<span aria-label="Breach direction" style="display:block;transform:rotate(${angle}deg);color:var(--breach-arrow);font-size:36px;text-align:center;text-shadow:0 1px 3px black"><svg viewBox="0 0 44 44" width="44" height="44" aria-hidden="true"><path d="M22 4 8 20h9v19h10V20h9Z" fill="currentColor" /></svg></span>` }) }).addTo(group);
}
