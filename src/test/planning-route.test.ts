import { describe, expect, it } from "vitest";
import { addAreaPoint, EMPTY_AREA, finishRoute, clampBladeHeight } from "@/lib/planning";

describe("Route clearing rules", () => {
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
});