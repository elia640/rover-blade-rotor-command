import { constructionProgress, type ClearingTask } from "@/lib/planning";
import { ArrowLeft, ArrowRight, Minus, Plus } from "lucide-react";
import { type AutoSettings } from "./autoDrive";
import { Flyout } from "./AutoControls";

type Props = { task: ClearingTask; onChange: (change: { auto?: AutoSettings; bladeHeight?: number }) => void };
export function TaskBehavior({ task, onChange }: Props) {
  if (task.kind === "construction") {
    const progress = constructionProgress(task);
    return <div role="group" aria-label="Construction task settings" className="flex w-full flex-col gap-0.5 rounded-sm border-2 border-active bg-btn-idle p-1">
      <Flyout caption="Strips" value={`${progress.completed}/${progress.total}`} spoken={`${progress.completed}/${progress.total}`} title="Construction progress" wide>
        <p className="text-2xl font-bold tabular-nums" aria-live="polite">{progress.completed}/{progress.total}</p>
        <p>Completed: {progress.completed} · Remaining: {progress.remaining}</p>
        <p className="text-muted-foreground">4 m strips · final strip may be narrower</p>
        <div className="flex items-center gap-2"><span className="h-4 w-8 border border-success bg-success/60" />Completed</div>
        <div className="flex items-center gap-2"><span className="h-4 w-8 border border-dashed border-[var(--route-clearing)] bg-[var(--route-clearing)]/10" />Remaining</div>
        <p className="text-muted-foreground">Belt: 3 m high · {task.construction?.width ?? 0} m long · Work depth 80 m · Locked</p>
      </Flyout>
      <div aria-label={`Strips remaining: ${progress.remaining}`} className="flex h-12 short:h-11 flex-col items-center justify-center text-muted-foreground"><span className="text-[8px] uppercase">Remaining</span><span className="text-lg font-bold tabular-nums">{progress.remaining}</span></div>
    </div>;
  }
  if (task.kind === "breach") return <div role="group" aria-label="Breach task settings" className="flex w-full flex-col gap-0.5 rounded-sm border-2 border-active bg-btn-idle p-1">
    <button type="button" disabled aria-label={`Breach height: ${task.breach?.height ?? "רכב"} (read only)`} className="flex h-12 short:h-11 w-full flex-col items-center justify-center gap-1 rounded-sm bg-btn-idle text-muted-foreground/60"><span className="text-[8px] font-semibold uppercase">Breach height</span><span className="text-xs">{task.breach?.height ?? "רכב"}</span></button>
  </div>;
  const height = <>
    <div className="text-center text-2xl font-bold tabular-nums">{task.bladeHeight}<span className="ml-1 text-sm font-normal text-muted-foreground">cm</span></div>
    <div className="flex items-center gap-2">
      <button type="button" aria-label="Decrease blade height" disabled={task.bladeHeight <= -40} onClick={() => onChange({ bladeHeight: Math.max(-40, task.bladeHeight - 1) })} className="flex size-11 shrink-0 items-center justify-center rounded-sm border border-input hover:bg-accent disabled:opacity-40"><Minus className="size-5" /></button>
      <input aria-label="Task blade height" type="range" min={-40} max={-10} step={1} value={task.bladeHeight} onChange={(e) => onChange({ bladeHeight: Number(e.target.value) })} className="h-11 w-full touch-pan-y accent-active" />
      <button type="button" aria-label="Increase blade height" disabled={task.bladeHeight >= -10} onClick={() => onChange({ bladeHeight: Math.min(-10, task.bladeHeight + 1) })} className="flex size-11 shrink-0 items-center justify-center rounded-sm border border-input hover:bg-accent disabled:opacity-40"><Plus className="size-5" /></button>
    </div>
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
