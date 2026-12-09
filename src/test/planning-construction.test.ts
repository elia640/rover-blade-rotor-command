import { describe, expect, it } from "vitest";
import { fitConstructionRoute, addBreachPoint, EMPTY_AREA, DEFAULT_CONSTRUCTION, normalizeConstruction, setConstructionWidth, constructionGeometry, constructionProgress, setConstructionProgress, rotateConstructionRoute, translateBreachRoute, saveClearingTask, updateTaskBehavior, type ClearingTask } from "@/lib/planning";
const a = { lat: 32, lng: 34 }, b = { lat: 32, lng: 34.001 };
const route = addBreachPoint(addBreachPoint({ ...EMPTY_AREA, drawing: true }, a), b);
const task: ClearingTask = { id: "build", name: "Belt construction", kind: "construction", route, bladeHeight: -10, direction: "Right", construction: DEFAULT_CONSTRUCTION };
const distance = (p: typeof a, q: typeof a) => Math.hypot((p.lat-q.lat)*6371000*Math.PI/180, (p.lng-q.lng)*6371000*Math.PI/180*Math.cos((p.lat+q.lat)/2*Math.PI/180));
describe("Belt construction", () => {
  it("completes on the second distinct tap and refuses further taps", () => { expect(route.complete).toBe(true); expect(addBreachPoint(route, { lat: 33, lng: 35 })).toBe(route); });
  it("fixes belt height at 3 m and work length at 80 m", () => { expect(normalizeConstruction({ ...DEFAULT_CONSTRUCTION, height: 7, length: 200 })).toEqual(DEFAULT_CONSTRUCTION); });
  it("defaults width to 50 m and restricts width to 30–80 m", () => { expect(DEFAULT_CONSTRUCTION.width).toBe(50); expect(setConstructionWidth(29)).toBe(30); expect(setConstructionWidth(81)).toBe(80); });
  it("creates a 50 by 80 metric rectangle from the selected belt edge", () => { const g = constructionGeometry(route.points, DEFAULT_CONSTRUCTION)!; expect(distance(g.corners[0]!, g.corners[1]!)).toBeCloseTo(50, 2); expect(distance(g.corners[1]!, g.corners[2]!)).toBeCloseTo(80, 2); });
  it("keeps both black points on the emphasized edge after width edits", () => { const settings = { ...DEFAULT_CONSTRUCTION, width: 64 }; const fitted = fitConstructionRoute(route, settings); expect(distance(fitted.points[0]!, fitted.points[1]!)).toBeCloseTo(64, 2); const g = constructionGeometry(fitted.points, settings)!; expect(g.edge[0]!.lat).toBeCloseTo(fitted.points[0]!.lat, 8); expect(g.edge[1]!.lng).toBeCloseTo(fitted.points[1]!.lng, 8); });
  it("changes construction side and arrow together", () => { const right = constructionGeometry(route.points, DEFAULT_CONSTRUCTION)!; const left = constructionGeometry(route.points, { ...DEFAULT_CONSTRUCTION, direction: "Left" })!; expect(right.center.lat).toBeLessThan(a.lat); expect(left.center.lat).toBeGreaterThan(a.lat); expect(Math.abs(right.angle-left.angle)).toBe(180); });
  it("always points toward the thick belt edge after direction changes and rotation", () => {
    for (const direction of ["Left", "Right"] as const) for (const degrees of [0, 73, 180, 280]) {
      const settings = { ...DEFAULT_CONSTRUCTION, direction };
      const g = constructionGeometry(rotateConstructionRoute(route, settings, degrees).points, settings)!;
      const edge = { lat: (g.edge[0]!.lat + g.edge[1]!.lat) / 2, lng: (g.edge[0]!.lng + g.edge[1]!.lng) / 2 };
      const angle = g.angle * Math.PI / 180;
      const toward = Math.sin(angle) * (edge.lng - g.center.lng) * Math.cos(g.center.lat * Math.PI / 180) + Math.cos(angle) * (edge.lat - g.center.lat);
      expect(toward).toBeGreaterThan(0);
    }
  });
  it("rotates around work area center preserving dimensions", () => { const g = constructionGeometry(route.points, DEFAULT_CONSTRUCTION)!; const rotated = constructionGeometry(rotateConstructionRoute(route, DEFAULT_CONSTRUCTION, 73).points, DEFAULT_CONSTRUCTION)!; expect(rotated.center.lat).toBeCloseTo(g.center.lat, 8); expect(rotated.center.lng).toBeCloseTo(g.center.lng, 8); expect(distance(rotated.edge[0]!, rotated.edge[1]!)).toBeCloseTo(50, 2); });
  it("moves the entire shape rigidly from either endpoint", () => { const moved = translateBreachRoute(route, 0, { lat: a.lat+0.001, lng: a.lng+0.002 }); expect(moved.points[1]!.lat).toBeCloseTo(b.lat+0.001); expect(moved.points[1]!.lng).toBeCloseTo(b.lng+0.002); });
  it("locks committed settings and geometry against save and AUTO edits", () => { const saved = saveClearingTask([], task); expect(saved).toHaveLength(1); expect(saveClearingTask(saved, { ...task, route: { ...route, points: [b,a] }, construction: { ...DEFAULT_CONSTRUCTION, width: 70 } })).toBe(saved); expect(updateTaskBehavior(saved[0]!, { bladeHeight: -30 })).toBe(saved[0]); });
  it("splits 50 m into 13 strips with a 2 m final strip", () => { const g = constructionGeometry(route.points, DEFAULT_CONSTRUCTION)!; expect(g.strips).toHaveLength(13); expect(distance(g.strips[12]![0]!, g.strips[12]![1]!)).toBeCloseTo(2, 2); });
  it("shows 2/16 and 14 remaining at width 64 m", () => { const current = setConstructionProgress({ ...task, construction: { ...DEFAULT_CONSTRUCTION, width: 64 } }, 2); expect(constructionProgress(current)).toEqual({ completed: 2, total: 16, remaining: 14 }); });
  it("caps progress without changing locked geometry and isolates non-construction tasks", () => { const current = setConstructionProgress(task, 100); expect(constructionProgress(current)).toEqual({ completed: 13, total: 13, remaining: 0 }); expect(current.route).toBe(task.route); expect(current.construction).toBe(task.construction); expect(constructionProgress(setConstructionProgress(task, -1)).completed).toBe(0); const other = { ...task, kind: "breach" as const }; expect(setConstructionProgress(other, 2)).toBe(other); });
  it("rejects invalid and degenerate two-point geometry", () => { expect(constructionGeometry([a,a], DEFAULT_CONSTRUCTION)).toBeNull(); expect(saveClearingTask([], { ...task, route: { ...route, points: [a,a] } })).toEqual([]); });
});
