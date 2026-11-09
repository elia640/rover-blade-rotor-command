import { useEffect, useRef, useState } from "react";
import { Lock, LockOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { BladeIcon, RotorIcon } from "./icons";
import type { ImplementMode } from "./implements";
import { Button } from "@/components/ui/button";
import { ImplementJog } from "./ImplementJog";
import type { BladeCommand } from "./implements";
import { ExpandedPanel } from "./ExpandedPanel";
import { CommandIcon } from "./CommandIcon";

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
  const [expanded, setExpanded] = useState<Exclude<ImplementMode, null> | null>(null);
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clear = () => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
    setPressing(false);
  };

  useEffect(() => () => { clear(); if (clickTimer.current) clearTimeout(clickTimer.current); }, []);

  const onPointerDown = () => {
    longFired.current = false;
    setPressing(true);
    timer.current = window.setTimeout(() => {
      longFired.current = true;
      setPressing(false);
      onLockChange(!locked); // the parent releases the implement (incl. Float Blade) on lock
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
        onClick={(e) => {
          if (e.detail > 1) return;
          if (clickTimer.current) clearTimeout(clickTimer.current);
          clickTimer.current = setTimeout(() => select(m), 300);
        }}
        onDoubleClick={() => {
          if (clickTimer.current) clearTimeout(clickTimer.current);
          clear(); setExpanded(m);
        }}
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
    <ExpandedPanel title={expanded === "rotor" ? "Riper controls" : "Blade controls"} open={expanded !== null} onOpenChange={(open) => { if (!open) setExpanded(null); }}>
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-center gap-6 rounded-sm border border-input bg-header2 p-6">
          {expanded === "rotor" ? <RotorIcon className="size-24" /> : <BladeIcon className="size-24" />}
          <div className="flex flex-col gap-3 text-2xl">
            <strong>{expanded === "rotor" ? "Riper" : "Blade"}</strong>
            <span className={locked ? "text-warning" : "text-success"}>{locked ? <Lock className="mr-3 inline size-7" /> : <LockOpen className="mr-3 inline size-7" />}{locked ? "Locked" : "Unlocked"}</span>
            <span className={mode === expanded ? "text-primary" : "text-muted-foreground"}>{mode === expanded ? "Selected" : "Not selected"}</span>
          </div>
        </div>
        {expanded === "blade" && <div className="grid grid-cols-2 gap-5">
          <div className="flex min-h-48 flex-col items-center justify-center gap-4 rounded-sm border border-input bg-header2 p-5 text-foreground">
            <CommandIcon command={command === "tilt-left" ? "tilt-left" : "tilt-both"} className="size-16" />
            <span className="text-2xl">{command === "tilt-left" ? "Tilt left" : "Tilt both directions"}</span>
          </div>
          <div className={cn("flex min-h-48 flex-col items-center justify-center gap-4 rounded-sm border border-input p-5", command === "float" ? "bg-gradient-active text-foreground" : "bg-header2 text-foreground")}>
            <CommandIcon command="float" className="size-16" /><span className="text-2xl">Float Blade</span><strong className="text-xl">{command === "float" ? "ON" : "OFF"}</strong>
          </div>
        </div>}
      </div>
    </ExpandedPanel>
    </div>
  );
}
