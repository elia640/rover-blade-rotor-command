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

function HeightBar({ value, min, max, active }: { value: number; min: number; max: number; active: boolean }) {
  const pct = ((value - min) / (max - min)) * 100;
  const zero = ((0 - min) / (max - min)) * 100;
  return (
    <div className="relative h-16 w-2 rounded-sm bg-muted">
      <div className="absolute inset-x-[-3px] h-px bg-muted-foreground" style={{ bottom: `${zero}%` }} />
      <div
        className={cn("absolute inset-x-0 bottom-0 rounded-sm transition-[height] duration-200", active ? "bg-active" : "bg-primary/60")}
        style={{ height: `${pct}%` }}
      />
    </div>
  );
}

function Value({ v, unit, label }: { v: number; unit: string; label: string }) {
  return (
    <div className="leading-none">
      <div className="text-xl font-bold tabular-nums text-foreground">
        {v > 0 && unit === "°" ? "+" : ""}
        {v}
        <span className="ml-0.5 text-xs font-medium text-muted-foreground">{unit}</span>
      </div>
      <div className="mt-0.5 text-[10px] text-muted-foreground">{label}</div>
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
        <BladeIcon className={cn("h-4 w-4", mode === "blade" ? "text-active" : "text-primary")} />
        <span className="tabular-nums">{state.bladeHeight}cm</span>
        <span className="tabular-nums text-muted-foreground">{state.bladeAngle}°</span>
        <span className="h-3 w-px bg-border" />
        <RotorIcon className={cn("h-4 w-4", mode === "rotor" ? "text-active" : "text-primary")} />
        <span className="tabular-nums">{state.rotorHeight}cm</span>
        <Maximize2 className="ml-1 h-3 w-3 text-muted-foreground" />
      </button>
    );
  }

  const card = (m: "blade" | "rotor", children: React.ReactNode) => (
    <div
      className={cn(
        "flex items-center gap-3 rounded-sm border-2 px-2.5 py-2 transition-[border-color,box-shadow]",
        mode === m ? "border-active shadow-glow-active" : "border-transparent",
      )}
    >
      {children}
    </div>
  );

  return (
    <div className="w-[230px] rounded-lg border border-border bg-hud text-foreground backdrop-blur-sm">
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
            <BladeIcon className="h-6 w-6 shrink-0 text-primary" />
            <HeightBar value={state.bladeHeight} {...LIMITS.bladeHeight} active={mode === "blade"} />
            <Value v={state.bladeHeight} unit="cm" label="Height" />
            <div className="ml-auto flex flex-col items-center">
              <svg viewBox="0 0 40 40" className="h-10 w-10">
                <line x1="4" y1="34" x2="36" y2="34" className="stroke-muted-foreground" strokeWidth="1" strokeDasharray="2 2" />
                <g style={{ transform: `rotate(${state.bladeAngle}deg)`, transformOrigin: "20px 34px", transition: "transform 200ms" }}>
                  <path d="M20 34 Q 13 20 20 6" fill="none" className="stroke-primary" strokeWidth="3" strokeLinecap="round" />
                </g>
              </svg>
              <span className="text-xs font-bold tabular-nums">
                {state.bladeAngle > 0 ? "+" : ""}
                {state.bladeAngle}°
              </span>
            </div>
          </>,
        )}
        {card(
          "rotor",
          <>
            <RotorIcon className="h-6 w-6 shrink-0 text-primary" />
            <HeightBar value={state.rotorHeight} {...LIMITS.rotorHeight} active={mode === "rotor"} />
            <Value v={state.rotorHeight} unit="cm" label="Height" />
          </>,
        )}
      </div>
    </div>
  );
}
