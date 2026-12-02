/** Xbox controller inputs and the platform actions they can be assigned to. Browser-safe. */
export type XboxInput =
  | "LS" | "RS" | "LS_UP" | "LS_DOWN" | "LS_LEFT" | "LS_RIGHT" | "RS_UP" | "RS_DOWN" | "RS_LEFT" | "RS_RIGHT" | "L3" | "R3" | "LT" | "RT" | "LB" | "RB"
  | "UP" | "DOWN" | "LEFT" | "RIGHT" | "CENTER" | "A" | "B" | "X" | "Y" | "VIEW" | "MENU" | "SHARE" | "XBOX";

export const XBOX_INPUTS: { id: XboxInput; label: string; gamepad: number | "axesL" | "axesR" | "virtual" }[] = [
  { id: "LS", label: "Left stick", gamepad: "axesL" }, { id: "RS", label: "Right stick", gamepad: "axesR" },
  { id: "LS_UP", label: "Left stick up", gamepad: "axesL" }, { id: "LS_DOWN", label: "Left stick down", gamepad: "axesL" },
  { id: "LS_LEFT", label: "Left stick left", gamepad: "axesL" }, { id: "LS_RIGHT", label: "Left stick right", gamepad: "axesL" },
  { id: "RS_UP", label: "Right stick up", gamepad: "axesR" }, { id: "RS_DOWN", label: "Right stick down", gamepad: "axesR" },
  { id: "RS_LEFT", label: "Right stick left", gamepad: "axesR" }, { id: "RS_RIGHT", label: "Right stick right", gamepad: "axesR" },
  { id: "L3", label: "Left stick press (L3)", gamepad: 10 }, { id: "R3", label: "Right stick press (R3)", gamepad: 11 },
  { id: "LT", label: "Left trigger (LT)", gamepad: 6 }, { id: "RT", label: "Right trigger (RT)", gamepad: 7 },
  { id: "LB", label: "Left bumper (LB)", gamepad: 4 }, { id: "RB", label: "Right bumper (RB)", gamepad: 5 },
  { id: "UP", label: "D-pad up", gamepad: 12 }, { id: "DOWN", label: "D-pad down", gamepad: 13 },
  { id: "LEFT", label: "D-pad left", gamepad: 14 }, { id: "RIGHT", label: "D-pad right", gamepad: 15 },
  { id: "CENTER", label: "D-pad center", gamepad: "virtual" },
  { id: "A", label: "A", gamepad: 0 }, { id: "B", label: "B", gamepad: 1 }, { id: "X", label: "X", gamepad: 2 }, { id: "Y", label: "Y", gamepad: 3 },
  { id: "VIEW", label: "View", gamepad: 8 }, { id: "MENU", label: "Menu", gamepad: 9 },
  { id: "SHARE", label: "Share", gamepad: 17 }, { id: "XBOX", label: "Xbox button", gamepad: 16 },
];

export const PLATFORM_ACTIONS: { group: string; items: string[] }[] = [
  { group: "Gears", items: ["Forward gear (D)", "Reverse gear (R)", "Neutral (N)", "Park (P)", "Gear up 1/2/3", "Gear down 1/2/3"] },
  { group: "Driving", items: ["Steer right", "Steer left", "Parking brake", "Brake", "Throttle", "STOP", "PAUSE", "PLAY"] },
  { group: "Implements", items: ["Lock / unlock Blade/Riper", "Control Blade / Riper / POP camera", "PITCH"] },
  { group: "Cameras", items: ["Front camera", "Rear camera", "Right camera", "Left camera", "All cameras", "4 cameras", "Day / Night camera", "ZOOM IN", "ZOOM OUT"] },
  { group: "Signals", items: ["Horn"] },
];

/** Key is a single input or a two/three-button combo, sorted by input order. */
export type XboxMapping = Partial<Record<string, string>>;

export const comboKey = (a: XboxInput, b: XboxInput, c?: XboxInput) => {
  const order = XBOX_INPUTS.map((i) => i.id);
  const inputs = c ? [a, b, c] : [a, b];
  return [...new Set(inputs)].sort((x, y) => order.indexOf(x) - order.indexOf(y)).join("+");
};
export const keyLabel = (key: string) =>
  key.split("+").map((k) => XBOX_INPUTS.find((i) => i.id === k)?.label ?? k).join(" + ");

export const DEFAULT_MAPPING: XboxMapping = {
  LT: "Brake", RT: "Throttle",
  LS_LEFT: "Steer left", LS_RIGHT: "Steer right", LS_UP: "Forward gear (D)", LS_DOWN: "Reverse gear (R)", RS: "Control Blade / Riper / POP camera", RB: "Gear up 1/2/3", LB: "Gear down 1/2/3",
   X: "Neutral (N)", Y: "Park (P)",
  UP: "Front camera", DOWN: "Rear camera", LEFT: "Left camera", RIGHT: "Right camera",
  L3: "Horn", MENU: "Parking brake", VIEW: "Lock / unlock Blade/Riper", "LB+RB": "All cameras",
};

const KEY = "xbox-mapping-v4";
const LEGACY_KEY = "xbox-mapping-v3";
export function loadMapping(): XboxMapping {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return { ...JSON.parse(saved) };
    const legacy = localStorage.getItem(LEGACY_KEY);
    const mapping: XboxMapping = legacy
      ? { ...JSON.parse(legacy), LT: "Brake", RT: "Throttle" }
      : { ...DEFAULT_MAPPING };
    saveMapping(mapping);
    return mapping;
  } catch { return { ...DEFAULT_MAPPING }; }
}
export function saveMapping(m: XboxMapping) { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* ignore */ } }

/** Assign an action to an input; empty string clears it. */
export function assign(m: XboxMapping, input: string, action: string): XboxMapping {
  const next = { ...m };
  if (action) next[input] = action; else delete next[input];
  return next;
}

export type XboxMode = "TO" | "AUTO";
export type XboxProfiles = Record<XboxMode, XboxMapping>;
const PROFILES_KEY = "xbox-profiles-v1";
export function defaultProfiles(): XboxProfiles {
  return { TO: { ...DEFAULT_MAPPING }, AUTO: { ...DEFAULT_MAPPING } };
}
export function loadProfiles(): XboxProfiles {
  try {
    const saved = localStorage.getItem(PROFILES_KEY);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      if (typeof parsed === "object" && parsed !== null && "TO" in parsed && "AUTO" in parsed) {
        const valid = (value: unknown): value is XboxMapping =>
          typeof value === "object" && value !== null && !Array.isArray(value) && Object.values(value).every((v) => typeof v === "string");
        if (valid(parsed.TO) && valid(parsed.AUTO)) return { TO: { ...parsed.TO }, AUTO: { ...parsed.AUTO } };
      }
    }
  } catch { /* Fall back to the existing assignments. */ }
  const existing = loadMapping();
  const profiles = { TO: { ...existing }, AUTO: { ...existing } };
  saveProfiles(profiles);
  return profiles;
}
export function saveProfiles(profiles: XboxProfiles) {
  try { localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles)); } catch { /* ignore */ }
}
export function assignProfile(profiles: XboxProfiles, mode: XboxMode, input: string, action: string): XboxProfiles {
  return { ...profiles, [mode]: assign(profiles[mode], input, action) };
}
export function resetProfile(profiles: XboxProfiles, mode: XboxMode): XboxProfiles {
  return { ...profiles, [mode]: { ...DEFAULT_MAPPING } };
}
