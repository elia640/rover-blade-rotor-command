import { Minus, Maximize2, Lock, Waves } from "lucide-react";

function FloatBadge() {
  return (
    <span className="flex items-center gap-0.5 rounded-sm bg-success/25 px-1 text-[9px] font-bold uppercase text-success">
      <Waves className="h-2.5 w-2.5" /> Float
    </span>
  );
}
import { cn } from "@/lib/utils";
import { BladeIcon, RotorIcon } from "./icons";
import { bladeLowestEdge, bladeTiltBelow, bladeHeightBelow, type ImplementMode, type ImplementState } from "./implements";

interface Props {
  state: ImplementState;
  mode: ImplementMode;
  locked: boolean;
  minimized: boolean;
  onToggleMinimize: () => void;
  focus: "blade" | "rotor";
  onFocus: (f: "blade" | "rotor") => void;
  bladeFloat: boolean;
}

const neg = (v: number) => (v < 0 ? "text-destructive" : "text-foreground");
const fmtAngle = (a: number) => `${a > 0 ? "+" : ""}${a}°`;

/** Front view of the blade: right tilt = right edge down. */
function BladeFront({ state, active }: { state: ImplementState; active: boolean }) {
  const below = bladeLowestEdge(state) < 0;
  return (
    <svg viewBox="0 0 44 14" className="mt-1 h-3.5 w-11" aria-hidden>
      <line x1="0" y1="11" x2="44" y2="11" className="stroke-muted-foreground" strokeWidth="0.8" strokeDasharray="2 2" />
      <g transform={`rotate(${state.bladeAngle} 22 6)`} style={{ transition: "transform 150ms" }}>
        <rect x="4" y="4" width="36" height="4" rx="1" className={below ? "fill-destructive" : active ? "fill-active" : "fill-primary/70"} />
      </g>
    </svg>
  );
}

/** Rear view: two cylinders hold the rotor; one extends while the other retracts, tilting the rotor side to side. */
function RotorFront({ state, active }: { state: ImplementState; active: boolean }) {
  const cls = state.rotorHeight < 0 ? "fill-destructive stroke-destructive" : active ? "fill-active stroke-active" : "fill-primary/70 stroke-primary/70";
  const a = (state.rotorAngle * Math.PI) / 180;
  const cx = 22, cy = 13, half = 14; // rotor beam centre / half-length
  const lx = cx - half * Math.cos(a), ly = cy - half * Math.sin(a);
  const rx = cx + half * Math.cos(a), ry = cy + half * Math.sin(a);
  return (
    <svg viewBox="0 0 44 20" className="ml-auto mt-1 h-5 w-11" aria-hidden strokeLinecap="round">
      <rect x="4" y="1" width="36" height="3" rx="1" className="fill-muted-foreground/60" />
      {/* cylinders: body (fixed) + rod (length follows the rotor) */}
      {([[8, lx, ly], [36, rx, ry]] as const).map(([x, ex, ey], i) => (
        <g key={i}>
          <line x1={x} y1="4" x2={ex} y2={ey} className="stroke-muted-foreground" strokeWidth="1" />
          <line x1={x} y1="4" x2={x + (ex - x) * 0.45} y2={4 + (ey - 4) * 0.45} className="stroke-muted-foreground" strokeWidth="3" />
        </g>
      ))}
      <g className={cls} style={{ transition: "all 150ms" }}>
        <line x1={lx} y1={ly} x2={rx} y2={ry} strokeWidth="3" />
      </g>
    </svg>
  );
}

