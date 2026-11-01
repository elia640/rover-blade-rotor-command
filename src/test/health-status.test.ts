import { describe, expect, it } from "vitest";
import { nextHealthStatus, worstStatus } from "@/components/teleop/health";

describe("Status menus", () => {
  it("trigger is OK (white) when every item is OK", () => {
    expect(worstStatus(["ok", "ok", "ok"])).toBe("ok");
  });
  it("one warning makes the trigger orange", () => {
    expect(worstStatus(["ok", "warning", "ok"])).toBe("warning");
  });
  it("a fault outranks warnings and makes the trigger red", () => {
    expect(worstStatus(["warning", "critical", "ok"])).toBe("critical");
  });
  it("simulation cycles OK → Warning → Fault → OK", () => {
    expect(nextHealthStatus("ok")).toBe("warning");
    expect(nextHealthStatus("warning")).toBe("critical");
    expect(nextHealthStatus("critical")).toBe("ok");
  });
});
