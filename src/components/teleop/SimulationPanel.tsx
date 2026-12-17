import { Gamepad2, RotateCcw, X } from "lucide-react";
import type { RefObject } from "react";
import { Button } from "@/components/ui/button";
import { LIMITS, type ImplementState, type VehicleAttitude } from "./implements";
import { HealthIcon } from "./HealthIcons";
import { statusText } from "./HealthMenu";
import { MAX_SATELLITES, STATUS_LABEL, COUNTDOWN_MAX_SECONDS, ZUPT_DEFAULT_SECONDS, formatCountdown, satelliteStatus, countdownStatus, type HealthItem, type PlatformKey, type SystemKey } from "./health";
import { cn } from "@/lib/utils";
import { IntercomSimulation } from "@/components/intercom/IntercomSimulation";
import type { Intercom } from "@/components/intercom/useIntercom";

import { constructionProgress, isTaskCompleted, taskPercent, segmentStatuses, SEGMENT_STATUS_LABELS, type ClearingTask, type SegmentStatus } from "@/lib/planning";

interface Props {
  xboxAnchor: RefObject<HTMLButtonElement | null>;
  xboxOpen: boolean;
  onXboxToggle: () => void;
  tasks: ClearingTask[];
  /** 0 = none, 1 = sample tasks for this vehicle, 2 = also a sample second vehicle in the stage strip. */
  sampleVehicles: 0 | 1 | 2;
  onSampleVehicles: (count: 0 | 1 | 2) => void;
  activeTaskId: string | null;
  onTaskChange: (id: string) => void;
  onConstructionProgress: (completed: number) => void;
  onBreachPercent: (percent: number) => void;
  onTaskCompleted: (completed: boolean) => void;
  state: ImplementState;
  attitude: VehicleAttitude;
  onImplement: (key: keyof ImplementState, value: number) => void;
  onAttitude: (key: keyof VehicleAttitude, value: number) => void;
  onReset: () => void;
  onClose: () => void;
  onSegmentStatus: (index: number, status: SegmentStatus) => void;
  systemHealth: HealthItem<SystemKey>[];
  platformHealth: HealthItem<PlatformKey>[];
  onCycleHealth: (group: "system" | "platform", key: string) => void;
  intercom: Intercom;
  satellites: number;
  onSatellites: (n: number) => void;
  /** Location-menu timer (seconds left). */
  timerSeconds: number;
  onTimerSeconds: (s: number) => void;
  /** ZUPT stop countdown (seconds left) — independent of the location timer. */
  zuptSeconds: number;
  onZuptSeconds: (s: number) => void;
}

