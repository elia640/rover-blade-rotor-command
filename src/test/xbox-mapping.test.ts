import { beforeEach, describe, expect, it } from "vitest";
import { assign, comboKey, DEFAULT_MAPPING, loadMapping, saveMapping, XBOX_INPUTS } from "@/components/teleop/xboxMapping";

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
  it("assigns and saves a command to three buttons without changing single or pair assignments", () => {
    const key = comboKey("A", "RB", "LB");
    expect(key).toBe("LB+RB+A");
    saveMapping(assign(DEFAULT_MAPPING, key, "Horn"));
    expect(loadMapping()["LB+RB+A"]).toBe("Horn");
    expect(loadMapping()["LB+RB"]).toBe("All cameras");
    expect(loadMapping()["LT"]).toBe("Brake");
  });
  it("normalizes the same three buttons regardless of selection order", () => {
    expect(comboKey("LB", "A", "RB")).toBe("LB+RB+A");
    expect(comboKey("RB", "LB", "A")).toBe("LB+RB+A");
  });
  it("counts repeated buttons only once", () => {
    expect(comboKey("LB", "RB", "LB")).toBe("LB+RB");
  });
  it("allows the simulated D-pad center to have its own role and join three-button combinations", () => {
    expect(XBOX_INPUTS.find((input) => input.id === "CENTER")?.gamepad).toBe("virtual");
    const mapping = assign(DEFAULT_MAPPING, "CENTER", "Horn");
    saveMapping(assign(mapping, comboKey("CENTER", "LB", "RB"), "All cameras"));
    expect(loadMapping()["CENTER"]).toBe("Horn");
    expect(loadMapping()["LB+RB+CENTER"]).toBe("All cameras");
  });
});