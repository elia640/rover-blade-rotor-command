import type { BladeCommand } from "./implements";

/**
 * Blade command icons traced from the operator's reference sheet:
 * - float: hollow articulated arm on a base with a thin lever ending in a pivot dot
 * - tilt: blade moldboard (two double-line mounts on top) with a pivot dot;
 *   tilt-both = curved arrows on both sides of the dot, tilt-left = one arrow (as in the reference)
 */
export function CommandIcon({ command, className }: { command: Exclude<BladeCommand, null>; className?: string }) {
  if (command === "float") {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M9.7 30.3 H27.4" />
        <path d="M18.3 29.1 L9.1 22.9 L24.6 4 Q27.2 0.8 29.7 5.1 L20 16 L19.4 29.1" />
        <path d="M2.9 19.4 L16 6.3 L23.6 5.6" />
        <circle cx="16" cy="6.3" r="1.2" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M8 6 V10.4 M9.9 6 V10.4 M21.4 6 V10.4 M23.3 6 V10.4" strokeWidth="0.9" />
      <path d="M2.8 10.4 H28.5 L30.7 25.3 H1.3 Z" strokeWidth="2" />
      {command === "tilt-both" ? <>
        <circle cx="16" cy="17.9" r="2.2" fill="currentColor" stroke="none" />
        <path d="M20.5 21.6 Q23.8 18.5 22.4 14.2 M20.4 15.6 L22.4 14.2 L23.8 16.2" strokeWidth="1.3" />
        <path d="M11.5 21.6 Q8.2 18.5 9.6 14.2 M11.6 15.6 L9.6 14.2 L8.2 16.2" strokeWidth="1.3" />
      </> : <>
        <circle cx="13.2" cy="17.9" r="2.2" fill="currentColor" stroke="none" />
        <path d="M17.7 21.6 Q21 18.5 19.6 14.2 M17.6 15.6 L19.6 14.2 L21 16.2" strokeWidth="1.3" />
      </>}
    </svg>
  );
}
