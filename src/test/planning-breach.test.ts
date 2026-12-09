import { describe, expect, it } from "vitest";
import { addBreachPoint, breachGeometry, DEFAULT_BREACH, EMPTY_AREA, saveClearingTask, taskRouteColor, updateTaskBehavior, translateBreachRoute, type ClearingTask } from "@/lib/planning";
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
