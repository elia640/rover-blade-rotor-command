import { useState } from "react";
import { ChevronDown, ChevronUp, ChevronLeft, Home, Plus, Save } from "lucide-react";
import type { AreaDraft, ConstructionSettings, BreachSettings, MaterialDirection, TaskKind } from "@/lib/planning";
import { BREACH_HEIGHTS, BLADE_HEIGHTS, bladeHeightLabel, MATERIAL_DIRECTIONS, MATERIAL_DIRECTION_LABELS, CONSTRUCTION_DEPTH_LIMITS, setConstructionDepth, setBreachDistance, constructionLength } from "@/lib/planning";
import { PlanningValueControl } from "./PlanningValueControl";
import { MaterialDirectionIcon } from "./clearingIcons";
import { AUTO_LIMITS, GEARS, OBSTACLE_POLICIES, setAutoValue, type AutoSettings } from "./autoDrive";

type Props = {
  construction?: ConstructionSettings; onConstruction?: (settings: ConstructionSettings) => void;
  breach?: BreachSettings; onBreach?: (settings: BreachSettings) => void;
  onResize?: (meters: number) => void;
  kind: TaskKind; auto: AutoSettings; onAuto: (settings: AutoSettings) => void;
  route: AreaDraft; name: string; height: number; direction: MaterialDirection;
  onName: (name: string) => void; onHeight: (height: number) => void;
  onDirection: (direction: MaterialDirection) => void;
  onDraw: () => void; onClear: () => void; onSave: () => void; onBack: () => void;
};
export function PlanningRouteTask(props: Props) {
  const [open, setOpen] = useState(["Way Points", "Behaviors"]);
  return <>
    <header className="flex min-h-20 items-center gap-2 bg-header1 px-3">
      <button type="button" aria-label="Back to Phase1" onClick={props.onBack} className="flex size-11 shrink-0 items-center justify-center"><ChevronLeft /></button>
      <div className="min-w-0 flex-1"><p className="text-sm text-muted-foreground">Phase: Phase1</p><h1 className="text-xl">New Task</h1></div>
      <button type="button" aria-label="Task home" onClick={props.onBack} className="flex size-11 shrink-0 items-center justify-center"><Home className="size-5" /></button>
      <button type="button" onClick={props.onSave} className="flex h-11 shrink-0 items-center gap-2 rounded-sm bg-info px-3 text-sm"><Save className="size-5" />SAVE</button>
    </header>
    <p className="px-3 py-2 text-sm text-info">{props.kind === "navigation" ? "Navigation" : props.kind === "construction" ? "BELT CONSTRUCTION" : props.kind === "breach" ? "BELT BREACH" : "Route clearing"}</p>
    {["General", "Way Points", "Behaviors"].map((title) => <div key={title}>
      <button type="button" aria-expanded={open.includes(title)} onClick={() => setOpen((s) => s.includes(title) ? s.filter((t) => t !== title) : [...s, title])} className="mt-1 flex h-12 w-full items-center justify-between bg-header2 px-3 text-lg">{title}{open.includes(title) ? <ChevronUp /> : <ChevronDown />}</button>
      {open.includes(title) && (title === "General" ? <label className="flex flex-col gap-2 p-3 text-sm">Name<input aria-label="Route task name" value={props.name} onChange={(e) => props.onName(e.target.value)} className="h-11 rounded-sm border border-input bg-transparent px-3" /></label> : title === "Way Points" ? <>
        <div className="flex items-center justify-between gap-3 border-b border-input p-3"><p className="text-xs text-info">{(props.kind === "breach" || props.kind === "construction") ? <>Press + to place two belt endpoints.<br />The second point completes the line.</> : <>Press + to place way points.<br />Double-tap the last point to save.</>}</p><button type="button" onClick={props.onClear} className="h-11 rounded-sm border border-input px-3 text-sm">CLEAN</button></div>
        <div className="p-4"><h2 className="border-b border-input pb-3">Coordinate List ({props.route.points.length})</h2>
          <ol className="max-h-40 overflow-y-auto text-sm">{props.route.points.map((p, i) => <li key={i} className="flex justify-between border-b border-input py-2"><span>{i + 1}</span><span>{p.lat.toFixed(6)}, {p.lng.toFixed(6)}</span></li>)}</ol>
          <div className="my-6 flex items-center gap-2"><span className="flex-1 border-t border-dashed border-info" /><button type="button" aria-label={(props.kind === "breach" || props.kind === "construction") ? "Add belt endpoints" : "Add route way points"} aria-pressed={props.route.drawing} onClick={props.onDraw} className="flex size-11 items-center justify-center rounded-full border border-dashed border-info text-info"><Plus /></button><span className="flex-1 border-t border-dashed border-info" /></div>
          {props.route.complete && <p className="text-sm text-info">Route saved for this session.</p>}
          {props.kind === "construction" && props.route.complete && <p className="mt-3 text-xs text-muted-foreground">Drag a black point to change the belt length, the move handle to move the whole area, and the rotate handle to rotate it.</p>}
          {props.kind === "breach" && props.route.complete && <p className="mt-3 text-xs text-muted-foreground">Drag either black point to move the whole belt. Drag the rotate handle on the orthophoto to rotate it.</p>}
        </div>
      </> : props.kind === "navigation" ? <div className="space-y-3 p-4">
        {(["speed", "corridor"] as const).map((key) => <label key={key} className="flex flex-col gap-2 text-sm"><span className="flex justify-between"><span>{key === "speed" ? "Velocity" : "Corridor"}</span><span>{props.auto[key]} {key === "speed" ? "km/h" : "m"}</span></span><input type="range" aria-label={key === "speed" ? "Velocity" : "Corridor"} {...AUTO_LIMITS[key]} value={props.auto[key]} onChange={(e) => props.onAuto({ ...props.auto, [key]: setAutoValue(key, Number(e.target.value)) })} className="h-11 w-full accent-info" /></label>)}
        <fieldset><legend className="mb-2 text-sm">Gear</legend><div className="grid grid-cols-3">{GEARS.map((gear) => <button key={gear} type="button" aria-label={`Gear ${gear}`} aria-pressed={props.auto.gear === gear} onClick={() => props.onAuto({ ...props.auto, gear })} className={`h-11 border border-input ${props.auto.gear === gear ? "bg-info" : ""}`}>{gear}</button>)}</div></fieldset>
        <fieldset><legend className="mb-2 text-sm">Obstacle attitude</legend><div className="grid grid-cols-3">{OBSTACLE_POLICIES.map((policy) => <button key={policy.value} type="button" aria-label={policy.label} aria-pressed={props.auto.obstacles === policy.value} onClick={() => props.onAuto({ ...props.auto, obstacles: policy.value })} className={`flex min-h-12 items-center justify-center border border-input text-[10px] font-semibold ${props.auto.obstacles === policy.value ? "bg-info" : ""}`}>{policy.label}</button>)}</div></fieldset>
      </div> : props.kind === "construction" && props.construction ? <div className="space-y-4 p-4">
        {(() => { const length = constructionLength(props.route.points); return <>
          <PlanningValueControl disabled label="Belt height" value={3} min={0} max={10} unit="m" onChange={() => {}} />
          <PlanningValueControl label="Belt length" value={Math.round(length)} min={4} max={Math.max(100, Math.ceil((length + 1) / 100) * 100)} unit="m" onChange={(value) => props.onResize?.(Math.max(4, value))} />
          <PlanningValueControl label="Work depth" value={props.construction?.length ?? 80} min={CONSTRUCTION_DEPTH_LIMITS.min} max={CONSTRUCTION_DEPTH_LIMITS.max} unit="m" onChange={(value) => props.construction && props.onConstruction?.({ ...props.construction, length: setConstructionDepth(value) })} />
          <p className="text-xs text-muted-foreground">Belt length also follows the two points on the orthophoto.</p>
        </>; })()}
        <fieldset><legend className="mb-2 text-sm">Construction direction (relative to points 1 → 2)</legend><div className="grid grid-cols-2">{(["Left", "Right"] as const).map((direction) => <button key={direction} type="button" aria-label={`Construction direction ${direction}`} aria-pressed={props.construction?.direction === direction} onClick={() => props.construction && props.onConstruction?.({ ...props.construction, direction })} className={`h-12 border border-input text-sm ${props.construction?.direction === direction ? "bg-info" : "bg-panel"}`}>{direction}</button>)}</div></fieldset>
        <p className="text-xs text-muted-foreground">Move and rotate before SAVE. Saving locks the work area and all settings.</p>
      </div> : props.kind === "breach" && props.breach ? <div className="space-y-4 p-4">
        <fieldset><legend className="mb-2 text-sm">Breach height</legend><div className="grid grid-cols-2">{BREACH_HEIGHTS.map((height) => <button key={height} type="button" aria-pressed={props.breach?.height === height} onClick={() => props.breach && props.onBreach?.({ ...props.breach, height })} className={`min-h-12 border border-input text-sm ${props.breach?.height === height ? "bg-info" : "bg-panel"}`}>{height}</button>)}</div></fieldset>
        <fieldset><legend className="mb-2 text-sm">Breach direction (relative to points 1 → 2)</legend><div className="grid grid-cols-2">{(["Left", "Right"] as const).map((direction) => <button key={direction} type="button" aria-label={`Breach direction ${direction}`} aria-pressed={props.breach?.direction === direction} onClick={() => props.breach && props.onBreach?.({ ...props.breach, direction })} className={`h-12 border border-input text-sm ${props.breach?.direction === direction ? "bg-info" : "bg-panel"}`}>{direction}</button>)}</div></fieldset>
        {(["before", "after"] as const).map((key) => <PlanningValueControl key={key} label={`Distance ${key} belt`} value={props.breach?.[key] ?? 0} min={0} max={Math.max(200, Math.ceil((props.breach?.[key] ?? 0) / 100) * 100)} unit="m" onChange={(value) => props.breach && props.onBreach?.({ ...props.breach, [key]: setBreachDistance(value) })} />)}
      </div> : <div className="space-y-5 p-4">
        <fieldset><legend className="mb-3 text-sm">Blade height</legend><div className="grid grid-cols-4">{BLADE_HEIGHTS.map((height) => <button key={height} type="button" aria-label={`Blade height ${bladeHeightLabel(height)}`} aria-pressed={props.height === height} onClick={() => props.onHeight(height)} className={`h-12 border border-input text-sm font-bold ${props.height === height ? "bg-info text-foreground" : "bg-panel"}`}>{bladeHeightLabel(height)}</button>)}</div></fieldset>
        <fieldset><legend className="mb-3 text-sm">Material clearing direction</legend><div className="grid grid-cols-2">{MATERIAL_DIRECTIONS.map((direction) => <button key={direction} type="button" aria-label={`Material clearing ${MATERIAL_DIRECTION_LABELS[direction]}`} aria-pressed={props.direction === direction} onClick={() => props.onDirection(direction)} className={`flex h-12 items-center justify-center gap-2 border border-input text-sm ${props.direction === direction ? "bg-info text-foreground" : "bg-panel"}`}><MaterialDirectionIcon direction={direction} className="size-5" />{MATERIAL_DIRECTION_LABELS[direction]}</button>)}</div></fieldset>
      </div>)}
    </div>)}
  </>;
}