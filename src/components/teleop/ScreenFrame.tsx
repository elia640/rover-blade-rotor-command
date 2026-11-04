import { useEffect, useRef, useState } from "react";
import { Monitor, Ruler } from "lucide-react";
import { cn } from "@/lib/utils";

/** URL of the console without the preview frame (used inside the frame's iframe). */
export const RAW_CONSOLE_URL = "/?raw=1";

/**
 * The operator's 12" 3:2 screen is 2160×1440 pixels. Native is the default; the other presets are
 * common Windows display-scaling levels, in browser (CSS) pixels.
 */
const PRESETS = [
  { key: "100", w: 2160, h: 1440, label: "2160×1440 @100% (native)" },
  { key: "150", w: 1440, h: 960, label: "@150% — 1440×960" },
  { key: "125", w: 1728, h: 1152, label: "@125% — 1728×1152" },
  { key: "200", w: 1080, h: 720, label: "@200% — 1080×720" },
  // A common Full HD 16:9 monitor, for comparison; it is not the 12" device, so no 1:1 size.
  { key: "fhd", w: 1920, h: 1080, label: "1920×1080 (16:9 monitor)" },
] as const;

/** Physical active area of a 12" 3:2 display, in millimetres. */
export const SCREEN_MM = { w: 253.6, h: 169.1 } as const;
/** ISO/IEC 7810 ID-1 (credit card) width in millimetres, used for calibration. */
const CARD_MM = { w: 85.6, h: 53.98 };
const CAL_KEY = "screen-frame-px-per-mm";
const BEZEL_MM = 14;

/** Scale that makes `layoutWidth` CSS px span the real screen width on a monitor with `pxPerMm`. */
export function physicalScale(layoutWidth: number, pxPerMm: number) {
  return (SCREEN_MM.w * pxPerMm) / layoutWidth;
}

/**
 * Shows the real console inside a frame with the true 12" screen size, so every layout rule
 * behaves as on the device; the frame is scaled to fit the window, or to true physical size (1:1)
 * once the current monitor is calibrated against a credit card.
 */
export function ScreenFrame() {
  const [presetKey, setPresetKey] = useState<(typeof PRESETS)[number]["key"]>("100");
  const preset = PRESETS.find((p) => p.key === presetKey)!;
  const stage = useRef<HTMLDivElement>(null);
  const [fitScale, setFitScale] = useState(1);
  const [physical, setPhysical] = useState(false);
  const [calibrating, setCalibrating] = useState(false);
  const [pxPerMm, setPxPerMm] = useState(96 / 25.4);

  useEffect(() => {
    const saved = Number(localStorage.getItem(CAL_KEY));
    if (saved > 1) setPxPerMm(saved);
  }, []);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const fit = () => setFitScale(Math.min(1, (el.clientWidth - 24) / preset.w, (el.clientHeight - 24) / preset.h));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [preset.w, preset.h]);

  const physicalAllowed = preset.key !== "fhd";
  const scale = physical && physicalAllowed ? physicalScale(preset.w, pxPerMm) : fitScale;
  const bezel = physical && physicalAllowed ? BEZEL_MM * pxPerMm : 0;

  const saveCalibration = () => {
    localStorage.setItem(CAL_KEY, String(pxPerMm));
    setCalibrating(false);
    setPhysical(true);
  };

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <header className="flex flex-wrap items-center gap-2 border-b border-border bg-header2 px-3 py-2 text-sm">
        <Monitor className="h-4 w-4 shrink-0 text-primary" />
        <span className="font-semibold text-primary">{physicalAllowed ? "12-inch screen 3:2" : "Full HD monitor 16:9"}</span>
        <div className="ml-auto flex flex-wrap gap-1">
          {PRESETS.map((p) => (
            <button key={p.key} type="button" aria-pressed={p.key === presetKey} onClick={() => setPresetKey(p.key)}
              className={cn("rounded-sm border border-input px-2 py-1 text-xs text-muted-foreground hover:bg-accent",
                p.key === presetKey && "border-active bg-gradient-active text-foreground shadow-glow-active")}>
              {p.label}
            </button>
          ))}
        </div>
        <button type="button" aria-pressed={physical && physicalAllowed} disabled={!physicalAllowed} onClick={() => setPhysical((v) => !v)}
          className={cn("rounded-sm border border-input px-2 py-1 text-xs text-muted-foreground hover:bg-accent disabled:opacity-40",
            physical && physicalAllowed && "border-active bg-gradient-active text-foreground shadow-glow-active")}>
          Real size 1:1 (25.4×16.9 cm)
        </button>
        <button type="button" onClick={() => setCalibrating(true)}
          className="flex items-center gap-1 rounded-sm border border-input px-2 py-1 text-xs text-muted-foreground hover:bg-accent">
          <Ruler className="h-3.5 w-3.5" /> Calibrate
        </button>
        <span className="text-xs tabular-nums text-muted-foreground">Shown at {Math.round(scale * 100)}%</span>
      </header>
      <div ref={stage} className={cn("flex min-h-0 flex-1 items-center justify-center", physical ? "overflow-auto" : "overflow-hidden")}>
        <div className="m-auto shrink-0 bg-header1 shadow-2xl"
          style={{ padding: bezel, borderRadius: bezel * 0.6, boxSizing: "content-box" }}>
          <div style={{ width: preset.w * scale, height: preset.h * scale }} className="overflow-hidden">
            <iframe
              key={preset.key}
              title={`Console on ${preset.label}`}
              src={RAW_CONSOLE_URL}
              width={preset.w}
              height={preset.h}
              style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}
              className={cn("block bg-panel", !physical && "ring-4 ring-header1")}
            />
          </div>
        </div>
      </div>

      {calibrating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/90">
          <div className="flex max-w-lg flex-col items-center gap-4 rounded-md border border-border bg-panel p-6 text-center">
            <h2 className="text-lg font-semibold text-primary">Calibrate real size</h2>
            <p className="text-sm text-muted-foreground">
              Hold a credit card against the screen and move the slider until the box matches the card exactly.
            </p>
            <div className="rounded-lg border-2 border-primary bg-primary/10"
              style={{ width: CARD_MM.w * pxPerMm, height: CARD_MM.h * pxPerMm }} />
            <input type="range" aria-label="Card size" min={2} max={10} step={0.01} value={pxPerMm}
              onChange={(e) => setPxPerMm(Number(e.target.value))} className="w-72" />
            <div className="flex gap-2">
              <button type="button" onClick={() => setCalibrating(false)}
                className="rounded-sm border border-input px-4 py-2 text-sm hover:bg-accent">Cancel</button>
              <button type="button" onClick={saveCalibration}
                className="rounded-sm border border-active bg-gradient-active px-4 py-2 text-sm shadow-glow-active">Save & show 1:1</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
