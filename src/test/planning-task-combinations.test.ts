import { describe, expect, it } from "vitest";
import { canCombineTask, saveClearingTask, type ClearingTask, type TaskKind } from "@/lib/planning";

const task = (kind: TaskKind, id: string = kind): ClearingTask => ({ id, name: kind, kind, route: { points: [{ lat: 32, lng: 34 }, { lat: 32, lng: 34.001 }], complete: true, drawing: false }, bladeHeight: -10, direction: "Right" });
const kinds: TaskKind[] = ["navigation", "clearing", "breach", "construction"];

describe("planning task combinations", () => {
  it.each(kinds)("allows %s as a standalone task", (kind) => {
    expect(canCombineTask([], kind)).toBe(true);
    expect(saveClearingTask([], task(kind))).toHaveLength(1);
  });
  it.each([ ["navigation", "clearing"], ["clearing", "navigation"] ] as const)("allows %s followed by %s", (first, second) => {
    expect(canCombineTask([task(first)], second)).toBe(true);
    expect(saveClearingTask([task(first)], task(second))).toHaveLength(2);
  });
  for (const first of kinds) for (const second of kinds) {
    if (![first, second].some((kind) => kind === "breach" || kind === "construction")) continue;
    it(`blocks ${first} followed by ${second}, preserving the plan`, () => {
      const existing = [task(first, "existing")];
      expect(canCombineTask(existing, second)).toBe(false);
      expect(saveClearingTask(existing, task(second, "new"))).toBe(existing);
    });
  }
  it("allows editing a standalone breach without treating it as a second task", () => {
    const existing = [task("breach")];
    expect(canCombineTask(existing, "breach", "breach")).toBe(true);
    expect(saveClearingTask(existing, { ...existing[0]!, name: "Updated" })[0]?.name).toBe("Updated");
  });
});