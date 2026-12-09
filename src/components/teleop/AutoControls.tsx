import { useState, type ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ObstacleIcon } from "./ObstacleIcon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { UI_ZOOM_CLASS } from "./uiScale";
import { AUTO_LIMITS, GEARS, OBSTACLE_POLICIES, setAutoValue, stepAutoValue, type AutoSettings } from "./autoDrive";

interface Props {
  settings: AutoSettings;
  onChange: (next: AutoSettings) => void;
  panel?: boolean;
  showPresets?: boolean;
}

/** Rail tile: small caption over the current value; tapping opens its flyout to the left. */
export function Flyout({ caption, value, spoken, title, children, wide }: { caption: string; value: ReactNode; spoken: string; title: string; children: ReactNode; wide?: boolean }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" type="button" aria-label={`${title}: ${spoken}`}
          className="flex h-12 short:h-11 w-full touch-manipulation flex-col items-center justify-center gap-0.5 rounded-sm px-0.5 py-1 text-muted-foreground hover:bg-accent data-[state=open]:bg-gradient-active data-[state=open]:text-foreground data-[state=open]:shadow-glow-active">
          <span className="text-[8px] font-semibold uppercase tracking-wide">{caption}</span>
          <span className="text-xs font-bold leading-none text-foreground tabular-nums">{value}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent side="left" align="center" sideOffset={8} collisionPadding={8} onOpenAutoFocus={(e) => e.preventDefault()}
        data-implement-ui aria-label={title}
        className={cn(UI_ZOOM_CLASS, "flex flex-col gap-2 rounded-sm border-input bg-panel p-2 text-xs text-foreground", wide ? "w-[260px]" : "w-auto")}>
        <div className="font-semibold uppercase tracking-wide text-primary">{title}</div>
        {children}
      </PopoverContent>
    </Popover>
  );
}

function SliderBody({ field, value, unit, onValue }: { field: "speed" | "corridor"; value: number; unit: string; onValue: (v: number) => void }) {
  const { min, max, step } = AUTO_LIMITS[field];
  const label = field === "speed" ? "Speed" : "Corridor width";
  return (
    <>
      <div className="text-center text-2xl font-bold tabular-nums">{value}<span className="ml-1 text-sm font-normal text-muted-foreground">{unit}</span></div>
      <div className="flex items-center gap-2">
        <button type="button" aria-label={`Decrease ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onValue(stepAutoValue(field, value, -1))}
          className="flex size-11 shrink-0 items-center justify-center rounded-sm border border-input hover:bg-accent disabled:opacity-40"><Minus className="size-5" /></button>
        <input aria-label={label} type="range" min={min} max={max} step={step} value={value}
          onChange={(e) => onValue(setAutoValue(field, Number(e.target.value)))} className="h-11 w-full touch-pan-y accent-active" />
        <button type="button" aria-label={`Increase ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onValue(stepAutoValue(field, value, 1))}
          className="flex size-11 shrink-0 items-center justify-center rounded-sm border border-input hover:bg-accent disabled:opacity-40"><Plus className="size-5" /></button>
      </div>
      <div className="flex justify-between px-[52px] text-[10px] text-muted-foreground tabular-nums"><span>{min}</span><span>{max} {unit}</span></div>
    </>
  );
}

const choiceBtn = (on: boolean) => cn(
  "flex h-11 items-center justify-center rounded-sm border px-3 font-bold touch-manipulation",
  on ? "border-active bg-gradient-active text-foreground shadow-glow-active" : "border-input text-muted-foreground hover:bg-accent",
);

/** Replaces the Blade/Riper control while AUTO drive is selected: speed, gear, corridor width, obstacle policy. */
export function AutoControls({ settings, onChange, panel = false, showPresets = true }: Props) {
  const [preset, setPreset] = useState<1 | 2 | 3 | null>(null);
  const set = <K extends keyof AutoSettings>(key: K, value: AutoSettings[K]) => onChange({ ...settings, [key]: value });
  const obstacle = OBSTACLE_POLICIES.find((o) => o.value === settings.obstacles);
  if (!obstacle) return null;
  return (
    <div aria-label="Auto drive settings" role="group" className={cn("w-full gap-0.5 rounded-sm border-2 border-active bg-btn-idle p-1", panel ? "grid grid-cols-2 [&>div.h-px]:hidden" : "flex flex-col")}>
      <Flyout caption="Speed" value={`${settings.speed}`} spoken={`${settings.speed} km/h`} title="Speed (km/h)" wide>
        <SliderBody field="speed" value={settings.speed} unit="km/h" onValue={(v) => set("speed", v)} />
      </Flyout>
      <div className="mx-1 h-px bg-border" />
      <Flyout caption="Gear" value={`${settings.gear}`} spoken={`${settings.gear}`} title="Gear">
        <div className="flex gap-1">
          {GEARS.map((g) => <button key={g} type="button" aria-pressed={settings.gear === g} aria-label={`Gear ${g}`} onClick={() => set("gear", g)} className={cn(choiceBtn(settings.gear === g), "w-11 text-base")}>{g}</button>)}
        </div>
      </Flyout>
      <div className="mx-1 h-px bg-border" />
      <Flyout caption="Corridor" value={`${settings.corridor}m`} spoken={`${settings.corridor} m`} title="Corridor width (m)" wide>
        <SliderBody field="corridor" value={settings.corridor} unit="m" onValue={(v) => set("corridor", v)} />
      </Flyout>
      <div className="mx-1 h-px bg-border" />
      <Flyout caption="Obstacles" value={<ObstacleIcon policy={settings.obstacles} className="!h-7 short:!h-6 !w-11" />} spoken={obstacle.label} title="Obstacle attitude">
        <div className="flex gap-2">
          {(["determined", "moderate", "cautious"] as const).map((policy) => {
            const option = OBSTACLE_POLICIES.find((o) => o.value === policy);
            return <Button key={policy} variant="ghost" type="button" title={option?.label} aria-label={option?.label} aria-pressed={settings.obstacles === policy}
              onClick={() => set("obstacles", policy)} className={cn(choiceBtn(settings.obstacles === policy), "h-[84px] w-[100px] shrink-0 p-1 text-foreground [&_svg]:!h-[72px] [&_svg]:!w-[96px]")}>
              <ObstacleIcon policy={policy} />
            </Button>;
          })}
        </div>
      </Flyout>
      {!panel && showPresets && <div className="mx-1 h-px bg-border" />}
      {!panel && showPresets && ([1, 2, 3] as const).map((n) => (
        <Button key={n} variant="ghost" type="button" aria-label={`Auto control ${n}`} aria-pressed={preset === n} onClick={() => setPreset((p) => (p === n ? null : n))}
          className={cn("h-12 short:h-11 w-full rounded-sm text-lg font-bold touch-manipulation", preset === n ? "bg-gradient-active text-foreground shadow-glow-active" : "text-muted-foreground hover:bg-accent")}>{n}</Button>
      ))}
    </div>
  );
}
