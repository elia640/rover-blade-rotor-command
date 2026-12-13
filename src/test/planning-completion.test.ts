import { describe, expect, it } from "vitest";
import { isTaskCompleted, setRouteTaskCompleted, setTaskPercent, setConstructionProgress, constructionProgress, DEFAULT_CONSTRUCTION, type ClearingTask } from "@/lib/planning";
const task: ClearingTask = { id: "one", name: "Task", kind: "navigation", route: { complete: true, drawing: false, points: [{ lat: 32, lng: 34 }, { lat: 32, lng: 34.001 }] }, bladeHeight: -10, direction: "Right" };
describe("task stage completion", () => {
  it.each(["navigation", "clearing"] as const)("marks %s completed explicitly and supports undo", (kind) => {
    const original = { ...task, kind };
    expect(isTaskCompleted(original)).toBe(false);
    const completed = setRouteTaskCompleted(original, true);
    expect(isTaskCompleted(completed)).toBe(true);
    expect(isTaskCompleted(setRouteTaskCompleted(completed, false))).toBe(false);
    expect(isTaskCompleted(original)).toBe(false);
  });
  it("completes breach only at 100 percent", () => {
    const breach = { ...task, kind: "breach" as const };
    expect(isTaskCompleted(setTaskPercent(breach, 99))).toBe(false);
    expect(isTaskCompleted(setTaskPercent(breach, 100))).toBe(true);
  });
  it("completes construction only when all strips are done, not rounded 100 percent", () => {
    const construction = { ...task, kind: "construction" as const, construction: DEFAULT_CONSTRUCTION };
    const total = constructionProgress(construction).total;
    expect(total).toBeGreaterThan(0);
    expect(isTaskCompleted(setConstructionProgress(construction, total - 1))).toBe(false);
    expect(isTaskCompleted(setConstructionProgress(construction, total))).toBe(true);
    expect(isTaskCompleted({ ...construction, route: { ...construction.route, points: [] } })).toBe(false);
  });
});