import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Settings, ChevronUp, Folder, Bell, MapPin, Monitor, Wifi, Moon,
  Gamepad2, Sun, ChevronRight, ChevronLeft, Layers, ZoomIn, ZoomOut, Compass, Focus, LocateFixed, Hand,
  Expand, Factory, Bug, Video, Play, Pause, Footprints, Square, Grid2x2Plus, Navigation, ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { UI_ZOOM_CLASS } from "@/components/teleop/uiScale";
import camera from "@/assets/camera-feed.jpg";
import { DrivingGauge } from "@/components/teleop/DrivingGauge";
import d9CabPov from "@/assets/d9-olive-blade-pov.mp4.asset.json";
import { ImplementControl } from "@/components/teleop/ImplementControl";
import beltConstruction from "@/assets/belt-construction.png.asset.json";
import beltBreach from "@/assets/belt-breach.png.asset.json";
import routeClearing from "@/assets/route-clearing.png.asset.json";
import { TaskBehavior } from "@/components/teleop/TaskBehavior";
import { stageFlow, setRouteTaskCompleted, setSegmentStatus, setConstructionProgress, setTaskPercent, updateTaskBehavior, type MaterialDirection, type ClearingTask, type StageState } from "@/lib/planning";
import { AutoControls } from "@/components/teleop/AutoControls";
import { DEFAULT_AUTO, type AutoSettings, type DriveMode } from "@/components/teleop/autoDrive";
import { ImplementHud } from "@/components/teleop/ImplementHud";
import { DraggableWindow } from "@/components/teleop/DraggableWindow";
import { XboxController } from "@/components/teleop/XboxController";
import { SimulationPanel } from "@/components/teleop/SimulationPanel";
import { CameraPanel } from "@/components/teleop/CameraPanel";
import { RotorIcon, IgnitionKeyIcon, D9Icon } from "@/components/teleop/icons";
import { C2MiniMap } from "@/components/c2/C2MiniMap";
import { LightsMenu, QuietButton } from "@/components/teleop/LightsMenu";
import { ALL_LIGHTS_OFF, setAllLights, toggleLight } from "@/components/teleop/vehicleSignals";
import { ScreenFrame } from "@/components/teleop/ScreenFrame";
import { shouldShowScreenFrame } from "@/components/teleop/screenMode";
import { applyUiZoom } from "@/components/teleop/uiScale";
import { useIntercom } from "@/components/intercom/useIntercom";
import { IntercomToolbar } from "@/components/intercom/IntercomToolbar";
import { IntercomVideoAlerts } from "@/components/intercom/IntercomVideoAlerts";
import { HealthMenu } from "@/components/teleop/HealthMenu";
import { PlatformStatusIcon } from "@/components/teleop/HealthIcons";
import { INITIAL_PLATFORM_HEALTH, INITIAL_SYSTEM_HEALTH, MAX_SATELLITES, locationHealth, nextHealthStatus } from "@/components/teleop/health";
import { useCountdown } from "@/components/teleop/useCountdown";
import { ZuptAlert } from "@/components/teleop/ZuptAlert";
import { SystemsCenter } from "@/components/teleop/SystemsCenter";
import { ScreenMenu, type AppScreen } from "@/components/teleop/ScreenMenu";
import { PlanningPanel } from "@/components/teleop/PlanningPanel";
import { C2Console } from "@/components/c2/C2Console";
import { Button } from "@/components/ui/button";
import { SlidersHorizontal } from "lucide-react";
import { LIMITS, clamp, type ImplementMode, type ImplementState, type BladeCommand, type VehicleAttitude, nextBladeCommand, requestImplementMode, outsideTapImplements, lockedImplements } from "@/components/teleop/implements";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LR3 Teleoperation — Blade & Riper Control" },
      { name: "description", content: "Remote driving console for the robotic engineering vehicle with blade and riper control." },
      { property: "og:title", content: "LR3 Teleoperation — Blade & Riper Control" },
      { property: "og:description", content: "Remote driving console for the robotic engineering vehicle with blade and riper control." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: IndexGate,
});

/** Shared by the left column and the status-bar cell under it, so the coordinates stay under the map. */
const LEFT_COLUMN_WIDTH = "w-[clamp(260px,calc((100dvh/var(--ui-zoom,1)-130px)/2),calc(36vw/var(--ui-zoom,1)))]";
const STAGE_TILE: Record<StageState, string> = {
  done: "border-success bg-success/15 text-foreground",
  active: "border-active bg-active/30 text-foreground shadow-glow-active",
  upcoming: "border-foreground/15 bg-panel/40 text-foreground/60",
};
const STAGE_NUMBER: Record<StageState, string> = {
  done: "border-success bg-success text-panel",
  active: "border-active bg-active text-foreground",
  upcoming: "border-foreground/30 bg-panel text-foreground/70",
};
const STAGE_LINK: Record<StageState, string> = { done: "text-success", active: "text-active", upcoming: "text-foreground/40" };
const STAGE_LABEL: Record<StageState, string> = { done: "Completed", active: "In progress", upcoming: "Upcoming" };

