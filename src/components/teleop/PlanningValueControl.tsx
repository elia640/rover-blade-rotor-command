import { Minus, Plus } from "lucide-react";

/** Touch-sized numeric editor matching the AUTO slider controls. */
export function PlanningValueControl({ label, value, min, max, unit, onChange, wrap = false, disabled = false, step = 1, buttonsOnly = false }: {
  label: string; value: number; min: number; max: number; unit: string;
  onChange: (value: number) => void; wrap?: boolean; disabled?: boolean; step?: number; buttonsOnly?: boolean;
}) {
  return <div role="group" aria-label={`${label} control`} aria-disabled={disabled || undefined} className={`space-y-2 ${disabled ? "opacity-50 grayscale" : ""}`}>
    <div className="flex items-center justify-between gap-2 text-sm"><span>{label}</span>{!buttonsOnly && <span className="text-xl font-bold tabular-nums">{value}<span className="ml-1 text-sm font-normal text-muted-foreground">{unit}</span></span>}</div>
    <div className="flex items-center gap-2">
      <button type="button" aria-label={`Decrease ${label.toLowerCase()}`} disabled={disabled || (!wrap && value <= min)} onClick={() => onChange(wrap && value <= min ? max : Math.max(min, value - step))} className="flex size-11 shrink-0 touch-manipulation items-center justify-center rounded-sm border border-input hover:bg-accent disabled:opacity-40"><Minus className="size-5" /></button>
      {buttonsOnly ? <output aria-label={label} className="flex h-11 min-w-0 flex-1 items-center justify-center rounded-sm border border-input bg-panel text-xl font-bold tabular-nums">{value}<span className="ml-1 text-sm font-normal text-muted-foreground">{unit}</span></output> : <input type="range" aria-label={label} min={min} max={max} step={step} value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} className="h-11 min-w-0 w-full touch-pan-y accent-active" />}
      <button type="button" aria-label={`Increase ${label.toLowerCase()}`} disabled={disabled || (buttonsOnly && !wrap && value >= max)} onClick={() => onChange(wrap && value >= max ? min : buttonsOnly ? Math.min(max, value + step) : value + step)} className="flex size-11 shrink-0 touch-manipulation items-center justify-center rounded-sm border border-input hover:bg-accent disabled:opacity-40"><Plus className="size-5" /></button>
    </div>
    {!buttonsOnly && <div className="flex justify-between px-[52px] text-[10px] tabular-nums text-muted-foreground"><span>{min}</span><span>{max} {unit}</span></div>}
  </div>;
}