import { Minus, Maximize2, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { BladeIcon, RotorIcon } from "./icons";
import { LIMITS, type ImplementMode, type ImplementState } from "./implements";

interface Props {
  state: ImplementState;
  mode: ImplementMode;
  locked: boolean;
  minimized: boolean;
  onToggleMinimize: () => void;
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

/** Horizontal tilt gauge: flat line at 0°, rotates with the blade angle. */
function TiltGauge({ angle }: { angle: number }) {
  return (
    <svg viewBox="0 0 64 32" className="h-8 w-16" aria-hidden>
      <line x1="4" y1="16" x2="60" y2="16" className="stroke-muted-foreground" strokeWidth="1" strokeDasharray="2 3" />
      <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: "32px 16px", transition: "transform 200ms" }}>
        <line x1="8" y1="16" x2="56" y2="16" className="stroke-primary" strokeWidth="3" strokeLinecap="round" />
      </g>
      <circle cx="32" cy="16" r="2" className="fill-foreground" />
    </svg>
  );
}

function Header({ icon: Icon, title, sub, active }: { icon: typeof BladeIcon; title: string; sub: string; active: boolean }) {
  return (
    <div className="flex items-center gap-1.5">
      <Icon className={cn("h-4 w-4", active ? "text-active" : "text-primary")} />
      <span className="text-[11px] font-bold uppercase tracking-wider text-foreground">{title}</span>
      <span className="rounded-sm bg-muted px-1 text-[9px] uppercase text-muted-foreground">{sub}</span>
    </div>
  );
}

/** Always-on telemetry of both implements, overlaid on the video. */
export function ImplementHud({ state, mode, locked, minimized, onToggleMinimize }: Props) {
  if (minimized) {
    return (
      <button
        type="button"
        onClick={onToggleMinimize}
        aria-label="Show implements telemetry"
        className="flex items-center gap-2 rounded-lg border border-border bg-hud px-2.5 py-1.5 text-xs text-foreground backdrop-blur-sm hover:border-active"
      >
        <span className="font-bold text-primary">BLADE</span>
        <span className={cn("tabular-nums", neg(state.bladeHeight))}>{state.bladeHeight}cm</span>
        <span className="tabular-nums text-muted-foreground">{fmtAngle(state.bladeAngle)}</span>
        <span className="h-3 w-px bg-border" />
        <span className="font-bold text-primary">ROTOR</span>
        <span className={cn("tabular-nums", neg(state.rotorHeight))}>{state.rotorHeight}cm</span>
        <Maximize2 className="ml-1 h-3 w-3 text-muted-foreground" />
      </button>
    );
  }

  const card = (m: "blade" | "rotor", children: React.ReactNode) => (
    <div
      className={cn(
        "flex flex-col gap-1.5 rounded-sm border-2 px-2.5 py-2 transition-[border-color,box-shadow]",
        mode === m ? "border-active shadow-glow-active" : "border-transparent",
      )}
    >
      {children}
    </div>
  );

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
      <div className="flex flex-col gap-1 p-1.5">
        {card(
          "blade",
          <>
            <Header icon={BladeIcon} title="Blade" sub="Front" active={mode === "blade"} />
            <div className="flex items-center gap-3">
              <HeightBar value={state.bladeHeight} {...LIMITS.bladeHeight} active={mode === "blade"} />
              <div className="leading-none">
                <div className={cn("text-xl font-bold tabular-nums", neg(state.bladeHeight))}>
                  {state.bladeHeight}<span className="ml-0.5 text-xs font-medium text-muted-foreground">cm</span>
                </div>
                <div className="mt-0.5 text-[10px] text-muted-foreground">Height</div>
              </div>
              <div className="ml-auto flex flex-col items-center leading-none">
                <TiltGauge angle={state.bladeAngle} />
                <span className="text-sm font-bold tabular-nums">{fmtAngle(state.bladeAngle)}</span>
                <span className="mt-0.5 text-[10px] text-muted-foreground">Tilt</span>
              </div>
            </div>
          </>,
        )}
        <div className="mx-2 h-px bg-border" />
        {card(
          "rotor",
          <>
            <Header icon={RotorIcon} title="Rotor" sub="Rear" active={mode === "rotor"} />
            <div className="flex items-center gap-3">
              <HeightBar value={state.rotorHeight} {...LIMITS.rotorHeight} active={mode === "rotor"} />
              <div className="leading-none">
                <div className={cn("text-xl font-bold tabular-nums", neg(state.rotorHeight))}>
                  {state.rotorHeight}<span className="ml-0.5 text-xs font-medium text-muted-foreground">cm</span>
                </div>
                <div className="mt-0.5 text-[10px] text-muted-foreground">Height</div>
              </div>
            </div>
          </>,
        )}
      </div>
    </div>
  );
}
