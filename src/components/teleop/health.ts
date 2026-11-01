/** Browser-safe health model for the System and Platform status menus. */
export type HealthStatus = "ok" | "warning" | "critical";

export type SystemKey = "manager" | "mission" | "control" | "location" | "mapping" | "decisions";
export type PlatformKey =
  | "coolantTemp" | "oilPressure" | "fuel" | "battery" | "oilTemp"
  | "transmissionTemp" | "hydraulicPressure" | "hydraulicTemp" | "brake" | "idleTimer";

export interface HealthItem<K extends string = string> {
  key: K;
  label: string;
  /** Reading shown under the icon (platform items only). */
  value?: string;
  status: HealthStatus;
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

export const INITIAL_PLATFORM_HEALTH: HealthItem<PlatformKey>[] = [
  { key: "coolantTemp", label: "Coolant temp", value: "71°", status: "ok" },
  { key: "oilPressure", label: "Oil pressure", value: "93 PSI", status: "ok" },
  { key: "fuel", label: "Fuel", value: "63%", status: "ok" },
  { key: "battery", label: "Battery", value: "27 V", status: "ok" },
  { key: "oilTemp", label: "Oil temp", value: "0°", status: "ok" },
  { key: "transmissionTemp", label: "Transmission temp", value: "66°", status: "ok" },
  { key: "hydraulicPressure", label: "Hydraulic pressure", value: "0 PSI", status: "warning" },
  { key: "hydraulicTemp", label: "Hydraulic temp", value: "54°", status: "ok" },
  { key: "brake", label: "Brake", value: "0", status: "ok" },
  { key: "idleTimer", label: "Idle timer", value: "0 Sec", status: "ok" },
];
