import { beforeEach, describe, expect, it } from "vitest";
import { assign, assignProfile, comboKey, defaultProfiles, DEFAULT_MAPPING, loadMapping, loadProfiles, PLATFORM_ACTIONS, resetProfile, saveMapping, saveProfiles, XBOX_INPUTS } from "@/components/teleop/xboxMapping";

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

describe("Xbox TO and AUTO profiles", () => {
  beforeEach(() => localStorage.clear());

  it.each(["ZOOM IN", "ZOOM OUT", "STOP", "PAUSE", "PLAY", "Day / Night camera", "4 cameras"])("supports and persists %s in both Xbox modes", (action) => {
    expect(PLATFORM_ACTIONS.flatMap((group) => group.items)).toContain(action);
    const profiles = assignProfile(assignProfile(defaultProfiles(), "TO", "A", action), "AUTO", comboKey("LB", "RB", "CENTER"), action);
    saveProfiles(profiles);
    expect(loadProfiles().TO["A"]).toBe(action);
    expect(loadProfiles().AUTO["LB+RB+CENTER"]).toBe(action);
    expect(loadProfiles().TO["LT"]).toBe("Brake");
    expect(loadProfiles().AUTO["RT"]).toBe("Throttle");
  });

  it("allows assigning blade PITCH in either Xbox profile without changing defaults", () => {
    expect(PLATFORM_ACTIONS.find((group) => group.group === "Implements")?.items).toContain("PITCH");
    const profiles = assignProfile(assignProfile(defaultProfiles(), "TO", "RS_UP", "PITCH"), "AUTO", comboKey("LB", "RB"), "PITCH");
    saveProfiles(profiles);
    expect(loadProfiles().TO["RS_UP"]).toBe("PITCH");
    expect(loadProfiles().AUTO["LB+RB"]).toBe("PITCH");
    expect(DEFAULT_MAPPING["RS_UP"]).toBeUndefined();
    expect(DEFAULT_MAPPING["LB+RB"]).toBe("All cameras");
  });

  it("assigns different commands to the same input in TO and AUTO", () => {
    const to = assignProfile(defaultProfiles(), "TO", "A", "Horn");
    const profiles = assignProfile(to, "AUTO", "A", "Parking brake");
    expect(profiles.TO["A"]).toBe("Horn");
    expect(profiles.AUTO["A"]).toBe("Parking brake");
    saveProfiles(profiles);
    expect(loadProfiles()).toEqual(profiles);
  });

  it("isolates pair and triple assignments between modes", () => {
    let profiles = assignProfile(defaultProfiles(), "TO", comboKey("A", "B"), "Horn");
    profiles = assignProfile(profiles, "AUTO", comboKey("B", "A"), "Park (P)");
    profiles = assignProfile(profiles, "TO", comboKey("LB", "RB", "CENTER"), "All cameras");
    profiles = assignProfile(profiles, "AUTO", comboKey("CENTER", "RB", "LB"), "Neutral (N)");
    expect(profiles.TO["A+B"]).toBe("Horn");
    expect(profiles.AUTO["A+B"]).toBe("Park (P)");
    expect(profiles.TO["LB+RB+CENTER"]).toBe("All cameras");
    expect(profiles.AUTO["LB+RB+CENTER"]).toBe("Neutral (N)");
  });

  it("preserves existing assignments when creating both profiles", () => {
    saveMapping({ A: "Horn", LT: "Brake", RT: "Throttle", "LB+RB+A": "All cameras" });
    const profiles = loadProfiles();
    expect(profiles.TO).toEqual(loadMapping());
    expect(profiles.AUTO).toEqual(loadMapping());
    const changed = assignProfile(profiles, "AUTO", "A", "Neutral (N)");
    expect(changed.TO["A"]).toBe("Horn");
  });

  it("clears and resets only the selected profile", () => {
    const profiles = assignProfile(assignProfile(defaultProfiles(), "TO", "LT", "Horn"), "AUTO", "LT", "Park (P)");
    const cleared = assignProfile(profiles, "AUTO", "LT", "");
    expect(cleared.AUTO["LT"]).toBeUndefined();
    expect(cleared.TO["LT"]).toBe("Horn");
    const reset = resetProfile(profiles, "AUTO");
    expect(reset.AUTO["LT"]).toBe("Brake");
    expect(reset.TO["LT"]).toBe("Horn");
  });
});