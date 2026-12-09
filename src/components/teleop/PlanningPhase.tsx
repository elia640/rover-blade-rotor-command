import { useState } from "react";
import { ChevronDown, ChevronUp, ChevronLeft, Home, Plus } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { UI_ZOOM_CLASS } from "./uiScale";
import routeClearing from "@/assets/route-clearing.png.asset.json";
import beltBreach from "@/assets/belt-breach.png.asset.json";
import beltConstruction from "@/assets/belt-construction.png.asset.json";
import type { ClearingTask } from "@/lib/planning";

const ENGINEERING_OPTIONS = [
  { label: "Route clearing", icon: routeClearing.url },
  { label: "BELT BREACH", icon: beltBreach.url },
  { label: "BELT CONSTRUCTION", icon: beltConstruction.url },
];

export function PlanningPhase({ name, onBack, onRouteClearing, tasks = [], onEditTask }: { name: string; onBack: () => void; onRouteClearing?: () => void; tasks?: ClearingTask[]; onEditTask?: (task: ClearingTask) => void }) {
  const [open, setOpen] = useState<string[]>(["Tasks"]);
  const [expandedTasks, setExpandedTasks] = useState<string[]>([]);
  const [tab, setTab] = useState("NAVIGATION");
  const [engineeringOpen, setEngineeringOpen] = useState(false);
  return <>
    <header className="flex min-h-[80px] items-center gap-3 bg-header1 px-3">
      <button type="button" aria-label="Back to operation details" onClick={onBack} className="flex size-11 items-center justify-center"><ChevronLeft /></button>
      <div className="min-w-0 flex-1"><p className="truncate text-sm text-muted-foreground">Mission: Mission1</p><h1 className="text-xl">Phase1</h1></div>
      <button type="button" aria-label="Operation details" onClick={onBack} className="flex size-11 items-center justify-center"><Home className="size-5" /></button>
    </header>
    {["General", "Constraints", "Enemies", "Non-Combatant", "Tasks", "Timeline"].map((title) => <div key={title}>
      <button type="button" aria-expanded={open.includes(title)} onClick={() => setOpen((s) => s.includes(title) ? s.filter((t) => t !== title) : [...s, title])} className="mt-1 flex h-12 w-full touch-manipulation items-center justify-between bg-header2 px-3 text-lg">{title}{open.includes(title) ? <ChevronUp className="size-7 text-muted-foreground" /> : <ChevronDown className="size-7 text-muted-foreground" />}</button>
      {open.includes(title) && (title === "Tasks" ? <>
        <div role="tablist" aria-label="Task type" className="grid grid-cols-2 bg-header2">{["NAVIGATION", "ENGINEERING"].map((t) => <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => { setTab(t); setEngineeringOpen(false); }} className={`h-11 border-b-2 text-sm ${tab === t ? "border-info text-info" : "border-input"}`}>{t}</button>)}</div>
        <div className="flex min-h-12 items-center justify-end gap-3 border-b border-input px-3"><span className="text-right text-sm text-muted-foreground">{tab.toLowerCase()}:<br /><span className="text-foreground">{tab === "ENGINEERING" ? tasks.length : 0}</span></span>
          {tab === "ENGINEERING" ? <Popover open={engineeringOpen} onOpenChange={setEngineeringOpen}>
            <PopoverTrigger asChild><button type="button" aria-label="Add engineering task" className="flex size-11 touch-manipulation items-center justify-center rounded-full bg-info focus-visible:ring-2 focus-visible:ring-ring"><Plus className="size-6" /></button></PopoverTrigger>
            <PopoverContent side="right" align="start" sideOffset={12} collisionPadding={12} aria-label="Engineering task options" className={`${UI_ZOOM_CLASS} w-60 border-input bg-panel p-2 text-foreground`}>
              <div className="flex flex-col">{ENGINEERING_OPTIONS.map((option) => option.label === "Route clearing" ? <button key={option.label} type="button" onClick={() => { setEngineeringOpen(false); onRouteClearing?.(); }} className="flex min-h-12 touch-manipulation items-center gap-3 rounded-sm px-3 text-left text-sm hover:bg-header2"><img src={option.icon} alt="" width={32} height={32} className="size-8 shrink-0 object-contain" /><span>{option.label}</span></button> : <div key={option.label} className="flex min-h-12 items-center gap-3 rounded-sm px-3 text-sm"><img src={option.icon} alt="" width={32} height={32} className="size-8 shrink-0 object-contain" /><span>{option.label}</span></div>)}</div>
            </PopoverContent>
          </Popover> : <span title="Task creation is not connected" className="flex size-11 items-center justify-center rounded-full bg-info"><Plus className="size-6" /></span>}
        </div>
        {!tasks.length && <p className="border-b border-input py-2 text-center text-sm">Click to add + items</p>}
      </> : <p className="p-3 text-sm text-muted-foreground">{title === "General" ? name : "No items to display."}</p>)}
    </div>)}
    <div aria-label="Saved tasks" className="mt-1">
      {tasks.map((task, index) => <section key={task.id} className="mb-1 rounded-br-3xl border-b border-input bg-header2">
        <button type="button" aria-label={`Task ${index + 1}: ${task.name}`} aria-expanded={expandedTasks.includes(task.id)} onClick={() => setExpandedTasks((s) => s.includes(task.id) ? s.filter((id) => id !== task.id) : [...s, task.id])} className="flex min-h-16 w-full touch-manipulation items-center gap-3 px-3 text-left">
          <img src={routeClearing.url} alt="Route clearing" width={32} height={32} className="size-8 shrink-0 object-contain" />
          <div className="min-w-0 flex-1"><p className="text-xs text-muted-foreground">TASK {index + 1} · Route clearing</p><h2 className="break-words text-lg">{task.name}</h2></div>
          {expandedTasks.includes(task.id) ? <ChevronUp className="shrink-0" /> : <ChevronDown className="shrink-0" />}
        </button>
        <div className="grid grid-cols-2 gap-2 border-t border-input px-3 py-3 text-sm"><span>Way points: {task.route.points.length}</span><span>Blade: {task.bladeHeight} cm</span><span className="col-span-2">Material clearing: {task.direction}</span></div>
        {expandedTasks.includes(task.id) && <div className="border-t border-input p-3"><ol className="max-h-40 overflow-y-auto text-xs">{task.route.points.map((point, i) => <li key={i} className="py-2">{i + 1}. {point.lat.toFixed(6)}, {point.lng.toFixed(6)}</li>)}</ol><button type="button" onClick={() => onEditTask?.(task)} className="mt-2 h-11 rounded-sm border border-info px-3 text-sm text-info">Edit task</button></div>}
      </section>)}
    </div>
  </>;
}