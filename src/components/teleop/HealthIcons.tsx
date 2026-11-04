import type { HealthKey } from "./health";

/**
 * Thin-line status icons (same language as the battery & generator health column:
 * 1.5 stroke, round caps, currentColor so the status colors them).
 */
const Thermo = ({ x = 19 }: { x?: number }) => <>
  <path d={`M${x} 4.5 V15`} />
  <circle cx={x} cy={17.4} r={2} />
  <path d={`M${x} 7 h1.8 M${x} 9.5 h1.8 M${x} 12 h1.8`} strokeWidth={1.1} />
</>;

const Drop = ({ cx, cy, r }: { cx: number; cy: number; r: number }) =>
  <path d={`M${cx} ${cy - r * 1.6} C${cx + r * 0.6} ${cy - r * 0.6} ${cx + r} ${cy - r * 0.1} ${cx + r} ${cy + r * 0.45} a${r} ${r} 0 0 1 -${r * 2} 0 C${cx - r} ${cy - r * 0.1} ${cx - r * 0.6} ${cy - r * 0.6} ${cx} ${cy - r * 1.6} Z`} />;

export function HealthIcon({ id, className }: { id: HealthKey; className?: string }) {
  // ZUPT uses the same drawing as the ZUPT alert in the top bar, so both read as one indicator.
  if (id === "zupt") return <ZuptIcon className={className} />;
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {id === "manager" && <>
        {/* car side outline (front to the left) with a wrench standing at its rear */}
        <circle cx="6.6" cy="15.6" r="1.7" />
        <path d="M4.9 15.6 H3.6 V13 C3.6 12.2 4.2 11.6 5 11.5 L7.6 11.1 L10.4 8.6 C11 8.1 11.7 7.9 12.4 7.9 H14.4" />
        <path d="M8.3 15.6 H15.2" />
        <g transform="translate(0.4 -1.3) rotate(14 17.4 12) translate(17.4 12) scale(1.15) translate(-17.4 -12)">
          <path d="M16.1 11.2 V19.9 a1.3 1.3 0 0 0 2.6 0 V11.2 C20.9 10.4 21.6 7.6 20.1 5.4 V7.9 L17.4 8.9 L14.7 7.9 V5.4 C13.2 7.6 13.9 10.4 16.1 11.2 Z" />
        </g>
      </>}
      {id === "mission" && <>
        <rect x="4" y="4.5" width="13" height="16.5" rx="1.5" />
        <path d="M8 3 H13 V6 H8 Z" />
        <path d="M7 10 H13 M7 13 H11" />
        <path d="M19.5 9 L21 10.5 L14.5 17 L12.5 17.5 L13 15.5 Z" />
      </>}
      {id === "control" && <>
        <path d="M2.5 9.5 H21.5" />
        <path d="M7 9.5 V7 M12 9.5 V7 M17 9.5 V7" />
        <circle cx="5.5" cy="14" r="3" />
        <circle cx="12" cy="14" r="3" />
        <circle cx="18.5" cy="14" r="3" />
      </>}
      {id === "location" && <>
        <path d="M12 21.5 C8 16.5 5.5 13 5.5 9.5 a6.5 6.5 0 0 1 13 0 C18.5 13 16 16.5 12 21.5 Z" />
        <circle cx="12" cy="9.5" r="2.4" />
      </>}
      {id === "mapping" && <>
        <path d="M2.5 6.5 L8 4.5 L16 7 L21.5 5 V18 L16 20 L8 17.5 L2.5 19.5 Z" />
        <path d="M8 4.5 V9 M8 15 V17.5 M16 7 V8 M16 17 V20" />
        <path d="M12 16.5 C10 14.2 9 12.8 9 11.3 a3 3 0 0 1 6 0 C15 12.8 14 14.2 12 16.5 Z" />
        <circle cx="12" cy="11.3" r="0.9" fill="currentColor" stroke="none" />
      </>}
      {id === "decisions" && <g transform="translate(24 0) scale(-1 1)">
        {/* head profile (facing left) with a gear inside */}
        <path d="M8.5 21.5 V18 C5.5 16.5 4 13.8 4 10.8 C4 6.2 7.6 2.8 12.2 2.8 C16.6 2.8 19.6 6 19.6 9.8 L21.2 13 H19.6 V16 C19.6 17 18.8 17.8 17.8 17.8 H16 V21.5" />
        <circle cx="12" cy="10.3" r="1.6" />
        <path d="M12 6.3 V7.6 M12 13 V14.3 M8 10.3 H9.3 M14.7 10.3 H16 M9.2 7.5 L10.1 8.4 M13.9 12.2 L14.8 13.1 M14.8 7.5 L13.9 8.4 M10.1 12.2 L9.2 13.1" />
      </g>}

      {id === "coolantTemp" && <>
        {/* engine temperature warning: thermometer standing in coolant waves */}
        <path d="M10.6 14.1 V4.6 a1.4 1.4 0 0 1 2.8 0 V14.1" />
        <circle cx="12" cy="16.4" r="2.5" />
        <circle cx="12" cy="16.4" r="1" fill="currentColor" stroke="none" />
        <path d="M13.4 6.2 H15.8 M13.4 8.6 H15.2 M13.4 11 H15.8" strokeWidth={1.2} />
        <path d="M2.8 16.4 q1.2 -1 2.4 0 t2.4 0 M16.4 16.4 q1.2 -1 2.4 0 t2.4 0" strokeWidth={1.3} />
        <path d="M2.8 20.6 q1.5 -1.1 3 0 t3 0 t3 0 t3 0 t3 0 t3 0" strokeWidth={1.3} />
      </>}
      {id === "oilPressure" && <>
        {/* engine block with an oil drop */}
        <path d="M6 7 H14 V9 H17 L19.5 7 V17 L17 15 V17 H8 L6 15 H3.5 V10 H6 Z" />
        <path d="M8 7 V4.5 H12 V7" />
        <Drop cx={11.5} cy={12.3} r={1.8} />
      </>}
      {id === "fuel" && <>
        <path d="M5 21 V4.5 A1.5 1.5 0 0 1 6.5 3 H12.5 A1.5 1.5 0 0 1 14 4.5 V21" />
        <path d="M3.5 21 H15.5" />
        <path d="M7 6 H12 V10 H7 Z" />
        <path d="M14 11 H16 A1.5 1.5 0 0 1 17.5 12.5 V17 A1.25 1.25 0 0 0 20 17 V8.5 L17.5 6" />
      </>}
      {id === "battery" && <>
        <rect x="2.5" y="7" width="19" height="13" rx="1.5" />
        <path d="M5.5 7 V4.8 H9 V7 M15 7 V4.8 H18.5 V7" />
        <path d="M5.5 13.5 H9 M15 13.5 H18.5 M16.75 11.75 V15.25" />
      </>}
      {id === "oilTemp" && <>
        <Drop cx={9.5} cy={11.5} r={5} />
        <Drop cx={9.5} cy={13.2} r={1.8} />
        <Thermo />
      </>}
      {id === "hydraulicTemp" && <>
        <rect x="3.5" y="6" width="10" height="14" rx="1.2" />
        <path d="M6.5 6 V4.5 H10.5 V6" />
        <Drop cx={8.5} cy={14} r={2.2} />
        <Thermo x={19} />
      </>}
      {id === "airFilter" && <>
        {/* filter housing with pleated element, air flowing in from the left and out to the right */}
        <rect x="6.5" y="4" width="11" height="16" rx="1.5" />
        <path d="M8.5 6.5 L15.5 7.9 L8.5 9.3 L15.5 10.7 L8.5 12.1 L15.5 13.5 L8.5 14.9 L15.5 16.3 L8.5 17.5" strokeWidth={1.2} />
        <path d="M1.5 8.5 H4.5 M1.5 12 H4.5 M1.5 15.5 H4.5" strokeWidth={1.3} />
        <path d="M19.5 12 H22.5 M21 10.5 L22.5 12 L21 13.5" strokeWidth={1.3} />
      </>}
      {id === "satellites" && <>
        {/* satellite with signal waves — same drawing as NADAV&IZHAKI */}
        <path d="M12 8.5 L15.5 12 L12 15.5 L8.5 12 Z" />
        <path d="M5.8 2.9 L9.5 6.6 L6.6 9.5 L2.9 5.8 Z M7.6 4.8 L4.8 7.6 M8 8 L10.25 10.25" />
        <path d="M18.2 21.1 L14.5 17.4 L17.4 14.5 L21.1 18.2 Z M16.4 19.2 L19.2 16.4 M13.75 13.75 L16 16" />
        <path d="M10.25 13.75 L8.6 15.4 M6.6 13.9 Q7 17 10.1 17.4" />
        <path d="M2.8 17.2 a4 4 0 0 0 4 4" />
        <path d="M2.8 13.8 a7.4 7.4 0 0 0 7.4 7.4" />
      </>}
      {id === "timer" && <>
        {/* stopwatch counting down */}
        <circle cx="12" cy="13.5" r="7.5" />
        <path d="M10 2.5 H14 M12 2.5 V6 M18.2 6.8 L19.6 5.4" />
        <path d="M12 13.5 V9.2" />
        <path d="M12 13.5 L15 15.2" />
        <circle cx="12" cy="13.5" r="0.8" fill="currentColor" stroke="none" />
      </>}
    </svg>
  );
}

