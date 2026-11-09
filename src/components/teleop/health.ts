/** Browser-safe health model for the System and Platform status menus. */
export type HealthStatus = "ok" | "warning" | "critical";

export type SystemKey = "manager" | "mission" | "control" | "location" | "mapping" | "decisions";
export type PlatformKey =
  | "fuel" | "battery" | "coolantTemp" | "oilTemp" | "hydraulicTemp" | "oilPressure" | "airFilter";
export type LocationKey = "satellites" | "timer" | "zupt";
export type HealthKey = SystemKey | PlatformKey | LocationKey;

export interface HealthItem<K extends string = string> {
  key: K;
  label: string;
  /** Reading shown under the icon (platform items only). */
  value?: string;
  status: HealthStatus;
  /** Indicator that lights up (glows) while active, e.g. ZUPT. */
  lit?: boolean;
}

export const STATUS_LABEL: Record<HealthStatus, string> = { ok: "OK", warning: "Warning", critical: "Fault" };

const RANK: Record<HealthStatus, number> = { ok: 0, warning: 1, critical: 2 };

/** The menu trigger shows the most severe status of its items. */
export function worstStatus(statuses: HealthStatus[]): HealthStatus {
  return statuses.reduce<HealthStatus>((worst, s) => (RANK[s] > RANK[worst] ? s : worst), "ok");
}

/** Simulation cycling: OK → Warning → Fault → OK. */
export function nextHealthStatus(status: HealthStatus): HealthStatus {
  return status === "ok" ? "warning" : status === "warning" ? "critical" : "ok";
}

// Demo values (simulated — not connected to the vehicle)
export const INITIAL_SYSTEM_HEALTH: HealthItem<SystemKey>[] = [
  { key: "manager", label: "Manager", status: "ok" },
  { key: "mission", label: "Mission", status: "ok" },
  { key: "control", label: "Control", status: "ok" },
  { key: "location", label: "Location", status: "critical" },
  { key: "mapping", label: "Mapping", status: "ok" },
  { key: "decisions", label: "Decisions", status: "ok" },
];

/** Top-to-bottom order of the Platform status menu. */
export const INITIAL_PLATFORM_HEALTH: HealthItem<PlatformKey>[] = [
  { key: "fuel", label: "Fuel", value: "63%", status: "ok" },
  { key: "battery", label: "Battery", value: "27 V", status: "ok" },
  { key: "coolantTemp", label: "Engine temp", value: "71°", status: "ok" },
  { key: "oilTemp", label: "Oil temp", value: "0°", status: "ok" },
  { key: "hydraulicTemp", label: "Hydraulic temp", value: "54°", status: "ok" },
  { key: "oilPressure", label: "Oil pressure", value: "93 PSI", status: "ok" },
  { key: "airFilter", label: "Air filter", status: "ok" },
];

/** Satellites in view (same rule as NADAV&IZHAKI): 0 is a fault, fewer than 5 a warning, 5–8 normal. */
export const MAX_SATELLITES = 8;
export function satelliteStatus(count: number): HealthStatus {
  return count <= 0 ? "critical" : count < 5 ? "warning" : "ok";
}

/**
 * Two independent countdowns: the Location-menu timer and the ZUPT stop alert.
 * Each is orange for as long as time is left and OK at 0.
 */
export const COUNTDOWN_MAX_SECONDS = 180;
export const ZUPT_DEFAULT_SECONDS = 30; // demo duration, not taken from the vehicle
export function countdownStatus(secondsLeft: number): HealthStatus {
  return secondsLeft > 0 ? "warning" : "ok";
}
export const countdownActive = (secondsLeft: number) => secondsLeft > 0;

/** 75 → "1:15" */
export function formatCountdown(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * Location menu: satellite count, its own timer, and the ZUPT indicator.
 * ZUPT lights up orange with its countdown while the ZUPT alert runs, and is white ("ZUPT") when off.
 */
export function locationHealth(satellites: number, timerSeconds: number, zuptSeconds = 0): HealthItem<LocationKey>[] {
  const zupt = countdownActive(zuptSeconds);
  return [
    { key: "satellites", label: "Satellites", value: String(satellites), status: satelliteStatus(satellites) },
    { key: "timer", label: "Timer", value: formatCountdown(timerSeconds), status: countdownStatus(timerSeconds) },
    { key: "zupt", label: "ZUPT", ...(zupt ? { value: formatCountdown(zuptSeconds) } : {}), status: countdownStatus(zuptSeconds), lit: zupt },
  ];
}

/** Short meaning of each status, shown under the icon (minimal wording). */
const NOTES: Partial<Record<HealthKey, [string, string, string]>> = {
  manager: ["Running", "Degraded", "Down"],
  mission: ["Ready", "Check plan", "Failed"],
  control: ["Linked", "Weak link", "No link"],
  location: ["Locked", "Drifting", "No fix"],
  mapping: ["Mapping", "Partial", "No map"],
  decisions: ["Active", "Limited", "Stopped"],
  fuel: ["Normal", "Low", "Empty"],
  battery: ["Normal", "Low", "Dead"],
  coolantTemp: ["Normal", "High", "Overheat"],
  oilTemp: ["Normal", "High", "Overheat"],
  hydraulicTemp: ["Normal", "High", "Overheat"],
  oilPressure: ["Normal", "Low", "No pressure"],
  airFilter: ["Clean", "Dirty", "Blocked"],
};
const IDX: Record<HealthStatus, 0 | 1 | 2> = { ok: 0, warning: 1, critical: 2 };
export function statusNote(key: HealthKey, status: HealthStatus): string | undefined {
  return NOTES[key]?.[IDX[status]];
}
