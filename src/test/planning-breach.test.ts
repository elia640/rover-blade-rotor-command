import { describe, expect, it } from "vitest";
import { addBreachPoint, breachArrowAngle, breachGeometry, DEFAULT_BREACH, EMPTY_AREA, saveClearingTask, taskRouteColor, updateTaskBehavior, translateBreachRoute, rotateBreachRoute, breachRotation, setBreachDistance, type ClearingTask } from "@/lib/planning";
const a = { lat: 32, lng: 34 }, b = { lat: 32, lng: 34.001 };
describe("Belt breach planning", () => {
  it("completes after exactly two distinct endpoints", () => {
    const first = addBreachPoint({ ...EMPTY_AREA, drawing: true }, a);
    expect(first.complete).toBe(false);
    const second = addBreachPoint(first, b);
    expect(second.complete).toBe(true);
    expect(addBreachPoint(second, { lat: 33, lng: 35 }).points).toHaveLength(2);
    expect(addBreachPoint(first, a).complete).toBe(false);
  });
  it("uses 80 metres before and 30 metres after the belt at 90 degrees", () => {
    const g = breachGeometry([a, b], DEFAULT_BREACH);
    expect(g).not.toBeNull();
    const scale = 6371000 * Math.PI / 180;
    expect((a.lat - g!.corners[0]!.lat) * scale).toBeCloseTo(80, 5);
    expect((g!.corners[3]!.lat - a.lat) * scale).toBeCloseTo(30, 5);
    expect(g!.corners[0]!.lng).toBeCloseTo(a.lng + (b.lng - a.lng) * 0.36, 8);
    expect(g!.corners[1]!.lng).toBeCloseTo(a.lng + (b.lng - a.lng) * 0.64, 8);
  });
  it("flips the long approach side with the crossing direction", () => {
    const g = breachGeometry([a, b], { ...DEFAULT_BREACH, direction: "Left" });
    expect(g!.approach.lat).toBeGreaterThan(a.lat);
    expect(g!.exit.lat).toBeLessThan(a.lat);
  });
  it("retains editable distances in the rectangle", () => {
    const g = breachGeometry([a, b], { ...DEFAULT_BREACH, before: 100, after: 20 });
    const scale = 6371000 * Math.PI / 180;
    expect((a.lat - g!.corners[0]!.lat) * scale).toBeCloseTo(100, 5);
    expect((g!.corners[3]!.lat - a.lat) * scale).toBeCloseTo(20, 5);
  });
  it("saves breach details without duplication and forbids AUTO changes", () => {
    const route = addBreachPoint(addBreachPoint({ ...EMPTY_AREA, drawing: true }, a), b);
    const task: ClearingTask = { id: "breach", name: "Belt breach", kind: "breach", route, bladeHeight: -10, direction: "Right", breach: { ...DEFAULT_BREACH, height: "רכב 2" } };
    const saved = saveClearingTask([], task);
    expect(saved[0]?.breach?.height).toBe("רכב 2");
    expect(saveClearingTask(saved, task)).toHaveLength(1);
    expect(updateTaskBehavior(task, { bladeHeight: -40 })).toBe(task);
    expect(saveClearingTask([], { ...task, route: { ...route, points: [a, b, { lat: 33, lng: 35 }] } })).toHaveLength(0);
  });
  it("moves both endpoints together preserving the line and rectangle relation", () => {
    const route = { points: [a, b], complete: true, drawing: false };
    const target = { lat: b.lat + 0.001, lng: b.lng + 0.002 };
    const moved = translateBreachRoute(route, 1, target);
    expect(moved.points[1]).toEqual(target);
    expect(moved.points[0]?.lat).toBeCloseTo(a.lat + 0.001, 10);
    expect(moved.points[0]?.lng).toBeCloseTo(a.lng + 0.002, 10);
    expect(moved.points[1]!.lng - moved.points[0]!.lng).toBeCloseTo(b.lng - a.lng, 10);
    const original = breachGeometry(route.points, DEFAULT_BREACH)!;
    const after = breachGeometry(moved.points, DEFAULT_BREACH)!;
    expect(after.center.lat - original.center.lat).toBeCloseTo(0.001, 10);
    expect(after.center.lng - original.center.lng).toBeCloseTo(0.002, 10);
  });
  it("uses white navigation, pink clearing and green breach in both maps", () => {
    expect(taskRouteColor("navigation")).toBe("var(--route-navigation)");
    expect(taskRouteColor("clearing")).toBe("var(--route-clearing)");
    expect(taskRouteColor("breach")).toBe("var(--route-breach)");
  });
});


