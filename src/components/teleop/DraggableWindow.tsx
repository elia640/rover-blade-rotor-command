import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { layoutViewport, toLayoutPx } from "./uiScale";

/**
 * Floats its children over the whole screen and lets the operator drag them anywhere.
 * Starts just below `anchor` (left-aligned); a short press still reaches the buttons inside,
 * only a real drag (> 8px, tolerant of finger wobble) moves the window.
 * Positions are kept in the console's layout pixels, so they stay right when the console is zoomed.
 */
export function DraggableWindow({ anchor, children, label }: { anchor: RefObject<HTMLElement | null>; children: ReactNode; label: string }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ sx: number; sy: number; dx: number; dy: number; moving: boolean } | null>(null);
  const justDragged = useRef(false);

  useEffect(() => {
    // Wait a frame so the console's screen zoom is applied before measuring the anchor.
    const id = requestAnimationFrame(() => {
      const r = anchor.current?.getBoundingClientRect();
      setPos(r ? { x: toLayoutPx(r.left), y: toLayoutPx(r.bottom) + 10 } : { x: 16, y: 120 });
    });
    return () => cancelAnimationFrame(id);
  }, [anchor]);

  const keepInside = (x: number, y: number) => {
    const w = box.current?.offsetWidth ?? 120, h = box.current?.offsetHeight ?? 40;
    const vp = layoutViewport();
    return { x: Math.min(vp.w - w, Math.max(0, x)), y: Math.min(vp.h - h, Math.max(0, y)) };
  };

  // Keep the window on screen when the browser is resized or the window itself grows (e.g. expanded).
  useEffect(() => {
    const onResize = () => setPos((p) => (p ? keepInside(p.x, p.y) : p));
    window.addEventListener("resize", onResize);
    const ro = box.current ? new ResizeObserver(onResize) : null;
    if (box.current) ro?.observe(box.current);
    return () => { window.removeEventListener("resize", onResize); ro?.disconnect(); };
  }, []);

  return (
    <div
      ref={box}
      role="group"
      aria-label={label}
      className="fixed z-40 cursor-move touch-none select-none"
      style={pos ? { left: pos.x, top: pos.y } : { visibility: "hidden" }}
      onPointerDown={(e) => {
        if (!pos || e.button !== 0) return;
        const px = toLayoutPx(e.clientX), py = toLayoutPx(e.clientY);
        const d = { sx: px, sy: py, dx: px - pos.x, dy: py - pos.y, moving: false };
        drag.current = d;
        // Track on window so a fast drag that leaves the window still follows the pointer.
        const move = (ev: PointerEvent) => {
          const mx = toLayoutPx(ev.clientX), my = toLayoutPx(ev.clientY);
          if (!d.moving && Math.hypot(mx - d.sx, my - d.sy) < 8) return;
          d.moving = true;
          setPos(keepInside(mx - d.dx, my - d.dy));
        };
        const up = () => {
          justDragged.current = d.moving;
          drag.current = null;
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
          window.removeEventListener("pointercancel", up);
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", up);
      }}
      onClickCapture={(e) => { if (justDragged.current) { e.stopPropagation(); e.preventDefault(); justDragged.current = false; } }}
    >
      {children}
    </div>
  );
}
