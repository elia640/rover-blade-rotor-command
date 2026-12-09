import L from "leaflet";
import type { LatLng } from "@/lib/c2";
import { breachRotation, type AreaDraft } from "@/lib/planning";

const ROTATE_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>';
const MOVE_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/></svg>';

/** 44 px touch target around a compact, map-native disc that echoes the work-area outline. */
export function handleIcon(kind: "rotate" | "move") {
  return L.divIcon({ className: "", iconSize: [44, 44], iconAnchor: [22, 22], html: `<span style="display:grid;place-items:center;width:44px;height:44px;touch-action:none;cursor:${kind === "move" ? "move" : "grab"}"><span style="display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:color-mix(in oklab, var(--panel) 82%, transparent);color:var(--foreground);border:2px solid var(--route-clearing);box-shadow:0 1px 6px rgb(0 0 0 / .55)">${kind === "rotate" ? ROTATE_SVG : MOVE_SVG}</span></span>` });
}

function hideOthers(group: L.LayerGroup, keep: L.Layer[]) {
  group.eachLayer((layer) => {
    if (keep.includes(layer)) return;
    if (layer instanceof L.Marker) { const el = layer.getElement(); if (el) el.style.visibility = "hidden"; }
    else if (layer instanceof L.Path) layer.getElement()?.setAttribute("visibility", "hidden");
  });
}

/** Drag a handle around `center`; the preview redraws live and the transform commits on drag end. */
export function attachRotationHandle(group: L.LayerGroup, o: { center: LatLng; at: LatLng; label: string; route: AreaDraft; rotate: (degrees: number) => AreaDraft; redraw: (layer: L.LayerGroup, route: AreaDraft) => void; commit: (route: AreaDraft) => void }) {
  const tether = L.polyline([[o.center.lat, o.center.lng], [o.at.lat, o.at.lng]], { color: "var(--route-clearing)", weight: 1.5, dashArray: "3 5", opacity: 0.8, interactive: false }).addTo(group);
  const handle = L.marker([o.at.lat, o.at.lng], { draggable: true, bubblingMouseEvents: false, keyboard: true, icon: handleIcon("rotate") }).addTo(group);
  handle.getElement()?.setAttribute("aria-label", o.label);
  const initialBearing = breachRotation([o.center, o.at]);
  const initialRotation = breachRotation(o.route.points);
  const preview = L.layerGroup().addTo(group);
  let next = o.route;
  handle.on("drag", () => {
    const p = handle.getLatLng();
    next = o.rotate(initialRotation + breachRotation([o.center, { lat: p.lat, lng: p.lng }]) - initialBearing);
    tether.setLatLngs([[o.center.lat, o.center.lng], p]);
    preview.clearLayers(); hideOthers(group, [handle, preview, tether]); o.redraw(preview, next);
  });
  handle.on("dragend", () => o.commit(next));
  handle.getElement()?.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault(); event.stopPropagation();
    o.commit(o.rotate(initialRotation + (event.key === "ArrowRight" ? 5 : -5)));
  });
}

/** Rigid move of the whole two-point shape. */
export function attachMoveHandle(group: L.LayerGroup, o: { at: LatLng; label: string; route: AreaDraft; redraw: (layer: L.LayerGroup, route: AreaDraft) => void; commit: (route: AreaDraft) => void }) {
  const handle = L.marker([o.at.lat, o.at.lng], { draggable: true, bubblingMouseEvents: false, icon: handleIcon("move") }).addTo(group);
  handle.getElement()?.setAttribute("aria-label", o.label);
  const preview = L.layerGroup().addTo(group);
  const shift = (): AreaDraft => { const p = handle.getLatLng(); const dlat = p.lat - o.at.lat, dlng = p.lng - o.at.lng; return { ...o.route, points: o.route.points.map((q) => ({ lat: q.lat + dlat, lng: q.lng + dlng })) }; };
  handle.on("drag", () => { preview.clearLayers(); hideOthers(group, [handle, preview]); o.redraw(preview, shift()); });
  handle.on("dragend", () => o.commit(shift()));
}
