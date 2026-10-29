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
    expect(vehicleProfileTransform({ pitch: 12, roll: 0 })).toContain("rotate(-12");
  });
  it("roll does not change the side profile", () => {
    expect(vehicleProfileTransform({ pitch: 0, roll: 15 })).toBe(vehicleProfileTransform({ pitch: 0, roll: 0 }));
  });
});
import { pitchExceeded, rollExceeded } from "@/components/teleop/implements";
import { test as t2, expect as e2 } from "vitest";
t2("pitch red beyond ±25°", () => { e2(pitchExceeded(25)).toBe(false); e2(pitchExceeded(26)).toBe(true); e2(pitchExceeded(-26)).toBe(true); });
t2("roll red beyond ±45°", () => { e2(rollExceeded(45)).toBe(false); e2(rollExceeded(46)).toBe(true); e2(rollExceeded(-46)).toBe(true); });
import { LIMITS as L3 } from "@/components/teleop/implements";
t2("blade height range is -40 to +170 cm", () => { e2(L3.bladeHeight.min).toBe(-40); e2(L3.bladeHeight.max).toBe(170); });