function useClock() {
  const [t, setT] = useState("--:--:--");
  useEffect(() => {
    const f = () => setT(new Date().toLocaleTimeString("en-GB"));
    f();
    const id = setInterval(f, 1000);
    return () => clearInterval(id);
  }, []);
  return t;
}

function RailBtn({ children, active, className, onClick, label }: { children: React.ReactNode; active?: boolean; className?: string; onClick?: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={onClick ? !!active : undefined}
      className={cn(
        "flex h-11 short:h-10 w-full shrink-0 touch-manipulation items-center justify-center rounded-sm text-muted-foreground hover:bg-accent",
        active && "bg-gradient-active text-foreground shadow-glow-active",
        className,
      )}
    >
      {children}
    </button>
  );
}

/**
 * In the editor preview and "Open preview" tabs the console opens in the 12" 2160×1440 screen frame;
 * the published app (the real device) or ?raw renders the console itself.
 */
/** Video quality badge on the map: H green, M orange, L red. */
const QUALITY_LABEL = {
  H: { text: "H Quality", className: "bg-success/40 text-success" },
  M: { text: "M Quality", className: "bg-warning/40 text-warning" },
  L: { text: "Low Quality", className: "bg-destructive/40 text-destructive" },
} as const;

function IndexGate() {
  const [framed, setFramed] = useState(false);
  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).has("raw");
    let embedded = true;
    try { embedded = window.self !== window.top; } catch { embedded = true; }
    if (shouldShowScreenFrame({ embedded, raw, hostname: window.location.hostname })) setFramed(true);
  }, []);
  return framed ? <ScreenFrame /> : <Index />;
}

