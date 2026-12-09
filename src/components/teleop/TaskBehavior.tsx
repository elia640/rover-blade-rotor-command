import type { ClearingTask } from "@/lib/planning";
import { type AutoSettings } from "./autoDrive";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { UI_ZOOM_CLASS } from "./uiScale";

type Props = { task: ClearingTask; onChange: (change: { auto?: AutoSettings; bladeHeight?: number }) => void };
export function TaskBehavior({ task, onChange }: Props) {
  const height = <label className="flex flex-col gap-2 text-sm"><span className="flex justify-between gap-3"><span>Blade height</span><b>{task.bladeHeight} cm</b></span><input aria-label="Task blade height" type="range" min={-40} max={-10} step={1} value={task.bladeHeight} onChange={(e) => onChange({ bladeHeight: Number(e.target.value) })} className="h-11 w-full touch-manipulation accent-info" /></label>;
  return <Popover><PopoverTrigger asChild><button type="button" aria-label={`Task blade height: ${task.bladeHeight} cm`} className="flex h-12 w-full flex-col items-center justify-center rounded-sm border-2 border-active bg-btn-idle text-xs"><span>Blade</span><b>{task.bladeHeight}</b></button></PopoverTrigger><PopoverContent side="left" data-implement-ui className={`${UI_ZOOM_CLASS} w-64 border-input bg-panel p-3 text-foreground`}>{height}</PopoverContent></Popover>;
}