export function SimulationPanel({ sampleVehicles, onSampleVehicles, xboxAnchor, xboxOpen, onXboxToggle, tasks, activeTaskId, onTaskChange, onConstructionProgress, onBreachPercent, onTaskCompleted, onSegmentStatus, state, attitude, onImplement, onAttitude, onReset, onClose, systemHealth, platformHealth, onCycleHealth, intercom, satellites, onSatellites, timerSeconds, onTimerSeconds, zuptSeconds, onZuptSeconds }: Props) {
  const activeTask = tasks.find((task) => task.id === activeTaskId);
  const progress = activeTask ? constructionProgress(activeTask) : null;
  const fields = [
    { key: "bladeHeight" as const, label: "Blade height", unit: "cm", ...LIMITS.bladeHeight },
    { key: "bladeAngle" as const, label: "Blade tilt", unit: "°", ...LIMITS.bladeAngle },
    { key: "bladePitch" as const, label: "Blade pitch", unit: "°", min: -20, max: 20, step: 1 },
    { key: "rotorHeight" as const, label: "Riper height", unit: "cm", ...LIMITS.rotorHeight },
    { key: "rotorAngle" as const, label: "Riper angle", unit: "°", ...LIMITS.rotorAngle },
  ];
  return (
    <section aria-label="Value simulation" data-implement-ui className="w-[300px] max-w-full rounded-md border border-input bg-panel/95 p-3 text-xs shadow-glow-active backdrop-blur-sm">
      <div className="mb-2 flex items-center justify-between border-b border-border pb-2">
        <span className="font-semibold text-primary">SIMULATION</span>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="size-10" aria-label="Reset simulation" title="Reset simulation" onClick={onReset}><RotateCcw /></Button>
          <Button variant="ghost" size="icon" className="size-10" aria-label="Close simulation" title="Close simulation" onClick={onClose}><X /></Button>
        </div>
      </div>
      <Button ref={xboxAnchor} variant="outline" aria-label="Xbox controller" aria-pressed={xboxOpen} onClick={onXboxToggle} className={cn("mb-3 h-11 w-full justify-start border-input", xboxOpen && "bg-info")}><Gamepad2 className="size-6" /> Xbox controller</Button>
      <label className="mb-3 flex flex-col gap-1 text-muted-foreground">Sample tasks
        <select aria-label="Simulation sample tasks" value={sampleVehicles} onChange={(e) => onSampleVehicles(Number(e.target.value) as 0 | 1 | 2)} className="h-11 w-full rounded-sm border border-input bg-panel px-2 text-sm text-foreground">
          <option value={0}>None</option>
          <option value={1}>1 task (this vehicle)</option>
          <option value={2}>2 tasks (2 vehicles)</option>
        </select>
      </label>
      <label className="mb-3 flex flex-col gap-1 text-muted-foreground">Current task
        <select aria-label="Simulation current task" disabled={!tasks.length} value={activeTaskId ?? ""} onChange={(e) => onTaskChange(e.target.value)} className="h-11 w-full rounded-sm border border-input bg-panel px-2 text-sm text-foreground disabled:opacity-50">
          {!tasks.length && <option value="">No ready tasks</option>}
          {tasks.map((task, index) => <option key={task.id} value={task.id}>{index + 1}. {task.name}</option>)}
        </select>
      </label>
      {activeTask && activeTask.kind !== "breach" && activeTask.kind !== "construction" && <div className="mb-3 border-y border-input py-2"><label className="flex min-h-11 items-center gap-3"><input type="checkbox" aria-label="Simulate task completed" checked={isTaskCompleted(activeTask)} onChange={(e) => onTaskCompleted(e.target.checked)} className="size-5 accent-success" />Task completed</label>
        {segmentStatuses(activeTask).map((status, index) => <label key={index} className="flex min-h-11 items-center justify-between gap-2 py-0.5">Segment {index + 1}
          <select aria-label={`Segment ${index + 1} result`} value={status} onChange={(e) => onSegmentStatus(index, e.target.value as SegmentStatus)} className="h-11 w-36 rounded-sm border border-input bg-panel px-2 text-sm text-foreground">{(Object.keys(SEGMENT_STATUS_LABELS) as SegmentStatus[]).map((s) => <option key={s} value={s}>{SEGMENT_STATUS_LABELS[s]}</option>)}</select>
        </label>)}
        <p className="text-muted-foreground">Simulation only — no vehicle command.</p></div>}
      {activeTask?.kind === "breach" && <div className="mb-3 space-y-2 border-y border-input py-2">
        <label className="grid grid-cols-[1fr_auto] gap-x-2 gap-y-1"><span>Breach execution</span><output className="tabular-nums">{taskPercent(activeTask)}%</output>
          <input type="range" aria-label="Breach execution percent" min={0} max={100} step={1} value={taskPercent(activeTask)} onChange={(e) => onBreachPercent(Number(e.target.value))} className="col-span-2 h-11 w-full touch-pan-y accent-active" /></label>
        <p className="text-muted-foreground">Simulation only — no vehicle command.</p>
      </div>}
      {activeTask?.kind === "construction" && progress && <div className="mb-3 space-y-2 border-y border-input py-2">
        <p>Construction simulation: {progress.completed}/{progress.total} · {taskPercent(activeTask)}%</p>
        <div className="grid grid-cols-2 gap-2"><Button variant="outline" className="h-11" aria-label="Undo completed strip" disabled={!progress.completed} onClick={() => onConstructionProgress(progress.completed - 1)}>Undo strip</Button><Button variant="outline" className="h-11" aria-label="Complete next strip" disabled={!progress.remaining} onClick={() => onConstructionProgress(progress.completed + 1)}>Complete strip</Button></div>
        <p className="text-muted-foreground">Simulation only — no vehicle command.</p>
      </div>}
      <div className="flex flex-col gap-1">
        {fields.map(({ key, label, unit, min, max, step }) => <label key={key} className="grid grid-cols-[1fr_auto] gap-x-2 gap-y-1">
          <span className="text-muted-foreground">{label}</span><output className="tabular-nums">{state[key] ?? 0}{unit}</output>
          <input aria-label={label} type="range" min={min} max={max} step={step} value={state[key] ?? 0} onChange={(e) => onImplement(key, Number(e.target.value))} className="col-span-2 h-7 w-full touch-pan-y accent-active" />
        </label>)}
        <div className="border-t border-border" />
        {(["pitch", "roll"] as const).map((key) => <label key={key} className="grid grid-cols-[1fr_auto] gap-x-2 gap-y-1">
          <span className="capitalize text-muted-foreground">Vehicle {key}</span><output className="tabular-nums">{attitude[key]}°</output>
          <input aria-label={`Vehicle ${key}`} type="range" min={key === "pitch" ? -40 : -60} max={key === "pitch" ? 40 : 60} step={1} value={attitude[key]} onChange={(e) => onAttitude(key, Number(e.target.value))} className="col-span-2 h-7 w-full touch-pan-y accent-active" />
        </label>)}
      </div>
      <svg viewBox="0 0 64 34" className="mx-auto mt-2 h-10 w-20 text-primary" aria-label="Riper simulation preview">
        <line x1="5" y1="28" x2="59" y2="28" className="stroke-muted-foreground" strokeDasharray="2 2" />
        <g transform={`translate(0 ${-state.rotorHeight * .08}) rotate(${-state.rotorAngle} 32 5)`} className={state.rotorHeight < 0 ? "fill-destructive" : "fill-primary"}>
          <path d="M29 4 H35 V22 L33 28 H31 L29 22 Z" />
        </g>
      </svg>
      <div className="mt-2 border-t border-border pt-2">
        <div className="mb-1 text-muted-foreground">Status (tap to cycle OK → Warning → Fault)</div>
        {([["system", systemHealth], ["platform", platformHealth]] as const).map(([group, items]) => <div key={group} className="mb-1 flex flex-wrap gap-1">
          {items.map((item) => <button key={item.key} type="button" onClick={() => onCycleHealth(group, item.key)}
            aria-label={`Simulate ${item.label}: ${STATUS_LABEL[item.status]}`} title={`${item.label}: ${STATUS_LABEL[item.status]}`}
            className={cn("flex size-10 items-center justify-center rounded-sm border border-border hover:bg-accent", statusText[item.status])}>
            <HealthIcon id={item.key} className="size-6" />
          </button>)}
        </div>)}
      </div>
      <div className="mt-2 flex flex-col gap-1 border-t border-border pt-2">
        <div className="text-muted-foreground">Location</div>
        <label className="grid grid-cols-[1fr_auto] gap-x-2 gap-y-1">
          <span className="text-muted-foreground">Satellites</span>
          <output className={cn("tabular-nums font-bold", statusText[satelliteStatus(satellites)])}>{satellites}</output>
          <input aria-label="Satellites" type="range" min={0} max={MAX_SATELLITES} step={1} value={satellites} onChange={(e) => onSatellites(Number(e.target.value))} className="col-span-2 h-7 w-full touch-pan-y accent-active" />
        </label>
        <label className="grid grid-cols-[1fr_auto] gap-x-2 gap-y-1">
          <span className="text-muted-foreground">Location timer</span>
          <output className={cn("tabular-nums font-bold", statusText[countdownStatus(timerSeconds)])}>{formatCountdown(timerSeconds)}</output>
          <input aria-label="Location timer (seconds)" type="range" min={0} max={COUNTDOWN_MAX_SECONDS} step={5} value={timerSeconds} onChange={(e) => onTimerSeconds(Number(e.target.value))} className="col-span-2 h-7 w-full touch-pan-y accent-active" />
        </label>
        <div className="mt-1 border-t border-border pt-1 text-muted-foreground">ZUPT alert</div>
        <label className="grid grid-cols-[1fr_auto] gap-x-2 gap-y-1">
          <span className="text-muted-foreground">ZUPT stop countdown</span>
          <output className={cn("tabular-nums font-bold", statusText[countdownStatus(zuptSeconds)])}>{formatCountdown(zuptSeconds)}</output>
          <input aria-label="ZUPT stop countdown (seconds)" type="range" min={0} max={COUNTDOWN_MAX_SECONDS} step={5} value={zuptSeconds} onChange={(e) => onZuptSeconds(Number(e.target.value))} className="col-span-2 h-7 w-full touch-pan-y accent-active" />
        </label>
        <div className="grid grid-cols-2 gap-1">
          <Button variant="outline" className="h-10 border-input" onClick={() => onZuptSeconds(ZUPT_DEFAULT_SECONDS)}>Start ZUPT {ZUPT_DEFAULT_SECONDS}s</Button>
          <Button variant="outline" className="h-10 border-input" disabled={zuptSeconds <= 0} onClick={() => onZuptSeconds(0)}>Clear</Button>
        </div>
      </div>
      <IntercomSimulation ic={intercom} />
    </section>
  );
}