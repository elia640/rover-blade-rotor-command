/**
 * Vehicle lights and quiet mode — browser-safe rules shared by the lights menu, the quiet button
 * and the intercom horn/PA controls.
 */
export type LightKey = "front" | "frontCylinders" | "rear" | "riper";
export type LightsState = Record<LightKey, boolean>;

export const LIGHTS: { key: LightKey; label: string }[] = [
  { key: "front", label: "Front lights" },
  { key: "frontCylinders", label: "Front cylinder lights" },
  { key: "rear", label: "Rear lights" },
  { key: "riper", label: "Riper lights" },
];

export const ALL_LIGHTS_OFF: LightsState = { front: false, frontCylinders: false, rear: false, riper: false };
export const ALL_LIGHTS_ON: LightsState = { front: true, frontCylinders: true, rear: true, riper: true };

/** Toggle one light; any combination may be on together. Quiet mode keeps every light off. */
export function toggleLight(state: LightsState, key: LightKey, quiet: boolean): LightsState {
  if (quiet) return ALL_LIGHTS_OFF;
  return { ...state, [key]: !state[key] };
}

/** "All on" / "All off". Quiet mode keeps every light off. */
export function setAllLights(on: boolean, quiet: boolean): LightsState {
  return on && !quiet ? ALL_LIGHTS_ON : ALL_LIGHTS_OFF;
}

export function lightsOnCount(state: LightsState): number {
  return LIGHTS.filter((l) => state[l.key]).length;
}
