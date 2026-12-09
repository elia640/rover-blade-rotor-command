import { describe, expect, it } from "vitest";
import { addAreaPoint, EMPTY_AREA, finishRoute, clampBladeHeight, saveClearingTask, materialArrowAngle, type ClearingTask } from "@/lib/planning";

describe("Route clearing rules", () => {
  it("saves navigation behaviors within the same Vehicle limits", () => {
    const saved = saveClearingTask([], { id: "nav", name: "Navigation", kind: "navigation", route: { points: [{ lat: 32, lng: 34 }, { lat: 33, lng: 34 }], drawing: true, complete: false }, bladeHeight: -10, direction: "Right", auto: { speed: 20, gear: 3, corridor: 0, obstacles: "cautious" } });
    expect(saved[0]?.auto).toEqual({ speed: 10, gear: 3, corridor: 1, obstacles: "cautious" });
    expect(saved[0]?.kind).toBe("navigation");
  });
  it("points material arrows to the selected side of travel", () => {
    expect(materialArrowAngle({ lat: 32, lng: 34 }, { lat: 33, lng: 34 }, "Right")).toBe(90);
    expect(materialArrowAngle({ lat: 32, lng: 34 }, { lat: 33, lng: 34 }, "Left")).toBe(-90);
    expect(materialArrowAngle({ lat: 33, lng: 34 }, { lat: 32, lng: 34 }, "Right")).toBe(270);
  });
  it("saves an open route with two distinct points without closing it", () => {
    const route = addAreaPoint(addAreaPoint({ ...EMPTY_AREA, drawing: true }, { lat: 32, lng: 34 }), { lat: 32, lng: 35 });
    expect(finishRoute(route)).toEqual({ ...route, drawing: false, complete: true });
    expect(finishRoute(route).points).toHaveLength(2);
  });
  it("does not save fewer than two distinct way points", () => {
    const route = addAreaPoint({ ...EMPTY_AREA, drawing: true }, { lat: 32, lng: 34 });
    expect(finishRoute(route).complete).toBe(false);
    expect(finishRoute(addAreaPoint(route, { lat: 32, lng: 34 })).complete).toBe(false);
  });
  it("keeps blade height between minus 40 and minus 10", () => {
    expect(clampBladeHeight(-50)).toBe(-40);
    expect(clampBladeHeight(0)).toBe(-10);
    expect(clampBladeHeight(-25)).toBe(-25);
  });
  it("counts only saved tasks and updates an existing task without duplication", () => {
    const task: ClearingTask = { id: "one", name: "Route one", route: { points: [{ lat: 32, lng: 34 }, { lat: 32, lng: 35 }], drawing: true, complete: false }, bladeHeight: -25, direction: "Left" };
    expect(saveClearingTask([], { ...task, route: EMPTY_AREA })).toHaveLength(0);
    const first = saveClearingTask([], task);
    const second = saveClearingTask(first, { ...task, id: "two", name: "Route two", direction: "Right" });
    expect(second).toHaveLength(2);
    const updated = saveClearingTask(second, { ...task, bladeHeight: -30 });
    expect(updated).toHaveLength(2);
    expect(updated[0]?.bladeHeight).toBe(-30);
    expect(updated[1]?.direction).toBe("Right");
  });
});