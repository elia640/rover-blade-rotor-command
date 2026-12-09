import { useState } from "react";
import { ChevronDown, ChevronUp, ChevronLeft, Home, Plus } from "lucide-react";

export function PlanningPhase({ name, onBack }: { name: string; onBack: () => void }) {
  const [open, setOpen] = useState<string[]>(["Tasks"]);
  const [tab, setTab] = useState("NAVIGATION");
  return <>
    <header className="flex min-h-[80px] items-center gap-3 bg-header1 px-3">
      <button type="button" aria-label="Back to operation details" onClick={onBack} className="flex size-11 items-center justify-center"><ChevronLeft /></button>
      <div className="min-w-0 flex-1"><p className="truncate text-sm text-muted-foreground">Mission: Mission1</p><h1 className="text-xl">Phase1</h1></div>
      <button type="button" aria-label="Operation details" onClick={onBack} className="flex size-11 items-center justify-center"><Home className="size-5" /></button>
    </header>
    {["General", "Constraints", "Enemies", "Non-Combatant", "Tasks", "Timeline"].map((title) => <div key={title}>
      <button type="button" aria-expanded={open.includes(title)} onClick={() => setOpen((s) => s.includes(title) ? s.filter((t) => t !== title) : [...s, title])} className="mt-1 flex h-12 w-full touch-manipulation items-center justify-between bg-header2 px-3 text-lg">{title}{open.includes(title) ? <ChevronUp className="size-7 text-muted-foreground" /> : <ChevronDown className="size-7 text-muted-foreground" />}</button>
      {open.includes(title) && (title === "Tasks" ? <>
        <div role="tablist" aria-label="Task type" className="grid grid-cols-2 bg-header2">{["NAVIGATION", "FOLLOW"].map((t) => <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`h-11 border-b-2 text-sm ${tab === t ? "border-info text-info" : "border-input"}`}>{t}</button>)}</div>
        <div className="flex min-h-12 items-center justify-end gap-3 border-b border-input px-3"><span className="text-right text-sm text-muted-foreground">{tab.toLowerCase()}:<br /><span className="text-foreground">0</span></span><span title="Task creation is not connected" className="flex size-11 items-center justify-center rounded-full bg-info"><Plus className="size-6" /></span></div>
        <p className="border-b border-input py-2 text-center text-sm">Click to add + items</p>
      </> : <p className="p-3 text-sm text-muted-foreground">{title === "General" ? name : "No items to display."}</p>)}
    </div>)}
  </>;
}