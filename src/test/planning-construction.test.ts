import { describe, expect, it } from "vitest";
import { constructionLength, fitConstructionRoute, addBreachPoint, EMPTY_AREA, DEFAULT_CONSTRUCTION, normalizeConstruction, setConstructionWidth, constructionGeometry, constructionProgress, setConstructionProgress, rotateConstructionRoute, translateBreachRoute, saveClearingTask, updateTaskBehavior, type ClearingTask } from "@/lib/planning";
const a = { lat: 32, lng: 34 }, b = { lat: 32, lng: 34.001 };
const route = addBreachPoint(addBreachPoint({ ...EMPTY_AREA, drawing: true }, a), b);
const task: ClearingTask = { id: "build", name: "Belt construction", kind: "construction", route, bladeHeight: -10, direction: "Right", construction: DEFAULT_CONSTRUCTION };
const distance = (p: typeof a, q: typeof a) => Math.hypot((p.lat-q.lat)*6371000*Math.PI/180, (p.lng-q.lng)*6371000*Math.PI/180*Math.cos((p.lat+q.lat)/2*Math.PI/180));
const len = distance(a, b);
describe("Belt construction", () => {
  it("uses exactly the tapped distance as belt length, with no maximum", () => { const g = constructionGeometry(route.points, DEFAULT_CONSTRUCTION)!; expect(distance(g.corners[0]!, g.corners[1]!)).toBeCloseTo(len, 2); expect(distance(g.corners[1]!, g.corners[2]!)).toBeCloseTo(80, 2); expect(setConstructionWidth(500)).toBe(500); const far = [a, { lat: 32, lng: 34.01 }]; expect(constructionLength(far)).toBeGreaterThan(900); expect(saveClearingTask([], task)[0]!.construction!.width).toBeCloseTo(len, 0); });
  it("extends the thick edge 3 m past each corner", () => { const g = constructionGeometry(route.points, DEFAULT_CONSTRUCTION)!; expect(distance(g.edge[0]!, g.corners[0]!)).toBeCloseTo(3, 2); expect(distance(g.edge[1]!, g.corners[1]!)).toBeCloseTo(3, 2); });
  it("splits the tapped length into 4 m strips and shows progress", () => { const g = constructionGeometry(route.points, DEFAULT_CONSTRUCTION)!; expect(g.strips).toHaveLength(Math.ceil(len / 4)); const p = constructionProgress(setConstructionProgress(task, 2)); expect(p).toEqual({ completed: 2, total: Math.ceil(len / 4), remaining: Math.ceil(len / 4) - 2 }); expect(constructionProgress(setConstructionProgress(task, 999)).remaining).toBe(0); });
  it("rotates around work area center preserving length", () => { const g = constructionGeometry(route.points, DEFAULT_CONSTRUCTION)!; const r = constructionGeometry(rotateConstructionRoute(route, DEFAULT_CONSTRUCTION, 73).points, DEFAULT_CONSTRUCTION)!; expect(r.center.lat).toBeCloseTo(g.center.lat, 8); expect(distance(r.corners[0]!, r.corners[1]!)).toBeCloseTo(len, 2); });
  it("completes on the second distinct tap and refuses further taps", () => { expect(route.complete).toBe(true); expect(addBreachPoint(route, { lat: 33, lng: 35 })).toBe(route); });
  it("fixes belt height at 3 m and work length at 80 m", () => { expect(normalizeConstruction({ ...DEFAULT_CONSTRUCTION, height: 7, length: 200 })).toEqual(DEFAULT_CONSTRUCTION); });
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
  it("moves the entire shape rigidly from either endpoint", () => { const moved = translateBreachRoute(route, 0, { lat: a.lat+0.001, lng: a.lng+0.002 }); expect(moved.points[1]!.lat).toBeCloseTo(b.lat+0.001); expect(moved.points[1]!.lng).toBeCloseTo(b.lng+0.002); });
  it("locks committed settings and geometry against save and AUTO edits", () => { const saved = saveClearingTask([], task); expect(saved).toHaveLength(1); expect(saveClearingTask(saved, { ...task, route: { ...route, points: [b,a] }, construction: { ...DEFAULT_CONSTRUCTION, width: 70 } })).toBe(saved); expect(updateTaskBehavior(saved[0]!, { bladeHeight: -30 })).toBe(saved[0]); });
  it("rejects invalid and degenerate two-point geometry", () => { expect(constructionGeometry([a,a], DEFAULT_CONSTRUCTION)).toBeNull(); expect(saveClearingTask([], { ...task, route: { ...route, points: [a,a] } })).toEqual([]); });
});
