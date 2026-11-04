import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Gauge, Menu, MonitorCog, X } from "lucide-react";
import type { ReactNode } from "react";
import { EngineIcon } from "./icons";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { ENGINE_HOURS_START, ODOMETER_KM_START, SYSTEM_HOURS_START, formatHms, formatKm } from "./runHours";
import { UI_ZOOM_CLASS, layoutViewport, toLayoutPx } from "./uiScale";

/** Same tabs as the NADAV&IZHAKI "Systems Control Center", in English. */
const TABS = [
  { value: "software", label: "Software" },
  { value: "hardware", label: "Hardware" },
  { value: "features", label: "Features" },
  { value: "alerts", label: "Alerts" },
  { value: "bits", label: "Self-tests" },
  { value: "batteries", label: "Batteries" },
  { value: "logs", label: "Logs" },
] as const;

/** Seconds since the console opened — drives the running-hour counters even while the window is closed. */
function useElapsedSeconds() {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => clearInterval(id);
  }, []);
  return elapsed;
}

const EmptyNote = () => <p className="px-4 py-3.5 text-sm text-muted-foreground">No items to display</p>;

function HourTile({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-3 rounded-sm border border-input bg-header2 px-3 py-2.5">
      <span className="shrink-0 text-muted-foreground [&_svg]:size-8" aria-hidden>{icon}</span>
      <div className="flex min-w-0 flex-col gap-1">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="text-[22px] font-bold leading-none tabular-nums">{value}</span>
      </div>
    </div>
  );
}

/** Three-line menu button: opens the draggable Systems Control Center window. */
export function SystemsCenter() {
  const [open, setOpen] = useState(false);
  const elapsed = useElapsedSeconds();
  const panelRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; left: number; top: number; w: number; h: number; ox: number; oy: number } | null>(null);

  const startDrag = (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest("button")) return;
    const r = panelRef.current?.getBoundingClientRect();
    if (!r) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, left: toLayoutPx(r.left), top: toLayoutPx(r.top), w: toLayoutPx(r.width), h: toLayoutPx(r.height), ox: offset.x, oy: offset.y };
  };
  const moveDrag = (e: PointerEvent<HTMLElement>) => {
    const s = drag.current;
    if (!s) return;
    const vp = layoutViewport();
    const dx = Math.max(8 - s.left, Math.min(vp.w - s.w - 8 - s.left, toLayoutPx(e.clientX - s.x)));
    const dy = Math.max(8 - s.top, Math.min(vp.h - s.h - 8 - s.top, toLayoutPx(e.clientY - s.y)));
    setOffset({ x: s.ox + dx, y: s.oy + dy });
  };
  const endDrag = () => { drag.current = null; };

  return (
    <Popover open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setOffset({ x: 0, y: 0 }); drag.current = null; } }}>
      <PopoverTrigger asChild>
        <button type="button" aria-label="Systems control center" title="Systems control center"
          className={cn("flex size-11 touch-manipulation items-center justify-center rounded-sm hover:bg-accent", open ? "text-primary" : "text-foreground")}>
          <Menu className="size-5" />
        </button>
      </PopoverTrigger>
      <PopoverContent ref={panelRef} style={{ translate: `${offset.x}px ${offset.y}px` }} side="bottom" align="start" sideOffset={6} collisionPadding={12}
        onOpenAutoFocus={(e) => e.preventDefault()} aria-label="Systems control center"
        className={cn(UI_ZOOM_CLASS, "z-[70] w-[min(820px,calc(100vw/var(--ui-zoom,1)-24px))] overflow-y-auto rounded-sm border-input bg-panel p-0 text-foreground shadow-2xl")}>
        <header onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag}
          className="flex cursor-move touch-none select-none items-center justify-between gap-3 border-b border-input py-1.5 pl-4 pr-1.5">
          <h2 className="text-xl font-semibold">Systems Control Center</h2>
          <button type="button" aria-label="Close systems control center" onClick={() => setOpen(false)}
            className="flex size-11 touch-manipulation items-center justify-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground">
            <X className="size-5" />
          </button>
        </header>
        <Tabs defaultValue="logs">
          <TabsList aria-label="Systems control center tabs" className="grid h-12 w-full grid-cols-7 rounded-none border-b border-input bg-transparent p-0">
            {TABS.map((t) => (
              <TabsTrigger key={t.value} value={t.value}
                className="h-full touch-manipulation rounded-none border-b-2 border-transparent text-[15px] font-semibold text-muted-foreground hover:text-foreground data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none">
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="logs" className="m-0 p-4">
            <div className="grid grid-cols-4 gap-3">
              <HourTile label="Engine hours" icon={<EngineIcon />} value={formatHms(ENGINE_HOURS_START + elapsed)} />
              <HourTile label="System hours" icon={<MonitorCog strokeWidth={1.6} />} value={formatHms(SYSTEM_HOURS_START + elapsed)} />
              <HourTile label="Odometer" icon={<Gauge strokeWidth={1.6} />} value={formatKm(ODOMETER_KM_START)} />
            </div>
          </TabsContent>
          {TABS.filter((t) => t.value !== "logs").map((t) => (
            <TabsContent key={t.value} value={t.value} className="m-0"><EmptyNote /></TabsContent>
          ))}
        </Tabs>
      </PopoverContent>
    </Popover>
  );
}
