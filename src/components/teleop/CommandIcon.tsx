import type { BladeCommand } from "./implements";

/** Implement silhouettes paired with the actual direction of movement. */
export function CommandIcon({ command, className }: { command: Exclude<BladeCommand, null>; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {command === "float" ? <>
        <path d="M5 11 Q16 7 27 11 L25 19 Q16 22 7 19 Z" fill="currentColor" fillOpacity=".16" />
        <path d="M3 25 Q6 22 9 25 T15 25 T21 25 T29 25 M16 3 V7 M13 5 L16 8 L19 5" />
      </> : command === "pitch" ? <>
        <path d="M17 8 Q9 14 12 24 H20 Q15 16 23 10 Z" fill="currentColor" fillOpacity=".16" />
        <path d="M5 11 A12 12 0 0 1 22 4 M19 2 L23 4 L21 8 M27 21 A12 12 0 0 1 10 28 M13 30 L9 28 L11 24" />
      </> : <>
        <path d="M6 14 L26 11 V20 L6 23 Z" fill="currentColor" fillOpacity=".16" />
        <path d="M4 4 V10 M1 7 L4 10 L7 7" />
        {command === "tilt-both" && <path d="M28 22 V28 M25 25 L28 22 L31 25" />}
        <path d="M11 28 H21" strokeDasharray="2 2" />
      </>}
    </svg>
  );
}