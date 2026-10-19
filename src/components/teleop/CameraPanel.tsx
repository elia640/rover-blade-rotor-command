import { useRef, useState } from "react";
import {
  X, ChevronLeft, ChevronRight, Video, Expand, Shrink, UserRound, ArrowUp, ArrowDown,
  ArrowLeft, ArrowRight, Plus, Minus, Home, Lock, Unlock, Sun, Thermometer, VideoOff,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import popFeed from "@/assets/pop-feed.jpg";
import rotorFeed from "@/assets/rotor-feed.jpg";

export type CameraSource = "pop" | "rotor";
type Palette = "hot" | "cold" | "black" | "white";

interface Props {
  rotorOnly: boolean;
  initialSource: CameraSource;
  hasControl: boolean;
  onTakeControl: (take: boolean) => void;
  onClose: () => void;
}

const BASE_W = 340;
const VEHICLE_HEADING = 70; // simulated vehicle heading (deg, field)
const PAL_FILTER: Record<Palette, string> = {
  white: "grayscale(1)",
  black: "grayscale(1) invert(1)",
  hot: "grayscale(1) sepia(1) saturate(4) hue-rotate(-20deg)",
  cold: "grayscale(1) sepia(1) saturate(3) hue-rotate(170deg)",
};

/** Top-down compass: static vehicle, camera azimuth vs vehicle and FOV vs field (360°). */
function AzimuthDial({ az, fov }: { az: number; fov: number }) {
  const field = (VEHICLE_HEADING + az + 360) % 360;
  const r = 34, c = 40;
  const pt = (deg: number, rad: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${c + rad * Math.cos(a)},${c + rad * Math.sin(a)}`;
  };
  const wedge = `M${c},${c} L${pt(field - fov / 2, r)} A${r},${r} 0 0 1 ${pt(field + fov / 2, r)} Z`;
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 80 80" className="h-24 w-24">
        <circle cx={c} cy={c} r={r} fill="none" stroke="var(--muted-foreground)" strokeWidth={1} />
        {[0, 90, 180, 270].map((d, i) => (
          <text key={d} x={pt(d, r - 6).split(",")[0]} y={Number(pt(d, r - 6).split(",")[1] ?? 0) + 2.5} fontSize={7} textAnchor="middle" fill="var(--muted-foreground)">{"NESW"[i]}</text>
        ))}
        <path d={wedge} fill="var(--active)" fillOpacity={0.35} stroke="var(--active)" strokeWidth={0.8} />
        <line x1={c} y1={c} x2={pt(field, r).split(",")[0]} y2={pt(field, r).split(",")[1]} stroke="var(--primary)" strokeWidth={1.4} />
        <g transform={`rotate(${VEHICLE_HEADING} ${c} ${c})`}>
          <rect x={c - 5} y={c - 9} width={10} height={18} rx={1.5} fill="var(--header1)" stroke="var(--foreground)" strokeWidth={0.8} />
          <rect x={c - 7} y={c - 12} width={14} height={2.5} fill="var(--foreground)" />
        </g>
      </svg>
      <div className="text-[10px] leading-tight text-muted-foreground">
        AZ <b className="text-foreground">{String(Math.round((az + 360) % 360)).padStart(3, "0")}°</b> veh ·
        {" "}<b className="text-foreground">{String(Math.round(field)).padStart(3, "0")}°</b> field
      </div>
    </div>
  );
}

/** Floating, draggable observation camera card. */
export function CameraPanel({ rotorOnly, initialSource, hasControl, onTakeControl, onClose }: Props) {
  const [src, setSrc] = useState<CameraSource>(rotorOnly ? "rotor" : initialSource);
  const [pos, setPos] = useState(() => ({ x: 8, y: typeof window !== "undefined" ? Math.max(120, window.innerHeight - 420) : 400 }));
  const [big, setBig] = useState(false);
  const [zoom, setZoom] = useState(1.5);
  const [az, setAz] = useState(0);
  const [tilt, setTilt] = useState(0);
  const [stowed, setStowed] = useState(false);
  const [thermal, setThermal] = useState(false);
  const [palette, setPalette] = useState<Palette>("white");
  const [contrast, setContrast] = useState(100);
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const controlOpen = hasControl && src === "pop";
  const fov = Math.round(60 / zoom);

  const onDown = (e: React.PointerEvent) => {
    if ((e.target as Element).closest("button")) return;
    drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    setPos({
      x: Math.min(window.innerWidth - 120, Math.max(0, e.clientX - drag.current.dx)),
      y: Math.min(window.innerHeight - 60, Math.max(0, e.clientY - drag.current.dy)),
    });
  };
  const onUp = () => { drag.current = null; };
  const toggle = () => setSrc((s) => (s === "pop" ? "rotor" : "pop"));

  const pad = (Icon: typeof ArrowUp, label: string, onClick: () => void) => (
    <Button variant="outline" size="icon" aria-label={label} disabled={stowed} onClick={onClick} className="h-9 w-9 border-active/60 bg-panel text-foreground">
      <Icon />
    </Button>
  );
  const popStowed = src === "pop" && stowed;
  const filter = src === "pop" && thermal ? `${PAL_FILTER[palette]} contrast(${contrast}%)` : `contrast(${contrast}%)`;

  return (
    <div className="fixed z-50 select-none overflow-hidden rounded-md border-2 border-info bg-panel shadow-2xl" style={{ left: pos.x, top: pos.y, width: big ? BASE_W * 1.3 : BASE_W }}>
      <div onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} className="flex h-10 cursor-move items-center border-b border-info/60 bg-header2 pl-3 touch-none">
        <span className="flex-1 text-lg font-bold text-primary">PANDA</span>
        <Button variant="ghost" size="icon" aria-label="Close" onClick={onClose} className="h-10 w-10 rounded-none border-l border-info/60"><X /></Button>
      </div>
      <div className="flex h-9 items-center border-b border-info/60 bg-header2 pl-2 text-sm">
        <Button variant="ghost" size="icon" aria-label="Previous camera" onClick={toggle} className="h-8 w-8"><ChevronLeft /></Button>
        <Video className="mx-1 h-4 w-4 text-muted-foreground" />
        <Button variant="ghost" size="icon" aria-label="Next camera" onClick={toggle} className="h-8 w-8"><ChevronRight /></Button>
        <span className="ml-2 flex-1 font-semibold uppercase tracking-wide">{src === "pop" ? "POP" : "ROTOR"}{src === "pop" && thermal && <span className="ml-2 text-xs text-warning">IR · {palette.toUpperCase()}</span>}</span>
        <Button variant="ghost" size="icon" aria-label={big ? "Shrink card" : "Enlarge card"} aria-pressed={big} onClick={() => setBig((b) => !b)} className="h-9 w-10 rounded-none border-l border-info/60">
          {big ? <Shrink className="h-4 w-4" /> : <Expand className="h-4 w-4" />}
        </Button>
      </div>
      <div className="relative aspect-[3/2] overflow-hidden bg-background">
        {popStowed ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <VideoOff className="h-8 w-8" /><span className="text-xs font-semibold uppercase">Camera stowed</span>
          </div>
        ) : (
          <img src={src === "pop" ? popFeed : rotorFeed} alt={src === "pop" ? "POP observation camera" : "Rotor camera"} width={992} height={672} loading="lazy"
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
        <div className="space-y-2 border-t-2 border-info bg-drawer p-2">
          <div className="flex items-center justify-between gap-2">
            <div className="grid grid-cols-3 gap-1">
              <span />{pad(ArrowUp, "Tilt up", () => setTilt((t) => Math.min(30, t + 5)))}<span />
              {pad(ArrowLeft, "Pan left", () => setAz((a) => (a - 10 + 360) % 360))}
              <Button variant="outline" size="icon" aria-label={stowed ? "Unlock camera" : "Lock and stow camera"} aria-pressed={stowed} onClick={() => setStowed((s) => !s)}
                className={cn("h-9 w-9 border-active/60", stowed ? "bg-destructive/30 text-destructive" : "bg-panel text-active")}>
                {stowed ? <Lock /> : <Unlock />}
              </Button>
              {pad(ArrowRight, "Pan right", () => setAz((a) => (a + 10) % 360))}
              <span />{pad(ArrowDown, "Tilt down", () => setTilt((t) => Math.max(-90, t - 5)))}<span />
            </div>
            <div className="flex flex-col items-center gap-1">
              {pad(Plus, "Zoom in", () => setZoom((z) => Math.min(30, +(z + 0.5).toFixed(1))))}
              <span className="text-xs font-bold">x{zoom}</span>
              {pad(Minus, "Zoom out", () => setZoom((z) => Math.max(1, +(z - 0.5).toFixed(1))))}
            </div>
            <AzimuthDial az={az} fov={fov} />
          </div>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" disabled={stowed} aria-pressed={thermal} onClick={() => setThermal((t) => !t)} className="h-8 gap-1 border-active/60 bg-panel px-2 text-xs">
              {thermal ? <><Thermometer /> IR</> : <><Sun /> Day</>}
            </Button>
            {(["hot", "cold", "black", "white"] as Palette[]).map((p) => (
              <Button key={p} variant="outline" size="sm" disabled={stowed || !thermal} aria-pressed={palette === p} onClick={() => setPalette(p)}
                className={cn("h-8 flex-1 px-1 text-[10px] uppercase", palette === p && thermal ? "bg-gradient-active text-foreground" : "border-active/40 bg-panel text-muted-foreground")}>
                {p}
              </Button>
            ))}
            {pad(Home, "Home — face vehicle front", () => { setAz(0); setTilt(0); })}
          </div>
          <label className="flex items-center gap-2 text-[10px] uppercase text-muted-foreground">
            Contrast
            <input type="range" min={50} max={200} value={contrast} disabled={stowed} onChange={(e) => setContrast(+e.target.value)} className="flex-1 accent-[var(--active)]" aria-label="Contrast" />
            <span className="w-8 text-right text-foreground">{contrast}%</span>
          </label>
          <div className="text-[10px] text-muted-foreground">Tilt <b className="text-foreground">{tilt}°</b> · FOV <b className="text-foreground">{fov}°</b></div>
        </div>
      )}
    </div>
  );
}
