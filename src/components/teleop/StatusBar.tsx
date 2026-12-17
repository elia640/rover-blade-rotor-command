import { useState } from "react";
import { ArrowRight, ChevronRight, ChevronUp, Navigation } from "lucide-react";
import { cn } from "@/lib/utils";
import beltConstruction from "@/assets/belt-construction.png.asset.json";
import beltBreach from "@/assets/belt-breach.png.asset.json";
import routeClearing from "@/assets/route-clearing.png.asset.json";
import { stageFlow, type ClearingTask, type StageState, type TaskKind } from "@/lib/planning";
import type { AppScreen } from "./ScreenMenu";
import { PLANNING_MENU_WIDTH } from "./PlanningPanel";

const STAGE_TILE: Record<StageState, string> = {
  done: "border-success bg-success/15 text-foreground",
  active: "border-active bg-active/30 text-foreground shadow-glow-active",
  upcoming: "border-foreground/15 bg-panel/40 text-foreground/60",
};
const STAGE_NUMBER: Record<StageState, string> = {
  done: "border-success bg-success text-panel",
  active: "border-active bg-active text-foreground",
  upcoming: "border-foreground/30 bg-panel text-foreground/70",
};
const STAGE_LINK: Record<StageState, string> = { done: "text-success", active: "text-active", upcoming: "text-foreground/40" };
const STAGE_LABEL: Record<StageState, string> = { done: "Completed", active: "In progress", upcoming: "Upcoming" };

type Stage = { id: string; name: string; kind?: TaskKind };
type StageGroup = { vehicle: string; sample?: boolean; stages: Stage[]; flow: { stages: StageState[]; links: StageState[] }; activeId: string | null };

export const OWN_VEHICLE_NAME = "PANDA 1";
/** Illustration only: a second vehicle's mission, shown in Planning to preview the two-vehicle strip. Not planned, saved or commanded. */
export const SAMPLE_SECOND_VEHICLE: StageGroup = {
  vehicle: "PANDA 2",
  sample: true,
  stages: [
    { id: "sample-1", name: "Navigation", kind: "navigation" },
    { id: "sample-2", name: "Route clearing", kind: "clearing" },
    { id: "sample-3", name: "Navigation 2", kind: "navigation" },
  ],
  flow: { stages: ["done", "active", "upcoming"], links: ["done", "upcoming"] },
  activeId: "sample-2",
};

