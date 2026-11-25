import { beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_MAPPING, loadMapping, saveMapping } from "@/components/teleop/xboxMapping";

describe("Xbox trigger assignments", () => {
  beforeEach(() => localStorage.clear());

  it("assigns LT to the brake by default", () => {
    expect(DEFAULT_MAPPING["LT"]).toBe("Brake");
    expect(loadMapping()["LT"]).toBe("Brake");
  });

  it("assigns RT to the throttle by default", () => {
    expect(DEFAULT_MAPPING["RT"]).toBe("Throttle");
    expect(loadMapping()["RT"]).toBe("Throttle");
  });

  it("updates existing triggers without discarding other assignments", () => {
    localStorage.setItem("xbox-mapping-v3", JSON.stringify({ A: "Horn", LT: "Park (P)", RT: "Neutral (N)" }));
    expect(loadMapping()).toEqual({ A: "Horn", LT: "Brake", RT: "Throttle" });
    expect(loadMapping()).toEqual({ A: "Horn", LT: "Brake", RT: "Throttle" });
  });

  it("preserves later user changes after migrating", () => {
    const mapping = loadMapping();
    saveMapping({ ...mapping, LT: "Horn" });
    expect(loadMapping()["LT"]).toBe("Horn");
  });
});