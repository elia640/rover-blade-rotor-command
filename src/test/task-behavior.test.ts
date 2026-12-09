import { describe, expect, it } from "vitest";
import { updateTaskBehavior, type ClearingTask } from "@/lib/planning";

const task: ClearingTask = { id: "one", name: "Task", route: { points: [{ lat: 32, lng: 34 }, { lat: 33, lng: 34 }], complete: true, drawing: false }, bladeHeight: -20, direction: "Left", auto: { speed: 3, gear: 1, corridor: 4, obstacles: "moderate" } };
describe("Vehicle task behavior editing", () => {
  it("allows all navigation behavior edits, leaving its geometry and blade unchanged", () => {
    const navigation = { ...task, kind: "navigation" as const };
    const updated = updateTaskBehavior(navigation, { auto: { speed: 6, gear: 3, corridor: 7, obstacles: "cautious" }, bladeHeight: -40 });
    expect(updated.auto).toEqual({ speed: 6, gear: 3, corridor: 7, obstacles: "cautious" });
    expect(updated.route).toBe(task.route);
    expect(updated.bladeHeight).toBe(-20);
  });
  it("allows clearing blade height only and preserves the other behaviors", () => {
    const updated = updateTaskBehavior(task, { bladeHeight: -30, auto: { speed: 6, gear: 3, corridor: 7, obstacles: "cautious" } });
    expect(updated.bladeHeight).toBe(-30);
    expect(updated.auto).toBe(task.auto);
    expect(updated.direction).toBe("Left");
    expect(updated.route).toBe(task.route);
  });
  it("clamps clearing blade height to minus 40 through minus 10", () => {
    expect(updateTaskBehavior(task, { bladeHeight: -50 }).bladeHeight).toBe(-40);
    expect(updateTaskBehavior(task, { bladeHeight: 0 }).bladeHeight).toBe(-10);
  });
});