import { describe, expect, it } from "vitest";
import { isTaskCompleted, segmentStatuses, setRouteTaskCompleted, setSegmentStatus, type ClearingTask } from "@/lib/planning";

const points = [{ lat: 32, lng: 34 }, { lat: 32, lng: 34.001 }, { lat: 32.001, lng: 34.001 }, { lat: 32.001, lng: 34.002 }];
const task: ClearingTask = { id: "c", name: "Clearing", kind: "clearing", route: { points, complete: true, drawing: false }, bladeHeight: -10, direction: "Left" };

describe("Clearing segment results", () => {
  it("has one pending segment between each pair of way points", () => {
    expect(segmentStatuses(task)).toEqual(["pending", "pending", "pending"]);
  });
  it("records completed and unknown segments independently", () => {
    const next = setSegmentStatus(setSegmentStatus(task, 0, "done"), 1, "unknown");
    expect(segmentStatuses(next)).toEqual(["done", "unknown", "pending"]);
    expect(isTaskCompleted(next)).toBe(false);
  });
  it("completes the task only when every segment is completed", () => {
    const all = [0, 1, 2].reduce((t, i) => setSegmentStatus(t, i, "done"), task);
    expect(isTaskCompleted(all)).toBe(true);
    expect(isTaskCompleted(setSegmentStatus(all, 2, "unknown"))).toBe(false);
  });
  it("marking the whole task completed turns every segment green, and undoing resets them", () => {
    const done = setRouteTaskCompleted(task, true);
    expect(segmentStatuses(done)).toEqual(["done", "done", "done"]);
    expect(segmentStatuses(setRouteTaskCompleted(done, false))).toEqual(["pending", "pending", "pending"]);
  });
  it("ignores out-of-range segments and non-clearing tasks", () => {
    expect(setSegmentStatus(task, 3, "done")).toBe(task);
    const nav: ClearingTask = { ...task, kind: "navigation" };
    expect(setSegmentStatus(nav, 0, "done")).toBe(nav);
    expect(segmentStatuses(nav)).toEqual([]);
  });
});
