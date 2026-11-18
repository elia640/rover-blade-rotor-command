/** Autonomous-drive settings shown in the right rail while AUTO is selected (browser-safe, no rendering). */

export type DriveMode = "manual" | "auto";
export type ObstaclePolicy = "cautious" | "moderate" | "determined";
export const OBSTACLE_SIGNS: Record<ObstaclePolicy, "no-entry" | "question" | "check"> = {
  cautious: "no-entry", moderate: "question", determined: "check",
};

export interface AutoSettings {
  speed: number; // km/h
  gear: 1 | 2 | 3;
  corridor: number; // metres
  obstacles: ObstaclePolicy;
}

export const AUTO_LIMITS = {
  speed: { min: 1, max: 10, step: 0.5 },
  corridor: { min: 1, max: 10, step: 1 },
} as const;

export const GEARS = [1, 2, 3] as const;

export const OBSTACLE_POLICIES: { value: ObstaclePolicy; label: string }[] = [
  { value: "cautious", label: "CAUTIOUS" },
  { value: "moderate", label: "MODERATE" },
  { value: "determined", label: "DETERMINED" },
];

export const DEFAULT_AUTO: AutoSettings = { speed: 3, gear: 1, corridor: 4, obstacles: "moderate" };

/** Snaps a slider value onto its step and keeps it inside the allowed range. */
export function setAutoValue(key: "speed" | "corridor", value: number): number {
  const { min, max, step } = AUTO_LIMITS[key];
  const snapped = Math.round(value / step) * step;
  return Math.min(max, Math.max(min, Number(snapped.toFixed(2))));
}

/** One −/+ press on a slider flyout. */
export function stepAutoValue(key: "speed" | "corridor", value: number, dir: 1 | -1): number {
  return setAutoValue(key, value + dir * AUTO_LIMITS[key].step);
}