/** Platform status trigger: a gear with a heartbeat (ECG) line across it. */
export function PlatformStatusIcon({ className }: { className?: string }) {
  const teeth = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    return `M${(12 + 7.2 * Math.cos(a)).toFixed(2)} ${(12 + 7.2 * Math.sin(a)).toFixed(2)} L${(12 + 9.6 * Math.cos(a)).toFixed(2)} ${(12 + 9.6 * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={teeth} strokeWidth={2.6} strokeLinecap="butt" />
      <circle cx="12" cy="12" r="7.2" strokeWidth={1.6} />
      <path d="M5.6 12.5 H8.3 L9.6 9.6 L11.6 15.8 L13.4 8 L14.8 12.5 H18.4" strokeWidth={1.5} />
    </svg>
  );
}

/** ZUPT (zero-velocity update) alert: a speed gauge with its needle resting on 0 and a stop bar under it — "stop the vehicle". */
export function ZuptIcon({ className }: { className?: string | undefined }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3.2 15.5 A8.8 8.8 0 0 1 20.8 15.5" strokeWidth={1.7} />
      <path d="M5.4 9.6 L6.6 10.5 M12 6.7 V8.2 M18.6 9.6 L17.4 10.5" strokeWidth={1.4} />
      {/* needle parked on zero (far left) */}
      <path d="M12 15.5 L5 15.5" strokeWidth={2} />
      <circle cx="12" cy="15.5" r="1.6" fill="currentColor" stroke="none" />
      <text x="4.2" y="13.4" fontSize="4.2" fontWeight="700" fill="currentColor" stroke="none">0</text>
      {/* stop bar */}
      <path d="M7 20.2 H17" strokeWidth={2.4} />
    </svg>
  );
}
