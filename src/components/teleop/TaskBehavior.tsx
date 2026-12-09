import { BLADE_HEIGHTS, MATERIAL_DIRECTIONS, MATERIAL_DIRECTION_LABELS, constructionProgress, taskPercent, type ClearingTask, type MaterialDirection } from "@/lib/planning";
import { type AutoSettings } from "./autoDrive";
import { Flyout } from "./AutoControls";
import { MaterialDirectionIcon } from "./clearingIcons";

type Change = { auto?: AutoSettings; bladeHeight?: number; direction?: MaterialDirection };
type Props = { task: ClearingTask; onChange: (change: Change) => void };
const GROUP = "flex w-full flex-col gap-0.5 rounded-sm border-2 border-active bg-btn-idle p-1";

function PercentTile({ percent }: { percent: number }) {
  return <div role="meter" aria-label="Execution" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="flex h-12 short:h-11 flex-col items-center justify-center gap-0.5 px-1 text-muted-foreground">
    <span className="text-[8px] font-semibold uppercase tracking-wide">Executed</span>
    <span className="text-sm font-bold leading-none tabular-nums text-foreground">{percent}%</span>
    <span className="h-1 w-full overflow-hidden rounded-full bg-border"><span className="block h-full bg-success" style={{ width: `${percent}%` }} /></span>
  </div>;
}

export function TaskBehavior({ task, onChange }: Props) {
  if (task.kind === "construction") {
    const progress = constructionProgress(task);
    return <div role="group" aria-label="Construction task settings" className={GROUP}>
      <Flyout caption="Strips" value={`${progress.completed}/${progress.total}`} spoken={`${progress.completed}/${progress.total}`} title="Construction progress" wide>
        <p className="text-2xl font-bold tabular-nums" aria-live="polite">{progress.completed}/{progress.total} · {taskPercent(task)}%</p>
        <p>Completed: {progress.completed} · Remaining: {progress.remaining}</p>
        <p className="text-muted-foreground">4 m strips · final strip may be narrower</p>
        <div className="flex items-center gap-2"><span className="h-4 w-8 border border-success bg-success/60" />Completed</div>
        <div className="flex items-center gap-2"><span className="h-4 w-8 border border-dashed border-[var(--route-clearing)] bg-[var(--route-clearing)]/10" />Remaining</div>
        <p className="text-muted-foreground">Belt: 3 m high · {task.construction?.width ?? 0} m long · Work depth {task.construction?.length ?? 80} m · Locked</p>
      </Flyout>
      <PercentTile percent={taskPercent(task)} />
    </div>;
  }
  if (task.kind === "breach") return <div role="group" aria-label="Breach task settings" className={GROUP}>
    <button type="button" disabled aria-label={`Breach height: ${task.breach?.height ?? "רכב"} (read only)`} className="flex h-12 short:h-11 w-full flex-col items-center justify-center gap-1 rounded-sm bg-btn-idle text-muted-foreground/60"><span className="text-[8px] font-semibold uppercase">Breach height</span><span className="text-xs">{task.breach?.height ?? "רכב"}</span></button>
    <div className="mx-1 h-px bg-border" />
    <PercentTile percent={taskPercent(task)} />
  </div>;
  const label = MATERIAL_DIRECTION_LABELS[task.direction] ?? task.direction;
  return <div role="group" aria-label="Clearing task settings" className={GROUP}>
    <Flyout caption="Blade height" value={task.bladeHeight} spoken={`${task.bladeHeight} cm`} title="Task blade height" wide>
      <div className="grid grid-cols-4 gap-1">{BLADE_HEIGHTS.map((height) => <button key={height} type="button" aria-label={`Blade height ${height} cm`} aria-pressed={task.bladeHeight === height} onClick={() => onChange({ bladeHeight: height })} className={`h-11 rounded-sm border border-input text-sm font-bold tabular-nums ${task.bladeHeight === height ? "bg-gradient-active text-foreground" : "hover:bg-accent"}`}>{height}</button>)}</div>
      <p className="text-center text-[10px] text-muted-foreground">cm</p>
    </Flyout>
    <div className="mx-1 h-px bg-border" />
    <Flyout caption="Material" value={<MaterialDirectionIcon direction={task.direction} className="block size-5" />} spoken={label} title="Material clearing" wide>
      <div className="grid grid-cols-2 gap-1">{MATERIAL_DIRECTIONS.map((direction) => <button key={direction} type="button" aria-label={`Material clearing ${MATERIAL_DIRECTION_LABELS[direction]}`} aria-pressed={task.direction === direction} onClick={() => onChange({ direction })} className={`flex h-11 items-center justify-center gap-1.5 rounded-sm border border-input text-xs ${task.direction === direction ? "bg-gradient-active text-foreground" : "hover:bg-accent"}`}><MaterialDirectionIcon direction={direction} className="size-5" />{MATERIAL_DIRECTION_LABELS[direction]}</button>)}</div>
    </Flyout>
  </div>;
}
