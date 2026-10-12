import { ChevronDown, ChevronUp, RotateCcw, RotateCw, Waves } from "lucide-react";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import type { ImplementMode, ImplementState } from "./implements";
import { bladeTiltBelow, bladeHeightBelow } from "./implements";

interface Props {
  mode: Exclude<ImplementMode, null>;
  state: ImplementState;
  bladeFloat: boolean;
  onToggleFloat: () => void;
  onHeight: (dir: 1 | -1) => void;
  onAngle: (dir: 1 | -1) => void;
}

function JogBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  // Press = one step; hold = fast repeat after a short delay.
  const fn = useRef(onClick);
  fn.current = onClick;
  const timers = useRef<{ d?: number; i?: number }>({});
  const stop = () => {
    clearTimeout(timers.current.d);
    clearInterval(timers.current.i);
  };
  useEffect(() => stop, []);
  const start = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    stop();
    fn.current();
    timers.current.d = window.setTimeout(() => {
      timers.current.i = window.setInterval(() => fn.current(), 70);
    }, 400);
  };
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onClick={(e) => { if (e.detail === 0) onClick(); }}
      className="flex h-9 w-9 items-center justify-center rounded-sm border-2 border-input bg-btn-idle text-foreground transition-[transform,box-shadow] duration-100 hover:-translate-y-px hover:border-active hover:shadow-glow-active active:bg-gradient-active"
    >
      {children}
    </button>
  );
}

function Readout({ value, unit, label, danger }: { value: string | number; unit: string; label: string; danger?: boolean }) {
  return (
    <div className="flex flex-col items-center leading-none">
      <span className={cn("text-sm font-bold tabular-nums", danger ? "text-destructive" : "text-foreground")}>
        {value}
        <span className="text-[9px] font-medium text-muted-foreground">{unit}</span>
      </span>
      <span className="mt-0.5 text-[9px] uppercase text-text-dim">{label}</span>
    </div>
  );
}

/** Flyout next to the right rail with the jog commands of the active implement. */
export function ImplementJog({ mode, state, bladeFloat, onToggleFloat, onHeight, onAngle }: Props) {
  const height = mode === "blade" ? state.bladeHeight : state.rotorHeight;
  const angle = state.bladeAngle;
  return (
    <div className="flex w-[92px] flex-col items-center gap-1.5 rounded-lg border border-border bg-panel/90 p-2 shadow-[0_8px_18px_oklch(0_0_0/0.35)]">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-primary">{mode}</span>
      <JogBtn label="Raise" onClick={() => onHeight(1)}>
        <ChevronUp className="h-5 w-5" />
      </JogBtn>
      <Readout value={height} unit="cm" label="Height" danger={mode === "blade" ? bladeHeightBelow(state) : height < 0} />
      <JogBtn label="Lower" onClick={() => onHeight(-1)}>
        <ChevronDown className="h-5 w-5" />
      </JogBtn>

      {mode === "rotor" && (
        <>
          <div className="mt-1 h-px w-12 bg-border" />
          <Readout value={`${state.rotorAngle > 0 ? "+" : ""}${state.rotorAngle}`} unit="°" label="Angle" />
          <div className="flex gap-1">
            <JogBtn label="Rotor tilt left (left cylinder extends)" onClick={() => onAngle(-1)}>
              <RotateCcw className="h-4 w-4" />
            </JogBtn>
            <JogBtn label="Rotor tilt right (right cylinder extends)" onClick={() => onAngle(1)}>
              <RotateCw className="h-4 w-4" />
            </JogBtn>
          </div>
        </>
      )}
      {mode === "blade" && (
        <>
          <div className="mt-1 h-px w-12 bg-border" />
          <Readout value={`${angle > 0 ? "+" : ""}${angle}`} unit="°" label="Tilt" danger={bladeTiltBelow(state)} />
          <div className="flex gap-1">
            <JogBtn label="Tilt left (left edge down)" onClick={() => onAngle(-1)}>
              <RotateCcw className="h-4 w-4" />
            </JogBtn>
            <JogBtn label="Tilt right (right edge down)" onClick={() => onAngle(1)}>
              <RotateCw className="h-4 w-4" />
            </JogBtn>
          </div>
          <div className="mt-1 h-px w-12 bg-border" />
          <button
            type="button"
            aria-pressed={bladeFloat}
            aria-label="Floating blade"
            onClick={onToggleFloat}
            className={cn(
              "flex w-full flex-col items-center gap-0.5 rounded-sm border-2 py-1 text-[9px] font-bold uppercase transition-[box-shadow,border-color] duration-100",
              bladeFloat ? "border-success bg-success/20 text-success" : "border-input bg-btn-idle text-muted-foreground hover:border-active",
            )}
          >
            <Waves className="h-4 w-4" />
            Float Blade
            <span className="text-[8px] font-medium">{bladeFloat ? "ON" : "OFF"}</span>
          </button>
        </>
      )}
    </div>
  );
}
