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
import { LIMITS, type ImplementMode, type ImplementState } from "./implements";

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
    <div className="relative h-14 w-2 shrink-0 rounded-sm bg-muted">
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
  const ticks = [min, 0, max / 2, max];
  return (
    <svg viewBox="0 0 96 56" className="h-14 w-24 shrink-0" aria-hidden>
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
      {/* blade line: positioned at height, rotated by tilt */}
      <g style={{ transform: `translateY(${curY}px) rotate(${angle}deg)`, transformOrigin: "54px 0px", transition: "transform 200ms" }}>
        <line x1="26" y1="0" x2="82" y2="0" className={below ? "stroke-destructive" : "stroke-primary"} strokeWidth="3" strokeLinecap="round" />
        <circle cx="54" cy="0" r="2" className="fill-foreground" />
      </g>
    </svg>
  );
}

/** Always-on telemetry of both implements, overlaid on the video. */
export function ImplementHud({ state, mode, locked, minimized, onToggleMinimize, focus, onFocus, bladeFloat }: Props) {
  if (minimized) {
    // Choose which implement to open BEFORE the window opens: each half opens its own view.
    const open = (m: "blade" | "rotor") => {
      onFocus(m);
      onToggleMinimize();
    };
    const half = "flex items-center gap-2 rounded-md px-2 py-1 transition-colors hover:bg-accent";
    return (
      <div className="flex items-center gap-1 rounded-lg border border-border bg-hud p-0.5 text-xs text-foreground backdrop-blur-sm">
        <button
          type="button"
          onClick={() => open("blade")}
          aria-label="Open blade indicator"
          className={cn(half, focus === "blade" && "bg-accent", mode === "blade" && "ring-2 ring-active")}
        >
          <BladeIcon className="h-4 w-4 text-primary" />
          <span className="font-bold text-primary">BLADE</span>
          <span className={cn("tabular-nums", neg(state.bladeHeight))}>{state.bladeHeight}cm</span>
          <span className="tabular-nums text-muted-foreground">{fmtAngle(state.bladeAngle)}</span>
          {bladeFloat && <FloatBadge />}
        </button>
        <span className="h-4 w-px bg-border" />
        <button
          type="button"
          onClick={() => open("rotor")}
          aria-label="Open rotor indicator"
          className={cn(half, focus === "rotor" && "bg-accent", mode === "rotor" && "ring-2 ring-active")}
        >
          <RotorIcon className="h-4 w-4 text-primary" />
          <span className="font-bold text-primary">ROTOR</span>
          <span className={cn("tabular-nums", neg(state.rotorHeight))}>{state.rotorHeight}cm</span>
        </button>
        <Maximize2 className="mx-1 h-3 w-3 text-muted-foreground" />
      </div>
    );
  }

  const tab = (m: "blade" | "rotor", Icon: typeof BladeIcon, label: string) => {
    const open = focus === m;
    return (
      <button
        type="button"
        aria-pressed={open}
        onClick={() => onFocus(m)}
        className={cn(
          "flex flex-1 flex-col items-start gap-0.5 rounded-sm border-2 px-2 py-1 text-left transition-[border-color,box-shadow]",
          open ? "bg-accent" : "hover:bg-accent",
          mode === m ? "border-active shadow-glow-active" : open ? "border-input" : "border-transparent",
        )}
      >
        <span className="flex items-center gap-1">
          <Icon className={cn("h-4 w-4", mode === m ? "text-active" : "text-primary")} />
          <span className={cn("text-[11px] font-bold uppercase tracking-wider", open ? "text-foreground" : "text-muted-foreground")}>{label}</span>
          {m === "blade" && bladeFloat && <FloatBadge />}
        </span>
        {!open && (
          <span className="text-xs tabular-nums leading-none">
            {m === "blade" ? (
              <>
                <span className={neg(state.bladeHeight)}>{state.bladeHeight}cm</span>
                <span className="ml-1.5 text-muted-foreground">{fmtAngle(state.bladeAngle)}</span>
              </>
            ) : (
              <span className={neg(state.rotorHeight)}>{state.rotorHeight}cm</span>
            )}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="w-[250px] rounded-lg border border-border bg-hud text-foreground backdrop-blur-sm">
      <div className="flex items-center justify-between border-b border-border px-2.5 py-1">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-primary">Implements</span>
        <div className="flex items-center gap-2">
          {locked ? (
            <span className="flex items-center gap-1 text-[10px] text-warning">
              <Lock className="h-3 w-3" /> LOCKED
            </span>
          ) : (
            <span className="text-[10px] text-success">{mode ? `${mode.toUpperCase()} ACTIVE` : "READY"}</span>
          )}
          <button type="button" onClick={onToggleMinimize} aria-label="Minimize" className="rounded-sm p-0.5 text-muted-foreground hover:bg-accent">
            <Minus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      <div className="flex gap-1 p-1.5 pb-0">
        {tab("blade", BladeIcon, "Blade")}
        {tab("rotor", RotorIcon, "Rotor")}
      </div>
      <div className="p-1.5">
        {focus === "blade" ? (
          <div className="flex flex-col gap-1.5 px-1.5 py-1">
            <span className="text-[9px] uppercase text-muted-foreground">Front implement</span>
            <div className="flex items-center gap-3">
              <BladeGauge height={state.bladeHeight} angle={state.bladeAngle} active={mode === "blade"} />
              <div className="ml-auto flex flex-col gap-1.5 leading-none">
                <div>
                  <div className={cn("text-lg font-bold tabular-nums", neg(state.bladeHeight))}>
                    {state.bladeHeight}<span className="ml-0.5 text-xs font-medium text-muted-foreground">cm</span>
                  </div>
                  <div className="mt-0.5 text-[10px] text-muted-foreground">{bladeFloat ? "Height · above ground" : "Height"}</div>
                </div>
                <div>
                  <div className="text-lg font-bold tabular-nums">{fmtAngle(state.bladeAngle)}</div>
                  <div className="mt-0.5 text-[10px] text-muted-foreground">Tilt</div>
                </div>
              </div>
            </div>
            {bladeFloat && (
              <div className="flex items-center gap-1.5 rounded-sm bg-success/15 px-2 py-1 text-[10px] font-semibold text-success">
                <Waves className="h-3.5 w-3.5" /> <span dir="rtl">כף צפה פעילה — שומרת גובה מהקרקע</span>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-1.5 px-1.5 py-1">
            <span className="text-[9px] uppercase text-muted-foreground">Rear implement</span>
            <div className="flex items-center gap-3">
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
    </div>
  );
}
