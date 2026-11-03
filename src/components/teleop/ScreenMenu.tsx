import { useState } from "react";
import { Check, ChevronUp } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { UI_ZOOM_CLASS } from "./uiScale";

export type AppScreen = "vehicle" | "c2" | "planning" | "database" | "video";

/** Screens reachable from the top-bar "Vehicle" menu. Only screens with `ready` can be opened today. */
export const SCREENS: { id: AppScreen; label: string; ready: boolean }[] = [
  { id: "c2", label: "Command & Control", ready: true },
  { id: "planning", label: "Planning", ready: false },
  { id: "database", label: "Database", ready: false },
  { id: "video", label: "Video", ready: false },
];

export const SCREEN_LABEL: Record<AppScreen, string> = {
  vehicle: "Vehicle",
  c2: "Command & Control",
  planning: "Planning",
  database: "Database",
  video: "Video",
};

/** Top-bar screen switcher: drops the screen list; the shared top bar stays, only the area below it changes. */
export function ScreenMenu({ screen, onChange }: { screen: AppScreen; onChange: (s: AppScreen) => void }) {
  const [open, setOpen] = useState(false);
  const pick = (s: AppScreen) => { onChange(s); setOpen(false); };
  const item = (id: AppScreen, label: string, ready = true) => (
    <button key={id} type="button" role="menuitemradio" aria-checked={screen === id} disabled={!ready} onClick={() => pick(id)}
      className={cn("flex h-11 w-full touch-manipulation items-center gap-2 rounded-sm px-3 text-left text-sm",
        screen === id ? "bg-gradient-active font-semibold text-foreground shadow-glow-active" : "text-foreground hover:bg-accent",
        !ready && "cursor-not-allowed text-muted-foreground hover:bg-transparent")}>
      <span className="flex-1">{label}</span>
      {screen === id && <Check className="size-4" />}
      {!ready && <span className="text-[10px] uppercase tracking-wide">Soon</span>}
    </button>
  );
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" aria-label={`Screen: ${SCREEN_LABEL[screen]}`} aria-haspopup="menu"
          className={cn("flex h-full w-[210px] touch-manipulation items-center justify-between bg-header1/70 px-3 text-sm hover:bg-header1",
            open || screen !== "vehicle" ? "text-foreground" : "text-muted-foreground")}>
          <span className="truncate">{SCREEN_LABEL[screen]}</span>
          <ChevronUp className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
        </button>
      </PopoverTrigger>
      <PopoverContent side="bottom" align="start" sideOffset={0} onOpenAutoFocus={(e) => e.preventDefault()}
        className={`${UI_ZOOM_CLASS} w-[210px] rounded-none rounded-b-sm border-input bg-panel p-1 text-foreground`}>
        <div role="menu" aria-label="Screens" className="flex flex-col gap-0.5">
          {SCREENS.map((s) => item(s.id, s.label, s.ready))}
          <div className="my-0.5 h-px bg-border" />
          {item("vehicle", "Vehicle")}
        </div>
      </PopoverContent>
    </Popover>
  );
}
