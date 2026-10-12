import { useEffect, useRef, useState } from "react";
import { Lock, LockOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { BladeIcon, RotorIcon } from "./icons";
import type { ImplementMode, ImplementState } from "./implements";
import { bladeTiltBelow, bladeHeightBelow } from "./implements";

const LONG_PRESS_MS = 800;

interface Props {
  mode: ImplementMode;
  locked: boolean;
  onModeChange: (m: ImplementMode) => void;
  onLockChange: (locked: boolean) => void;
  state: ImplementState;
  bladeFloat: boolean;
}

/**
 * Right-rail toggle: Blade / Rotor (mutually exclusive).
 * Long-press anywhere on the control locks / unlocks it.
 */
export function ImplementControl({ mode, locked, onModeChange, onLockChange, state, bladeFloat }: Props) {
  const [pressing, setPressing] = useState(false);
  const [deniedFlash, setDeniedFlash] = useState(false);
  const timer = useRef<number | null>(null);
  const longFired = useRef(false);

  const clear = () => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
    setPressing(false);
  };

  useEffect(() => clear, []);

  const onPointerDown = () => {
    longFired.current = false;
    setPressing(true);
    timer.current = window.setTimeout(() => {
      longFired.current = true;
      setPressing(false);
      onLockChange(!locked);
      if (!locked) onModeChange(null); // locking releases any active implement
      navigator.vibrate?.(40);
    }, LONG_PRESS_MS);
  };

  const select = (m: Exclude<ImplementMode, null>) => {
    if (longFired.current) return;
    if (locked) {
      setDeniedFlash(true);
      window.setTimeout(() => setDeniedFlash(false), 600);
      return;
    }
    onModeChange(mode === m ? null : m);
  };

  const btn = (m: Exclude<ImplementMode, null>, Icon: typeof BladeIcon, label: string, readout: React.ReactNode) => {
    const active = mode === m;
    return (
      <button
        type="button"
        aria-pressed={active}
        aria-label={`${label} control`}
        onClick={() => select(m)}
        className={cn(
          "relative flex w-full py-1 flex-col items-center justify-center gap-0.5 rounded-sm text-[9px] font-semibold uppercase tracking-wide transition-[transform,box-shadow,opacity] duration-100",
          active ? "bg-gradient-active text-foreground shadow-glow-active" : "text-muted-foreground hover:bg-accent",
          locked && "opacity-45",
        )}
      >
        <Icon className="h-5 w-5" />
        {label}
        <span className="flex flex-col items-center text-[9px] font-medium normal-case leading-tight tracking-normal tabular-nums opacity-80">{readout}</span>
      </button>
    );
  };

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerUp={clear}
      onPointerLeave={clear}
      onPointerCancel={clear}
      onContextMenu={(e) => e.preventDefault()}
      className={cn(
        "relative flex w-full select-none flex-col items-stretch gap-1 overflow-hidden rounded-sm border-2 bg-btn-idle p-1 touch-none",
        locked ? "border-input" : "border-active",
        deniedFlash && "border-warning shadow-glow-warning",
      )}
      title={locked ? "Long-press to unlock" : "Long-press to lock"}
    >
      {pressing && <span className="pointer-events-none absolute inset-0 animate-lock-fill bg-active/30" />}
      <div className={cn("relative flex h-5 items-center justify-center", locked ? "text-warning" : "text-success")}>
        {locked ? <Lock className="h-3.5 w-3.5" /> : <LockOpen className="h-3.5 w-3.5" />}
      </div>
      {btn("blade", BladeIcon, "Blade", <><span className={bladeHeightBelow(state) ? "text-destructive" : undefined}>{state.bladeHeight}cm</span><span className={bladeTiltBelow(state) ? "text-destructive" : undefined}>{state.bladeAngle > 0 ? "+" : ""}{state.bladeAngle}°</span>{bladeFloat && <span className="mt-0.5 rounded-sm bg-success/25 px-1 text-[8px] font-bold uppercase text-success">Float</span>}</>)}
      <div className="mx-1 h-px bg-border" />
      {btn("rotor", RotorIcon, "Rotor", <><span className={state.rotorHeight < 0 ? "text-destructive" : undefined}>{state.rotorHeight}cm</span><span>{state.rotorAngle > 0 ? "+" : ""}{state.rotorAngle}°</span></>)}
    </div>
  );
}
