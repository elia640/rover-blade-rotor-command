import { useEffect, useRef, useState } from "react";
import { Lock, LockOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { BladeIcon, RotorIcon } from "./icons";
import type { ImplementMode } from "./implements";
import { Button } from "@/components/ui/button";
import { ImplementJog } from "./ImplementJog";
import type { BladeCommand } from "./implements";

const LONG_PRESS_MS = 800;

interface Props {
  mode: ImplementMode;
  locked: boolean;
  onModeChange: (m: ImplementMode) => void;
  onLockChange: (locked: boolean) => void;
  command: BladeCommand;
  onCommand: (command: "float" | "tilt") => void;
}

/**
 * Right-rail toggle: Blade / Riper (mutually exclusive).
 * Long-press anywhere on the control locks / unlocks it.
 */
export function ImplementControl({ mode, locked, onModeChange, onLockChange, command, onCommand }: Props) {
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

  const btn = (m: Exclude<ImplementMode, null>, Icon: typeof BladeIcon, label: string) => {
    const active = mode === m;
    return (
      <Button variant="ghost"
        type="button"
        aria-pressed={active}
        aria-label={`${label} control`}
        onClick={() => select(m)}
        className={cn(
          "relative flex h-auto min-h-12 short:min-h-11 w-full px-0 py-1 flex-col items-center justify-center gap-0.5 rounded-sm text-[9px] font-semibold uppercase tracking-wide transition-[transform,box-shadow,opacity] duration-100",
          active ? "bg-gradient-active text-foreground shadow-glow-active" : "text-muted-foreground hover:bg-accent",
          locked && "opacity-45",
        )}
      >
        <Icon className="h-5 w-5" />
        {label}
      </Button>
    );
  };

  return (
    <div className="w-full">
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
      {btn("rotor", RotorIcon, "Riper")}
      <div className="mx-1 h-px bg-border" />
      {btn("blade", BladeIcon, "Blade")}
      {mode === "blade" && !locked && <ImplementJog command={command} onCommand={onCommand} />}
    </div>
    </div>
  );
}
