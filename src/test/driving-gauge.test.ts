import { describe, expect, it } from "vitest";
import { fmtGaugeAngle } from "@/components/teleop/DrivingGauge";

describe("driving gauge angle format", () => {
  it("shows zero as 00° like the NADAV&IZHAKI gauge", () => {
    expect(fmtGaugeAngle(0)).toBe("00°");
  });
  it("pads single digits and keeps the minus sign", () => {
    expect(fmtGaugeAngle(7)).toBe("07°");
    expect(fmtGaugeAngle(-5)).toBe("-05°");
    expect(fmtGaugeAngle(30)).toBe("30°");
  });
});
