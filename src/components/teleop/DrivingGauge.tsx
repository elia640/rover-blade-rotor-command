import { cn } from "@/lib/utils";
import { pitchExceeded, rollExceeded, type VehicleAttitude } from "./implements";

/** "00°" style used by the NADAV&IZHAKI driving gauge (two digits, sign only when negative). */
export const fmtGaugeAngle = (a: number) => `${a < 0 ? "-" : ""}${String(Math.abs(Math.round(a))).padStart(2, "0")}°`;

const CX = 100;
const CY = 80;
const pt = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)] as const;
};
/** SVG arc from angle a to b (degrees, 0 = right, 90 = down). */
const arc = (a: number, b: number, r: number) => {
  const [x1, y1] = pt(a, r);
  const [x2, y2] = pt(b, r);
  return `M${x1} ${y1} A${r} ${r} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 1 : 0} ${x2} ${y2}`;
};
const tick = (deg: number, r1: number, r2: number) => {
  const [x1, y1] = pt(deg, r1);
  const [x2, y2] = pt(deg, r2);
  return { x1, y1, x2, y2 };
};

const OUTER = 70;
const INNER = 36;
const range = (from: number, to: number, step: number) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

interface Props {
  attitude: VehicleAttitude;
  /** Steering angle (deg) shown under the attitude circle — demo value until the vehicle feed is connected. */
  steering?: number;
  heading: number;
  className?: string;
}

/** Driving gauge under "CLICK TO HIDE": outer arcs, attitude circle with pitch / roll / steering, and heading box. */
export function DrivingGauge({ attitude, steering = 0, heading, className }: Props) {
  const shift = Math.max(-24, Math.min(24, attitude.pitch * 0.8));
  const pitchBad = pitchExceeded(attitude.pitch);
  const rollBad = rollExceeded(attitude.roll);
  return (
    <svg viewBox="0 0 200 182" className={cn("hud-gauge pointer-events-none", className)} role="img" aria-label="Driving gauge">
      <defs>
        <clipPath id="gauge-horizon-clip"><circle cx={CX} cy={CY} r={INNER - 3} /></clipPath>
      </defs>
      {/* Outer ring: left, right and bottom segments */}
      <g className="stroke-muted-foreground/80" strokeWidth="9" fill="none">
        <path d={arc(242, 150, OUTER)} />
        <path d={arc(-62, 30, OUTER)} />
        <path d={arc(128, 52, OUTER)} />
      </g>
      <g className="stroke-foreground" strokeWidth="2">
        <line {...tick(150, OUTER - 6, OUTER + 5)} />
        <line {...tick(30, OUTER - 6, OUTER + 5)} />
        <line {...tick(90, OUTER - 6, OUTER + 14)} />
      </g>

      {/* Attitude circle */}
      <g className="stroke-foreground" fill="none">
        <path d={arc(118, 242, INNER)} strokeWidth="1.6" />
        <path d={arc(-62, 62, INNER)} strokeWidth="1.6" />
        {[...range(120, 240, 15), ...range(-60, 60, 15)].map((d) => <line key={d} {...tick(d, INNER - 3, INNER)} strokeWidth="1" />)}
        {[255, 285, 75, 105].map((d) => <line key={d} {...tick(d, INNER + 2, INNER + 5)} strokeWidth="1" />)}
      </g>
      <g clipPath="url(#gauge-horizon-clip)">
        <g transform={`rotate(${-attitude.roll} ${CX} ${CY}) translate(0 ${shift})`} style={{ transition: "transform 200ms" }}>
          {[-22, -11, 11, 22].map((y) => <line key={y} x1={CX - 6} x2={CX + 6} y1={CY + y} y2={CY + y} className="stroke-muted-foreground" strokeWidth="1.6" />)}
          <line x1={CX - 18} x2={CX + 18} y1={CY} y2={CY} className={pitchBad || rollBad ? "stroke-destructive" : "stroke-foreground"} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      </g>

      <g className="text-[11px] font-bold" textAnchor="middle" dominantBaseline="middle">
        <text x={CX - INNER - 18} y={CY - 6} className={pitchBad ? "fill-destructive" : "fill-foreground"} aria-label={`Pitch ${attitude.pitch} degrees`}>{fmtGaugeAngle(attitude.pitch)}</text>
        <text x={CX + INNER + 18} y={CY - 6} className={rollBad ? "fill-destructive" : "fill-foreground"} aria-label={`Roll ${attitude.roll} degrees`}>{fmtGaugeAngle(attitude.roll)}</text>
        <text x={CX} y={CY + INNER + 13} className="fill-foreground" aria-label={`Steering ${steering} degrees`}>{fmtGaugeAngle(steering)}</text>
      </g>

      {/* Heading box */}
      <rect x={CX - 21} y={CY + OUTER + 14} width="42" height="18" rx="3" className="fill-panel stroke-foreground" strokeWidth="2" />
      <text x={CX} y={CY + OUTER + 23.5} textAnchor="middle" dominantBaseline="middle" className="fill-foreground text-[12px] font-bold" aria-label={`Heading ${heading} degrees`}>
        {String(Math.round(heading)).padStart(3, "0")}°
      </text>
    </svg>
  );
}