/** Side profile of the D9: blade (front, left) and rotor (rear, right) move with their heights. */
function D9Profile({ state, mode }: { state: ImplementState; mode: ImplementMode }) {
  const G = 66; // ground line
  const k = 0.16; // px per cm
  const bY = G - state.bladeHeight * k;
  const rY = G - state.rotorHeight * k;
  const tone = (below: boolean, active: boolean) =>
    below ? "fill-destructive stroke-destructive" : active ? "fill-active stroke-active" : "fill-primary/70 stroke-primary/70";
  const bladeCls = tone(bladeLowestEdge(state) < 0, mode === "blade");
  const rotorCls = tone(state.rotorHeight < 0, mode === "rotor");
  const t = { transition: "all 200ms" };
  return (
    <svg viewBox="8 6 150 70" className="h-[96px] w-[150px] shrink-0" aria-hidden strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <linearGradient id="d9-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--muted-foreground)" stopOpacity="0.95" />
          <stop offset="1" stopColor="var(--muted)" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      <rect x="0" y={G} width="170" height={80 - G} className="fill-destructive/10" />
      <line x1="0" y1={G} x2="170" y2={G} className="stroke-muted-foreground" strokeWidth="0.8" strokeDasharray="2 3" />
      {/* tracks */}
      <rect x="44" y={G - 13} width="84" height="13" rx="6.5" className="fill-background stroke-muted-foreground" strokeWidth="1.2" />
      {[51, 63, 75, 87, 99, 111, 121].map((x) => <circle key={x} cx={x} cy={G - 6.5} r="3.6" className="fill-muted stroke-muted-foreground" strokeWidth="0.8" />)}
      <path d={`M50 ${G - 13} L72 ${G - 22} H104 L122 ${G - 13} Z`} className="fill-muted-foreground/60" />
      {/* engine hood + cab */}
      <path d={`M48 ${G - 13} V${G - 28} Q48 ${G - 31} 52 ${G - 31} H98 V${G - 13} Z`} fill="url(#d9-body)" />
      <rect x="56" y={G - 38} width="3" height="8" rx="1" className="fill-muted-foreground" />
      {[60, 68, 76, 84].map((x) => <line key={x} x1={x} y1={G - 28} x2={x} y2={G - 16} className="stroke-background/60" strokeWidth="1" />)}
      <path d={`M96 ${G - 13} V${G - 50} H124 L127 ${G - 30} V${G - 13} Z`} fill="url(#d9-body)" />
      <path d={`M100 ${G - 46} H121 L123 ${G - 33} H100 Z`} className="fill-info/30 stroke-background/70" strokeWidth="0.8" />
      <line x1="94" y1={G - 51} x2="127" y2={G - 51} className="stroke-muted-foreground" strokeWidth="2" />
      {/* blade: push arm + moldboard rotated by tilt */}
      <g className={bladeCls} style={t}>
        <path d={`M50 ${G - 9} L30 ${bY - 5}`} strokeWidth="3" fill="none" />
        <path d={`M52 ${G - 24} L30 ${bY - 16}`} strokeWidth="1.6" fill="none" />
        <g>
          <path d={`M32 ${bY - 25} Q18 ${bY - 14} 22 ${bY} H33 Q26 ${bY - 12} 35 ${bY - 22} Z`} strokeWidth="0.8" />
        </g>
      </g>
      {/* rotor / ripper */}
      <g className={rotorCls} style={t}>
        <path d={`M127 ${G - 10} L146 ${rY - 20}`} strokeWidth="3" fill="none" />
        <path d={`M127 ${G - 22} L146 ${rY - 28}`} strokeWidth="2" fill="none" />
        <path d={`M144 ${rY - 31} H149 V${rY - 3} L141 ${rY} L144 ${rY - 5} Z`} strokeWidth="0.6" />
      </g>
    </svg>
  );
}

