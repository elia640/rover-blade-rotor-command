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
  { group: "Driving", items: ["Drive forward / reverse", "Steering left / right", "Throttle", "Brake", "Parking brake (P)", "Gear up", "Gear down", "AUTO mode", "Joystick mode"] },
  { group: "Blade", items: ["Blade up / down", "Blade up", "Blade down", "Tilt", "Tilt direction toggle", "Float Blade", "Select Blade"] },
  { group: "Riper", items: ["Riper up / down", "Riper up", "Riper down", "Select Riper"] },
  { group: "Camera", items: ["POP pan / tilt", "Zoom in", "Zoom out", "Day / thermal", "Polarity", "Camera Home", "Next camera", "Previous camera"] },
  { group: "Signals", items: ["Horn", "Lights all on / off", "Quiet mode", "Vehicle PA (hold)"] },
  { group: "System", items: ["Lock / unlock controls", "Take control", "Emergency stop", "Hide telemetry"] },
];

export type XboxMapping = Partial<Record<XboxInput, string>>;

export const DEFAULT_MAPPING: XboxMapping = {
  LS: "Drive forward / reverse", RS: "Blade up / down", LT: "Brake", RT: "Throttle",
  LB: "Gear down", RB: "Gear up", A: "Select Blade", B: "Select Riper", X: "Float Blade", Y: "Tilt direction toggle",
  UP: "Zoom in", DOWN: "Zoom out", LEFT: "Previous camera", RIGHT: "Next camera",
  L3: "Horn", R3: "Camera Home", VIEW: "Lock / unlock controls", MENU: "Parking brake (P)", XBOX: "Emergency stop",
};

const KEY = "xbox-mapping-v1";
export function loadMapping(): XboxMapping {
  try { const s = localStorage.getItem(KEY); return s ? { ...JSON.parse(s) } : { ...DEFAULT_MAPPING }; } catch { return { ...DEFAULT_MAPPING }; }
}
export function saveMapping(m: XboxMapping) { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* ignore */ } }

/** Assign an action to an input; empty string clears it. */
export function assign(m: XboxMapping, input: XboxInput, action: string): XboxMapping {
  const next = { ...m };
  if (action) next[input] = action; else delete next[input];
  return next;
}
