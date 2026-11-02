import { describe, it, expect } from "vitest";
import { physicalScale, SCREEN_MM } from "@/components/teleop/ScreenFrame";
describe("physical 1:1 size", () => {
  it("2160 layout px spans 25.36 cm on a 4 px/mm monitor", () => {
    expect(physicalScale(2160, 4) * 2160).toBeCloseTo(SCREEN_MM.w * 4);
    expect(SCREEN_MM.w).toBeCloseTo(253.6);
  });
});