/** Always-on telemetry of both implements, overlaid on the video. */
export function ImplementHud({ state, mode, locked, minimized, onToggleMinimize, focus, onFocus, bladeFloat }: Props) {
  // The header strip is identical whether the window is open or closed; only the body below changes.
  const pick = (m: "blade" | "rotor") => {
    if (minimized) {
      onFocus(m);
      onToggleMinimize();
    } else if (focus === m) onToggleMinimize();
    else onFocus(m);
  };
  const half = "flex items-center gap-2 rounded-md px-2 py-1 transition-colors hover:bg-accent";
  const sel = (m: "blade" | "rotor") => !minimized && focus === m && "bg-accent";

  return (
    <div className="w-fit rounded-lg border border-border bg-hud text-xs text-foreground backdrop-blur-sm">
      <div className="flex items-center gap-1 p-0.5">
        <button
          type="button"
          onClick={() => pick("blade")}
          aria-label="Open blade indicator"
          aria-pressed={!minimized && focus === "blade"}
          className={cn(half, sel("blade"), mode === "blade" && "ring-2 ring-active")}
        >
          <BladeIcon className="h-4 w-4 text-primary" />
          <span className="font-bold text-primary">BLADE</span>
          <span className={cn("tabular-nums", bladeHeightBelow(state) ? "text-destructive" : "text-foreground")}>{state.bladeHeight}cm</span>
          <span className={cn("tabular-nums", bladeTiltBelow(state) ? "text-destructive" : "text-muted-foreground")}>{fmtAngle(state.bladeAngle)}</span>
          {bladeFloat && <FloatBadge />}
        </button>
        <span className="h-4 w-px bg-border" />
        <button
          type="button"
          onClick={() => pick("rotor")}
          aria-label="Open rotor indicator"
          aria-pressed={!minimized && focus === "rotor"}
          className={cn(half, sel("rotor"), mode === "rotor" && "ring-2 ring-active")}
        >
          <RotorIcon className="h-4 w-4 text-primary" />
          <span className="font-bold text-primary">ROTOR</span>
          <span className={cn("tabular-nums", neg(state.rotorHeight))}>{state.rotorHeight}cm</span>
          <span className="tabular-nums text-muted-foreground">{fmtAngle(state.rotorAngle)}</span>
        </button>
        <button
          type="button"
          onClick={onToggleMinimize}
          aria-label={minimized ? "Expand" : "Minimize"}
          className="mx-0.5 rounded-sm p-1 text-muted-foreground hover:bg-accent"
        >
          {minimized ? <Maximize2 className="h-3 w-3" /> : <Minus className="h-3.5 w-3.5" />}
        </button>
      </div>
      {!minimized && (
      <div className="border-t border-border p-1.5">
        <div className="flex justify-end px-1.5">
          {locked ? (
            <span className="flex items-center gap-1 text-[10px] text-warning"><Lock className="h-3 w-3" /> LOCKED</span>
          ) : (
            <span className="text-[10px] text-success">{mode ? `${mode.toUpperCase()} ACTIVE` : "READY"}</span>
          )}
        </div>
        <div className="flex h-[136px] items-center justify-between gap-1 px-1 py-0.5">
          <div className="flex w-11 shrink-0 flex-col gap-2 leading-none">
            <span className="text-[9px] uppercase text-muted-foreground">Blade</span>
            <div>
              <div className={cn("text-lg font-bold tabular-nums", bladeHeightBelow(state) ? "text-destructive" : "text-foreground")}>
                {state.bladeHeight}<span className="ml-0.5 text-xs font-medium text-muted-foreground">cm</span>
              </div>
              <div className="mt-0.5 text-[10px] text-muted-foreground">Height</div>
            </div>
            <div>
              <div className={cn("text-lg font-bold tabular-nums", bladeTiltBelow(state) ? "text-destructive" : "text-foreground")}>{fmtAngle(state.bladeAngle)}</div>
              <div className="mt-0.5 text-[10px] text-muted-foreground">Tilt</div>
              <BladeFront state={state} active={mode === "blade"} />
            </div>
            {bladeFloat && <FloatBadge />}
          </div>
          <D9Profile state={state} mode={mode} />
          <div className="flex w-11 shrink-0 flex-col gap-2 text-right leading-none">
            <span className="text-[9px] uppercase text-muted-foreground">Rotor</span>
            <div>
              <div className={cn("text-lg font-bold tabular-nums", neg(state.rotorHeight))}>
                {state.rotorHeight}<span className="ml-0.5 text-xs font-medium text-muted-foreground">cm</span>
              </div>
              <div className="mt-0.5 text-[10px] text-muted-foreground">Height</div>
            </div>
            <div>
              <div className="text-lg font-bold tabular-nums text-foreground">{fmtAngle(state.rotorAngle)}</div>
              <div className="mt-0.5 text-[10px] text-muted-foreground">Angle</div>
              <RotorFront state={state} active={mode === "rotor"} />
            </div>
          </div>
        </div>
      </div>
      )}
    </div>
  );
}
