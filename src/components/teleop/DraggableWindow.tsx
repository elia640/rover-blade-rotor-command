import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

/**
 * Floats its children over the whole screen and lets the operator drag them anywhere.
 * Starts just below `anchor` (left-aligned); a short press still reaches the buttons inside,
 * only a real drag (> 8px, tolerant of finger wobble) moves the window.
 */
export function DraggableWindow({ anchor, children, label }: { anchor: RefObject<HTMLElement | null>; children: ReactNode; label: string }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ sx: number; sy: number; dx: number; dy: number; moving: boolean } | null>(null);
  const justDragged = useRef(false);

  useEffect(() => {
    const r = anchor.current?.getBoundingClientRect();
    setPos(r ? { x: r.left, y: r.bottom + 10 } : { x: 16, y: 120 });
  }, [anchor]);

  const keepInside = (x: number, y: number) => {
    const w = box.current?.offsetWidth ?? 120, h = box.current?.offsetHeight ?? 40;
    return { x: Math.min(window.innerWidth - w, Math.max(0, x)), y: Math.min(window.innerHeight - h, Math.max(0, y)) };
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
        const d = { sx: e.clientX, sy: e.clientY, dx: e.clientX - pos.x, dy: e.clientY - pos.y, moving: false };
        drag.current = d;
        // Track on window so a fast drag that leaves the window still follows the pointer.
        const move = (ev: PointerEvent) => {
          if (!d.moving && Math.hypot(ev.clientX - d.sx, ev.clientY - d.sy) < 8) return;
          d.moving = true;
          setPos(keepInside(ev.clientX - d.dx, ev.clientY - d.dy));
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
