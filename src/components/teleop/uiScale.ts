/**
 * Physical sizing for the 12" 2160×1440 touch screen.
 *
 * The console is designed on a 1440×960 layout (the device at Windows' recommended 150% scaling),
 * where a 44px target is ~7.8mm under the finger. When the screen offers more room than that
 * (e.g. the device at 100% scaling, 2160×1440), the whole console is zoomed up so controls keep the
 * same physical size instead of shrinking. Smaller screens are never zoomed down.
 */
export const DESIGN_WIDTH = 1440;
export const DESIGN_HEIGHT = 960;

export function computeUiZoom(viewportWidth: number, viewportHeight: number): number {
  if (!(viewportWidth > 0) || !(viewportHeight > 0)) return 1;
  const z = Math.min(viewportWidth / DESIGN_WIDTH, viewportHeight / DESIGN_HEIGHT);
  return Math.max(1, Math.round(z * 1000) / 1000);
}

let currentZoom = 1;

/** Current zoom applied to the console (1 when none). */
export function getUiZoom(): number {
  return currentZoom;
}

/** Converts a pointer/viewport coordinate into the console's (zoomed) layout pixels. */
export function toLayoutPx(viewportPx: number): number {
  return viewportPx / getUiZoom();
}

/** Visible screen size in the console's layout pixels. */
export function layoutViewport(): { w: number; h: number } {
  const z = getUiZoom();
  return { w: window.innerWidth / z, h: window.innerHeight / z };
}

/**
 * Publishes the zoom as the `--ui-zoom` CSS variable and keeps it in step with the window size;
 * returns a cleanup. The console root applies it with `zoom: var(--ui-zoom)`; menus that open in
 * their own layer (popovers) apply UI_ZOOM_CLASS themselves, so their positioning stays exact.
 */
export function applyUiZoom(): () => void {
  const root = document.documentElement;
  const update = () => {
    currentZoom = computeUiZoom(window.innerWidth, window.innerHeight);
    root.style.setProperty("--ui-zoom", String(currentZoom));
  };
  update();
  window.addEventListener("resize", update);
  return () => {
    window.removeEventListener("resize", update);
    currentZoom = 1;
    root.style.removeProperty("--ui-zoom");
  };
}

/** Class for popover/menu content rendered outside the console root. */
export const UI_ZOOM_CLASS = "[zoom:var(--ui-zoom,1)]";
