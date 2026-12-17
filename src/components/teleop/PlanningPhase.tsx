import { useState } from "react";
import { ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Home, Plus, Trash2, Copy, ArrowRight, Navigation, Save } from "lucide-react";
import routeClearing from "@/assets/route-clearing.png.asset.json";
import beltBreach from "@/assets/belt-breach.png.asset.json";
import { MATERIAL_DIRECTION_LABELS, bladeHeightLabel } from "@/lib/planning";
import beltConstruction from "@/assets/belt-construction.png.asset.json";
import type { ClearingTask, TaskKind } from "@/lib/planning";

/** One icon-only tab per task type; the plus opens that type's creation screen directly. */
const TASK_TABS: { kind: TaskKind; label: string; icon?: string }[] = [
  { kind: "navigation", label: "Navigation" },
  { kind: "clearing", label: "Route clearing", icon: routeClearing.url },
  { kind: "breach", label: "Belt breach", icon: beltBreach.url },
  { kind: "construction", label: "Belt construction", icon: beltConstruction.url },
];

export function PlanningPhase({ name, onBack, onRouteClearing, tasks = [], onEditTask, onNavigation, onBreach, onConstruction, onSave }: { name: string; onBack: () => void; onSave?: () => void; onRouteClearing?: () => void; onNavigation?: () => void; onBreach?: () => void; onConstruction?: () => void; tasks?: ClearingTask[]; onEditTask?: (task: ClearingTask) => void }) {
  const [open, setOpen] = useState<string[]>(["Tasks"]);
  const [expandedTasks, setExpandedTasks] = useState<string[]>([]);
  const [tab, setTab] = useState<TaskKind>("navigation");
  const activeTab = TASK_TABS.find((t) => t.kind === tab) ?? TASK_TABS[0]!;
  return <>
    <header className="flex min-h-[80px] items-center gap-2 bg-header1 px-3">
      <button type="button" aria-label="Back to operation details" onClick={onBack} className="flex size-11 items-center justify-center"><ChevronLeft /></button>
      <div className="min-w-0 flex-1"><p className="truncate text-sm text-muted-foreground">Mission: Mission1</p><h1 className="text-xl">Phase1</h1></div>
      <button type="button" onClick={onSave} disabled={!tasks.length} className="flex h-11 shrink-0 items-center gap-2 rounded-sm bg-info px-3 text-sm disabled:opacity-40"><Save className="size-5" />READY</button>
      <button type="button" aria-label="Operation details" onClick={onBack} className="flex size-11 items-center justify-center"><Home className="size-5" /></button>
    </header>
    {["General", "Constraints", "Enemies", "Non-Combatant", "Tasks", "Timeline"].map((title) => <div key={title}>
      <button type="button" aria-expanded={open.includes(title)} onClick={() => setOpen((s) => s.includes(title) ? s.filter((t) => t !== title) : [...s, title])} className="mt-1 flex h-12 w-full touch-manipulation items-center justify-between bg-header2 px-3 text-lg">{title}{open.includes(title) ? <ChevronUp className="size-7 text-muted-foreground" /> : <ChevronDown className="size-7 text-muted-foreground" />}</button>
      {open.includes(title) && (title === "Tasks" ? <>
        <div role="tablist" aria-label="Task type" className="grid grid-cols-4 bg-header2">{TASK_TABS.map((t) => <button key={t.kind} type="button" role="tab" aria-label={t.label} title={t.label} aria-selected={tab === t.kind} onClick={() => setTab(t.kind)} className={`flex h-12 touch-manipulation items-center justify-center border-b-2 ${tab === t.kind ? "border-info bg-info/15 text-info" : "border-input opacity-70"}`}>{t.icon ? <img src={t.icon} alt="" width={32} height={32} className="size-8 object-contain" /> : <Navigation aria-hidden className="size-7 text-foreground" />}</button>)}</div>
        <div className="flex min-h-12 items-center justify-end gap-3 border-b border-input px-3"><span className="text-right text-sm text-muted-foreground">{activeTab.label}:<br /><span className="tabular-nums text-foreground">{tasks.filter((task) => (task.kind ?? "clearing") === tab).length}</span></span>
          <button type="button" aria-label={`Add ${activeTab.label} task`} onClick={() => ({ navigation: onNavigation, clearing: onRouteClearing, breach: onBreach, construction: onConstruction })[tab]?.()} className="flex size-11 touch-manipulation items-center justify-center rounded-full bg-info focus-visible:ring-2 focus-visible:ring-ring"><Plus className="size-6" /></button>
        </div>
        {!tasks.length && <p className="border-b border-input py-2 text-center text-sm">Click to add + items</p>}
      </> : <p className="p-3 text-sm text-muted-foreground">{title === "General" ? name : "No items to display."}</p>)}
    </div>)}
    <div aria-label="Saved tasks" className="mt-1">
      {tasks.map((task, index) => <section key={task.id} className="mb-1 overflow-hidden rounded-br-[32px] border-b border-r border-input bg-header2 px-3">
        <button type="button" aria-label={`Task ${index + 1}: ${task.name}`} aria-expanded={expandedTasks.includes(task.id)} onClick={() => setExpandedTasks((s) => s.includes(task.id) ? s.filter((id) => id !== task.id) : [...s, task.id])} className="flex min-h-14 w-full touch-manipulation items-center gap-3 border-b border-input text-left">
          {task.kind === "navigation" ? <Navigation aria-label="Navigation" className="size-8 shrink-0 text-foreground" /> : <img src={task.kind === "construction" ? beltConstruction.url : task.kind === "breach" ? beltBreach.url : routeClearing.url} alt={task.kind === "construction" ? "Belt construction" : task.kind === "breach" ? "Belt breach" : "Route clearing"} width={32} height={32} className="size-8 shrink-0 object-contain" />}
          <h2 className="min-w-0 flex-1 break-words text-xl">{task.name}</h2>
        </button>
        <div className="flex min-h-16 items-center py-2">
          <div aria-label="Task time frame not set" className="grid min-w-0 flex-1 grid-cols-[1fr_auto_1fr] items-center gap-1 pr-2 text-xs"><div><p className="text-sm">--:--:--</p><p className="text-muted-foreground">Not set</p></div><ArrowRight className="size-3 shrink-0" /><div><p className="text-sm">--:--:--</p><p className="text-muted-foreground">Not set</p></div></div>
          <div className="flex shrink-0 items-center border-l border-foreground/60 pl-1">
            <button type="button" aria-label={`Delete ${task.name}`} disabled title="Task deletion is not connected" className="flex size-11 items-center justify-center text-destructive"><Trash2 className="size-5" /></button>
            <button type="button" aria-label={`Duplicate ${task.name}`} disabled title="Task duplication is not connected" className="flex size-11 items-center justify-center text-muted-foreground"><Copy className="size-5" /></button>
            <button type="button" role="switch" aria-label={`Enable ${task.name}`} aria-checked="true" disabled title="Task activation is not connected" className="flex h-11 w-12 items-center justify-center"><span className="relative h-3 w-8 rounded-full bg-info/40"><span className="absolute -top-1 right-0 size-5 rounded-full bg-info" /></span></button>
            <button type="button" aria-label={`Show details for ${task.name}`} aria-expanded={expandedTasks.includes(task.id)} onClick={() => setExpandedTasks((s) => s.includes(task.id) ? s.filter((id) => id !== task.id) : [...s, task.id])} className="flex size-11 items-center justify-center">{expandedTasks.includes(task.id) ? <ChevronDown /> : <ChevronRight />}</button>
          </div>
        </div>
        {expandedTasks.includes(task.id) && <div className="border-t border-input py-3"><div className="grid grid-cols-2 gap-2 pb-3 text-sm"><span>Way points: {task.route.points.length}</span>{task.kind === "navigation" ? <><span>Velocity: {task.auto?.speed} km/h</span><span>Gear: {task.auto?.gear}</span><span>Corridor: {task.auto?.corridor} m</span><span className="col-span-2">Obstacles: {task.auto?.obstacles}</span></> : task.kind === "construction" ? <><span>Belt height: 3 m</span><span>Belt length: {task.construction?.width ?? 0} m</span><span>Work depth: {task.construction?.length ?? 80} m</span><span>Direction: {task.construction?.direction}</span><span className="col-span-2 text-muted-foreground">Work area locked after SAVE</span></> : task.kind === "breach" ? <><span>Breach height: {task.breach?.height}</span><span>Direction: {task.breach?.direction}</span><span>Before: {task.breach?.before} m</span><span>After: {task.breach?.after} m</span></> : <><span>Blade: {bladeHeightLabel(task.bladeHeight)}</span><span className="col-span-2">Material clearing: {MATERIAL_DIRECTION_LABELS[task.direction] ?? task.direction}</span></>}</div><ol className="max-h-40 overflow-y-auto text-xs">{task.route.points.map((point, i) => <li key={i} className="py-2">{i + 1}. {point.lat.toFixed(6)}, {point.lng.toFixed(6)}</li>)}</ol><button type="button" disabled={task.kind === "construction"} title={task.kind === "construction" ? "Saved construction is locked" : "Edit task"} onClick={() => onEditTask?.(task)} className="mt-2 h-11 rounded-sm border border-info px-3 text-sm text-info disabled:opacity-40">{task.kind === "construction" ? "Locked" : "Edit task"}</button></div>}
      </section>)}
    </div>
  </>;
}