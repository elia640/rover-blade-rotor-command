import type { ClearingTask } from "@/lib/planning";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { type AutoSettings } from "./autoDrive";
import { Flyout } from "./AutoControls";

type Props = { task: ClearingTask; onChange: (change: { auto?: AutoSettings; bladeHeight?: number }) => void };
export function TaskBehavior({ task, onChange }: Props) {
  const height = <>
    <div className="text-center text-2xl font-bold tabular-nums">{task.bladeHeight}<span className="ml-1 text-sm font-normal text-muted-foreground">cm</span></div>
    <input aria-label="Task blade height" type="range" min={-40} max={-10} step={1} value={task.bladeHeight} onChange={(e) => onChange({ bladeHeight: Number(e.target.value) })} className="h-11 w-full touch-pan-y accent-active" />
    <div className="flex justify-between text-[10px] text-muted-foreground tabular-nums"><span>-40</span><span>-10 cm</span></div>
  </>;
  const DirectionIcon = task.direction === "Left" ? ArrowLeft : ArrowRight;
  return <div role="group" aria-label="Clearing task settings" className="flex w-full flex-col gap-0.5 rounded-sm border-2 border-active bg-btn-idle p-1">
    <Flyout caption="Blade height" value={task.bladeHeight} spoken={`${task.bladeHeight} cm`} title="Task blade height" wide>{height}</Flyout>
    <div className="mx-1 h-px bg-border" />
    <div className="flex h-12 short:h-11 cursor-default flex-col items-center justify-center gap-0.5 text-muted-foreground/60" title={`Material clearing: ${task.direction} (read only)`}>
      <span className="text-[8px] font-semibold uppercase tracking-wide">Material</span>
      <DirectionIcon role="img" aria-label={`Material clearing: ${task.direction} (read only)`} className="size-6" />
    </div>
  </div>;
}
