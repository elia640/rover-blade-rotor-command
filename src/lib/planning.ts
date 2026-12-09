import type { LatLng } from "./c2";

export type AreaDraft = { points: LatLng[]; drawing: boolean; complete: boolean };
export const EMPTY_AREA: AreaDraft = { points: [], drawing: false, complete: false };
export function addAreaPoint(area: AreaDraft, point: LatLng): AreaDraft {
  if (!area.drawing || !Number.isFinite(point.lat) || !Number.isFinite(point.lng)) return area;
  return { ...area, points: [...area.points, point] };
}
export function finishArea(area: AreaDraft): AreaDraft {
  if (!area.drawing || area.points.length < 3) return area;
  const origin = area.points[0];
  if (!origin) return area;
  const twiceArea = area.points.reduce((sum, p, i) => {
    const q = area.points[(i + 1) % area.points.length];
    return q ? sum + (p.lng - origin.lng) * (q.lat - origin.lat) - (q.lng - origin.lng) * (p.lat - origin.lat) : sum;
  }, 0);
  return Math.abs(twiceArea) < 1e-14 ? area : { ...area, drawing: false, complete: true };
}