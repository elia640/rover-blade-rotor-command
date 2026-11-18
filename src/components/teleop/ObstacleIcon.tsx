import { OBSTACLE_SIGNS, type ObstaclePolicy } from "./autoDrive";

/** Vehicle/log silhouettes redrawn from the operator's reference for small touch controls. */
export function ObstacleIcon({ policy, className }: { policy: ObstaclePolicy; className?: string }) {
  return <svg viewBox="0 0 96 72" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
    {/* Diagonal corridor edges retain the reference's road context. */}
    <path d="M5 37 65 5 M20 68 91 30" opacity=".3" strokeWidth="1.5" />
    {/* A log with a visible cut end, not a generic rock. */}
    <g>
      <path d="m58 29 23 12-6 10-23-12Z" fill="currentColor" fillOpacity=".12" />
      <ellipse cx="78" cy="46" rx="4" ry="6" transform="rotate(30 78 46)" />
      <path d="m59 34 13 7 m-15-3 10 5" strokeWidth="1.5" />
    </g>
    {policy === "moderate" ? <>
      {/* Head-on vehicle, route curves below the log and exits horizontally right. */}
      <path d="M15 40 19 30 Q27 26 35 30 L39 40 V51 Q27 56 15 51Z" fill="currentColor" fillOpacity=".22" />
      <path d="m20 32-2 7h18l-3-7Z" fill="currentColor" />
      <path d="M15 45h5m14 0h5M20 50h14M14 49v5m26-5v5" />
      <path d="M44 36 C30 16 46 14 50 21 C61 37 39 47 43 58 Q47 66 64 61 Q72 58 88 58" strokeWidth="3.5" />
      <path d="m82 53 7 5-7 5" strokeWidth="3.5" />
    </> : <>
      <g transform={policy === "determined" ? "rotate(-24 36 45)" : undefined}>
        <path d="M9 45 14 36h12l8 7h12l4 5v7H9Z" fill="currentColor" fillOpacity=".22" />
        <path d="m17 38-3 6h16l-6-6Z" fill="currentColor" />
        <circle cx="18" cy="55" r="5" fill="var(--panel)" /><circle cx="41" cy="55" r="5" fill="var(--panel)" />
      </g>
      {policy === "determined" && <><path d="m40 37 16-14 15-7" strokeWidth="3.5" /><path d="m63 15 10-1-4 9" strokeWidth="3.5" /></>}
    </>}
    {/* Distinct sign next to the log, with an opaque face for legibility. */}
    <circle cx="81" cy="17" r="11" fill="var(--panel)" strokeWidth="2" />
    {OBSTACLE_SIGNS[policy] === "question" && <><path d="M77 13a4 4 0 1 1 6 3c-2 1-2 2-2 3" /><circle cx="81" cy="23" r="1" fill="currentColor" stroke="none" /></>}
    {OBSTACLE_SIGNS[policy] === "no-entry" && <path d="M75 17h12" strokeWidth="3.5" />}
    {OBSTACLE_SIGNS[policy] === "check" && <path d="m75 17 4 4 8-8" strokeWidth="3" />}
  </svg>;
}