import { useEffect, useRef, useState } from "react";
import {
  X, ChevronLeft, ChevronRight, Video, Expand, Shrink, UserRound, ArrowUp, ArrowDown,
  ArrowLeft, ArrowRight, Plus, Minus, Home, Lock, Unlock, Sun, Thermometer, VideoOff, Contrast,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import popFeed from "@/assets/pop-desert-feed.mp4.asset.json";
import riperFeed from "@/assets/riper-desert-feed.mp4.asset.json";
import { layoutViewport, toLayoutPx } from "./uiScale";

export type CameraSource = "pop" | "rotor";
/** Thermal polarity: "white" = hot shown white, "black" = hot shown black. */
type Polarity = "white" | "black";

interface Props {
  rotorOnly: boolean;
  initialSource: CameraSource;
  hasControl: boolean;
  onTakeControl: (take: boolean) => void;
  onClose: () => void;
  /** Reports the POP camera's pan (relative to the nose) and field of view so the map can draw it. */
  onPopView?: (view: { az: number; fov: number } | null) => void;
}

const BASE_W = 442;
const VEHICLE_HEADING = 332; // simulated vehicle heading (deg, field)
const pad3 = (n: number) => String(Math.round(((n % 360) + 360) % 360)).padStart(3, "0");

/** Top-down D9 silhouette, nose (blade) up. */
function D9Top({ c }: { c: number }) {
  return (
    <g stroke="var(--foreground)" strokeWidth={0.6} strokeLinejoin="round">
      <rect x={c - 11} y={c - 13} width={22} height={4} rx={1} fill="var(--info)" />
      <rect x={c - 8} y={c - 9} width={4} height={18} rx={1} fill="var(--header1)" />
      <rect x={c + 4} y={c - 9} width={4} height={18} rx={1} fill="var(--header1)" />
      <rect x={c - 4} y={c - 8} width={8} height={9} fill="var(--active)" />
      <rect x={c - 4.5} y={c + 1} width={9} height={7} rx={0.8} fill="var(--primary)" />
      <rect x={c - 2} y={c + 8} width={4} height={3} fill="var(--header1)" />
    </g>
  );
}

/** Compass in vehicle frame: vehicle nose fixed up, compass rotates with heading. */
function AzimuthDial({ az, fov }: { az: number; fov: number }) {
  const r = 46, c = 50;
  const pt = (deg: number, rad: number): [number, number] => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [c + rad * Math.cos(a), c + rad * Math.sin(a)];
  };
  const [x1, y1] = pt(az - fov / 2, r);
  const [x2, y2] = pt(az + fov / 2, r);
  const [ax, ay] = pt(az, r - 6);
  const field = VEHICLE_HEADING + az;
  return (
    <div className="relative h-[136px] w-[136px] shrink-0">
      <svg viewBox="0 0 100 100" className="h-full w-full">
        <circle cx={c} cy={c} r={r} fill="var(--background)" stroke="var(--active)" strokeOpacity={0.6} />
        <g transform={`rotate(${-VEHICLE_HEADING} ${c} ${c})`}>
          {Array.from({ length: 36 }, (_, i) => {
            const [a, b] = pt(i * 10, r);
            const [d, e] = pt(i * 10, r - (i % 9 === 0 ? 5 : 2.5));
            return <line key={i} x1={a} y1={b} x2={d} y2={e} stroke="var(--muted-foreground)" strokeWidth={0.5} />;
          })}
          {["N", "E", "S", "W"].map((l, i) => {
            const [x, y] = pt(i * 90, r - 10);
            return <text key={l} x={x} y={y + 2.5} fontSize={8} fontWeight={700} textAnchor="middle" fill="var(--muted-foreground)" transform={`rotate(${VEHICLE_HEADING} ${x} ${y})`}>{l}</text>;
          })}
        </g>
        <path d={`M${c},${c} L${x1},${y1} A${r},${r} 0 0 1 ${x2},${y2} Z`} fill="var(--success)" fillOpacity={0.3} stroke="var(--success)" strokeWidth={0.8} />
        <line x1={c} y1={c} x2={ax} y2={ay} stroke="var(--active)" strokeWidth={1.6} />
        <circle cx={ax} cy={ay} r={2} fill="var(--active)" />
        <circle cx={c} cy={c} r={15} fill="var(--panel)" stroke="var(--success)" strokeWidth={1.2} />
        <D9Top c={c} />
      </svg>
      <div className="pointer-events-none absolute -left-1 top-0 text-[11px] leading-tight text-muted-foreground">From<br /><b className="text-success">{pad3(field - fov / 2)}°</b></div>
      <div className="pointer-events-none absolute -right-1 top-0 text-right text-[11px] leading-tight text-muted-foreground">To<br /><b className="text-success">{pad3(field + fov / 2)}°</b></div>
      <div className="pointer-events-none absolute -left-1 bottom-0 text-[11px] leading-tight text-muted-foreground">Nose<br /><b className="text-foreground">{pad3(VEHICLE_HEADING)}°</b></div>
      <div className="pointer-events-none absolute -right-1 bottom-0 text-right text-[11px] leading-tight text-muted-foreground">Cam<br /><b className="text-active">{pad3(az)}°</b></div>
    </div>
  );
}

