import { describe, expect, it } from "vitest";
import { BREACH_HEIGHTS, DEFAULT_CONSTRUCTION, constructionLength, normalizeConstruction, resizeConstructionRoute, setConstructionProgress, setTaskPercent, taskPercent, updateTaskBehavior, type ClearingTask } from "@/lib/planning";

const route = { points: [{ lat: 32, lng: 34.9 }, { lat: 32, lng: 34.9005 }], drawing: false, complete: true };
const base: ClearingTask = { id: "t", name: "t", route, bladeHeight: -10, direction: "Right" };

describe("task progress and editing rules", () => {
  it("breach heights no longer include vehicle 2", () => { expect([...BREACH_HEIGHTS]).toEqual(["רכב", "רכב 1"]); });
  it("breach percent is settable and clamped 0..100", () => {
    const b = { ...base, kind: "breach" as const };
    expect(taskPercent(setTaskPercent(b, 42))).toBe(42);
    expect(taskPercent(setTaskPercent(b, 140))).toBe(100);
    expect(taskPercent(setTaskPercent(b, -5))).toBe(0);
  });
  it("construction percent follows completed strips", () => {
    const c = { ...base, kind: "construction" as const, construction: DEFAULT_CONSTRUCTION };
    const total = Math.ceil(constructionLength(route.points) / 4);
    expect(taskPercent(setConstructionProgress(c, 2))).toBe(Math.round(2 / total * 100));
  });
  it("clearing direction can be changed from AUTO, including automatic and none", () => {
    expect(updateTaskBehavior(base, { direction: "Auto" }).direction).toBe("Auto");
    expect(updateTaskBehavior(base, { direction: "None" }).direction).toBe("None");
  });
  it("construction depth is editable and belt length resizes from the midpoint", () => {
    expect(normalizeConstruction({ ...DEFAULT_CONSTRUCTION, length: 120 }).length).toBe(120);
    expect(normalizeConstruction({ ...DEFAULT_CONSTRUCTION, height: 9 }).height).toBe(3);
    expect(constructionLength(resizeConstructionRoute(route, 100).points)).toBeCloseTo(100, 0);
  });
});
