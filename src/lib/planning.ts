import type { LatLng } from "./c2";
import { setAutoValue, type AutoSettings } from "@/components/teleop/autoDrive";

export type AreaDraft = { points: LatLng[]; drawing: boolean; complete: boolean };
export const EMPTY_AREA: AreaDraft = { points: [], drawing: false, complete: false };
export type ClearingDirection = "Right" | "Left";
export type TaskKind = "clearing" | "navigation";
export type ClearingTask = { id: string; name: string; route: AreaDraft; bladeHeight: number; direction: ClearingDirection; kind?: TaskKind; auto?: AutoSettings };
export function materialArrowAngle(a: LatLng, b: LatLng, direction: ClearingDirection): number {
  const east = (b.lng - a.lng) * Math.cos(a.lat * Math.PI / 180);
  const north = b.lat - a.lat;
  return Math.atan2(east, north) * 180 / Math.PI + (direction === "Right" ? 90 : -90);
}
export function saveClearingTask(tasks: ClearingTask[], task: ClearingTask): ClearingTask[] {
  const route = task.route.complete ? task.route : finishRoute(task.route);
  if (!route.complete) return tasks;
  const saved = { ...task, route, bladeHeight: clampBladeHeight(task.bladeHeight), ...(task.auto ? { auto: { ...task.auto, speed: setAutoValue("speed", task.auto.speed), corridor: setAutoValue("corridor", task.auto.corridor) } } : {}) };
  return tasks.some((item) => item.id === task.id) ? tasks.map((item) => item.id === task.id ? saved : item) : [...tasks, saved];
}
export function clampBladeHeight(height: number): number {
  return Number.isFinite(height) ? Math.max(-40, Math.min(-10, height)) : -10;
}
export function finishRoute(route: AreaDraft): AreaDraft {
  if (!route.drawing || route.points.length < 2) return route;
  const first = route.points[0];
  if (!first || !route.points.some((point) => point.lat !== first.lat || point.lng !== first.lng)) return route;
  return { ...route, drawing: false, complete: true };
}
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
/** AUTO edits only the behavior fields permitted by the active task kind. */
export function updateTaskBehavior(task: ClearingTask, change: { auto?: AutoSettings; bladeHeight?: number }): ClearingTask {
  if (task.kind === "navigation") return change.auto ? { ...task, auto: { ...change.auto, speed: setAutoValue("speed", change.auto.speed), corridor: setAutoValue("corridor", change.auto.corridor) } } : task;
  return change.bladeHeight !== undefined ? { ...task, bladeHeight: clampBladeHeight(change.bladeHeight) } : task;
}
