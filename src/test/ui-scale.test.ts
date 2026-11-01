import { describe, expect, it } from "vitest";
import { computeUiZoom } from "@/components/teleop/uiScale";

describe("12-inch screen physical sizing", () => {
  it("zooms the console 1.5× on the 2160×1440 screen at 100% scaling", () => {
    expect(computeUiZoom(2160, 1440)).toBe(1.5);
  });

  it("keeps the console as designed at the device's 150% scaling (1440×960)", () => {
    expect(computeUiZoom(1440, 960)).toBe(1);
  });

  it("matches 150% physically at 125% scaling (1728×1152)", () => {
    expect(computeUiZoom(1728, 1152)).toBe(1.2);
  });

  it("never shrinks the console on smaller screens", () => {
    expect(computeUiZoom(1080, 720)).toBe(1);
  });
});
