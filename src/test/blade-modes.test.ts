import { describe, expect, it } from "vitest";
import { nextBladeCommand, vehicleProfileTransform } from "@/components/teleop/implements";

describe("Blade command selection", () => {
  it("cycles tilt through both directions, left only, and off", () => {
    expect(nextBladeCommand(null, "tilt")).toBe("tilt-both");
    expect(nextBladeCommand("tilt-both", "tilt")).toBe("tilt-left");
    expect(nextBladeCommand("tilt-left", "tilt")).toBe(null);
  });
  it("selecting pitch replaces float", () => {
    expect(nextBladeCommand("float", "pitch")).toBe("pitch");
  });
  it("selecting float replaces tilt", () => {
    expect(nextBladeCommand("tilt-left", "float")).toBe("float");
  });
  it("pressing an active mode turns it off", () => {
    expect(nextBladeCommand("pitch", "pitch")).toBe(null);
    expect(nextBladeCommand("float", "float")).toBe(null);
  });
});

describe("Vehicle attitude visualization", () => {
  it("pitch rotates the D9 around its track center", () => {
    expect(vehicleProfileTransform({ pitch: 12, roll: 0 })).toContain("rotate(-12)");
  });
  it("roll changes the projected profile", () => {
    expect(vehicleProfileTransform({ pitch: 0, roll: 15 })).toContain("skewX(15)");
    expect(vehicleProfileTransform({ pitch: 0, roll: 15 })).not.toBe(vehicleProfileTransform({ pitch: 0, roll: 0 }));
  });
});