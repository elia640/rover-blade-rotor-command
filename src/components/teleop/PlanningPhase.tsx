import { useState } from "react";
import { ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Home, Plus, Trash2, Copy, ArrowRight, Navigation, Save } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { UI_ZOOM_CLASS } from "./uiScale";
import routeClearing from "@/assets/route-clearing.png.asset.json";
import beltBreach from "@/assets/belt-breach.png.asset.json";
import { MATERIAL_DIRECTION_LABELS } from "@/lib/planning";
import beltConstruction from "@/assets/belt-construction.png.asset.json";
import type { ClearingTask } from "@/lib/planning";

const ENGINEERING_OPTIONS = [
  { label: "Route clearing", icon: routeClearing.url },
  { label: "BELT BREACH", icon: beltBreach.url },
  { label: "BELT CONSTRUCTION", icon: beltConstruction.url },
];

export function PlanningPhase({ name, onBack, onRouteClearing, tasks = [], onEditTask, onNavigation, onBreach, onConstruction, onSave }: { name: string; onBack: () => void; onSave?: () => void; onRouteClearing?: () => void; onNavigation?: () => void; onBreach?: () => void; onConstruction?: () => void; tasks?: ClearingTask[]; onEditTask?: (task: ClearingTask) => void }) {
  const [open, setOpen] = useState<string[]>(["Tasks"]);
  const [expandedTasks, setExpandedTasks] = useState<string[]>([]);
  const [tab, setTab] = useState("NAVIGATION");
  const [engineeringOpen, setEngineeringOpen] = useState(false);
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
        <div role="tablist" aria-label="Task type" className="grid grid-cols-2 bg-header2">{["NAVIGATION", "ENGINEERING"].map((t) => <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => { setTab(t); setEngineeringOpen(false); }} className={`h-11 border-b-2 text-sm ${tab === t ? "border-info text-info" : "border-input"}`}>{t}</button>)}</div>
        <div className="flex min-h-12 items-center justify-end gap-3 border-b border-input px-3"><span className="text-right text-sm text-muted-foreground">{tab.toLowerCase()}:<br /><span className="text-foreground">{tasks.filter((task) => tab === "ENGINEERING" ? task.kind !== "navigation" : task.kind === "navigation").length}</span></span>
          {tab === "ENGINEERING" ? <Popover open={engineeringOpen} onOpenChange={setEngineeringOpen}>
            <PopoverTrigger asChild><button type="button" aria-label="Add engineering task" className="flex size-11 touch-manipulation items-center justify-center rounded-full bg-info focus-visible:ring-2 focus-visible:ring-ring"><Plus className="size-6" /></button></PopoverTrigger>
            <PopoverContent side="right" align="start" sideOffset={12} collisionPadding={12} aria-label="Engineering task options" className={`${UI_ZOOM_CLASS} w-60 border-input bg-panel p-2 text-foreground`}>
              <div className="flex flex-col">{ENGINEERING_OPTIONS.map((option) => <button key={option.label} type="button" onClick={() => { setEngineeringOpen(false); if (option.label === "BELT CONSTRUCTION") onConstruction?.(); else if (option.label === "BELT BREACH") onBreach?.(); else onRouteClearing?.(); }} className="flex min-h-12 touch-manipulation items-center gap-3 rounded-sm px-3 text-left text-sm hover:bg-header2"><img src={option.icon} alt="" width={32} height={32} className="size-8 shrink-0 object-contain" /><span>{option.label}</span></button>)}</div>
            </PopoverContent>
          </Popover> : <button type="button" aria-label="Add navigation task" onClick={onNavigation} className="flex size-11 items-center justify-center rounded-full bg-info"><Plus className="size-6" /></button>}
        </div>
        {!tasks.length && <p className="border-b border-input py-2 text-center text-sm">Click to add + items</p>}
      </> : <p className="p-3 text-sm text-muted-foreground">{title === "General" ? name : "No items to display."}</p>)}
    </div>)}
    <div aria-label="Saved tasks" className="mt-1">
      {tasks.map((task, index) => <section key={task.id} className="mb-1 overflow-hidden rounded-br-[32px] border-b border-r border-input bg-header2 px-3">
        <button type="button" aria-label={`Task ${index + 1}: ${task.name}`} aria-expanded={expandedTasks.includes(task.id)} onClick={() => setExpandedTasks((s) => s.includes(task.id) ? s.filter((id) => id !== task.id) : [...s, task.id])} className="flex min-h-14 w-full touch-manipulation items-center gap-3 border-b border-input text-left">
          {task.kind === "navigation" ? <Navigation aria-label="Navigation" className="size-8 shrink-0 text-info" /> : <img src={task.kind === "construction" ? beltConstruction.url : task.kind === "breach" ? beltBreach.url : routeClearing.url} alt={task.kind === "construction" ? "Belt construction" : task.kind === "breach" ? "Belt breach" : "Route clearing"} width={32} height={32} className="size-8 shrink-0 object-contain" />}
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
        {expandedTasks.includes(task.id) && <div className="border-t border-input py-3"><div className="grid grid-cols-2 gap-2 pb-3 text-sm"><span>Way points: {task.route.points.length}</span>{task.kind === "navigation" ? <><span>Speed: {task.auto?.speed} km/h</span><span>Gear: {task.auto?.gear}</span><span>Corridor: {task.auto?.corridor} m</span><span className="col-span-2">Obstacles: {task.auto?.obstacles}</span></> : task.kind === "construction" ? <><span>Belt height: 3 m</span><span>Belt length: {task.construction?.width ?? 0} m</span><span>Work depth: {task.construction?.length ?? 80} m</span><span>Direction: {task.construction?.direction}</span><span className="col-span-2 text-muted-foreground">Work area locked after SAVE</span></> : task.kind === "breach" ? <><span>Breach height: {task.breach?.height}</span><span>Direction: {task.breach?.direction}</span><span>Before: {task.breach?.before} m</span><span>After: {task.breach?.after} m</span></> : <><span>Blade: {task.bladeHeight} cm</span><span className="col-span-2">Material clearing: {MATERIAL_DIRECTION_LABELS[task.direction] ?? task.direction}</span></>}</div><ol className="max-h-40 overflow-y-auto text-xs">{task.route.points.map((point, i) => <li key={i} className="py-2">{i + 1}. {point.lat.toFixed(6)}, {point.lng.toFixed(6)}</li>)}</ol><button type="button" disabled={task.kind === "construction"} title={task.kind === "construction" ? "Saved construction is locked" : "Edit task"} onClick={() => onEditTask?.(task)} className="mt-2 h-11 rounded-sm border border-info px-3 text-sm text-info disabled:opacity-40">{task.kind === "construction" ? "Locked" : "Edit task"}</button></div>}
      </section>)}
    </div>
  </>;
}