describe("Breach rotation and distance editing", () => {
  it("always points to the short half with the long half behind across rotations, directions and distance edits", () => {
    for (const rotation of [0, 45, 90, 180, 270, 359]) {
      for (const direction of ["Left", "Right"] as const) {
        for (const [before, after] of [[80, 30], [20, 100], [0, 30], [80, 0]] as const) {
          const route = rotateBreachRoute({ points: [a, b], complete: true, drawing: false }, rotation);
          const settings = { ...DEFAULT_BREACH, direction, before, after };
          const g = breachGeometry(route.points, settings)!;
          const angle = breachArrowAngle(route.points, settings) * Math.PI / 180;
          const cos = Math.cos(g.center.lat * Math.PI / 180);
          const projection = (point: { lat: number; lng: number }) => (point.lng - g.center.lng) * cos * Math.sin(angle) + (point.lat - g.center.lat) * Math.cos(angle);
          const short = before >= after ? g.exit : g.approach;
          const long = before >= after ? g.approach : g.exit;
          expect(projection(short)).toBeGreaterThanOrEqual(-1e-12);
          expect(projection(long)).toBeLessThan(0);
          expect(-projection(long)).toBeGreaterThan(projection(short));
        }
      }
    }
  });
  it("rotates in place preserving midpoint, metric length and perpendicular work area", () => {
    const route = { points: [a, b], complete: true, drawing: false };
    const rotated = rotateBreachRoute(route, 90);
    const [p, q] = rotated.points;
    expect((p!.lat + q!.lat) / 2).toBeCloseTo(32, 10);
    expect((p!.lng + q!.lng) / 2).toBeCloseTo(34.0005, 10);
    const cos = Math.cos(32 * Math.PI / 180);
    expect(Math.hypot((q!.lng - p!.lng) * cos, q!.lat - p!.lat)).toBeCloseTo((b.lng - a.lng) * cos, 10);
    expect(breachRotation(rotated.points)).toBeCloseTo(90, 8);
    const g = breachGeometry(rotated.points, DEFAULT_BREACH)!;
    expect(g.center.lat).toBeCloseTo(32, 10);
    expect(g.approach.lat).toBeCloseTo(g.center.lat, 10);
    expect((g.approach.lng - g.center.lng) * cos * 6371000 * Math.PI / 180).toBeCloseTo(-80, 5);
    const moved = translateBreachRoute(rotated, 0, { lat: p!.lat + 0.001, lng: p!.lng + 0.001 });
    expect(moved.points[1]!.lat - rotated.points[1]!.lat).toBeCloseTo(0.001, 10);
    expect(moved.points[1]!.lng - rotated.points[1]!.lng).toBeCloseTo(0.001, 10);
  });
  it("does not rotate incomplete routes or invalid input", () => {
    const route = { ...EMPTY_AREA, points: [a] };
    expect(rotateBreachRoute(route, 45)).toBe(route);
    const complete = { points: [a, b], complete: true, drawing: false };
    expect(rotateBreachRoute(complete, NaN)).toBe(complete);
    const restored = rotateBreachRoute(rotateBreachRoute(complete, 217), 0);
    expect(restored.points[0]!.lng).toBeCloseTo(a.lng, 10);
    expect(restored.points[1]!.lng).toBeCloseTo(b.lng, 10);
  });
  it("keeps before and after distances nonnegative in one-metre steps without an upper cap", () => {
    expect(setBreachDistance(80 + 1)).toBe(81);
    expect(setBreachDistance(30 - 1)).toBe(29);
    expect(setBreachDistance(-1)).toBe(0);
    expect(setBreachDistance(250)).toBe(250);
    expect(setBreachDistance(NaN)).toBe(0);
  });
});
