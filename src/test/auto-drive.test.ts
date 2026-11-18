import { describe, expect, it } from "vitest";
import { AUTO_LIMITS, GEARS, OBSTACLE_POLICIES, setAutoValue, stepAutoValue } from "@/components/teleop/autoDrive";

describe("auto drive settings", () => {
  it("corridor width runs 1–10 m in 1 m steps", () => {
    expect(AUTO_LIMITS.corridor).toEqual({ min: 1, max: 10, step: 1 });
    expect(setAutoValue("corridor", 0)).toBe(1);
    expect(setAutoValue("corridor", 14)).toBe(10);
    expect(stepAutoValue("corridor", 10, 1)).toBe(10);
    expect(stepAutoValue("corridor", 4, -1)).toBe(3);
  });

  it("gear offers 1 to 3", () => {
    expect([...GEARS]).toEqual([1, 2, 3]);
  });

  it("obstacle attitude offers cautious, moderate, determined in that order", () => {
    expect(OBSTACLE_POLICIES.map((o) => o.label)).toEqual(["CAUTIOUS", "MODERATE", "DETERMINED"]);
  });
});
