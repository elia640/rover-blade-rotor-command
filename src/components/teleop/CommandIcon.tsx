import type { BladeCommand } from "./implements";

/**
 * Blade command icons, outline style from the operator's reference sheet:
 * - float: articulated arm (lamp-like) holding the blade at a free height
 * - tilt: blade moldboard with a pivot dot; two arrows = both directions, one arrow = left only
 */
export function CommandIcon({ command, className }: { command: Exclude<BladeCommand, null>; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {command === "float" ? <>
        <path d="M7 28 H19 M13 28 V25" />
        <path d="M13 25 L6 11 L19 5" />
        <circle cx="6" cy="11" r="1.3" fill="currentColor" />
        <path d="M18 3 L25 10 L21.5 12.5 Z" />
      </> : <>
        <path d="M11 9 V5 M21 9 V5" />
        <path d="M6 9 H26 V20 L28 25 H4 L6 20 Z" />
        {command === "tilt-both" ? <>
          <circle cx="16" cy="17" r="1.7" fill="currentColor" stroke="none" />
          <path d="M19.5 20.5 Q22.5 17 19.5 13.5 M17.8 13.2 L19.5 13.5 L19.3 15.3" />
          <path d="M12.5 20.5 Q9.5 17 12.5 13.5 M14.2 13.2 L12.5 13.5 L12.7 15.3" />
        </> : <>
          <circle cx="13.5" cy="17" r="1.7" fill="currentColor" stroke="none" />
          <path d="M17.5 20.5 Q20.5 17 17.5 13.5 M15.8 13.2 L17.5 13.5 L17.3 15.3" />
        </>}
      </>}
    </svg>
  );
}