function StageList({ group, label }: { group: StageGroup; label: string }) {
  if (!group.stages.length) return <span className="px-1 text-xs text-foreground/50">No tasks</span>;
  return (
    <div role="list" aria-label={label} className="flex h-full min-w-0 flex-1 items-center gap-1.5 overflow-x-auto px-2 [scrollbar-width:none]" style={{ direction: "ltr" }}>
      {group.stages.map((task, index) => {
        const state = group.flow.stages[index] ?? "upcoming";
        const link = group.flow.links[index];
        return (
          <div key={task.id} role="listitem" aria-label={`Task stage ${index + 1}: ${task.name} — ${STAGE_LABEL[state]}`} aria-current={task.id === group.activeId ? "step" : undefined} data-state={state} title={`${task.name} — ${STAGE_LABEL[state]}`} className="flex shrink-0 items-center gap-1.5">
            <div className={cn("relative flex size-9 items-center justify-center rounded-sm border", STAGE_TILE[state])}>
              {task.kind === "navigation" ? <Navigation className="size-5" /> : <img src={task.kind === "construction" ? beltConstruction.url : task.kind === "breach" ? beltBreach.url : routeClearing.url} alt="" width={20} height={20} className={cn("size-5 object-contain", state === "upcoming" && "opacity-60")} />}
              <span aria-hidden="true" className={cn("absolute -left-1 -top-1 flex size-4 items-center justify-center rounded-full border text-[10px] font-bold leading-none tabular-nums", STAGE_NUMBER[state])}>{index + 1}</span>
            </div>
            {link && <ArrowRight role="img" aria-label={`Transition after stage ${index + 1} — ${STAGE_LABEL[link]}`} data-state={link} className={cn("size-5 shrink-0", STAGE_LINK[link])} strokeWidth={link === "upcoming" ? 1.5 : 2.5} />}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Status row shared by every screen: coordinates at the left and the task-stage strip, which opens upward to twice the row height.
 * The opened strip rises as one piece, coordinates included. On Vehicle it stops at the right rail so ABORT stays uncovered and the
 * stages start under the video; in Planning they start at the left menu's edge. Every vehicle is a group that collapses to its name.
 */
export function StatusBar({ screen, tasks, activeTaskId, routesVisible, secondVehicle, open, onOpenChange, leftColumnClass }: {
  screen: AppScreen; tasks: ClearingTask[]; activeTaskId: string | null; routesVisible: boolean; secondVehicle: boolean; open: boolean; onOpenChange: (open: boolean) => void; leftColumnClass: string;
}) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const vehicle = screen === "vehicle";
  const own: StageGroup = { vehicle: OWN_VEHICLE_NAME, stages: tasks, flow: stageFlow(tasks, activeTaskId), activeId: activeTaskId };
  const groups = secondVehicle ? [own, SAMPLE_SECOND_VEHICLE] : [own];
  const show = secondVehicle || (tasks.length > 0 && (routesVisible || !vehicle));
  const up = show && open;
  const surface = "bg-header2/70 backdrop-blur-[3px]";
  return (
    <footer className="relative z-30 h-6 shrink-0 bg-header2 text-xs">
      <div className={cn("absolute bottom-0 left-0 flex items-stretch", vehicle ? "right-[66px]" : "right-0", up ? cn("h-12 border-t border-border", surface) : "h-6")}>
        <div style={screen === "planning" ? { width: PLANNING_MENU_WIDTH } : undefined} className={cn("flex shrink-0 items-center overflow-hidden px-2", up && "border-r border-border", vehicle ? cn("@container", leftColumnClass) : "pr-4")}>
          <div className={cn("flex whitespace-nowrap tabular-nums", vehicle ? "gap-[3cqw] text-[min(12px,3cqw)]" : "gap-3")}>
            <span>Lat: 32.003445, Lon: 34.911947</span>
            <span>Lat: 32.003445, Lon: 34.911998</span>
          </div>
        </div>
        <div className="relative flex min-w-0 flex-1 items-stretch">
          {show && <button type="button" onClick={() => onOpenChange(!open)} aria-expanded={open} aria-label={open ? "Collapse task stages" : "Show task stages"} title={open ? "Collapse task stages" : "Show task stages"}
            className={cn("absolute left-1/2 flex h-6 w-12 -translate-x-1/2 touch-manipulation items-center justify-center text-foreground before:absolute before:inset-x-0 before:-top-5 before:bottom-0 before:content-['']", open ? cn("bottom-full rounded-t-sm border border-b-0 border-border", surface) : "bottom-0 hover:bg-accent")}>
            <ChevronUp className={cn("size-5", open && "rotate-180")} />
          </button>}
          {up && <div className="flex min-w-0 flex-1 items-stretch overflow-x-auto [scrollbar-width:none]">{groups.map((group, i) => {
            const closed = collapsed[group.vehicle] ?? false;
            return (
              <section key={group.vehicle} aria-label={`${group.vehicle} tasks`} className={cn("flex min-w-0 shrink-0 items-center gap-1 pr-2", i > 0 && "border-l border-border")}>
                <button type="button" aria-expanded={!closed} aria-label={`${closed ? "Show" : "Hide"} ${group.vehicle} tasks`} title={`${closed ? "Show" : "Hide"} ${group.vehicle} tasks`} onClick={() => setCollapsed((c) => ({ ...c, [group.vehicle]: !closed }))}
                  className="flex h-11 min-w-11 shrink-0 touch-manipulation items-center gap-1 rounded-sm px-2 text-left hover:bg-accent">
                  <ChevronRight className={cn("size-4 shrink-0", !closed && "rotate-90")} strokeWidth={1.5} />
                  <span className="flex flex-col leading-tight">
                    <b className="whitespace-nowrap text-xs">{group.vehicle}</b>
                    {group.sample && <span className="text-[10px] text-foreground/50">Sample</span>}
                  </span>
                </button>
                {!closed && <StageList group={group} label={`${group.vehicle} task stages`} />}
              </section>
            );
          })}</div>}
        </div>
      </div>
    </footer>
  );
}
