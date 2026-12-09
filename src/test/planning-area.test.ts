import { describe, expect, it } from "vitest";
import { addAreaPoint, EMPTY_AREA, finishArea } from "@/lib/planning";
describe("AO polygon rules", () => {
  it("adds ordered vertices only while drawing", () => {
    const point = { lat: 32, lng: 34 };
    expect(addAreaPoint(EMPTY_AREA, point)).toBe(EMPTY_AREA);
    expect(addAreaPoint({ ...EMPTY_AREA, drawing: true }, point).points).toEqual([point]);
  });
  it("closes a polygon with three non-collinear vertices", () => {
    const area = { drawing: true, complete: false, points: [{ lat: 32, lng: 34 }, { lat: 32, lng: 35 }, { lat: 33, lng: 35 }] };
    expect(finishArea(area)).toEqual({ ...area, drawing: false, complete: true });
    expect(addAreaPoint(finishArea(area), { lat: 33, lng: 34 })).toEqual(finishArea(area));
  });
  it("does not save fewer than three vertices or a zero-area line", () => {
    expect(finishArea({ ...EMPTY_AREA, drawing: true, points: [{ lat: 1, lng: 1 }, { lat: 2, lng: 2 }] }).complete).toBe(false);
    expect(finishArea({ ...EMPTY_AREA, drawing: true, points: [{ lat: 1, lng: 1 }, { lat: 2, lng: 2 }, { lat: 3, lng: 3 }] }).complete).toBe(false);
  });
});