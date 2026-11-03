import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  Settings, ChevronUp, Folder, Bell, MapPin, Monitor, Wifi, Moon,
  Gamepad2, Sun, ChevronRight, ChevronLeft, Layers, ZoomIn, ZoomOut, Compass, Focus, LocateFixed, Hand,
  Expand, Factory, Bug, Video, Play, Pause,
} from "lucide-react";
import { cn } from "@/lib/utils";
import camera from "@/assets/camera-feed.jpg";
import d9BladePov from "@/assets/d9-blade-pov.png";
import satellite from "@/assets/satellite.jpg";
import { ImplementControl } from "@/components/teleop/ImplementControl";
import { ImplementHud } from "@/components/teleop/ImplementHud";
import { DraggableWindow } from "@/components/teleop/DraggableWindow";
import { SimulationPanel } from "@/components/teleop/SimulationPanel";
import { CameraPanel } from "@/components/teleop/CameraPanel";
import { RotorIcon, TurtleIcon, RabbitIcon, IgnitionKeyIcon, D9Icon } from "@/components/teleop/icons";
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
import { C2Console } from "@/components/c2/C2Console";
import { Button } from "@/components/ui/button";
import { SlidersHorizontal } from "lucide-react";
import { LIMITS, clamp, type ImplementMode, type ImplementState, type BladeCommand, type VehicleAttitude, nextBladeCommand } from "@/components/teleop/implements";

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
  const [mode, setMode] = useState<ImplementMode>(null);
  const [locked, setLocked] = useState(true);
  const [hudMin, setHudMin] = useState(false);
  const [command, setCommand] = useState<BladeCommand>(null);
  const bladeFloat = command === "float";
  const [attitude, setAttitude] = useState<VehicleAttitude>({ pitch: 0, roll: 0 });
  const [simulationOpen, setSimulationOpen] = useState(false);
  const [camPanel, setCamPanel] = useState<"pop" | "rotor" | null>(null);
  const [camControl, setCamControl] = useState(false);
  const [screen, setScreen] = useState<AppScreen>("vehicle"); // area below the shared top bar
  const [fastSpeed, setFastSpeed] = useState(false); // turtle (slow) by default, tap toggles to rabbit (fast)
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
  const [playback, setPlayback] = useState<"play" | "pause" | null>(null);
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
  const changeMode = (next: ImplementMode) => { setMode(next); setCommand(null); if (next) setCamControl(false); };
  const changeCommand = (requested: "float" | "tilt") => {
    const next = nextBladeCommand(command, requested);
    setCommand(next);
    if (next === "float") setImp((s) => ({ ...s, bladeHeight: 0, bladeAngle: 0 }));
  };
  const [imp, setImp] = useState<ImplementState>({ bladeHeight: 20, bladeAngle: 0, rotorHeight: 40, rotorAngle: 0 });

  const jogHeight = (dir: 1 | -1) => {
    if (mode === "blade") setCommand(null); // manual height change exits float mode
    setImp((s) =>
      mode === "blade"
        ? { ...s, bladeHeight: clamp(s.bladeHeight + dir * LIMITS.bladeHeight.step, LIMITS.bladeHeight.min, LIMITS.bladeHeight.max) }
        : { ...s, rotorHeight: clamp(s.rotorHeight + dir * LIMITS.rotorHeight.step, LIMITS.rotorHeight.min, LIMITS.rotorHeight.max) },
    );
  };
  const jogAngle = (dir: 1 | -1) => {
    if (bladeFloat) setCommand(null); // manual tilt exits float mode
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
      setMode(null);
      setCommand(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [mode]);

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
        <button className="ml-3 flex h-11 w-11 items-center justify-center rounded-sm bg-info"><Folder className="h-5 w-5" /></button>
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
      {screen === "c2" && <C2Console />}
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
            <HealthMenu title="Location" items={locationHealth(satellites, timerSeconds)}><MapPin /></HealthMenu>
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
        <aside className="flex w-[clamp(260px,calc((100dvh/var(--ui-zoom,1)-130px)/2),calc(36vw/var(--ui-zoom,1)))] shrink-0 flex-col border-r-2 border-header2">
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
          <div className="relative min-h-0 flex-1 overflow-hidden">
            <img src={satellite} alt="Satellite map" width={816} height={816} className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute left-[44%] top-[58%] flex flex-col items-center text-xs">
              <span className="font-serif text-foreground">PANDA</span>
              <span className="mt-1 h-10 w-10 rounded-full border-2 border-active bg-active/40" />
            </div>
            <div className="absolute left-1.5 top-2 flex flex-col gap-2 short:gap-1">
              {[Layers, ZoomIn, ZoomOut, Compass, Focus, LocateFixed].map((I, i) => (
                <span key={i} className={cn("flex size-11 short:size-10 items-center justify-center rounded-sm", i === 0 ? "bg-active" : "bg-panel/80")}><I className="h-6 w-6" /></span>
              ))}
            </div>
            <span className="absolute right-0 top-10 flex h-20 w-10 items-center justify-center rounded-l-full bg-panel"><ChevronLeft className="h-4 w-4" /></span>
          </div>
        </aside>

        {/* Video */}
        <main className="relative min-w-0 flex-1 overflow-hidden bg-panel">
          {/* Demo forward-facing off-road drive clip (public sample clip) until a real vehicle feed is connected */}
          <video src="https://videos.pexels.com/video-files/10358963/10358963-hd_1920_1080_30fps.mp4" poster={camera}
            autoPlay muted loop playsInline aria-label={thermalVideo ? "Front camera — thermal" : "Front camera"}
            ref={(v) => { if (v) v.playbackRate = 0.5; }} /* slowed demo drive; set on mount since metadata may load before hydration */
            onLoadedMetadata={(e) => { e.currentTarget.playbackRate = 0.5; }}
            className="absolute inset-0 h-full w-full object-cover" style={thermalVideo ? { filter: "grayscale(1) contrast(1.6) brightness(1.1)" } : undefined} />
          {/* D9 blade covers the demo clip's car hood so the view reads as the dozer cab */}
          <img src={d9BladePov} alt="" aria-hidden width={1920} height={768} draggable={false}
            className="pointer-events-none absolute bottom-0 left-1/2 w-[110%] max-w-none -translate-x-1/2 select-none"
            style={thermalVideo ? { filter: "grayscale(1) contrast(1.6) brightness(1.1)" } : undefined} />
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
              <div className={cn("pointer-events-none -mt-[30px] h-28 w-40 rounded-b-full border-4 border-t-0 border-muted-foreground/70", gaugeHidden && "invisible")} />
              <span className={cn("-mt-3 rounded-sm border-2 border-foreground bg-panel px-1 text-xs font-bold", gaugeHidden && "invisible")}>070°</span>
            </div>
            <div className={cn("mt-8 text-center text-xs leading-tight", gaugeHidden && "invisible")}><b className="text-base">N</b><br />Gear<br /><b className="text-base">0</b><br />RPM</div>
          </div>

          {/* Implements HUD — always visible, minimizable, draggable anywhere; starts under the H */}
          {!intercomOpen && <IntercomVideoAlerts ic={intercom} />}
          <DraggableWindow anchor={hAnchor} label="Vehicle indicator window">
            <ImplementHud state={imp} mode={mode} locked={locked} attitude={attitude} bladeFloat={bladeFloat} command={command} minimized={hudMin} onToggleMinimize={() => setHudMin((v) => !v)} />
          </DraggableWindow>
          <div data-implement-ui className="absolute bottom-3 right-3 max-h-[calc(100%-24px)] max-w-[calc(100%-24px)] overflow-y-auto">
            {simulationOpen ? <SimulationPanel state={imp} attitude={attitude}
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
          <RailBtn><span className="rounded-sm border border-muted-foreground px-0.5 text-[8px] font-bold">AUTO</span></RailBtn>
          <RailBtn active><Gamepad2 className="h-5 w-5" /></RailBtn>
          <RailBtn><Hand className="h-5 w-5" /></RailBtn>
          <RailBtn className="text-xl font-black text-destructive">P</RailBtn>
          <div className="my-1 h-px w-full bg-border" />
          <div data-implement-ui className="w-full"><ImplementControl mode={mode} locked={locked} onModeChange={changeMode} onLockChange={(l) => { setLocked(l); if (!l) setCamControl(false); }} command={command} onCommand={changeCommand} /></div>
          <RailBtn onClick={() => setFastSpeed((v) => !v)} label={fastSpeed ? "Fast speed (tap for slow)" : "Slow speed (tap for fast)"} className="mt-1 border-2 border-input bg-btn-idle text-foreground">
            {fastSpeed ? <RabbitIcon className="h-9 w-9" /> : <TurtleIcon className="h-9 w-9" />}
          </RailBtn>
          <div className="mt-auto flex w-full flex-col gap-1">
            <RailBtn active={camPanel === "rotor"} onClick={() => setCamPanel((p) => (p === "rotor" ? null : "rotor"))} label="Riper camera"><RotorIcon className="h-5 w-5 text-success" /></RailBtn>
            <RailBtn active={camPanel === "pop"} onClick={() => setCamPanel((p) => (p === "pop" ? null : "pop"))} label="Observation camera"><Video className="h-5 w-5 text-success" /></RailBtn>
            <RailBtn active={playback === "play"} onClick={() => setPlayback((p) => (p === "play" ? null : "play"))} label="Play"><Play className="h-5 w-5" /></RailBtn>
            <RailBtn active={playback === "pause"} onClick={() => setPlayback((p) => (p === "pause" ? null : "pause"))} label="Pause"><Pause className="h-5 w-5" /></RailBtn>
          </div>
          {camPanel && (
            <CameraPanel key={camPanel} rotorOnly={camPanel === "rotor"} initialSource="pop" hasControl={camControl}
              onTakeControl={(take) => { setCamControl(take); if (take) { setMode(null); setCommand(null); setLocked(true); } }}
              onClose={() => { setCamPanel(null); setCamControl(false); }} />
          )}
        </nav>
      </div>

      {/* Status bar */}
      <footer className="flex h-6 items-center justify-end gap-16 bg-header2 px-4 text-sm">
        <span>Lat: 32.003445, Lon: 34.911947</span>
        <span>Lat: 32.003445, Lon: 34.911998</span>
      </footer>
      </div>
    </div>
  );
}
