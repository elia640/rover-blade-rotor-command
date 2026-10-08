import { ChevronDown, ChevronUp, RotateCcw, RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ImplementMode } from "./implements";

interface Props {
  mode: Exclude<ImplementMode, null>;
  onHeight: (dir: 1 | -1) => void;
  onAngle: (dir: 1 | -1) => void;
}

function JogBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex h-9 w-9 items-center justify-center rounded-sm border-2 border-input bg-btn-idle text-foreground transition-[transform,box-shadow] duration-100 hover:-translate-y-px hover:border-active hover:shadow-glow-active active:bg-gradient-active"
    >
      {children}
    </button>
  );
}

/** Flyout next to the right rail with the jog commands of the active implement. */
export function ImplementJog({ mode, onHeight, onAngle }: Props) {
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-lg border border-border bg-panel/90 p-2 shadow-[0_8px_18px_oklch(0_0_0/0.35)]">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-primary">{mode}</span>
      <JogBtn label="Raise" onClick={() => onHeight(1)}>
        <ChevronUp className="h-5 w-5" />
      </JogBtn>
      <span className="text-[9px] uppercase text-text-dim">Height</span>
      <JogBtn label="Lower" onClick={() => onHeight(-1)}>
        <ChevronDown className="h-5 w-5" />
      </JogBtn>
      <div className={cn("mt-1 flex flex-col items-center gap-1.5", mode !== "blade" && "hidden")}>
        <div className="h-px w-8 bg-border" />
        <span className="text-[9px] uppercase text-text-dim">Tilt</span>
        <div className="flex gap-1">
          <JogBtn label="Tilt back" onClick={() => onAngle(-1)}>
            <RotateCcw className="h-4 w-4" />
          </JogBtn>
          <JogBtn label="Tilt forward" onClick={() => onAngle(1)}>
            <RotateCw className="h-4 w-4" />
          </JogBtn>
        </div>
      </div>
    </div>
  );
}
