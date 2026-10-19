import { useRef, useState } from "react";
import {
  X, ChevronLeft, ChevronRight, Video, Radio, ExternalLink, UserRound, ArrowUp, ArrowDown,
  ArrowLeft, ArrowRight, Scan, Image as ImageIcon, Plus, Minus, RotateCcw, Square, Pause, Play,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { RotorIcon } from "./icons";
import popFeed from "@/assets/pop-feed.jpg";
import rotorFeed from "@/assets/rotor-feed.jpg";

export type CameraSource = "pop" | "rotor";

interface Props {
  rotorOnly: boolean;
  initialSource: CameraSource;
  hasControl: boolean;
  onTakeControl: (take: boolean) => void;
  onClose: () => void;
}

/** Floating, draggable observation camera card. */
export function CameraPanel({ rotorOnly, initialSource, hasControl, onTakeControl, onClose }: Props) {
  const [source, setSource] = useState<CameraSource>(rotorOnly ? "rotor" : initialSource);
  const [pos, setPos] = useState(() => ({ x: 8, y: typeof window !== "undefined" ? Math.max(120, window.innerHeight - 420) : 400 }));
  const [zoom, setZoom] = useState(1.5);
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const src = rotorOnly ? "rotor" : source;
  const controlOpen = !rotorOnly && hasControl && src === "pop";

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
  const toggle = () => setSource((s) => (s === "pop" ? "rotor" : "pop"));

  const pad = (Icon: typeof ArrowUp, label: string, className?: string) => (
    <Button variant="outline" size="icon" aria-label={label} className={cn("h-10 w-10 border-active/60 bg-panel text-foreground", className)}>
      <Icon />
    </Button>
  );

  return (
    <div className="fixed z-50 w-[340px] select-none overflow-hidden rounded-md border-2 border-info bg-panel shadow-2xl" style={{ left: pos.x, top: pos.y }}>
      <div onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} className="flex h-10 cursor-move items-center border-b border-info/60 bg-header2 pl-3 touch-none">
        {rotorOnly ? <RotorIcon className="h-5 w-5 text-success" /> : <Video className="h-5 w-5 text-destructive" />}
        <span className="ml-2 flex-1 text-lg font-bold text-destructive">PANDA</span>
        <Button variant="ghost" size="icon" aria-label="Close" onClick={onClose} className="h-10 w-10 rounded-none border-l border-info/60"><X /></Button>
      </div>
      <div className="flex h-9 items-center border-b border-info/60 bg-header2 pl-2 text-sm">
        {!rotorOnly && <Button variant="ghost" size="icon" aria-label="Previous camera" onClick={toggle} className="h-8 w-8"><ChevronLeft /></Button>}
        <Video className="mx-1 h-4 w-4 text-muted-foreground" />
        {!rotorOnly && <Button variant="ghost" size="icon" aria-label="Next camera" onClick={toggle} className="h-8 w-8"><ChevronRight /></Button>}
        <span className="ml-2 flex-1 font-semibold uppercase tracking-wide">{src === "pop" ? "POP" : "ROTOR"}</span>
        <Radio className="mr-3 h-4 w-4" />
        <span className="flex h-9 w-10 items-center justify-center border-l border-info/60"><ExternalLink className="h-4 w-4" /></span>
      </div>
      <div className="relative aspect-[3/2] bg-background">
        <img src={src === "pop" ? popFeed : rotorFeed} alt={src === "pop" ? "POP observation camera" : "Rotor camera"} width={992} height={672} loading="lazy" className="h-full w-full object-cover" draggable={false} />
        {src === "pop" && <div className="pointer-events-none absolute inset-6 border border-foreground/40" />}
      </div>
      {!rotorOnly && src === "pop" && (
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
        <div className="border-t-2 border-info bg-drawer">
          <div className="flex h-9 items-center gap-1 bg-header2 px-2 text-sm">
            <Square className="h-4 w-4" /><span className="mx-1 rounded-sm bg-active p-1"><UserRound className="h-4 w-4" /></span>
            <Pause className="h-4 w-4" /><Play className="ml-1 h-4 w-4" />
            <span className="ml-3 font-semibold">T.O.</span>
            <span className="ml-auto text-lg font-semibold text-primary">Pop</span>
          </div>
          <div className="flex items-center gap-3 p-3">
            <div className="grid grid-cols-3 gap-1.5">
              {pad(Scan, "Track")}{pad(ArrowUp, "Tilt up")}{pad(RotateCcw, "Home")}
              {pad(ArrowLeft, "Pan left")}
              <span className="flex h-10 w-10 items-center justify-center text-active"><Video /></span>
              {pad(ArrowRight, "Pan right")}
              {pad(ImageIcon, "Snapshot")}{pad(ArrowDown, "Tilt down")}{pad(Radio, "Stabilize")}
            </div>
            <div className="flex flex-col items-center gap-1.5">
              {pad(ArrowUp, "Focus far")}
              <span className="text-[10px] text-muted-foreground">Focus</span>
              {pad(ArrowDown, "Focus near")}
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <Button variant="outline" size="icon" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(30, +(z + 0.5).toFixed(1)))} className="h-10 w-10 border-active/60 bg-panel"><Plus /></Button>
              <span className="text-xs font-bold">x{zoom}</span>
              <Button variant="outline" size="icon" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(1, +(z - 0.5).toFixed(1)))} className="h-10 w-10 border-active/60 bg-panel"><Minus /></Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
