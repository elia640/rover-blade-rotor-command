import { describe, expect, it } from "vitest";
import { isTaskCompleted, segmentStatuses, setRouteTaskCompleted, setSegmentStatus, stageFlow, type ClearingTask } from "@/lib/planning";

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
  it("ignores out-of-range segments and tasks without a route", () => {
    expect(setSegmentStatus(task, 3, "done")).toBe(task);
    const breach: ClearingTask = { ...task, kind: "breach" };
    expect(setSegmentStatus(breach, 0, "done")).toBe(breach);
    expect(segmentStatuses(breach)).toEqual([]);
  });
  it("records navigation segments the same way", () => {
    const nav: ClearingTask = { ...task, kind: "navigation" };
    expect(segmentStatuses(setSegmentStatus(nav, 0, "done"))).toEqual(["done", "pending", "pending"]);
    expect(segmentStatuses(setRouteTaskCompleted(nav, true))).toEqual(["done", "done", "done"]);
  });
});

describe("Stage strip indications", () => {
  const a: ClearingTask = { ...task, id: "a", kind: "navigation" }, b: ClearingTask = { ...task, id: "b" }, c: ClearingTask = { ...task, id: "c2", kind: "navigation" };
  const doneA = setRouteTaskCompleted(a, true);
  it("shows the stage in progress and the future stages", () => {
    expect(stageFlow([a, b, c], "a")).toEqual({ stages: ["active", "upcoming", "upcoming"], links: ["upcoming", "upcoming"] });
  });
  it("turns the arrow blue while the vehicle is between a finished stage and the next", () => {
    expect(stageFlow([doneA, b, c], "a")).toEqual({ stages: ["done", "upcoming", "upcoming"], links: ["active", "upcoming"] });
  });
  it("turns the arrow green once the vehicle has moved on to the next stage", () => {
    expect(stageFlow([doneA, b, c], "b")).toEqual({ stages: ["done", "active", "upcoming"], links: ["done", "upcoming"] });
  });
});

import { canCombineTask, sampleTasks, withoutSampleTasks } from "@/lib/planning";
describe("simulation sample tasks", () => {
  it("loads one navigation and one clearing task that may be combined, and removes only the samples", () => {
    const sample = sampleTasks();
    expect(sample.map((task) => task.kind)).toEqual(["navigation", "clearing"]);
    expect(sample.every((task) => task.route.complete && task.route.points.length >= 2)).toBe(true);
    expect(canCombineTask([sample[0]!], "clearing")).toBe(true);
    const mine = { ...sample[0]!, id: "mine" };
    expect(withoutSampleTasks([mine, ...sample])).toEqual([mine]);
  });
});
