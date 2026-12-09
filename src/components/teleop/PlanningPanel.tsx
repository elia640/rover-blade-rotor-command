import { useState } from "react";
import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown, CirclePlus } from "lucide-react";

/** Reference-based operation draft; no operation is submitted or persisted here. */
export function PlanningPanel({ onBack }: { onBack: () => void }) {
  const [collapsed, setCollapsed] = useState(false);
  const [general, setGeneral] = useState(true);
  const [enemies, setEnemies] = useState(false);
  const [nonCombatant, setNonCombatant] = useState(false);
  const [aoNotice, setAoNotice] = useState(false);
  return <section aria-label="Planning screen" className="flex min-h-0 flex-1 bg-map-grid">
    <div className="relative flex min-h-0 shrink-0" style={{ width: collapsed ? 0 : "min(400px, 75vw / var(--ui-zoom, 1))" }}>
      <aside aria-label="Planning menu" className={`w-full overflow-y-auto bg-panel ${collapsed ? "hidden" : ""}`}>
        <header className="flex h-[68px] items-center gap-3 bg-header1 px-3">
          <button type="button" aria-label="Back to Vehicle" onClick={onBack} className="flex size-11 shrink-0 touch-manipulation items-center justify-center"><ChevronLeft className="size-7" /></button>
          <h1 className="text-xl font-medium">New Operation</h1>
        </header>
        <button type="button" aria-expanded={general} aria-controls="planning-general" onClick={() => setGeneral(!general)} className="flex h-12 w-full touch-manipulation items-center justify-between bg-header2 px-3 text-lg">General{general ? <ChevronUp className="size-7 text-muted-foreground" /> : <ChevronDown className="size-7 text-muted-foreground" />}</button>
        <div id="planning-general" hidden={!general} className="space-y-3 px-3 pb-4 pt-3">
          <fieldset className="rounded-sm border border-foreground px-3 pb-2"><legend className="px-1 text-xs">Name *</legend><input aria-label="Name" required defaultValue="operation18" className="h-11 w-full bg-transparent text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" /></fieldset>
          <fieldset className="rounded-sm border border-foreground px-3 pb-2"><legend className="px-1 text-xs">Description</legend><input aria-label="Description" defaultValue="description" className="h-11 w-full bg-transparent text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" /></fieldset>
          <div className="grid grid-cols-2 gap-2">
            {(["Time Frame Start", "Time Frame End"] as const).map((label) => <label key={label} className="flex min-w-0 flex-col gap-1 rounded-sm border border-foreground p-2 text-xs"><span>{label}</span><input type="date" aria-label={label} className="h-11 min-w-0 w-full bg-transparent text-xs [color-scheme:dark] focus-visible:outline-ring" /></label>)}
          </div>
          <button type="button" aria-label="Set AO" onClick={() => setAoNotice(!aoNotice)} className="mt-8 flex min-h-[60px] w-full touch-manipulation items-center justify-between gap-3 rounded-sm border border-destructive px-3 shadow-[0_0_4px_var(--destructive)]"><span>AO *</span><span className="text-muted-foreground">Please Set</span><CirclePlus className="size-6" /></button>
          {aoNotice && <p role="status" className="text-sm text-muted-foreground">AO selection is not connected yet.</p>}
        </div>
        <button type="button" aria-expanded={enemies} aria-controls="planning-enemies" onClick={() => setEnemies(!enemies)} className="mt-1 flex h-12 w-full touch-manipulation items-center justify-between bg-header2 px-3 text-lg">Enemies{enemies ? <ChevronUp className="size-7 text-muted-foreground" /> : <ChevronDown className="size-7 text-muted-foreground" />}</button>
        <div id="planning-enemies" hidden={!enemies} className="p-3 text-sm text-muted-foreground">No items to display.</div>
        <button type="button" aria-expanded={nonCombatant} aria-controls="planning-non-combatant" onClick={() => setNonCombatant(!nonCombatant)} className="mt-1 flex h-12 w-full touch-manipulation items-center justify-between bg-header2 px-3 text-lg">Non-Combatant{nonCombatant ? <ChevronUp className="size-7 text-muted-foreground" /> : <ChevronDown className="size-7 text-muted-foreground" />}</button>
        <div id="planning-non-combatant" hidden={!nonCombatant} className="p-3 text-sm text-muted-foreground">No items to display.</div>
      </aside>
      <button type="button" aria-label={collapsed ? "Expand Planning menu" : "Collapse Planning menu"} onClick={() => setCollapsed(!collapsed)} className="absolute left-full top-[260px] z-10 flex h-[68px] w-11 touch-manipulation items-center justify-center rounded-r-3xl bg-panel text-muted-foreground">{collapsed ? <ChevronRight className="size-5" /> : <ChevronLeft className="size-5" />}</button>
    </div>
    <div className="min-w-0 flex-1" />
  </section>;
}