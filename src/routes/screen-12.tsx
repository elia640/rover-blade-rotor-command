import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Monitor } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/screen-12")({
  head: () => ({
    meta: [
      { title: "LR3 Teleoperation — 12-inch Screen Preview" },
      { name: "description", content: "Preview the teleoperation console exactly as it fits a 12-inch touch screen." },
      { property: "og:title", content: "LR3 Teleoperation — 12-inch Screen Preview" },
      { property: "og:description", content: "Preview the teleoperation console exactly as it fits a 12-inch touch screen." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Screen12,
});

/**
 * The operator's 12" 3:2 screen is 2160×1440 physical pixels; the browser sees it divided by the
 * OS display scaling, so each preset is one common scaling level, in browser (CSS) pixels.
 */
const PRESETS = [
  { key: "100", w: 2160, h: 1440, label: "2160×1440 @100% (native)" },
  { key: "150", w: 1440, h: 960, label: "@150% — 1440×960" },
  { key: "125", w: 1728, h: 1152, label: "@125% — 1728×1152" },
  { key: "200", w: 1080, h: 720, label: "@200% — 1080×720" },
] as const;

/**
 * Shows the real console inside a frame with a true 12" screen size, so every layout rule
 * behaves as on the device; the frame is only scaled down to fit the current window.
 */
function Screen12() {
  const [presetKey, setPresetKey] = useState<(typeof PRESETS)[number]["key"]>("100");
  const preset = PRESETS.find((p) => p.key === presetKey)!;
  const stage = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const fit = () => setScale(Math.min(1, (el.clientWidth - 24) / preset.w, (el.clientHeight - 24) / preset.h));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [preset.w, preset.h]);

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <header className="flex flex-wrap items-center gap-2 border-b border-border bg-header2 px-3 py-2 text-sm">
        <Monitor className="h-4 w-4 shrink-0 text-primary" />
        <span className="font-semibold text-primary">12-inch screen preview</span>
        <div className="ml-auto flex flex-wrap gap-1">
          {PRESETS.map((p) => (
            <button key={p.key} type="button" aria-pressed={p.key === presetKey} onClick={() => setPresetKey(p.key)}
              className={cn("rounded-sm border border-input px-2 py-1 text-xs text-muted-foreground hover:bg-accent",
                p.key === presetKey && "border-active bg-gradient-active text-foreground shadow-glow-active")}>
              {p.label}
            </button>
          ))}
        </div>
        <span className="text-xs tabular-nums text-muted-foreground">Shown at {Math.round(scale * 100)}%</span>
      </header>
      <div ref={stage} className="flex min-h-0 flex-1 items-center justify-center overflow-hidden">
        <div style={{ width: preset.w * scale, height: preset.h * scale }} className="shrink-0">
          <iframe
            key={preset.key}
            title={`Console on ${preset.label}`}
            src="/"
            width={preset.w}
            height={preset.h}
            style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}
            className="block bg-panel shadow-2xl ring-4 ring-header1"
          />
        </div>
      </div>
    </div>
  );
}