function Index() {
  const clock = useClock();
  useEffect(() => applyUiZoom(), []); // keep controls the same physical size on the 2160×1440 screen
  const hAnchor = useRef<HTMLButtonElement>(null);
  const xboxAnchor = useRef<HTMLButtonElement>(null);
  const [xboxOpen, setXboxOpen] = useState(false);
  const [mode, setMode] = useState<ImplementMode>(null);
  const [locked, setLocked] = useState(true);
  const [hudMin, setHudMin] = useState(false);
  const [command, setCommand] = useState<BladeCommand>(null);
  const bladeFloat = command === "float";
  const [attitude, setAttitude] = useState<VehicleAttitude>({ pitch: 0, roll: 0 });
  const [simulationOpen, setSimulationOpen] = useState(false);
  const [camPanel, setCamPanel] = useState<"pop" | "rotor" | null>(null);
  const [camControl, setCamControl] = useState(false);
  const [popView, setPopView] = useState<{ az: number; fov: number } | null>({ az: 0, fov: 60 });
  const keepPopView = useCallback((v: { az: number; fov: number } | null) => { if (v) setPopView(v); }, []);
  const [screen, setScreen] = useState<AppScreen>("vehicle"); // area below the shared top bar
  const [systemHealth, setSystemHealth] = useState(INITIAL_SYSTEM_HEALTH);
  const [platformHealth, setPlatformHealth] = useState(INITIAL_PLATFORM_HEALTH);
  const [satellites, setSatellites] = useState(MAX_SATELLITES);
  // Two independent countdowns, both set from the simulation
  const [timerSeconds, setTimerSeconds] = useCountdown(); // Location menu timer
  const [zuptSeconds, setZuptSeconds] = useCountdown(); // ZUPT stop alert
  const intercom = useIntercom();
  const [intercomOpen, setIntercomOpen] = useState(false);
  const [lights, setLights] = useState(ALL_LIGHTS_OFF);
  const quiet = intercom.quietMode;
  const changeQuiet = (on: boolean) => { if (on) setLights(ALL_LIGHTS_OFF); intercom.setQuietMode(on); };
  useEffect(() => { if (quiet) setLights(ALL_LIGHTS_OFF); }, [quiet]); // quiet mode from the intercom simulation also turns the lights off
  const [playback, setPlayback] = useState<"play" | "pause" | null>(null);
  const [footsteps, setFootsteps] = useState(false);
  const [aborted, setAborted] = useState(false);
  const [systemsOpen, setSystemsOpen] = useState(false);
  const [thermalVideo, setThermalVideo] = useState(false); // sun = day video, moon = thermal video
  const [gaugeHidden, setGaugeHidden] = useState(false);
  const [quality, setQuality] = useState<"H" | "M" | "L">("H");
  const [qualityOpen, setQualityOpen] = useState(false);
  const qualityMenu = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!qualityOpen) return;
    const onDown = (e: PointerEvent) => { if (!qualityMenu.current?.contains(e.target as Node)) setQualityOpen(false); };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [qualityOpen]);
  const cycleHealth = (group: "system" | "platform", key: string) => {
    const bump = <T extends { key: string; status: ReturnType<typeof nextHealthStatus> }>(list: T[]) => list.map((i) => (i.key === key ? { ...i, status: nextHealthStatus(i.status) } : i));
    if (group === "system") setSystemHealth(bump); else setPlatformHealth(bump);
  };
  const changeMode = (requested: ImplementMode) => {
    const next = requestImplementMode({ mode, command }, requested);
    setMode(next.mode);
    setCommand(next.command);
    if (next.mode) setCamControl(false);
  };
  const lockImplements = () => { const next = lockedImplements(); setMode(next.mode); setCommand(next.command); };
  const [driveMode, setDriveMode] = useState<DriveMode>("manual");
  const [autoSettings, setAutoSettings] = useState<AutoSettings>(DEFAULT_AUTO);
  const [tasks, setTasks] = useState<ClearingTask[]>([]);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [routesVisible, setRoutesVisible] = useState(false);
  const activeTask = tasks.find((task) => task.id === activeTaskId);
  const [stagesOpen, setStagesOpen] = useState(false);
  const showStages = routesVisible && tasks.length > 0;
  const flow = stageFlow(tasks, activeTaskId);
  const changeTaskBehavior = (change: { auto?: AutoSettings; bladeHeight?: number; direction?: MaterialDirection }) => {
    setTasks((items) => items.map((task) => task.id === activeTaskId ? updateTaskBehavior(task, change) : task));
  };
  // AUTO swaps the Blade/Riper control for the auto-drive settings, so the implements are released and locked
  const changeDriveMode = (next: DriveMode) => { if (next === "auto") { lockImplements(); setLocked(true); } setDriveMode(next); };
  const changeCommand = (requested: "float" | "tilt") => {
    const next = nextBladeCommand(command, requested);
    setCommand(next);
    if (next === "float") setImp((s) => ({ ...s, bladeHeight: 0, bladeAngle: 0 }));
  };
  const [imp, setImp] = useState<ImplementState>({ bladeHeight: 20, bladeAngle: 0, rotorHeight: 40, rotorAngle: 0 });

  const jogHeight = (dir: 1 | -1) => {
    if (bladeFloat) return; // Float Blade holds; only Riper or lock leaves it
    setImp((s) =>
      mode === "blade"
        ? { ...s, bladeHeight: clamp(s.bladeHeight + dir * LIMITS.bladeHeight.step, LIMITS.bladeHeight.min, LIMITS.bladeHeight.max) }
        : { ...s, rotorHeight: clamp(s.rotorHeight + dir * LIMITS.rotorHeight.step, LIMITS.rotorHeight.min, LIMITS.rotorHeight.max) },
    );
  };
  const jogAngle = (dir: 1 | -1) => {
    if (bladeFloat) return; // Float Blade holds; only Riper or lock leaves it
    setImp((s) =>
      mode === "blade"
        ? { ...s, bladeAngle: clamp(s.bladeAngle + dir * LIMITS.bladeAngle.step, LIMITS.bladeAngle.min, LIMITS.bladeAngle.max) }
        : { ...s, rotorAngle: clamp(s.rotorAngle + dir * LIMITS.rotorAngle.step, LIMITS.rotorAngle.min, LIMITS.rotorAngle.max) },
    );
  };

  // Clicking anywhere outside the implement control / jog flyout closes the open implement
  useEffect(() => {
    if (!mode) return;
    const onDown = (e: PointerEvent) => {
      if ((e.target as Element | null)?.closest?.("[data-implement-ui]")) return;
      const next = outsideTapImplements({ mode, command });
      setMode(next.mode);
      setCommand(next.command);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [mode, command]);

  // Keyboard: arrows jog the active implement, [ ] tilt the blade
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (locked || !mode) return;
      if (mode !== "blade") return;
      if (command === "tilt-both" || command === "tilt-left") {
        const dir = e.key === "ArrowLeft" || e.key === "[" ? -1 : e.key === "ArrowRight" || e.key === "]" ? 1 : 0;
        if (dir && (command === "tilt-both" || dir === -1)) jogAngle(dir);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div style={{ zoom: "var(--ui-zoom, 1)" }} className="flex h-[calc(100dvh/var(--ui-zoom,1))] min-h-[640px] flex-col overflow-hidden bg-panel font-sans text-foreground">
      {/* Top bar */}
      <header className="flex h-[52px] items-center bg-header2">
        <div className="flex h-full w-11 items-center justify-center bg-header1"><Settings className="h-5 w-5" /></div>
        <ScreenMenu screen={screen} onChange={setScreen} />
        <button type="button" aria-label="Open Planning" aria-pressed={screen === "planning"} onClick={() => setScreen("planning")} className="ml-3 flex h-11 w-11 touch-manipulation items-center justify-center rounded-sm bg-info"><Folder className="h-5 w-5" /></button>
        <div className="mx-auto flex h-full items-center bg-[radial-gradient(ellipse_at_center,var(--active)_0%,transparent_70%)] px-14 text-2xl font-bold tabular-nums">
          {clock}
        </div>
        <div className="flex items-center gap-6 pr-6">
          <IntercomToolbar ic={intercom} open={intercomOpen} onOpenChange={setIntercomOpen} />
          <span className="relative"><Bug className="h-6 w-6 text-destructive" /><span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px]">1</span></span>
          <Bell className="h-6 w-6 text-muted-foreground" />
        </div>
      </header>

      {/* Below the shared top bar: Command & Control replaces the vehicle screen; the vehicle screen stays mounted (hidden) so its state survives */}
      {screen === "c2" && <C2Console popView={popView} />}
      <div className={cn("flex min-h-0 flex-1", screen !== "planning" && "hidden")}><PlanningPanel tasks={tasks} onTasksChange={setTasks} onSaveOperation={() => { setActiveTaskId(tasks[0]?.id ?? null); setRoutesVisible(true); setScreen("vehicle"); }} onBack={() => setScreen("vehicle")} /></div>
      <div className={cn("flex min-h-0 flex-1 flex-col", screen !== "vehicle" && "hidden")}>
      {/* Second bar */}
      <div className="flex h-[52px] items-center border-b-2 border-header2 bg-panel">
        <div className="flex items-center gap-5 px-5">
          <SystemsCenter />
          <span role="img" aria-label="Ignition" title="Ignition"><IgnitionKeyIcon className="h-6 w-6 text-primary" /></span>
          {/* ZUPT alert takes the old battery/payload spot; empty when everything is fine */}
          <ZuptAlert secondsLeft={zuptSeconds} />
        </div>
        <div className="mx-auto flex items-center gap-3 border-r-2 border-header1 pr-4 text-primary">
          <D9Icon className="h-7 w-7" /> <span className="w-40 text-sm font-semibold">PANDA</span> <ChevronUp className="h-4 w-4 rotate-180" />
        </div>
        <div className="flex items-center gap-8 pr-4">
          {/* Location · system · platform · communication sit right next to the lights (gears) menu */}
          <div className="flex items-center gap-3">
            <HealthMenu title="Location" items={locationHealth(satellites, timerSeconds, zuptSeconds)}><MapPin /></HealthMenu>
            <HealthMenu title="System status" items={systemHealth}><Monitor /></HealthMenu>
            <HealthMenu title="Platform status" items={platformHealth}><PlatformStatusIcon /></HealthMenu>
            <Wifi className="h-5 w-5 text-muted-foreground" />
          </div>
          <span className="-mx-5 h-8 w-px bg-header1" />
          <div className="flex items-center gap-1">
            <LightsMenu lights={lights} quiet={quiet} onToggle={(k) => setLights((s) => toggleLight(s, k, quiet))} onAll={(on) => setLights(setAllLights(on, quiet))} />
            <QuietButton on={quiet} onChange={changeQuiet} />
          </div>
          <span className="flex h-[52px] w-12 items-center justify-center bg-destructive/30"><Gamepad2 className="h-6 w-6 text-destructive" /></span>
        </div>
      </div>

      {/* Main */}
      <div className="flex min-h-0 flex-1">
        {/* Left column */}
        {/* Map on top is a perfect square; the satellite view below takes the rest — equal squares when the width allows (half the column height). */}
        <aside className={cn("flex shrink-0 flex-col border-r-2 border-header2", LEFT_COLUMN_WIDTH)}>
          <div
            className="relative aspect-square w-full shrink-0 bg-map-grid"
            style={{
              backgroundImage:
                "linear-gradient(var(--background) 0 0), linear-gradient(90deg, oklch(1 0 0/0.9) 1px, transparent 1px), linear-gradient(oklch(1 0 0/0.9) 1px, transparent 1px)",
              backgroundSize: "0 0, 57px 57px, 57px 57px",
            }}
          >
            <div className="absolute inset-x-0 top-1/2 h-px bg-map-line" />
            <div className="absolute inset-y-0 left-1/2 w-px bg-map-line" />
            <div className="absolute left-[48%] top-[44%] h-14 w-7 bg-active" />
            <div className="absolute left-2 top-2 flex items-center gap-2">
              <span className="flex size-11 items-center justify-center rounded-sm bg-header1"><Factory className="h-6 w-6" /></span>
              <span className={cn("rounded-sm px-1.5 py-0.5 text-sm font-semibold", QUALITY_LABEL[quality].className)}>{QUALITY_LABEL[quality].text}</span>
            </div>
            <span className="absolute right-2 top-2 flex size-11 items-center justify-center rounded-sm bg-header1"><Expand className="h-6 w-6" /></span>
            <span className="absolute right-0 top-1/2 flex h-20 w-10 -translate-y-1/2 items-center justify-center rounded-l-full bg-panel"><ChevronLeft className="h-4 w-4" /></span>
            <div className="absolute bottom-1 left-12 right-2 flex flex-wrap gap-x-4 rounded-sm bg-map-grid/80 px-2 py-0.5 text-xs text-primary-foreground">
              {["Traversability", "Vegetation", "Obstacle"].map((l) => (
                <label key={l} className="flex min-h-11 items-center gap-1.5"><input type="checkbox" defaultChecked className="size-5 accent-header2" />{l}</label>
              ))}
            </div>
          </div>
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <div className="relative min-h-0 flex-1 overflow-hidden">
            <C2MiniMap popView={popView} tasks={routesVisible ? tasks : []} activeTaskId={activeTaskId} />
            <div className="absolute left-1.5 top-2 z-10 flex flex-col gap-2 short:gap-1">
              {[Layers, ZoomIn, ZoomOut, Compass, Focus, LocateFixed].map((I, i) => (
                <span key={i} className={cn("flex size-11 short:size-10 items-center justify-center rounded-sm", i === 0 ? "bg-active" : "bg-panel/80")}><I className="h-6 w-6" /></span>
              ))}
            </div>
            <span className="absolute right-0 top-10 z-10 flex h-20 w-10 items-center justify-center rounded-l-full bg-panel"><ChevronLeft className="h-4 w-4" /></span>
            {routesVisible && activeTask?.kind === "construction" && <div aria-label="Construction strip legend" className="pointer-events-none absolute bottom-16 left-2 z-10 flex gap-3 rounded-sm bg-panel/85 px-2 py-1 text-[10px]"><span className="flex items-center gap-1"><span className="h-3 w-5 border border-success bg-success/60" />Completed</span><span className="flex items-center gap-1"><span className="h-3 w-5 border border-dashed border-[var(--route-clearing)]" />Remaining</span></div>}
            </div>
          </div>
        </aside>

        {/* Video */}
        <main className="relative min-w-0 flex-1 overflow-hidden bg-panel">
          {/* Demo high cab-roof view over the olive blade until a real vehicle feed is connected; bottom-anchored so the blade stays in frame */}
          <video src={d9CabPov.url} poster={camera}
            autoPlay muted loop playsInline aria-label={thermalVideo ? "Front camera — thermal" : "Front camera"}
            className="absolute inset-0 h-full w-full object-cover object-bottom" style={thermalVideo ? { filter: "grayscale(1) contrast(1.6) brightness(1.1)" } : undefined} />
          <div className="absolute left-3 top-4 flex flex-col gap-3">
            <span className="flex items-center gap-1">
              <button type="button" onClick={() => setThermalVideo((v) => !v)} aria-pressed={thermalVideo}
                aria-label={thermalVideo ? "Thermal video (tap for day)" : "Day video (tap for thermal)"} title={thermalVideo ? "Thermal video" : "Day video"}
                className="flex size-11 touch-manipulation items-center justify-center rounded-sm border border-input bg-panel hover:bg-accent">
                {thermalVideo ? <Moon className="h-6 w-6" /> : <Sun className="h-6 w-6" />}
              </button>
              <ChevronRight className="h-4 w-4" />
            </span>
            <div ref={qualityMenu} className="flex items-center gap-1">
              <button ref={hAnchor} type="button" onClick={() => setQualityOpen((o) => !o)} aria-expanded={qualityOpen}
                aria-label={`Video quality ${quality}`} title="Video quality"
                className={cn("flex size-11 touch-manipulation items-center justify-center rounded-sm border bg-panel text-xl font-bold hover:bg-accent",
                  qualityOpen ? "border-active" : "border-input")}>{quality}</button>
              {qualityOpen && (
                <div role="group" aria-label="Video quality options" className="flex gap-1 rounded-sm border border-input bg-panel/90 p-0.5">
                  {(["H", "M", "L"] as const).map((q) => (
                    <button key={q} type="button" aria-pressed={quality === q} onClick={() => { setQuality(q); setQualityOpen(false); }}
                      className={cn("flex size-11 touch-manipulation items-center justify-center rounded-sm text-xl font-bold",
                        quality === q ? "bg-gradient-active text-foreground shadow-glow-active" : "text-muted-foreground hover:bg-accent")}>{q}</button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Driving gauge */}
          <div className="absolute left-1/2 top-0 flex -translate-x-1/2 items-start gap-4">
            <div className={cn("mt-10 text-center", gaugeHidden && "invisible")}><div className="text-5xl font-bold">0</div><div className="text-xs">Km/h</div></div>
            <div className="flex flex-col items-center">
              <button type="button" onClick={() => setGaugeHidden((h) => !h)} aria-pressed={gaugeHidden}
                className="flex h-11 touch-manipulation items-start px-2">
                <span className="rounded-b-sm bg-header1 px-2 text-[11px]">{gaugeHidden ? "CLICK TO SHOW" : "CLICK TO HIDE"}</span>
              </button>
              {/* Hidden keeps its space so the button stays in place */}
              <DrivingGauge attitude={attitude} heading={70} className={cn("-mt-[34px] h-[164px] w-[180px]", gaugeHidden && "invisible")} />
            </div>
            <div className={cn("mt-8 text-center text-xs leading-tight", gaugeHidden && "invisible")}><b className="text-base">N</b><br />Gear<br /><b className="text-base">0</b><br />RPM</div>
          </div>

          {/* Implements HUD — always visible, minimizable, draggable anywhere; starts under the H */}
          {!intercomOpen && <IntercomVideoAlerts ic={intercom} />}
          <DraggableWindow anchor={hAnchor} label="Vehicle indicator window">
            <ImplementHud state={imp} mode={mode} locked={locked} attitude={attitude} bladeFloat={bladeFloat} command={command} minimized={hudMin} onToggleMinimize={() => setHudMin((v) => !v)} />
          </DraggableWindow>
          <div data-implement-ui className={cn("absolute right-3 max-w-[calc(100%-24px)] overflow-y-auto", showStages && stagesOpen ? "bottom-9 max-h-[calc(100%-48px)]" : "bottom-3 max-h-[calc(100%-24px)]")}>
            {simulationOpen ? <SimulationPanel onSegmentStatus={(index, status) => setTasks((items) => items.map((task) => task.id === activeTaskId ? setSegmentStatus(task, index, status) : task))} onTaskCompleted={(completed) => setTasks((items) => items.map((task) => task.id === activeTaskId ? setRouteTaskCompleted(task, completed) : task))} onBreachPercent={(percent) => setTasks((items) => items.map((task) => task.id === activeTaskId ? setTaskPercent(task, percent) : task))} onConstructionProgress={(completed) => setTasks((items) => items.map((task) => task.id === activeTaskId ? setConstructionProgress(task, completed) : task))} xboxAnchor={xboxAnchor} xboxOpen={xboxOpen} onXboxToggle={() => setXboxOpen((o) => !o)} tasks={routesVisible ? tasks : []} activeTaskId={activeTaskId} onTaskChange={setActiveTaskId} state={imp} attitude={attitude}
              systemHealth={systemHealth} platformHealth={platformHealth} onCycleHealth={cycleHealth} intercom={intercom}
              satellites={satellites} onSatellites={setSatellites} timerSeconds={timerSeconds} onTimerSeconds={setTimerSeconds} zuptSeconds={zuptSeconds} onZuptSeconds={setZuptSeconds}
              onImplement={(key, value) => {
                if (key === "bladeHeight" || key === "bladeAngle" || key === "bladePitch") {
                  if (bladeFloat) setCommand(null);
                }
                setImp((s) => ({ ...s, [key]: value }));
              }}
              onAttitude={(key, value) => setAttitude((s) => ({ ...s, [key]: value }))}
              onClose={() => setSimulationOpen(false)}
              onReset={() => { setImp({ bladeHeight: 20, bladeAngle: 0, bladePitch: 0, rotorHeight: 40, rotorAngle: 0 }); setAttitude({ pitch: 0, roll: 0 }); setCommand(null); setSystemHealth(INITIAL_SYSTEM_HEALTH); setPlatformHealth(INITIAL_PLATFORM_HEALTH); setSatellites(MAX_SATELLITES); setTimerSeconds(0); setZuptSeconds(0); }}
            /> : <Button variant="outline" size="sm" onClick={() => setSimulationOpen(true)} className="h-11 border-input bg-panel/90 text-primary"><SlidersHorizontal /> Simulation</Button>}
          </div>

        </main>

        {/* Right rail */}
        <nav className="flex w-[66px] shrink-0 flex-col items-center gap-1 short:gap-0.5 overflow-y-auto overflow-x-hidden border-l-2 border-header2 bg-panel p-1 [scrollbar-width:none]">
          <RailBtn active={driveMode === "auto"} onClick={() => changeDriveMode("auto")} label="Auto drive"><span className={cn("rounded-[3px] border-[1.5px] px-1 py-px text-[13px] font-bold leading-none tracking-wide", driveMode === "auto" ? "border-foreground" : "border-muted-foreground")}>AUTO</span></RailBtn>
          <RailBtn active={footsteps} onClick={() => setFootsteps((f) => !f)} label="Footsteps"><Footprints className="size-8" /></RailBtn>
          <RailBtn active={driveMode === "manual"} onClick={() => changeDriveMode("manual")} label="Joystick drive"><Gamepad2 className="size-8" /></RailBtn>
          <RailBtn><Hand className="size-7" /></RailBtn>
          <RailBtn className="text-[30px] font-black leading-none text-destructive">P</RailBtn>
          <div className="my-1 h-px w-full bg-border" />
          {driveMode === "auto"
            ? <div data-implement-ui className="w-full">{routesVisible && activeTask ? activeTask.kind === "navigation" ? <AutoControls showPresets={false} settings={activeTask.auto ?? DEFAULT_AUTO} onChange={(auto) => changeTaskBehavior({ auto })} /> : <TaskBehavior task={activeTask} onChange={changeTaskBehavior} /> : <AutoControls settings={autoSettings} onChange={setAutoSettings} />}</div>
            : <div data-implement-ui className="w-full"><ImplementControl mode={mode} locked={locked} onModeChange={changeMode} onLockChange={(l) => { setLocked(l); if (l) lockImplements(); else setCamControl(false); }} command={command} onCommand={changeCommand} /></div>}
          <div className="mt-auto flex w-full flex-col gap-1">
            {/* More vehicle systems: drops the Riper and observation camera cards */}
            <Popover open={systemsOpen} onOpenChange={setSystemsOpen}>
              <PopoverTrigger asChild>
                <button type="button" aria-label="More vehicle systems" title="More vehicle systems" aria-pressed={systemsOpen}
                  className={cn("relative flex h-11 w-full shrink-0 items-center justify-center gap-0 rounded-sm border border-primary/60 touch-manipulation", systemsOpen || camPanel ? "bg-gradient-active text-foreground shadow-glow-active" : "bg-primary/10 text-primary hover:bg-accent")}>
                  <Grid2x2Plus className="size-6" /><ChevronLeft className="size-4" />
                </button>
              </PopoverTrigger>
              <PopoverContent side="left" align="end" sideOffset={6} collisionPadding={8} onOpenAutoFocus={(e) => e.preventDefault()}
                className={cn(UI_ZOOM_CLASS, "flex w-56 flex-col gap-1 rounded-sm border-input bg-panel p-2 text-foreground")}>
                <div className="px-1 pb-1 text-xs font-semibold uppercase tracking-wide text-primary">Vehicle systems</div>
                <button type="button" aria-pressed={camPanel === "rotor"} onClick={() => { setCamPanel((p) => (p === "rotor" ? null : "rotor")); setSystemsOpen(false); }}
                  className={cn("flex h-12 items-center gap-3 rounded-sm px-3 text-sm font-semibold", camPanel === "rotor" ? "bg-gradient-active shadow-glow-active" : "hover:bg-accent")}><RotorIcon className="h-6 w-6 text-success" /> Riper camera</button>
                <button type="button" aria-pressed={camPanel === "pop"} onClick={() => { setCamPanel((p) => (p === "pop" ? null : "pop")); setSystemsOpen(false); }}
                  className={cn("flex h-12 items-center gap-3 rounded-sm px-3 text-sm font-semibold", camPanel === "pop" ? "bg-gradient-active shadow-glow-active" : "hover:bg-accent")}><Video className="h-6 w-6 text-success" /> Observation camera</button>
              </PopoverContent>
            </Popover>
            <RailBtn active={playback === "play"} onClick={() => setPlayback((p) => (p === "play" ? null : "play"))} label="Play"><Play className="h-5 w-5" /></RailBtn>
            <RailBtn active={playback === "pause"} onClick={() => setPlayback((p) => (p === "pause" ? null : "pause"))} label="Pause"><Pause className="h-5 w-5" /></RailBtn>
            <RailBtn active={aborted} onClick={() => setAborted((a) => !a)} label="Abort" className={cn("text-destructive", aborted && "bg-destructive/25")}><Square aria-hidden="true" className="h-6 w-6 fill-current" /></RailBtn>
          </div>
          {camPanel && (
            <CameraPanel key={camPanel} rotorOnly={camPanel === "rotor"} initialSource="pop" hasControl={camControl} onPopView={keepPopView}
              onTakeControl={(take) => { setCamControl(take); if (take) { lockImplements(); setLocked(true); } }}
              onClose={() => { setCamPanel(null); setCamControl(false); }} />
          )}
        </nav>
      </div>

      {/* Status bar */}
      <footer className="flex h-6 shrink-0 bg-header2 text-xs">
        {/* Under the map: coordinates */}
        <div className={cn("@container flex shrink-0 items-center overflow-hidden border-r-2 border-transparent px-2", LEFT_COLUMN_WIDTH)}>
          <div className="flex gap-[3cqw] whitespace-nowrap text-[min(12px,3cqw)] tabular-nums">
          <span>Lat: 32.003445, Lon: 34.911947</span>
          <span>Lat: 32.003445, Lon: 34.911998</span>
          </div>
        </div>
        {/* Under the video only: task stages, opening upward to twice the row height */}
        <div className="relative min-w-0 flex-1">
          {showStages && <div className={cn("absolute inset-x-0 bottom-0 z-20 flex items-stretch", stagesOpen ? "h-12 border-t border-border bg-header2/70 backdrop-blur-[3px]" : "h-6")}>
            <button type="button" onClick={() => setStagesOpen((o) => !o)} aria-expanded={stagesOpen} aria-controls="task-stages" aria-label={stagesOpen ? "Collapse task stages" : "Show task stages"} title={stagesOpen ? "Collapse task stages" : "Show task stages"}
              className={cn("absolute left-1/2 flex h-6 w-12 -translate-x-1/2 touch-manipulation items-center justify-center text-foreground before:absolute before:inset-x-0 before:-top-5 before:bottom-0 before:content-['']", stagesOpen ? "bottom-full rounded-t-sm border border-b-0 border-border bg-header2/70 backdrop-blur-[3px]" : "bottom-0 hover:bg-accent")}>
              <ChevronUp className={cn("size-5", stagesOpen && "rotate-180")} />
            </button>
            {stagesOpen && <div id="task-stages" role="list" aria-label="Task stages" className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto px-2 [scrollbar-width:none]" style={{ direction: "ltr" }}>
              {tasks.map((task, index) => { const state = flow.stages[index] ?? "upcoming"; const link = flow.links[index]; return <div key={task.id} role="listitem" aria-label={`Task stage ${index + 1}: ${task.name} — ${STAGE_LABEL[state]}`} aria-current={task.id === activeTaskId ? "step" : undefined} data-state={state} title={`${task.name} — ${STAGE_LABEL[state]}`} className="flex shrink-0 items-center gap-1.5">
                <div className={cn("relative flex size-9 items-center justify-center rounded-sm border", STAGE_TILE[state])}>
                  {task.kind === "navigation" ? <Navigation className="size-5" /> : <img src={task.kind === "construction" ? beltConstruction.url : task.kind === "breach" ? beltBreach.url : routeClearing.url} alt="" width={20} height={20} className={cn("size-5 object-contain", state === "upcoming" && "opacity-60")} />}
                  <span aria-hidden="true" className={cn("absolute -left-1 -top-1 flex size-4 items-center justify-center rounded-full border text-[10px] font-bold leading-none tabular-nums", STAGE_NUMBER[state])}>{index + 1}</span>
                </div>
                {link && <ArrowRight role="img" aria-label={`Transition after stage ${index + 1} — ${STAGE_LABEL[link]}`} data-state={link} className={cn("size-5 shrink-0", STAGE_LINK[link])} strokeWidth={link === "upcoming" ? 1.5 : 2.5} />}
              </div>; })}
            </div>}
          </div>}
        </div>
        <div className="w-[66px] shrink-0" />
      </footer>
      </div>
      {xboxOpen && <div className="relative z-50"><DraggableWindow anchor={xboxAnchor} label="Xbox controller window"><XboxController onClose={() => setXboxOpen(false)} /></DraggableWindow></div>}
    </div>
  );
}
