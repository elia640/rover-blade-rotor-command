import type { ReactNode, SVGProps } from "react";
import { History, Layers, MapPinned, Minimize, Search, SlidersVertical } from "lucide-react";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { UI_ZOOM_CLASS } from "@/components/teleop/uiScale";
import { ControlButton } from "./ControlButton";

/** Crossed wrench and screwdriver (reference "tools" button). */
function ToolsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" {...props}>
      {/* screwdriver: tip top-left, handle bottom-right */}
      <path d="M4 4l2.2.8L12.6 11.2" strokeWidth={2} />
      <path d="M14 12.6l5.6 5.6" strokeWidth={4.2} />
      {/* wrench: head top-right, handle bottom-left */}
      <path
        d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.1-3.1a5.4 5.4 0 0 1-7 7l-6.3 6.3a2 2 0 0 1-2.8-2.8l6.3-6.3a5.4 5.4 0 0 1 7-7z"
        fill="currentColor"
        strokeWidth={1.2}
      />
    </svg>
  );
}

/** White tile with a blue "E" (reference blue "E" button). */
function ETileIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" {...props}>
      <rect x="4" y="4" width="16" height="16" rx="2.5" fill="currentColor" />
      <path d="M9.5 8h5M9.5 12h4.2M9.5 16h5M9.5 8v8" stroke="var(--active-deep)" strokeWidth={2.2} strokeLinecap="round" fill="none" />
    </svg>
  );
}

/** Map compass: ringed dial with a blue north needle and white south needle. */
function MapCompass() {
  return (
    <svg viewBox="0 0 64 64" className="size-[62px] drop-shadow-[0_2px_4px_oklch(0_0_0/0.5)]" aria-hidden>
      <circle cx="32" cy="32" r="29" fill="oklch(0.18 0 0 / 35%)" stroke="var(--foreground)" strokeOpacity="0.85" strokeWidth="2.5" />
      <circle cx="32" cy="32" r="17" fill="color-mix(in oklab, var(--primary) 45%, transparent)" />
      {[0, 90, 180, 270].map((a) => (
        <line key={a} x1="32" y1="5.5" x2="32" y2="9" stroke="var(--foreground)" strokeOpacity="0.7" strokeWidth="1.5" transform={`rotate(${a} 32 32)`} />
      ))}
      <path d="M32 13 L37 32 L27 32 Z" fill="var(--active)" />
      <path d="M32 51 L37 32 L27 32 Z" fill="var(--foreground)" />
    </svg>
  );
}

function Tip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="top" className={UI_ZOOM_CLASS}>{label}</TooltipContent>
    </Tooltip>
  );
}

/**
 * Bottom-right map controls copied from the operator reference. `leading` (the Force Positions
 * control) stays first in the row. The buttons are visual placeholders until their tools exist.
 */
export function MapControls({ leading }: { leading: ReactNode }) {
  return (
    <div className="pointer-events-none absolute bottom-10 right-4 z-[300] flex items-end gap-3.5 [&_button]:pointer-events-auto">
      <nav aria-label="Map controls" className="flex items-end gap-3.5">
        {leading}
        <Tip label="Filters">
          <ControlButton aria-label="Filters">
            <SlidersVertical className="size-5" strokeWidth={2.2} />
          </ControlButton>
        </Tip>
        <Tip label="History">
          <ControlButton aria-label="History" submenu>
            <History className="size-6" strokeWidth={2.2} />
          </ControlButton>
        </Tip>
        <Tip label="Tools">
          <ControlButton aria-label="Tools" submenu>
            <ToolsIcon className="size-6" />
          </ControlButton>
        </Tip>
        <Tip label="E">
          <ControlButton aria-label="E" selected submenu>
            <ETileIcon className="size-6" />
          </ControlButton>
        </Tip>
        <Tip label="Layers">
          <ControlButton aria-label="Layers" selected submenu>
            <Layers className="size-6" strokeWidth={2.4} />
          </ControlButton>
        </Tip>
        <Tip label="Map">
          <ControlButton aria-label="Map">
            <MapPinned className="size-6" strokeWidth={2} />
          </ControlButton>
        </Tip>
      </nav>

      {/* Right column: views 1–5, search (compass to its left) and the large collapse button */}
      <div className="flex flex-col items-center gap-3.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <Tip key={n} label={`View ${n}`}>
            <ControlButton aria-label={`View ${n}`} className="text-xl font-medium text-foreground/60">
              {n}
            </ControlButton>
          </Tip>
        ))}
        <div className="relative">
          <div className="absolute right-full top-1/2 mr-3 -translate-y-1/2" role="img" aria-label="Compass, north up">
            <MapCompass />
          </div>
          <Tip label="Search">
            <ControlButton aria-label="Search">
              <Search className="size-6" strokeWidth={2.4} />
            </ControlButton>
          </Tip>
        </div>
        <Tip label="Collapse">
          <ControlButton aria-label="Collapse" primary>
            <Minimize className="size-8" strokeWidth={3.2} />
          </ControlButton>
        </Tip>
      </div>
    </div>
  );
}
