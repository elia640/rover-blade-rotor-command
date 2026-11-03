import { useEffect, useRef, useState } from "react";
import { Expand, Shrink, Video, VideoOff, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { VideoCardInfo } from "@/lib/c2";
import frontFeed from "@/assets/front-camera-feed.jpg";
import { layoutViewport, toLayoutPx } from "@/components/teleop/uiScale";

const BASE_W = 442;
const TOP_BAR = 52;

type Props = {
  info: VideoCardInfo;
  onClose: () => void;
};

function useTimestamp() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!now) return "";
  const d = now.toISOString().slice(0, 10);
  return `${d} ${now.toLocaleTimeString("en-GB", { hour12: false })}`;
}

/** Floating, draggable front-camera card for a vehicle (PANDA card layout); blue for mine, purple for others. */
export function VideoCard({ info, onClose }: Props) {
  const [big, setBig] = useState(false);
  const [pos, setPos] = useState(() => ({
    x: typeof window !== "undefined" ? Math.max(8, layoutViewport().w - BASE_W - 16) : 8,
    y: TOP_BAR + 16,
  }));
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const stamp = useTimestamp();
  const own = info.variant === "own";
  const edge = own ? "border-own" : "border-foreign";
  const divider = own ? "border-own/60" : "border-foreign/60";

  const keepInside = (p: { x: number; y: number }) => {
    const w = card.current?.offsetWidth ?? BASE_W;
    const h = card.current?.offsetHeight ?? 300;
    const vp = layoutViewport(); // the console is zoomed on large screens: work in its layout pixels
    return {
      x: Math.min(Math.max(0, vp.w - w), Math.max(0, p.x)),
      y: Math.min(Math.max(TOP_BAR, vp.h - h), Math.max(TOP_BAR, p.y)),
    };
  };

  useEffect(() => {
    const fit = () =>
      setPos((p) => {
        const n = keepInside(p);
        return n.x === p.x && n.y === p.y ? p : n;
      });
    fit();
    const ro = card.current ? new ResizeObserver(fit) : null;
    if (card.current) ro?.observe(card.current);
    window.addEventListener("resize", fit);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", fit);
    };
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
  const onUp = () => {
    drag.current = null;
  };

  const width =
    typeof window !== "undefined"
      ? Math.min(big ? BASE_W * 1.3 : BASE_W, layoutViewport().w - 8)
      : BASE_W;

  return (
    <div
      ref={card}
      role="dialog"
      aria-label={`Video: ${info.title}`}
      className={cn(
        "fixed z-[400] select-none overflow-hidden rounded-md border-2 bg-panel shadow-[var(--shadow-card)]",
        edge,
      )}
      style={{ left: pos.x, top: pos.y, width }}
    >
      <div
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        className={cn("flex h-11 cursor-move touch-none items-center border-b bg-card pl-3", divider)}
      >
        <span className="flex-1 truncate text-base font-bold text-foreground" title={info.title}>
          {info.title}
        </span>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Close video"
          onClick={onClose}
          className={cn("h-11 w-11 rounded-none border-l", divider)}
        >
          <X />
        </Button>
      </div>

      <div className={cn("flex h-11 items-center border-b bg-card pl-3 text-sm", divider)}>
        <Video className="size-4 text-muted-foreground" aria-hidden />
        <span className="ml-2 flex-1 font-semibold uppercase tracking-wide">Front camera</span>
        {info.streamAllowed && (
          <span className="mr-3 flex items-center gap-1.5 text-xs font-semibold uppercase text-destructive">
            <span className="size-2 animate-pulse rounded-full bg-destructive" aria-hidden />
            Live
          </span>
        )}
        <Button
          variant="ghost"
          size="icon"
          aria-label={big ? "Shrink card" : "Enlarge card"}
          aria-pressed={big}
          onClick={() => setBig((b) => !b)}
          className={cn("h-11 w-11 rounded-none border-l", divider)}
        >
          {big ? <Shrink className="size-4" /> : <Expand className="size-4" />}
        </Button>
      </div>

      <div className="relative aspect-[3/2] w-full overflow-hidden bg-background">
        {info.streamAllowed ? (
          <>
            <img
              src={frontFeed}
              alt={`Front camera of ${info.title}`}
              width={1200}
              height={800}
              loading="lazy"
              draggable={false}
              className="c2-feed h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-6 border border-foreground/40" />
            <span className="pointer-events-none absolute left-2 top-1.5 font-mono text-xs text-foreground [text-shadow:0_1px_2px_var(--panel)]">
              {stamp}
            </span>
            <span className="pointer-events-none absolute right-2 top-1.5 font-mono text-xs text-foreground [text-shadow:0_1px_2px_var(--panel)]">
              CAM FRONT
            </span>
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center text-muted-foreground">
            <VideoOff className="size-8" aria-hidden />
            <span className="text-xs font-semibold uppercase">Video not shared</span>
            <span className="text-xs">This control station shares location only.</span>
          </div>
        )}
      </div>
    </div>
  );
}