/** Floating, draggable observation camera card. */
export function CameraPanel({ rotorOnly, initialSource, hasControl, onTakeControl, onClose, onPopView }: Props) {
  const [src, setSrc] = useState<CameraSource>(rotorOnly ? "rotor" : initialSource);
  const [pos, setPos] = useState(() => ({ x: 8, y: typeof window !== "undefined" ? Math.max(120, layoutViewport().h - 420) : 400 }));
  const [big, setBig] = useState(false);
  const [zoom, setZoom] = useState(1.5);
  const [az, setAz] = useState(0);
  const [stowed, setStowed] = useState(false);
  const [thermal, setThermal] = useState(false);
  const [polarity, setPolarity] = useState<Polarity>("white");
  const [contrast, setContrast] = useState(100);
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const controlOpen = hasControl && src === "pop";
  const fov = Math.round(60 / zoom);
  useEffect(() => { onPopView?.(src === "pop" ? { az, fov } : null); }, [src, az, fov, onPopView]);
  useEffect(() => () => onPopView?.(null), [onPopView]);

  // Keep the whole card (including the control drawer) on screen when it grows or the screen resizes.
  const keepInside = (p: { x: number; y: number }) => {
    const w = card.current?.offsetWidth ?? BASE_W, h = card.current?.offsetHeight ?? 300;
    const vp = layoutViewport();
    return { x: Math.min(Math.max(0, vp.w - w), Math.max(0, p.x)), y: Math.min(Math.max(0, vp.h - h), Math.max(0, p.y)) };
  };
  useEffect(() => {
    const fit = () => setPos((p) => { const n = keepInside(p); return n.x === p.x && n.y === p.y ? p : n; });
    fit();
    const ro = card.current ? new ResizeObserver(fit) : null;
    if (card.current) ro?.observe(card.current);
    window.addEventListener("resize", fit);
    return () => { ro?.disconnect(); window.removeEventListener("resize", fit); };
  }, []);

  const onDown = (e: React.PointerEvent) => {
    if ((e.target as Element).closest("button")) return;
    drag.current = { dx: toLayoutPx(e.clientX) - pos.x, dy: toLayoutPx(e.clientY) - pos.y };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    setPos(keepInside({ x: toLayoutPx(e.clientX) - drag.current.dx, y: toLayoutPx(e.clientY) - drag.current.dy }));
  };
  const onUp = () => { drag.current = null; };
  const toggle = () => setSrc((s) => (s === "pop" ? "rotor" : "pop"));

  const key = "h-11 w-11 rounded-md border border-active/60 bg-gradient-to-b from-header1 to-panel text-foreground shadow-inner [&_svg]:size-6";
  const btn = (Icon: typeof ArrowUp, label: string, onClick: () => void, opts?: { disabled?: boolean; pressed?: boolean; className?: string }) => (
    <Button variant="ghost" size="icon" aria-label={label} title={label} aria-pressed={opts?.pressed} disabled={opts?.disabled ?? stowed} onClick={onClick}
      className={cn(key, opts?.pressed && "border-active bg-gradient-active shadow-glow-active", opts?.className)}>
      <Icon />
    </Button>
  );
  const popStowed = src === "pop" && stowed;
  const filter = src === "pop" && thermal
    ? `grayscale(1) ${polarity === "black" ? "invert(1)" : ""} contrast(${contrast}%)`
    : `contrast(${contrast}%)`;

  return (
    <div ref={card} className="fixed z-50 select-none overflow-hidden rounded-md border-2 border-info bg-panel shadow-2xl" style={{ left: pos.x, top: pos.y, width: Math.min(big ? BASE_W * 1.3 : BASE_W, typeof window !== "undefined" ? layoutViewport().w - 8 : Infinity) }}>
      <div onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} className="flex h-11 cursor-move items-center border-b border-info/60 bg-header2 pl-3 touch-none">
        <span className="flex-1 text-lg font-bold text-primary">PANDA</span>
        <Button variant="ghost" size="icon" aria-label="Close" onClick={onClose} className="h-11 w-11 rounded-none border-l border-info/60"><X /></Button>
      </div>
      <div className="flex h-11 items-center border-b border-info/60 bg-header2 pl-1 text-sm">
        <Button variant="ghost" size="icon" aria-label="Previous camera" onClick={toggle} className="h-11 w-11"><ChevronLeft /></Button>
        <Video className="mx-1 h-4 w-4 text-muted-foreground" />
        <Button variant="ghost" size="icon" aria-label="Next camera" onClick={toggle} className="h-11 w-11"><ChevronRight /></Button>
        <span className="ml-2 flex-1 font-semibold uppercase tracking-wide">{src === "pop" ? "POP" : "RIPER"}</span>
        <Button variant="ghost" size="icon" aria-label={big ? "Shrink card" : "Enlarge card"} aria-pressed={big} onClick={() => setBig((b) => !b)} className="h-11 w-11 rounded-none border-l border-info/60">
          {big ? <Shrink className="h-4 w-4" /> : <Expand className="h-4 w-4" />}
        </Button>
      </div>
      <div className="relative aspect-[3/2] w-full overflow-hidden bg-background"
        style={{ maxHeight: controlOpen ? "calc(100dvh / var(--ui-zoom, 1) - 320px)" : "calc(100dvh / var(--ui-zoom, 1) - 150px)" }}>
        {popStowed ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <VideoOff className="h-8 w-8" /><span className="text-xs font-semibold uppercase">Camera stowed</span>
          </div>
        ) : (
          // Demo looping feeds in the same desert scene as the main camera until real vehicle streams are connected
          <video key={src} src={src === "pop" ? popFeed.url : riperFeed.url} aria-label={src === "pop" ? "POP observation camera" : "Riper camera"}
            autoPlay muted loop playsInline
            className="h-full w-full object-cover transition-transform" style={{ filter, transform: src === "pop" ? `scale(${1 + (zoom - 1) * 0.15})` : undefined }} draggable={false} />
        )}
        {src === "pop" && !stowed && <div className="pointer-events-none absolute inset-6 border border-foreground/40" />}
      </div>
      {src === "pop" && (
        <div className="flex h-11 items-center justify-center border-t border-info/60 bg-header2">
          <Button
            variant="ghost" aria-pressed={hasControl} onClick={() => onTakeControl(!hasControl)}
            className={cn("h-9 gap-2 px-3 text-xs font-semibold uppercase", hasControl ? "bg-gradient-active text-foreground shadow-glow-active" : "text-muted-foreground")}
          >
            <UserRound /> {hasControl ? "Release control" : "Take control"}
          </Button>
        </div>
      )}
      {controlOpen && (
        <div className="flex items-center justify-between gap-2 border-t-2 border-info bg-drawer p-2">
          {/* 3×3 pad */}
          <div className="grid shrink-0 grid-cols-3 gap-1.5">
            {btn(Home, "Home — face vehicle front", () => setAz(0))}
            {btn(ArrowUp, "Tilt up", () => {})}
            {btn(thermal ? Thermometer : Sun, thermal ? "Thermal camera (switch to day)" : "Day camera (switch to thermal)", () => setThermal((t) => !t), { pressed: thermal })}
            {btn(ArrowLeft, "Pan left", () => setAz((a) => (a - 10 + 360) % 360))}
            {btn(stowed ? Lock : Unlock, stowed ? "Unlock camera" : "Lock and stow camera", () => setStowed((s) => !s), {
              disabled: false, pressed: stowed, className: stowed ? "border-destructive text-destructive bg-destructive/20 shadow-none" : "text-active",
            })}
            {btn(ArrowRight, "Pan right", () => setAz((a) => (a + 10) % 360))}
            <Button variant="ghost" size="icon" disabled={stowed || !thermal} onClick={() => setPolarity((p) => (p === "white" ? "black" : "white"))}
              aria-label={polarity === "white" ? "White hot (switch to black hot)" : "Black hot (switch to white hot)"} title="Thermal polarity"
              className={cn(key, "relative overflow-hidden p-0")}>
              <span className={cn("absolute inset-y-1 left-1 w-1/2 rounded-l-sm", polarity === "white" ? "bg-foreground" : "bg-background")} />
              <span className={cn("absolute inset-y-1 right-1 w-1/2 rounded-r-sm", polarity === "white" ? "bg-background" : "bg-foreground")} />
              <span className="relative text-[8px] font-bold text-warning">HOT</span>
            </Button>
            {btn(ArrowDown, "Tilt down", () => {})}
            <span />
          </div>

          <AzimuthDial az={az} fov={fov} />

          {/* Contrast bar */}
          <div className="flex shrink-0 flex-col items-center gap-1">
            <Contrast className="h-4 w-4 text-muted-foreground" />
            <input type="range" min={50} max={200} value={contrast} disabled={stowed} onChange={(e) => setContrast(+e.target.value)} aria-label="Contrast"
              className="h-28 w-8 touch-none accent-[var(--active)] [writing-mode:vertical-lr] [direction:rtl]" />
            <span className="text-[9px] text-muted-foreground">{contrast}%</span>
          </div>

          {/* Zoom */}
          <div className="flex shrink-0 flex-col items-center gap-1">
            {btn(Plus, "Zoom in", () => setZoom((z) => Math.min(30, +(z + 0.5).toFixed(1))))}
            <div className="flex h-11 w-11 flex-col items-center justify-center rounded-md border border-active/40 bg-panel text-[10px] leading-tight">
              <b className="text-sm">x{zoom}</b>Zoom
            </div>
            {btn(Minus, "Zoom out", () => setZoom((z) => Math.max(1, +(z - 0.5).toFixed(1))))}
          </div>
        </div>
      )}
    </div>
  );
}
