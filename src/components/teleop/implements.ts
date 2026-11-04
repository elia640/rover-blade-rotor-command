export type ImplementMode = "blade" | "rotor" | null;

export type BladeCommand = "float" | "tilt-both" | "tilt-left" | null;
export const nextBladeCommand = (current: BladeCommand, command: "float" | "tilt"): BladeCommand => {
  if (current === "float") return "float"; // Float Blade holds until Riper is selected or controls are locked
  if (command === "tilt") return current === "tilt-both" ? "tilt-left" : current === "tilt-left" ? null : "tilt-both";
  return current === command ? null : command;
};

/**
 * Implement selection requests (tap Blade/Riper, tap outside). Float Blade is only left by
 * selecting Riper; locking the controls clears everything separately via `lockedImplements`.
 */
export const requestImplementMode = (
  current: { mode: ImplementMode; command: BladeCommand },
  requested: ImplementMode,
): { mode: ImplementMode; command: BladeCommand } => {
  if (current.command === "float" && requested !== "rotor") return current;
  return { mode: requested, command: null };
};
/** Locking the controls always releases the implement, including Float Blade. */
export const lockedImplements = (): { mode: ImplementMode; command: BladeCommand } => ({ mode: null, command: null });
export interface VehicleAttitude { pitch: number; roll: number }
export const vehicleProfileTransform = ({ pitch }: VehicleAttitude) =>
  `rotate(${-pitch} 86 53)`;
export const PITCH_LIMIT_DEG = 25;
export const ROLL_LIMIT_DEG = 45;
export const pitchExceeded = (pitch: number) => Math.abs(pitch) > PITCH_LIMIT_DEG;
export const rollExceeded = (roll: number) => Math.abs(roll) > ROLL_LIMIT_DEG;

export interface ImplementState {
  bladeHeight: number; // cm, relative to ground (negative = below ground)
  bladeAngle: number; // deg, tilt (positive = forward)
  bladePitch?: number; // deg, fore/aft moldboard pitch
  rotorHeight: number; // cm
  rotorAngle: number; // deg, lower tip swing (positive = tip to the right)
}

export const LIMITS = {
  bladeHeight: { min: -40, max: 170, step: 2 },
  bladeAngle: { min: -20, max: 20, step: 1 },
  rotorHeight: { min: -30, max: 80, step: 5 },
  rotorAngle: { min: -20, max: 20, step: 1 },
} as const;

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Assumed half-width of the blade (cm) used to compute how low its edges reach when tilted. */
export const BLADE_HALF_WIDTH_CM = 60;

/** Height (cm) of the lowest blade edge, accounting for tilt. */
export const bladeLowestEdge = (s: Pick<ImplementState, "bladeHeight" | "bladeAngle">) =>
  s.bladeHeight - BLADE_HALF_WIDTH_CM * Math.sin((Math.abs(s.bladeAngle) * Math.PI) / 180);

/** Tilt is flagged only when it is the tilt that pushes an edge below ground (height itself is not negative). */
export const bladeTiltBelow = (s: Pick<ImplementState, "bladeHeight" | "bladeAngle">) =>
  s.bladeHeight >= 0 && bladeLowestEdge(s) < 0;
/** Height is flagged when the blade is below ground, directly or because of tilt. */
export const bladeHeightBelow = (s: Pick<ImplementState, "bladeHeight" | "bladeAngle">) =>
  s.bladeHeight < 0 || bladeTiltBelow(s);
