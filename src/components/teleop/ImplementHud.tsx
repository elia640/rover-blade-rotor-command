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
import { LIMITS, BLADE_HALF_WIDTH_CM, bladeLowestEdge, type ImplementMode, type ImplementState } from "./implements";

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

/** Combined blade gauge: vertical position = height, rotation = tilt. */
function BladeGauge({ height, angle, active }: { height: number; angle: number; active: boolean }) {
  const { min, max } = LIMITS.bladeHeight;
  const top = 6, bottom = 50;
  const y = (v: number) => bottom - ((v - min) / (max - min)) * (bottom - top);
  const zeroY = y(0);
  const curY = y(height);
  const below = height < 0;
  const half = BLADE_HALF_WIDTH_CM * ((bottom - top) / (max - min));
  const ticks = [min, 0, max / 2, max];
  return (
    <svg viewBox="0 0 96 56" preserveAspectRatio="xMinYMid meet" className="h-full min-w-0 flex-1" aria-hidden>
      {/* scale */}
      <line x1="10" y1={top} x2="10" y2={bottom} className="stroke-muted" strokeWidth="4" strokeLinecap="round" />
      {ticks.map((t) => (
        <line key={t} x1="6" x2="14" y1={y(t)} y2={y(t)} className="stroke-muted-foreground" strokeWidth="1" />
      ))}
      {/* ground (0) */}
      <line x1="16" y1={zeroY} x2="92" y2={zeroY} className="stroke-muted-foreground" strokeWidth="1" strokeDasharray="2 3" />
      {/* below-ground zone */}
      <rect x="16" y={zeroY} width="76" height={bottom - zeroY} className="fill-destructive/10" />
      {/* marker on scale */}
      <circle cx="10" cy={curY} r="3" className={below ? "fill-destructive" : active ? "fill-active" : "fill-primary"} />
      {/* blade line: positioned at height, rotated by tilt; any part below ground is drawn red */}
      <defs>
        <clipPath id="blade-below-ground">
          <rect x="0" y={zeroY} width="96" height={56 - zeroY} />
        </clipPath>
      </defs>
      {[false, true].map((red) => (
        <g key={String(red)} clipPath={red ? "url(#blade-below-ground)" : undefined}>
          <g style={{ transform: `translateY(${curY}px) rotate(${angle}deg)`, transformOrigin: "54px 0px", transition: "transform 200ms" }}>
            <line x1={54 - half} y1="0" x2={54 + half} y2="0" className={red ? "stroke-destructive" : "stroke-primary"} strokeWidth="3" strokeLinecap="round" />
            {!red && <circle cx="54" cy="0" r="2" className="fill-foreground" />}
          </g>
        </g>
      ))}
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
        {focus === "blade" ? (
          <div className="flex h-[136px] flex-col gap-1 px-1.5 py-0.5">
            <span className="text-[9px] uppercase text-muted-foreground">Front implement</span>
            <div className="flex h-[88px] items-center gap-2">
              <BladeGauge height={state.bladeHeight} angle={state.bladeAngle} active={mode === "blade"} />
              <div className="flex shrink-0 flex-col gap-1.5 leading-none">
                <div>
                  <div className={cn("text-lg font-bold tabular-nums", neg(state.bladeHeight))}>
                    {state.bladeHeight}<span className="ml-0.5 text-xs font-medium text-muted-foreground">cm</span>
                  </div>
                  <div className="mt-0.5 text-[10px] text-muted-foreground">{bladeFloat ? "Height · above ground" : "Height"}</div>
                </div>
                <div>
                  <div className={cn("text-lg font-bold tabular-nums", neg(bladeLowestEdge(state)))}>{fmtAngle(state.bladeAngle)}</div>
                  <div className="mt-0.5 text-[10px] text-muted-foreground">Tilt</div>
                </div>
              </div>
            </div>
            {bladeFloat && (
              <div className="flex items-center gap-1.5 rounded-sm bg-success/15 px-2 py-1 text-[10px] font-semibold text-success">
                <Waves className="h-3.5 w-3.5" /> Float Blade Active
              </div>
            )}
          </div>
        ) : (
          <div className="flex h-[136px] flex-col gap-1 px-1.5 py-0.5">
            <span className="text-[9px] uppercase text-muted-foreground">Rear implement</span>
            <div className="flex h-[88px] items-center gap-3">
              <HeightBar value={state.rotorHeight} {...LIMITS.rotorHeight} active={mode === "rotor"} />
              <div className="leading-none">
                <div className={cn("text-xl font-bold tabular-nums", neg(state.rotorHeight))}>
                  {state.rotorHeight}<span className="ml-0.5 text-xs font-medium text-muted-foreground">cm</span>
                </div>
                <div className="mt-0.5 text-[10px] text-muted-foreground">Height</div>
              </div>
            </div>
          </div>
        )}
      </div>
      )}
    </div>
  );
}
