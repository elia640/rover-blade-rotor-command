import type { LatLng } from "./c2";
import { setAutoValue, type AutoSettings } from "@/components/teleop/autoDrive";

export type AreaDraft = { points: LatLng[]; drawing: boolean; complete: boolean };
export const EMPTY_AREA: AreaDraft = { points: [], drawing: false, complete: false };
export type ClearingDirection = "Right" | "Left";
export type MaterialDirection = ClearingDirection | "Auto" | "None";
export const MATERIAL_DIRECTIONS: MaterialDirection[] = ["Left", "Right", "Auto", "None"];
export const MATERIAL_DIRECTION_LABELS: Record<MaterialDirection, string> = { Left: "Left", Right: "Right", Auto: "Automatic", None: "No clearing" };
export const BLADE_HEIGHTS = [-10, -20, -30, -40] as const;
/** Operator-facing names of the four clearing blade heights, in the same order. */
export const BLADE_HEIGHT_LABELS: Record<number, string> = { [-10]: "ZZ", [-20]: "XX", [-30]: "CC", [-40]: "BB" };
export const bladeHeightLabel = (height: number): string => BLADE_HEIGHT_LABELS[height] ?? `${height}`;
/** Per-segment clearing result between consecutive way points. */
export type SegmentStatus = "pending" | "done" | "unknown";
export const SEGMENT_STATUS_LABELS: Record<SegmentStatus, string> = { pending: "Pending", done: "Completed", unknown: "Unknown" };
export type TaskKind = "clearing" | "navigation" | "breach" | "construction";
export type ClearingTask = { id: string; name: string; route: AreaDraft; bladeHeight: number; direction: MaterialDirection; kind?: TaskKind; auto?: AutoSettings; breach?: BreachSettings; construction?: ConstructionSettings; completedStrips?: number; progressPercent?: number; segments?: SegmentStatus[] };
export const TASK_COMBINATION_WARNING = "Only Navigation and Route clearing can be combined. Belt breach and Belt construction must be planned as standalone tasks.";
export function canCombineTask(tasks: ClearingTask[], kind: TaskKind, editingId?: string | null): boolean {
  const others = tasks.filter((task) => task.id !== editingId);
  return !others.length || ((kind === "navigation" || kind === "clearing") && others.every((task) => !task.kind || task.kind === "navigation" || task.kind === "clearing"));
}
export function materialArrowAngle(a: LatLng, b: LatLng, direction: ClearingDirection): number {
  const east = (b.lng - a.lng) * Math.cos(a.lat * Math.PI / 180);
  const north = b.lat - a.lat;
  return Math.atan2(east, north) * 180 / Math.PI + (direction === "Right" ? 90 : -90);
}
export function saveClearingTask(tasks: ClearingTask[], task: ClearingTask): ClearingTask[] {
  if (!canCombineTask(tasks, task.kind ?? "clearing", task.id)) return tasks;
  if (tasks.some((item) => item.id === task.id && item.kind === "construction")) return tasks;
  const route = task.route.complete ? task.route : finishRoute(task.route);
  if (!route.complete || (task.kind === "breach" && (route.points.length !== 2 || !breachGeometry(route.points, task.breach ?? DEFAULT_BREACH)))) return tasks;
  if (task.kind === "construction" && !constructionGeometry(route.points, task.construction ?? DEFAULT_CONSTRUCTION)) return tasks;
  const saved = { ...task, ...(task.kind === "construction" ? { construction: { ...normalizeConstruction(task.construction ?? DEFAULT_CONSTRUCTION), width: constructionLength(route.points) }, completedStrips: 0 } : {}), route, bladeHeight: clampBladeHeight(task.bladeHeight), ...(task.auto ? { auto: { ...task.auto, speed: setAutoValue("speed", task.auto.speed), corridor: setAutoValue("corridor", task.auto.corridor) } } : {}) };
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
export function updateTaskBehavior(task: ClearingTask, change: { auto?: AutoSettings; bladeHeight?: number; direction?: MaterialDirection }): ClearingTask {
  if (task.kind === "breach" || task.kind === "construction") return task;
  if (task.kind === "navigation") return change.auto ? { ...task, auto: { ...change.auto, speed: setAutoValue("speed", change.auto.speed), corridor: setAutoValue("corridor", change.auto.corridor) } } : task;
  let next = task;
  if (change.bladeHeight !== undefined) next = { ...next, bladeHeight: clampBladeHeight(change.bladeHeight) };
  if (change.direction && MATERIAL_DIRECTIONS.includes(change.direction)) next = { ...next, direction: change.direction };
  return next;
}
/** Execution percent: breach stores it (simulation input); construction derives it from completed strips. */
export function taskPercent(task: ClearingTask): number {
  if (task.kind === "construction") { const p = constructionProgress(task); return p.total ? Math.round(p.completed / p.total * 100) : 0; }
  return Math.max(0, Math.min(100, Math.round(Number.isFinite(task.progressPercent) ? task.progressPercent ?? 0 : 0)));
}
export function setTaskPercent(task: ClearingTask, percent: number): ClearingTask {
  if (task.kind !== "breach" || !Number.isFinite(percent)) return task;
  return { ...task, progressPercent: Math.max(0, Math.min(100, Math.round(percent))) };
}
export function isTaskCompleted(task: ClearingTask): boolean {
  if (task.kind === "construction") { const p = constructionProgress(task); return p.total > 0 && p.completed === p.total; }
  return Number.isFinite(task.progressPercent) && (task.progressPercent ?? 0) >= 100;
}
/** Navigation and clearing routes record a result per segment. */
const hasSegments = (task: ClearingTask) => !task.kind || task.kind === "clearing" || task.kind === "navigation";
export function setRouteTaskCompleted(task: ClearingTask, completed: boolean): ClearingTask {
  if (!hasSegments(task)) return task;
  return { ...task, progressPercent: completed ? 100 : 0, segments: segmentStatuses(task).map(() => completed ? "done" as const : "pending" as const) };
}
/** One status per segment between consecutive way points; anything not recorded is pending. */
export function segmentStatuses(task: ClearingTask): SegmentStatus[] {
  if (!hasSegments(task)) return [];
  return Array.from({ length: Math.max(0, task.route.points.length - 1) }, (_, i) => { const s = task.segments?.[i]; return s === "done" || s === "unknown" ? s : "pending"; });
}
/** Callers supply simulation or verified telemetry; the task is completed once every segment is done. */
export function setSegmentStatus(task: ClearingTask, index: number, status: SegmentStatus): ClearingTask {
  const segments = segmentStatuses(task);
  if (!hasSegments(task) || !Number.isInteger(index) || index < 0 || index >= segments.length || !(status in SEGMENT_STATUS_LABELS)) return task;
  segments[index] = status;
  return { ...task, segments, progressPercent: segments.every((s) => s === "done") ? 100 : 0 };
}

export type BreachSettings = { height: string; direction: ClearingDirection; before: number; after: number };
export const BREACH_HEIGHTS = ["רכב", "רכב 1"] as const;
export const DEFAULT_BREACH: BreachSettings = { height: "רכב", direction: "Right", before: 80, after: 30 };
export function taskRouteColor(kind?: TaskKind): string {
  return kind === "construction" ? "var(--route-clearing)" : kind === "navigation" ? "var(--route-navigation)" : kind === "breach" ? "var(--route-breach)" : "var(--route-clearing)";
}
/** Two distinct belt endpoints automatically finish the breach draft. */
export function addBreachPoint(route: AreaDraft, point: LatLng): AreaDraft {
  if (!route.drawing || route.points.length >= 2) return route;
  if (route.points.some((p) => p.lat === point.lat && p.lng === point.lng)) return route;
  const next = addAreaPoint(route, point);
  return next.points.length === 2 ? finishRoute(next) : next;
}
/** Local metric plane: belt endpoints span the width; crossing runs normal to the belt. */
export function breachGeometry(points: LatLng[], settings: BreachSettings): { corners: LatLng[]; approach: LatLng; exit: LatLng; crossing: LatLng[]; center: LatLng } | null {
  const [a, b] = points;
  if (!a || !b || points.length !== 2 || ![a.lat, a.lng, b.lat, b.lng, settings.before, settings.after].every(Number.isFinite) || settings.before < 0 || settings.after < 0) return null;
  const northScale = 6371000 * Math.PI / 180;
  const eastScale = northScale * Math.cos((a.lat + b.lat) / 2 * Math.PI / 180);
  const dx = (b.lng - a.lng) * eastScale, dy = (b.lat - a.lat) * northScale;
  const length = Math.hypot(dx, dy);
  if (length < 0.01 || Math.abs(eastScale) < 1) return null;
  const sign = settings.direction === "Right" ? 1 : -1;
  const nx = dy / length * sign, ny = -dx / length * sign;
  const offset = (p: LatLng, distance: number): LatLng => ({ lat: p.lat + ny * distance / northScale, lng: p.lng + nx * distance / eastScale });
  const middle = { lat: (a.lat + b.lat) / 2, lng: (a.lng + b.lng) / 2 };
  // Reference rectangle width is 28% of the belt segment, centered at its midpoint.
  const left = { lat: middle.lat - (b.lat - a.lat) * 0.14, lng: middle.lng - (b.lng - a.lng) * 0.14 };
  const right = { lat: middle.lat + (b.lat - a.lat) * 0.14, lng: middle.lng + (b.lng - a.lng) * 0.14 };
  return { corners: [offset(left, settings.before), offset(right, settings.before), offset(right, -settings.after), offset(left, -settings.after)], approach: offset(middle, settings.before), exit: offset(middle, -settings.after), crossing: [left, right], center: middle };
}

export function taskMapPoints(task: ClearingTask): LatLng[] {
  if (task.kind === "construction") return [...task.route.points, ...(constructionGeometry(task.route.points, task.construction ?? DEFAULT_CONSTRUCTION)?.corners ?? [])];
  return task.kind === "breach" ? [...task.route.points, ...(breachGeometry(task.route.points, task.breach ?? DEFAULT_BREACH)?.corners ?? [])] : task.route.points;
}

/** Point toward the shorter half; equal halves retain the selected crossing direction. */
export function breachArrowAngle(points: LatLng[], settings: BreachSettings): number {
  const [a, b] = points;
  if (!a || !b) return 0;
  const east = (b.lng - a.lng) * Math.cos((a.lat + b.lat) / 2 * Math.PI / 180);
  const north = b.lat - a.lat;
  const side = (settings.direction === "Right" ? 1 : -1) * (settings.before >= settings.after ? 1 : -1);
  return Math.atan2(-north * side, east * side) * 180 / Math.PI;
}

/** Rigid translation preserves the belt and rectangle relation when either endpoint is dragged. */
export function translateBreachRoute(route: AreaDraft, index: number, target: LatLng): AreaDraft {
  const origin = route.points[index];
  if (!origin || route.points.length !== 2 || !Number.isFinite(target.lat) || !Number.isFinite(target.lng)) return route;
  const dlat = target.lat - origin.lat, dlng = target.lng - origin.lng;
  return { ...route, points: route.points.map((p) => ({ lat: p.lat + dlat, lng: p.lng + dlng })) };
}

/** Clockwise orientation in a local metric plane, measured from east. */
export function breachRotation(points: LatLng[]): number {
  const [a, b] = points;
  if (!a || !b) return 0;
  const east = (b.lng - a.lng) * Math.cos((a.lat + b.lat) / 2 * Math.PI / 180);
  const angle = Math.atan2(-(b.lat - a.lat), east) * 180 / Math.PI;
  return (angle + 360) % 360;
}

/** Rotate both endpoints around their midpoint without changing metric length. */
export function rotateBreachRoute(route: AreaDraft, degrees: number): AreaDraft {
  const [a, b] = route.points;
  if (!route.complete || route.points.length !== 2 || !a || !b || ![degrees, a.lat, a.lng, b.lat, b.lng].every(Number.isFinite)) return route;
  const center = { lat: (a.lat + b.lat) / 2, lng: (a.lng + b.lng) / 2 };
  const cosine = Math.cos(center.lat * Math.PI / 180);
  if (Math.abs(cosine) < 1e-6) return route;
  const halfLength = Math.hypot((b.lng - a.lng) * cosine, b.lat - a.lat) / 2;
  const radians = degrees * Math.PI / 180;
  const dlng = halfLength * Math.cos(radians) / cosine;
  const dlat = -halfLength * Math.sin(radians);
  return { ...route, points: [{ lat: center.lat - dlat, lng: center.lng - dlng }, { lat: center.lat + dlat, lng: center.lng + dlng }] };
}

export function setBreachDistance(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
}

export type ConstructionSettings = { height: number; length: number; width: number; direction: ClearingDirection };
export const DEFAULT_CONSTRUCTION: ConstructionSettings = { height: 3, length: 80, width: 50, direction: "Right" };
export const CONSTRUCTION_STRIP_WIDTH = 4;
export const CONSTRUCTION_DEPTH_LIMITS = { min: 10, max: 200 } as const;
export function setConstructionDepth(value: number): number {
  return Number.isFinite(value) ? Math.max(CONSTRUCTION_DEPTH_LIMITS.min, Math.min(CONSTRUCTION_DEPTH_LIMITS.max, Math.round(value))) : 80;
}
/** Rescale the belt around its midpoint, keeping its bearing; no maximum length. */
export function resizeConstructionRoute(route: AreaDraft, meters: number): AreaDraft {
  const [a, b] = route.points;
  const current = constructionLength(route.points);
  if (!a || !b || !current || !Number.isFinite(meters) || meters < 1) return route;
  const k = meters / current, mid = { lat: (a.lat + b.lat) / 2, lng: (a.lng + b.lng) / 2 };
  return { ...route, points: [a, b].map((p) => ({ lat: mid.lat + (p.lat - mid.lat) * k, lng: mid.lng + (p.lng - mid.lng) * k })) };
}
export function setConstructionWidth(value: number): number {
  return Number.isFinite(value) ? Math.max(1, Math.round(value * 10) / 10) : 50;
}
/** The thick belt edge reaches this far past each corner of the work area. */
export const CONSTRUCTION_EDGE_EXTENSION = 3;
/** Belt length is exactly the metric distance between the two tapped points; no maximum. */
export function constructionLength(points: LatLng[]): number {
  const [a, b] = points;
  if (!a || !b) return 0;
  const ns = 6371000 * Math.PI / 180, es = ns * Math.cos((a.lat + b.lat) / 2 * Math.PI / 180);
  return Math.round(Math.hypot((b.lng - a.lng) * es, (b.lat - a.lat) * ns) * 10) / 10;
}
export function normalizeConstruction(settings: ConstructionSettings): ConstructionSettings {
  return { height: 3, length: setConstructionDepth(settings.length), width: setConstructionWidth(settings.width), direction: settings.direction === "Left" ? "Left" : "Right" };
}
/** The two taps are the belt ends: their distance is the belt length; depth stays fixed at 80 m. */
export function constructionGeometry(points: LatLng[], input: ConstructionSettings) {
  const [a, b] = points;
  if (!a || !b || points.length !== 2 || ![a.lat, a.lng, b.lat, b.lng].every(Number.isFinite)) return null;
  const settings = normalizeConstruction(input);
  const ns = 6371000 * Math.PI / 180;
  const es = ns * Math.cos((a.lat + b.lat) / 2 * Math.PI / 180);
  const dx = (b.lng - a.lng) * es, dy = (b.lat - a.lat) * ns;
  const distance = Math.hypot(dx, dy);
  if (distance < 0.01 || Math.abs(es) < 1) return null;
  const ux = dx / distance, uy = dy / distance;
  const sign = settings.direction === "Right" ? 1 : -1;
  const nx = uy * sign, ny = -ux * sign;
  const middle = { lat: (a.lat + b.lat) / 2, lng: (a.lng + b.lng) / 2 };
  const point = (across: number, depth: number): LatLng => ({ lat: middle.lat + (uy * across + ny * depth) / ns, lng: middle.lng + (ux * across + nx * depth) / es });
  const half = distance / 2;
  const edge = [point(-half - CONSTRUCTION_EDGE_EXTENSION, 0), point(half + CONSTRUCTION_EDGE_EXTENSION, 0)];
  const corners = [point(-half, 0), point(half, 0), point(half, settings.length), point(-half, settings.length)];
  const total = Math.ceil((distance - 1e-6) / CONSTRUCTION_STRIP_WIDTH);
  const strips = Array.from({ length: total }, (_, index) => {
    const start = -half + index * CONSTRUCTION_STRIP_WIDTH;
    const end = Math.min(half, start + CONSTRUCTION_STRIP_WIDTH);
    return [point(start, 0), point(end, 0), point(end, settings.length), point(start, settings.length)];
  });
  return { corners, edge, strips, center: point(0, settings.length / 2), rotationHandle: point(0, settings.length + 14), moveHandle: point(0, settings.length * 0.78), angle: Math.atan2(-nx, -ny) * 180 / Math.PI };
}
export function constructionProgress(task: ClearingTask) {
  const total = constructionGeometry(task.route.points, task.construction ?? DEFAULT_CONSTRUCTION)?.strips.length ?? Math.ceil(setConstructionWidth(task.construction?.width ?? 50) / CONSTRUCTION_STRIP_WIDTH);
  const completed = Math.max(0, Math.min(total, Number.isFinite(task.completedStrips) ? Math.floor(task.completedStrips ?? 0) : 0));
  return { completed, total, remaining: total - completed };
}
/** Progress is separate from locked planning settings; callers supply simulation or verified telemetry. */
export function setConstructionProgress(task: ClearingTask, completed: number): ClearingTask {
  if (task.kind !== "construction" || !Number.isFinite(completed)) return task;
  return { ...task, completedStrips: Math.max(0, Math.min(constructionProgress(task).total, Math.floor(completed))) };
}
/** Rotate around the work rectangle center, not its belt edge. */
export function rotateConstructionRoute(route: AreaDraft, settings: ConstructionSettings, degrees: number): AreaDraft {
  const original = constructionGeometry(route.points, settings);
  if (!route.complete || !original || !Number.isFinite(degrees)) return route;
  const rotated = rotateBreachRoute(route, degrees);
  const next = constructionGeometry(rotated.points, settings);
  if (!next) return route;
  const dlat = original.center.lat - next.center.lat, dlng = original.center.lng - next.center.lng;
  return { ...rotated, points: rotated.points.map((p) => ({ lat: p.lat + dlat, lng: p.lng + dlng })) };
}

/** Keep tapped endpoints on the emphasized edge as the editable width changes. */
export function fitConstructionRoute(route: AreaDraft, settings: ConstructionSettings): AreaDraft {
  if (!route.complete) return route;
  void settings;
  return route;
}

/** Ready-made tasks loaded from Simulation so the stage strip can be reviewed without planning a task first. */
export const SAMPLE_TASK_PREFIX = "sample-";
export function sampleTasks(): ClearingTask[] {
  const route = (points: LatLng[]): AreaDraft => ({ points, drawing: false, complete: true });
  return [
    { id: `${SAMPLE_TASK_PREFIX}navigation`, name: "Navigation1", kind: "navigation", bladeHeight: -10, direction: "Right", route: route([{ lat: 32.00345, lng: 34.91195 }, { lat: 32.004, lng: 34.9128 }, { lat: 32.0046, lng: 34.9131 }]) },
    { id: `${SAMPLE_TASK_PREFIX}clearing`, name: "Route clearing1", kind: "clearing", bladeHeight: -10, direction: "Right", route: route([{ lat: 32.0046, lng: 34.9131 }, { lat: 32.0051, lng: 34.914 }, { lat: 32.0049, lng: 34.915 }]) },
  ];
}
export const withoutSampleTasks = (tasks: ClearingTask[]): ClearingTask[] => tasks.filter((task) => !task.id.startsWith(SAMPLE_TASK_PREFIX));

export type StageState = "done" | "active" | "upcoming";
/**
 * Stage-strip indications. A stage is done once completed, active while selected and unfinished, otherwise upcoming.
 * The link after a done stage is active while the vehicle is still on that stage (moving on to the next one)
 * and done once a later stage has been reached.
 */
export function stageFlow(tasks: ClearingTask[], activeTaskId: string | null): { stages: StageState[]; links: StageState[] } {
  const activeIndex = tasks.findIndex((task) => task.id === activeTaskId);
  const stages = tasks.map((task, i): StageState => isTaskCompleted(task) ? "done" : i === activeIndex ? "active" : "upcoming");
  const links = tasks.slice(0, -1).map((_, i): StageState => {
    if (stages[i] !== "done") return "upcoming";
    if (activeIndex > i || stages[i + 1] === "done") return "done";
    return activeIndex === i ? "active" : "upcoming";
  });
  return { stages, links };
}
