import { describe, expect, it } from "vitest";
import { INITIAL_PLATFORM_HEALTH, formatCountdown, locationHealth, nextHealthStatus, satelliteStatus, worstStatus, countdownStatus } from "@/components/teleop/health";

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
  it("platform menu order: fuel, battery, engine temp, oil temp, hydraulic temp, oil pressure, air filter", () => {
    expect(INITIAL_PLATFORM_HEALTH.map((i) => i.key)).toEqual(["fuel", "battery", "coolantTemp", "oilTemp", "hydraulicTemp", "oilPressure", "airFilter"]);
  });
  it("the timer lives in the location menu, not the platform menu", () => {
    expect(INITIAL_PLATFORM_HEALTH.some((i) => (i.key as string) === "idleTimer")).toBe(false);
    expect(locationHealth(8, 0).map((i) => i.key)).toEqual(["satellites", "timer", "zupt"]);
  });
  it("satellites: 0 fault, under 5 warning, 5 and above OK", () => {
    expect(satelliteStatus(0)).toBe("critical");
    expect(satelliteStatus(4)).toBe("warning");
    expect(satelliteStatus(5)).toBe("ok");
  });
  it("a timer is orange while above 0 and OK at 0", () => {
    expect(countdownStatus(1)).toBe("warning");
    expect(countdownStatus(0)).toBe("ok");
  });
  it("location timer reads its own seconds, independent of ZUPT", () => {
    expect(locationHealth(8, 45)[1]).toMatchObject({ value: "0:45", status: "warning" });
    expect(locationHealth(8, 0)[1]).toMatchObject({ value: "0:00", status: "ok" });
  });
  it("ZUPT indicator in the location menu lights up only while ZUPT runs", () => {
    expect(locationHealth(8, 0, 30)[2]).toMatchObject({ key: "zupt", value: "0:30", status: "warning", lit: true });
    expect(locationHealth(8, 0, 0)[2]).toMatchObject({ key: "zupt", status: "ok", lit: false });
    expect(locationHealth(8, 0, 0)[2]?.value).toBeUndefined();
  });
  it("countdown reads minutes:seconds", () => {
    expect(formatCountdown(75)).toBe("1:15");
    expect(formatCountdown(0)).toBe("0:00");
  });
});
