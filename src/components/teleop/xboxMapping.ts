/** Xbox controller inputs and the platform actions they can be assigned to. Browser-safe. */
export type XboxInput =
  | "LS" | "RS" | "L3" | "R3" | "LT" | "RT" | "LB" | "RB"
  | "UP" | "DOWN" | "LEFT" | "RIGHT" | "A" | "B" | "X" | "Y" | "VIEW" | "MENU" | "SHARE" | "XBOX";

export const XBOX_INPUTS: { id: XboxInput; label: string; gamepad: number | "axesL" | "axesR" }[] = [
  { id: "LS", label: "Left stick", gamepad: "axesL" }, { id: "RS", label: "Right stick", gamepad: "axesR" },
  { id: "L3", label: "Left stick press (L3)", gamepad: 10 }, { id: "R3", label: "Right stick press (R3)", gamepad: 11 },
  { id: "LT", label: "Left trigger (LT)", gamepad: 6 }, { id: "RT", label: "Right trigger (RT)", gamepad: 7 },
  { id: "LB", label: "Left bumper (LB)", gamepad: 4 }, { id: "RB", label: "Right bumper (RB)", gamepad: 5 },
  { id: "UP", label: "D-pad up", gamepad: 12 }, { id: "DOWN", label: "D-pad down", gamepad: 13 },
  { id: "LEFT", label: "D-pad left", gamepad: 14 }, { id: "RIGHT", label: "D-pad right", gamepad: 15 },
  { id: "A", label: "A", gamepad: 0 }, { id: "B", label: "B", gamepad: 1 }, { id: "X", label: "X", gamepad: 2 }, { id: "Y", label: "Y", gamepad: 3 },
  { id: "VIEW", label: "View", gamepad: 8 }, { id: "MENU", label: "Menu", gamepad: 9 },
  { id: "SHARE", label: "Share", gamepad: 17 }, { id: "XBOX", label: "Xbox button", gamepad: 16 },
];

export const PLATFORM_ACTIONS: { group: string; items: string[] }[] = [
  { group: "Gears", items: ["Forward gear (D)", "Reverse gear (R)", "Neutral (N)", "Park (P)", "Gear up 1/2/3", "Gear down 1/2/3"] },
  { group: "Driving", items: ["Steer right", "Steer left", "Parking brake"] },
  { group: "Implements", items: ["Lock / unlock Blade/Riper", "Control Blade / Riper / POP camera"] },
  { group: "Cameras", items: ["Front camera", "Rear camera", "Right camera", "Left camera", "All cameras"] },
  { group: "Signals", items: ["Horn"] },
];

/** Key is a single input ("A") or a two-button combo ("LB+A", sorted by input order). */
export type XboxMapping = Partial<Record<string, string>>;

export const comboKey = (a: XboxInput, b: XboxInput) => {
  const order = XBOX_INPUTS.map((i) => i.id);
  return [a, b].sort((x, y) => order.indexOf(x) - order.indexOf(y)).join("+");
};
export const keyLabel = (key: string) =>
  key.split("+").map((k) => XBOX_INPUTS.find((i) => i.id === k)?.label ?? k).join(" + ");

export const DEFAULT_MAPPING: XboxMapping = {
  LS: "Steer left", RS: "Control Blade / Riper / POP camera", RB: "Gear up 1/2/3", LB: "Gear down 1/2/3",
  A: "Forward gear (D)", B: "Reverse gear (R)", X: "Neutral (N)", Y: "Park (P)",
  UP: "Front camera", DOWN: "Rear camera", LEFT: "Left camera", RIGHT: "Right camera",
  L3: "Horn", MENU: "Parking brake", VIEW: "Lock / unlock Blade/Riper", "LB+RB": "All cameras",
};

const KEY = "xbox-mapping-v2";
export function loadMapping(): XboxMapping {
  try { const s = localStorage.getItem(KEY); return s ? { ...JSON.parse(s) } : { ...DEFAULT_MAPPING }; } catch { return { ...DEFAULT_MAPPING }; }
}
export function saveMapping(m: XboxMapping) { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* ignore */ } }

/** Assign an action to an input; empty string clears it. */
export function assign(m: XboxMapping, input: string, action: string): XboxMapping {
  const next = { ...m };
  if (action) next[input] = action; else delete next[input];
  return next;
}
