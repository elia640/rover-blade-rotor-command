export type ImplementMode = "blade" | "rotor" | null;

export interface ImplementState {
  bladeHeight: number; // cm, relative to ground (negative = below ground)
  bladeAngle: number; // deg, tilt (positive = forward)
  rotorHeight: number; // cm
}

export const LIMITS = {
  bladeHeight: { min: -30, max: 120, step: 5 },
  bladeAngle: { min: -20, max: 20, step: 1 },
  rotorHeight: { min: -30, max: 80, step: 5 },
} as const;

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Assumed half-width of the blade (cm) used to compute how low its edges reach when tilted. */
export const BLADE_HALF_WIDTH_CM = 60;

/** Height (cm) of the lowest blade edge, accounting for tilt. */
export const bladeLowestEdge = (s: Pick<ImplementState, "bladeHeight" | "bladeAngle">) =>
  s.bladeHeight - BLADE_HALF_WIDTH_CM * Math.sin((Math.abs(s.bladeAngle) * Math.PI) / 180);
