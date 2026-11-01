import { Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { HeadlightIcon } from "./icons";
import { UI_ZOOM_CLASS } from "./uiScale";

/** Two-gears trigger that drops a narrow column with the tappable road-lights switch. */
export function LightsMenu({ roadLights, onRoadLightsChange }: { roadLights: boolean; onRoadLightsChange: (on: boolean) => void }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" aria-label="Vehicle lights" title="Vehicle lights"
          className="relative flex size-11 touch-manipulation items-center justify-center rounded-sm text-foreground hover:bg-accent data-[state=open]:bg-accent">
          <span aria-hidden="true" className="relative block size-7">
            <Settings className="absolute right-0 top-0 size-[17px]" strokeWidth={2.2} />
            <Settings className="absolute bottom-0 left-0 size-[15px]" strokeWidth={2.2} />
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent side="bottom" align="center" sideOffset={6} collisionPadding={8} onOpenAutoFocus={(e) => e.preventDefault()}
        aria-label="Vehicle lights" className={`${UI_ZOOM_CLASS} flex w-[74px] flex-col rounded-sm border-input bg-panel p-1 text-foreground`}>
        <button type="button" aria-pressed={roadLights} aria-label={`Road lights ${roadLights ? "on" : "off"}`} title="Road lights"
          onClick={() => onRoadLightsChange(!roadLights)}
          className={cn("flex min-h-16 touch-manipulation flex-col items-center justify-center gap-0.5 rounded-sm px-0.5 py-1.5 text-center",
            roadLights ? "bg-gradient-active text-foreground shadow-glow-active" : "text-muted-foreground hover:bg-accent")}>
          <HeadlightIcon className="size-7" />
          <span className="text-[10px] leading-tight">Road lights</span>
          <span className="text-[10px] font-bold leading-tight">{roadLights ? "ON" : "OFF"}</span>
        </button>
      </PopoverContent>
    </Popover>
  );
}
