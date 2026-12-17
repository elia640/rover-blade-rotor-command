import { lazy, Suspense, useState } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { DEFAULT_CONSTRUCTION, fitConstructionRoute, resizeConstructionRoute, addAreaPoint, addBreachPoint, DEFAULT_BREACH, EMPTY_AREA, finishArea, finishRoute, clampBladeHeight, saveClearingTask, type ClearingTask, type MaterialDirection } from "@/lib/planning";
import { PlanningPhase } from "./PlanningPhase";
import { PlanningRouteTask } from "./PlanningRouteTask";
import { DEFAULT_AUTO } from "./autoDrive";
import type { TaskKind } from "@/lib/planning";
import { AlertTriangle, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, CirclePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { canCombineTask, TASK_COMBINATION_WARNING } from "@/lib/planning";
const PlanningMap = lazy(() => import("./PlanningMap"));

/** Shared with the status row, so the vehicles in the opened stage strip start at the menu's right edge. */
export const PLANNING_MENU_WIDTH = "min(400px, 75vw / var(--ui-zoom, 1))";

/** Reference-based operation draft; no operation is submitted or persisted here. */
export function PlanningPanel({ onBack, tasks: sharedTasks, onTasksChange, onSaveOperation }: { onBack: () => void; tasks?: ClearingTask[]; onTasksChange?: (tasks: ClearingTask[]) => void; onSaveOperation?: () => void }) {
  const [collapsed, setCollapsed] = useState(false);
  const [general, setGeneral] = useState(true);
  const [enemies, setEnemies] = useState(false);
  const [nonCombatant, setNonCombatant] = useState(false);
  const [area, setArea] = useState(EMPTY_AREA);
  const [phase, setPhase] = useState(false);
  const [name, setName] = useState("operation18");
  const [message, setMessage] = useState("");
  const [combinationWarning, setCombinationWarning] = useState(false);
  const [routeTask, setRouteTask] = useState(false);
  const [route, setRoute] = useState(EMPTY_AREA);
  const [routeName, setRouteName] = useState("Route clearing1");
  const [bladeHeight, setBladeHeight] = useState(-10);
  const [direction, setDirection] = useState<MaterialDirection>("Right");
  const [localTasks, setLocalTasks] = useState<ClearingTask[]>([]);
  const tasks = sharedTasks ?? localTasks;
  const setTasks = (next: ClearingTask[]) => { setLocalTasks(next); onTasksChange?.(next); };
  const [editingId, setEditingId] = useState<string | null>(null);
  const [kind, setKind] = useState<TaskKind>("clearing");
  const [auto, setAuto] = useState(DEFAULT_AUTO);
  const [construction, setConstruction] = useState(DEFAULT_CONSTRUCTION);
  const [breach, setBreach] = useState(DEFAULT_BREACH);
  const startTask = (taskKind: TaskKind = "clearing") => {
    if (!canCombineTask(tasks, taskKind)) { setMessage(""); setCombinationWarning(true); return; }
    setCombinationWarning(false);
    setConstruction(DEFAULT_CONSTRUCTION); setKind(taskKind); setAuto(DEFAULT_AUTO); setBreach(DEFAULT_BREACH);
    setEditingId(null); setRoute(taskKind === "construction" ? { ...EMPTY_AREA, drawing: true } : EMPTY_AREA); setRouteName(`${taskKind === "construction" ? "Belt construction" : taskKind === "navigation" ? "Navigation" : taskKind === "breach" ? "Belt breach" : "Route clearing"}${tasks.length + 1}`);
    setBladeHeight(-10); setDirection("Right"); setRouteTask(true); setMessage("");
  };
  const editTask = (task: ClearingTask) => {
    setCombinationWarning(false);
    if (task.kind === "construction") { setMessage("Saved construction work areas are locked."); return; }
    setKind(task.kind ?? "clearing"); setAuto(task.auto ?? DEFAULT_AUTO); setBreach(task.breach ?? DEFAULT_BREACH);
    setEditingId(task.id); setRoute(task.route); setRouteName(task.name);
    setBladeHeight(task.bladeHeight); setDirection(task.direction); setRouteTask(true); setMessage("");
  };
  const saveTask = () => {
    if (!canCombineTask(tasks, kind, editingId)) { setMessage(""); setCombinationWarning(true); return; }
    setCombinationWarning(false);
    const saved = route.complete ? route : finishRoute(route);
    if (!saved.complete) { setMessage("Add at least 2 distinct way points before saving the task."); return; }
    const id = editingId ?? crypto.randomUUID();
    setTasks(saveClearingTask(tasks, { id, name: routeName.trim() || (kind === "construction" ? "Belt construction" : kind === "navigation" ? "Navigation" : kind === "breach" ? "Belt breach" : "Route clearing"), route: saved, bladeHeight, direction, kind, auto, ...(kind === "breach" ? { breach } : {}), ...(kind === "construction" ? { construction } : {}) }));
    setRoute(EMPTY_AREA); setEditingId(null); setRouteTask(false); setPhase(true); setMessage("Task saved for this session.");
  };
  const saveRoute = () => {
    const saved = route.complete ? route : finishRoute(route);
    if (!saved.complete) { setMessage("Add at least 2 distinct way points before saving the route."); return; }
    setRoute(saved); setMessage("Route saved for this session.");
  };
  const finish = () => {
    const closed = finishArea(area);
    if (!closed.complete) { setMessage("Add at least 3 points forming an area before finishing."); return; }
    setArea(closed); setPhase(true); setMessage("AO polygon saved for this session.");
  };
  return <section aria-label="Planning screen" className="flex min-h-0 flex-1 bg-map-grid">
    <div className="relative flex min-h-0 shrink-0" style={{ width: collapsed ? 0 : PLANNING_MENU_WIDTH }}>
      <aside aria-label="Planning menu" className={`w-full overflow-y-auto bg-panel ${collapsed ? "hidden" : ""}`}>
        {routeTask ? <PlanningRouteTask construction={construction} onConstruction={(settings) => { setConstruction(settings); setRoute((s) => fitConstructionRoute(s, settings)); }} onResize={(meters) => setRoute((s) => resizeConstructionRoute(s, meters))} breach={breach} onBreach={setBreach} kind={kind} auto={auto} onAuto={setAuto} route={route} name={routeName} height={bladeHeight} direction={direction} onName={setRouteName} onHeight={(value) => setBladeHeight(clampBladeHeight(value))} onDirection={setDirection} onDraw={() => { setRoute((s) => (kind === "breach" || kind === "construction") ? { ...EMPTY_AREA, drawing: true } : ({ ...s, drawing: true, complete: false })); setMessage((kind === "breach" || kind === "construction") ? "Tap two distinct belt endpoints. The work area appears after the second point." : "Tap the orthophoto to add way points. Double-tap the last point to save the route."); }} onClear={() => { setRoute(EMPTY_AREA); setMessage(""); }} onSave={saveTask} onBack={() => { setRouteTask(false); setRoute((s) => ({ ...s, drawing: false })); setMessage(""); }} /> : phase ? <PlanningPhase onSave={onSaveOperation ?? onBack} name={name} onBack={() => setPhase(false)} onRouteClearing={() => startTask("clearing")} onNavigation={() => startTask("navigation")} onBreach={() => startTask("breach")} onConstruction={() => startTask("construction")} tasks={tasks} onEditTask={editTask} /> : <>
        <header className="flex h-[68px] items-center gap-3 bg-header1 px-3">
          <button type="button" aria-label="Back to Vehicle" onClick={onBack} className="flex size-11 shrink-0 touch-manipulation items-center justify-center"><ChevronLeft className="size-7" /></button>
          <h1 className="text-xl font-medium">New Operation</h1>
        </header>
        <button type="button" aria-expanded={general} aria-controls="planning-general" onClick={() => setGeneral(!general)} className="flex h-12 w-full touch-manipulation items-center justify-between bg-header2 px-3 text-lg">General{general ? <ChevronUp className="size-7 text-muted-foreground" /> : <ChevronDown className="size-7 text-muted-foreground" />}</button>
        <div id="planning-general" hidden={!general} className="space-y-3 px-3 pb-4 pt-3">
          <fieldset className="rounded-sm border border-foreground px-3 pb-2"><legend className="px-1 text-xs">Name *</legend><input aria-label="Name" required value={name} onChange={(e) => setName(e.target.value)} className="h-11 w-full bg-transparent text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" /></fieldset>
          <fieldset className="rounded-sm border border-foreground px-3 pb-2"><legend className="px-1 text-xs">Description</legend><input aria-label="Description" defaultValue="description" className="h-11 w-full bg-transparent text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" /></fieldset>
          <div className="grid grid-cols-2 gap-2">
            {(["Time Frame Start", "Time Frame End"] as const).map((label) => <label key={label} className="flex min-w-0 flex-col gap-1 rounded-sm border border-foreground p-2 text-xs"><span>{label}</span><input type="date" aria-label={label} className="h-11 min-w-0 w-full bg-transparent text-xs [color-scheme:dark] focus-visible:outline-ring" /></label>)}
          </div>
          <button type="button" aria-label="Set AO" onClick={() => { setArea({ ...EMPTY_AREA, drawing: true }); setMessage("Tap the orthophoto to add points. Double-tap the last point to finish."); }} className="mt-8 flex min-h-[60px] w-full touch-manipulation items-center justify-between gap-3 rounded-sm border border-destructive px-3 shadow-[0_0_4px_var(--destructive)]"><span>AO *</span><span className="text-muted-foreground">{area.complete ? "Area Set" : area.drawing ? "Drawing…" : "Please Set"}</span><CirclePlus className="size-6" /></button>
        </div>
        <button type="button" aria-expanded={enemies} aria-controls="planning-enemies" onClick={() => setEnemies(!enemies)} className="mt-1 flex h-12 w-full touch-manipulation items-center justify-between bg-header2 px-3 text-lg">Enemies{enemies ? <ChevronUp className="size-7 text-muted-foreground" /> : <ChevronDown className="size-7 text-muted-foreground" />}</button>
        <div id="planning-enemies" hidden={!enemies} className="p-3 text-sm text-muted-foreground">No items to display.</div>
        <button type="button" aria-expanded={nonCombatant} aria-controls="planning-non-combatant" onClick={() => setNonCombatant(!nonCombatant)} className="mt-1 flex h-12 w-full touch-manipulation items-center justify-between bg-header2 px-3 text-lg">Non-Combatant{nonCombatant ? <ChevronUp className="size-7 text-muted-foreground" /> : <ChevronDown className="size-7 text-muted-foreground" />}</button>
        <div id="planning-non-combatant" hidden={!nonCombatant} className="p-3 text-sm text-muted-foreground">No items to display.</div>
        </>}
      </aside>
      <button type="button" aria-label={collapsed ? "Expand Planning menu" : "Collapse Planning menu"} onClick={() => setCollapsed(!collapsed)} className="absolute left-full top-[260px] z-10 flex h-[68px] w-11 touch-manipulation items-center justify-center rounded-r-3xl bg-panel text-muted-foreground">{collapsed ? <ChevronRight className="size-5" /> : <ChevronLeft className="size-5" />}</button>
    </div>
    <div className="relative isolate min-w-0 flex-1">
      <ClientOnly fallback={<div className="absolute inset-0 bg-map-grid" />}><Suspense fallback={<div className="absolute inset-0 bg-map-grid" />}><PlanningMap construction={construction} onRouteMove={setRoute} breach={breach} area={area} name={name} route={route} routeName={routeName} kind={kind} direction={direction} savedTasks={tasks.filter((task) => !routeTask || task.id !== editingId)} onRoutePoint={(point) => setRoute((s) => kind === "construction" ? fitConstructionRoute(addBreachPoint(s, point), construction) : kind === "breach" ? addBreachPoint(s, point) : addAreaPoint(s, point))} onRouteFinish={saveRoute} onPoint={(point) => setArea((s) => addAreaPoint(s, point))} onFinish={finish} /></Suspense></ClientOnly>
      {message && <p role="status" className="pointer-events-none absolute left-14 top-4 z-[500] max-w-[calc(100%-100px)] rounded-sm bg-panel/90 px-4 py-3 text-sm">{message}</p>}
    </div>
    {combinationWarning && <div className="pointer-events-none fixed inset-0 z-[1000] flex items-center justify-center p-4">
      <div role="alert" className="pointer-events-auto flex w-full max-w-lg items-start gap-2 rounded-sm border border-current bg-panel/90 px-4 py-3 text-sm leading-snug text-warning">
        <AlertTriangle aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
        <div className="min-w-0 flex-1">
          <b>Task combination not allowed</b>
          <p className="mt-1 text-xs text-muted-foreground">{TASK_COMBINATION_WARNING}</p>
          <Button type="button" variant="ghost" size="sm" onClick={() => setCombinationWarning(false)} className="mt-2 min-h-11 min-w-11 rounded-sm">Dismiss</Button>
        </div>
      </div>
    </div>}
  </section>;
}