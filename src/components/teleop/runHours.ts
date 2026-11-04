/** Browser-safe running-hour counters and odometer shown in the Systems Control Center (Logs tab). */

/** "21:22:34" → seconds. Hours may exceed 24. */
export function parseHms(hms: string): number {
  const [h = 0, m = 0, s = 0] = hms.split(":").map(Number);
  return h * 3600 + m * 60 + s;
}

/** Seconds → "hh:mm:ss" (hours keep counting past 24). */
export function formatHms(totalSeconds: number): string {
  const t = Math.max(0, Math.floor(totalSeconds));
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(t / 3600))}:${pad(Math.floor((t % 3600) / 60))}:${pad(t % 60)}`;
}

// Demo starting values (simulated — not read from the vehicle)
export const ENGINE_HOURS_START = parseHms("21:22:34");
export const SYSTEM_HOURS_START = parseHms("24:00:34");

/** Vehicle odometer, demo value (the console has no live speed yet, so it stays fixed). */
export const ODOMETER_KM_START = 1284.6;

/** 1284.6 → "1,284.6 km" (one decimal, thousands separator). */
export function formatKm(km: number): string {
  const v = Math.max(0, km);
  return `${v.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} km`;
}
