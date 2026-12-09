import type { ClearingTask } from "@/lib/planning";
import { AutoControls } from "./AutoControls";
import { DEFAULT_AUTO, type AutoSettings } from "./autoDrive";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { UI_ZOOM_CLASS } from "./uiScale";

type Props = { task: ClearingTask; tasks: ClearingTask[]; onSelect: (id: string) => void; onChange: (change: { auto?: AutoSettings; bladeHeight?: number }) => void; compact?: boolean };
export function TaskBehavior({ task, tasks, onSelect, onChange, compact = false }: Props) {
  const height = <label className="flex flex-col gap-2 text-sm"><span className="flex justify-between gap-3"><span>Blade height</span><b>{task.bladeHeight} cm</b></span><input aria-label="Task blade height" type="range" min={-40} max={-10} step={1} value={task.bladeHeight} onChange={(e) => onChange({ bladeHeight: Number(e.target.value) })} className="h-11 w-full touch-manipulation accent-info" /></label>;
  if (compact) return <Popover><PopoverTrigger asChild><button type="button" aria-label={`Task blade height: ${task.bladeHeight} cm`} className="flex h-12 w-full flex-col items-center justify-center rounded-sm border-2 border-active bg-btn-idle text-xs"><span>Blade</span><b>{task.bladeHeight}</b></button></PopoverTrigger><PopoverContent side="left" data-implement-ui className={`${UI_ZOOM_CLASS} w-64 border-input bg-panel p-3 text-foreground`}>{height}</PopoverContent></Popover>;
  return <section aria-label="Active task behaviors" className="rounded-sm border border-info bg-panel/95 p-3 shadow-lg">
    <label className="flex flex-col gap-1 text-xs text-info">Active task<select aria-label="Active task" value={task.id} onChange={(e) => onSelect(e.target.value)} className="h-11 w-full rounded-sm border border-input bg-panel px-2 text-sm text-foreground">{tasks.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
    <h2 className="py-2 text-sm font-semibold">{task.kind === "navigation" ? "Navigation" : "Route clearing"} · Behaviors</h2>
    {task.kind === "navigation" ? <AutoControls panel settings={task.auto ?? DEFAULT_AUTO} onChange={(auto) => onChange({ auto })} /> : <>{height}<p className="text-xs text-muted-foreground">Material clearing: {task.direction}</p></>}
  </section>;
}