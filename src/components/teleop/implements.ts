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
