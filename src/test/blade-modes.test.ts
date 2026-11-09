import { describe, expect, it } from "vitest";
import { nextBladeCommand, requestImplementMode, outsideTapImplements, lockedImplements, vehicleProfileTransform } from "@/components/teleop/implements";

describe("Blade command selection", () => {
  it("toggles tilt between both directions and left only without an off state", () => {
    expect(nextBladeCommand(null, "tilt")).toBe("tilt-both");
    expect(nextBladeCommand("tilt-both", "tilt")).toBe("tilt-left");
    expect(nextBladeCommand("tilt-left", "tilt")).toBe("tilt-both");
  });
  it("defaults to both directions when Blade is selected", () => {
    expect(requestImplementMode({ mode: null, command: null }, "blade")).toEqual({ mode: "blade", command: "tilt-both" });
  });
  it("selecting tilt leaves float", () => {
    expect(nextBladeCommand("float", "tilt")).toBe("tilt-both");
  });
  it("selecting float replaces tilt", () => {
    expect(nextBladeCommand("tilt-left", "float")).toBe("float");
  });
  it("pressing float again leaves float", () => {
    expect(nextBladeCommand("float", "float")).toBe("tilt-both");
  });
});

describe("Leaving Float Blade", () => {
  const floating = { mode: "blade" as const, command: "float" as const };
  it("pressing Blade again leaves float", () => {
    expect(requestImplementMode(floating, null)).toEqual({ mode: null, command: null });
  });
  it("switching to Riper leaves float", () => {
    expect(requestImplementMode(floating, "rotor")).toEqual({ mode: "rotor", command: null });
  });
  it("locking leaves float", () => {
    expect(lockedImplements()).toEqual({ mode: null, command: null });
  });
  it("tapping elsewhere on the screen keeps float", () => {
    expect(outsideTapImplements(floating)).toEqual(floating);
  });
  it("tapping elsewhere still closes Blade when float is off", () => {
    expect(outsideTapImplements({ mode: "blade", command: "tilt-both" })).toEqual({ mode: null, command: null });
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
