import { Lightbulb, LightbulbOff } from "lucide-react";
import { useState, type ComponentType, type SVGProps } from "react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CylinderLightIcon, HeadlightIcon, QuietModeIcon, RearLightIcon, RiperLightIcon } from "./icons";
import { QuietLock } from "./QuietLock";
import { UI_ZOOM_CLASS } from "./uiScale";
import { LIGHTS, lightsOnCount, type LightKey, type LightsState } from "./vehicleSignals";
import { ExpandedPanel } from "./ExpandedPanel";
import { Button } from "@/components/ui/button";

const LIGHT_ICON: Record<LightKey, ComponentType<SVGProps<SVGSVGElement>>> = {
  front: HeadlightIcon,
  frontCylinders: CylinderLightIcon,
  rear: RearLightIcon,
  riper: RiperLightIcon,
};

/** Lights trigger that drops a column with all-on / all-off and one switch per vehicle light. Locked in quiet mode. */
export function LightsMenu({ lights, quiet, onToggle, onAll }: {
  lights: LightsState; quiet: boolean; onToggle: (key: LightKey) => void; onAll: (on: boolean) => void;
}) {
  const count = lightsOnCount(lights);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  return (
    <><Popover open={open && !quiet && !expanded} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" type="button" aria-label="Vehicle lights"
          onDoubleClick={() => { setOpen(false); setExpanded(true); }}
          title={quiet ? "Vehicle lights — blocked, quiet mode on" : "Vehicle lights"}
          className={cn("relative flex size-11 touch-manipulation items-center justify-center rounded-sm p-0 hover:bg-accent data-[state=open]:bg-accent disabled:opacity-45 [&_svg]:size-7",
            count ? "text-primary" : "text-foreground")}>
          <HeadlightIcon className="size-7" />
          {count > 0 && <span className="absolute right-0.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">{count}</span>}
          {quiet && <QuietLock />}
        </Button>
      </PopoverTrigger>
      <PopoverContent side="bottom" align="center" sideOffset={6} collisionPadding={8} onOpenAutoFocus={(e) => e.preventDefault()}
        aria-label="Vehicle lights" className={`${UI_ZOOM_CLASS} flex w-[112px] flex-col gap-1 rounded-sm border-input bg-panel p-1 text-foreground`}>
        <div className="grid grid-cols-2 gap-1 border-b border-border pb-1">
          <button type="button" onClick={() => onAll(true)} aria-label="All lights on" title="All lights on"
            className={cn("flex min-h-14 touch-manipulation flex-col items-center justify-center gap-0.5 rounded-sm border border-input text-[10px] font-bold leading-tight hover:bg-accent",
              count === LIGHTS.length ? "text-primary" : "text-foreground")}>
            <Lightbulb className="size-5" />All on
          </button>
          <button type="button" onClick={() => onAll(false)} aria-label="All lights off" title="All lights off"
            className={cn("flex min-h-14 touch-manipulation flex-col items-center justify-center gap-0.5 rounded-sm border border-input text-[10px] font-bold leading-tight hover:bg-accent",
              count === 0 ? "text-primary" : "text-foreground")}>
            <LightbulbOff className="size-5" />All off
          </button>
        </div>
        {LIGHTS.map(({ key, label }) => {
          const Icon = LIGHT_ICON[key];
          const on = lights[key];
          return (
            <button key={key} type="button" aria-pressed={on} aria-label={`${label} ${on ? "on" : "off"}`} title={label} onClick={() => onToggle(key)}
              className={cn("flex min-h-16 touch-manipulation flex-col items-center justify-center gap-0.5 rounded-sm px-0.5 py-1 text-center",
                on ? "bg-gradient-active text-foreground shadow-glow-active" : "text-muted-foreground hover:bg-accent")}>
              <Icon className="size-7" />
              <span className="text-[10px] leading-tight">{label}</span>
              <span className="text-[10px] font-bold leading-tight">{on ? "ON" : "OFF"}</span>
            </button>
          );
        })}
      </PopoverContent>
    </Popover>
    <ExpandedPanel title="Vehicle lights" open={expanded} onOpenChange={setExpanded}>
      <div className="mb-5 flex items-center gap-4">
        <Button variant="outline" disabled={quiet} onClick={() => onAll(true)} className="h-12 text-lg"><Lightbulb />All on</Button>
        <Button variant="outline" disabled={quiet} onClick={() => onAll(false)} className="h-12 text-lg"><LightbulbOff />All off</Button>
        {quiet && <span className="text-lg text-warning">Quiet mode</span>}
      </div>
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
        {LIGHTS.map(({ key, label }) => {
          const Icon = LIGHT_ICON[key];
          return <Button key={key} variant="ghost" disabled={quiet} aria-label={`${label} ${lights[key] ? "on" : "off"}`} aria-pressed={lights[key]} onClick={() => onToggle(key)}
            className={cn("h-auto min-h-56 flex-col gap-4 whitespace-normal rounded-sm border border-input p-4 text-center [&_svg]:size-16", lights[key] ? "bg-gradient-active text-foreground" : "bg-header2 text-foreground")}>
            <Icon /><span className="text-xl">{label}</span><strong className="text-2xl">{lights[key] ? "ON" : "OFF"}</strong>
          </Button>;
        })}
      </div>
    </ExpandedPanel></>
  );
}

/** Quiet mode (as in NADAV&IZHAKI): tap opens an ON / OFF choice; white when off, orange when on. ON turns off and blocks horn, lights and vehicle PA. */
export function QuietButton({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" aria-pressed={on} aria-label="Quiet mode"
          title={on ? "Quiet mode on — horn, lights and vehicle PA blocked" : "Quiet mode off"}
          className={cn("flex size-11 touch-manipulation items-center justify-center rounded-sm hover:bg-accent data-[state=open]:ring-1 data-[state=open]:ring-input", on ? "bg-warning/20 text-warning" : "text-foreground")}>
          <QuietModeIcon className="size-7" />
        </button>
      </PopoverTrigger>
      <PopoverContent side="bottom" align="center" sideOffset={6} collisionPadding={8} onOpenAutoFocus={(e) => e.preventDefault()}
        aria-label="Quiet mode" className={`${UI_ZOOM_CLASS} flex w-[150px] flex-col gap-1 rounded-sm border-input bg-panel p-1.5 text-foreground`}>
        <div className="flex items-center justify-between px-0.5 text-xs">
          <span className="font-bold">Quiet mode</span>
          <span className={on ? "font-bold text-warning" : "text-muted-foreground"}>{on ? "Active" : "Off"}</span>
        </div>
        <div role="radiogroup" aria-label="Quiet mode on or off" className="grid grid-cols-2 gap-1">
          {([true, false] as const).map((v) => (
            <button key={String(v)} type="button" role="radio" aria-checked={on === v} onClick={() => { onChange(v); setOpen(false); }}
              className={cn("flex h-11 touch-manipulation items-center justify-center rounded-sm border text-sm font-bold",
                on === v ? (v ? "border-warning bg-warning/20 text-warning" : "border-active bg-gradient-active text-foreground shadow-glow-active") : "border-input text-muted-foreground hover:bg-accent")}>
              {v ? "ON" : "OFF"}
            </button>
          ))}
        </div>
        <p className="px-0.5 text-[10px] leading-tight text-muted-foreground">Turns off horn, lights and vehicle PA</p>
      </PopoverContent>
    </Popover>
  );
}
