import { describe, expect, it } from "vitest";
import { ENGINE_HOURS_START, SYSTEM_HOURS_START, formatHms } from "@/components/teleop/runHours";

describe("Running hours", () => {
  it("engine hours start at 21:22:34", () => {
    expect(formatHms(ENGINE_HOURS_START)).toBe("21:22:34");
  });
  it("system hours start at 24:00:34", () => {
    expect(formatHms(SYSTEM_HOURS_START)).toBe("24:00:34");
  });
  it("counters run forward one second at a time and roll minutes/hours", () => {
    expect(formatHms(ENGINE_HOURS_START + 1)).toBe("21:22:35");
    expect(formatHms(SYSTEM_HOURS_START + 3600 - 34)).toBe("25:00:00");
  });
});
