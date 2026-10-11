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
import { bladeLowestEdge, type ImplementMode, type ImplementState } from "./implements";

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

function HeightBar({ value, min, max, active }: { value: number; min: number; max: number; active: boolean }) {
  const pct = (v: number) => ((v - min) / (max - min)) * 100;
  const zero = pct(0);
  const cur = pct(value);
  const below = value < 0;
  return (
    <div className="relative h-full w-2 shrink-0 rounded-sm bg-muted">
      <div className="absolute inset-x-[-3px] h-px bg-muted-foreground" style={{ bottom: `${zero}%` }} />
      <div
        className={cn(
          "absolute inset-x-0 rounded-sm transition-all duration-200",
          below ? "bg-destructive" : active ? "bg-active" : "bg-primary/60",
        )}
        style={below ? { bottom: `${cur}%`, height: `${zero - cur}%` } : { bottom: `${zero}%`, height: `${cur - zero}%` }}
      />
    </div>
  );
}

/** Side profile of the D9: blade (front, left) and rotor (rear, right) move with their heights. */
function D9Profile({ state, mode }: { state: ImplementState; mode: ImplementMode }) {
  const G = 64; // ground line
  const k = 0.16; // px per cm
  const bY = G - state.bladeHeight * k;
  const rY = G - state.rotorHeight * k;
  const bladeCls = bladeLowestEdge(state) < 0 ? "stroke-destructive" : mode === "blade" ? "stroke-active" : "stroke-muted-foreground";
  const rotorCls = state.rotorHeight < 0 ? "stroke-destructive" : mode === "rotor" ? "stroke-active" : "stroke-muted-foreground";
  const t = { transition: "all 200ms" };
  return (
    <svg viewBox="0 0 170 80" className="h-full min-w-0 flex-1" aria-hidden fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* ground */}
      <line x1="0" y1={G} x2="170" y2={G} className="stroke-muted-foreground" strokeWidth="0.8" strokeDasharray="2 3" />
      <rect x="0" y={G} width="170" height={80 - G} className="fill-destructive/10" />
      {/* vehicle body */}
      <g className="stroke-muted-foreground" strokeWidth="1.5">
        <rect x="46" y={G - 12} width="80" height="12" rx="6" />
        {[54, 66, 78, 90, 102, 114].map((x) => <circle key={x} cx={x} cy={G - 6} r="3" />)}
        <path d={`M50 ${G - 12} V${G - 26} H96 V${G - 12}`} />
        <path d={`M96 ${G - 26} V${G - 46} H122 L124 ${G - 26} Z`} />
        <line x1="100" y1={G - 42} x2="118" y2={G - 42} />
        <path d={`M58 ${G - 26} V${G - 36}`} />
        <path d={`M96 ${G - 26} H126 V${G - 12}`} />
      </g>
      {/* blade */}
      <g className={bladeCls} strokeWidth="2" style={t}>
        <line x1="50" y1={G - 8} x2="30" y2={bY - 4} />
        <line x1="54" y1={G - 22} x2="30" y2={bY - 14} strokeWidth="1.2" />
        <g style={{ ...t, transform: `rotate(${state.bladeAngle}deg)`, transformOrigin: `26px ${bY - 10}px`, transformBox: "view-box" }}>
          <path d={`M30 ${bY - 22} Q20 ${bY - 12} 24 ${bY} L32 ${bY}`} strokeWidth="2.5" />
        </g>
      </g>
      {/* rotor / ripper */}
      <g className={rotorCls} strokeWidth="2" style={t}>
        <line x1="126" y1={G - 10} x2="146" y2={rY - 20} />
        <line x1="126" y1={G - 20} x2="146" y2={rY - 28} />
        <line x1="146" y1={rY - 30} x2="146" y2={rY - 2} strokeWidth="3" />
        <path d={`M146 ${rY - 2} L141 ${rY}`} strokeWidth="2.5" />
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
          <span className={cn("tabular-nums", neg(state.bladeHeight))}>{state.bladeHeight}cm</span>
          <span className={cn("tabular-nums", bladeLowestEdge(state) < 0 ? "text-destructive" : "text-muted-foreground")}>{fmtAngle(state.bladeAngle)}</span>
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
        <div className="flex h-[136px] items-center gap-2 px-1.5 py-0.5">
          <div className="flex w-14 shrink-0 flex-col gap-2 leading-none">
            <span className="text-[9px] uppercase text-muted-foreground">Blade</span>
            <div>
              <div className={cn("text-lg font-bold tabular-nums", neg(state.bladeHeight))}>
                {state.bladeHeight}<span className="ml-0.5 text-xs font-medium text-muted-foreground">cm</span>
              </div>
              <div className="mt-0.5 text-[10px] text-muted-foreground">Height</div>
            </div>
            <div>
              <div className={cn("text-lg font-bold tabular-nums", neg(bladeLowestEdge(state)))}>{fmtAngle(state.bladeAngle)}</div>
              <div className="mt-0.5 text-[10px] text-muted-foreground">Tilt</div>
            </div>
            {bladeFloat && <FloatBadge />}
          </div>
          <D9Profile state={state} mode={mode} />
          <div className="flex w-14 shrink-0 flex-col gap-2 text-right leading-none">
            <span className="text-[9px] uppercase text-muted-foreground">Rotor</span>
            <div>
              <div className={cn("text-lg font-bold tabular-nums", neg(state.rotorHeight))}>
                {state.rotorHeight}<span className="ml-0.5 text-xs font-medium text-muted-foreground">cm</span>
              </div>
              <div className="mt-0.5 text-[10px] text-muted-foreground">Height</div>
            </div>
          </div>
        </div>
      </div>
      )}
    </div>
  );
}
