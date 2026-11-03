import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { ClientOnly } from "@tanstack/react-router";
import {
  Bell,
  Crosshair,
  Hand,
  History,
  Layers,
  Map as MapIcon,
  Ruler,
  Settings,
  Signal,
  Wrench,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  formatCoord,
  toggleLayer,
  ownVideoCardFor,
  videoCardFor,
  type C2Settings,
  type LatLng,
} from "@/lib/c2";
import { INITIAL_SETTINGS, INITIAL_VISIBLE_ROOMS, MY_C2_NAME, MY_TOOLS, OTHER_C2_ROOMS } from "./c2-data";
import { C2SettingsDialog, draftFromSettings, type SettingsDraft } from "./C2SettingsDialog";
import { C2Widget } from "./C2Widget";
import { ControlButton } from "./ControlButton";
import { VideoCard } from "./VideoCard";

const MapView = lazy(() => import("./MapView"));

function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="font-mono text-2xl font-semibold tabular-nums text-foreground">
      {now ? now.toLocaleTimeString("en-GB", { hour12: false }) : "--:--:--"}
    </span>
  );
}

const PLACEHOLDER_CONTROLS = [
  { label: "Measure", icon: Ruler },
  { label: "History", icon: History },
  { label: "Tools", icon: Wrench },
  { label: "Layers", icon: Layers },
  { label: "Map", icon: MapIcon },
];

export function C2Console() {
  const [settings, setSettings] = useState<C2Settings>(INITIAL_SETTINGS);
  const [visibleRoomIds, setVisibleRoomIds] = useState<string[]>(INITIAL_VISIBLE_ROOMS);
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draft, setDraft] = useState<SettingsDraft>(() => draftFromSettings(INITIAL_SETTINGS));
  const [pickMode, setPickMode] = useState(false);
  const [cursor, setCursor] = useState<LatLng | null>(null);
  const [videoTarget, setVideoTarget] = useState<{ toolId: string; roomId: string | null } | null>(
    null,
  );

  const videoInfo = (() => {
    if (!videoTarget) return null;
    if (videoTarget.roomId === null) {
      const tool = MY_TOOLS.find((t) => t.id === videoTarget.toolId);
      return tool ? ownVideoCardFor(tool, MY_C2_NAME) : null;
    }
    const room = OTHER_C2_ROOMS.find((r) => r.id === videoTarget.roomId);
    const tool = room?.tools.find((t) => t.id === videoTarget.toolId);
    return room && tool ? videoCardFor(tool, room) : null;
  })();
  useEffect(() => {
    if (videoTarget?.roomId && !visibleRoomIds.includes(videoTarget.roomId)) setVideoTarget(null);
  }, [videoTarget, visibleRoomIds]);
  const openVideo = useCallback((toolId: string, roomId: string | null) => setVideoTarget({ toolId, roomId }), []);

  const openSettings = () => {
    setDraft(draftFromSettings(settings));
    setMenuOpen(false);
    setSettingsOpen(true);
  };

  const startPick = () => {
    setSettingsOpen(false);
    setPickMode(true);
  };

  const cancelPick = useCallback(() => {
    setPickMode(false);
    setSettingsOpen(true);
  }, []);

  const handlePick = useCallback((p: LatLng) => {
    setDraft((d) => ({ ...d, lat: formatCoord(p.lat), lng: formatCoord(p.lng) }));
    setPickMode(false);
    setSettingsOpen(true);
  }, []);

  useEffect(() => {
    if (!pickMode) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && cancelPick();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pickMode, cancelPick]);

  return (
    <TooltipProvider delayDuration={600}>
      <div className="relative h-screen w-screen overflow-hidden bg-panel">
        {/* Orthophoto map */}
        <div className="absolute inset-x-0 bottom-6 top-[52px] isolate z-0">
          <ClientOnly fallback={<div className="absolute inset-0 bg-panel" />}>
            <Suspense fallback={<div className="absolute inset-0 bg-panel" />}>
              <MapView
                myC2Name={MY_C2_NAME}
                myTools={MY_TOOLS}
                rooms={OTHER_C2_ROOMS}
                visibleRoomIds={visibleRoomIds}
                settings={settings}
                pickMode={pickMode}
                onPick={handlePick}
                onCursor={setCursor}
                onOpenVideo={openVideo}
              />
            </Suspense>
          </ClientOnly>
        </div>

        {/* Top app bar */}
        <header className="absolute inset-x-0 top-0 z-[200] flex h-[52px] items-center gap-3 bg-panel px-3">
          <Settings className="size-6 text-foreground/80" aria-hidden />
          <div className="flex h-9 items-center rounded-[4px] bg-card px-3 text-sm text-foreground">
            Command &amp; Control
          </div>
          <div className="absolute left-1/2 flex h-full -translate-x-1/2 items-center rounded-b-lg bg-[image:var(--gradient-active)] px-8">
            <Clock />
          </div>
          <div className="ml-auto flex items-center gap-4 text-foreground/80">
            <span className="hidden text-xs text-muted-foreground sm:inline">{MY_C2_NAME}</span>
            <Bell className="size-5" aria-hidden />
          </div>
        </header>

        {/* My tools cards */}
        <aside className="absolute bottom-20 left-8 z-[100] space-y-2">
          {MY_TOOLS.map((tool) => (
            <div
              key={tool.id}
              className="flex w-60 overflow-hidden rounded-md bg-panel/95 shadow-[var(--shadow-card)]"
            >
              <div className="flex flex-col items-center justify-center gap-1.5 bg-card px-1.5 py-2 text-muted-foreground">
                <Signal className="size-3.5" />
                <Hand className="size-3.5" />
              </div>
              <div className="flex-1 px-2.5 py-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-own" aria-hidden />
                  <span className="text-sm font-semibold text-foreground">{tool.name}</span>
                </div>
                <div className="text-xs text-muted-foreground">LR3 · {MY_C2_NAME}</div>
                <div className="text-[11px] text-success">Connected</div>
              </div>
            </div>
          ))}
        </aside>

        {/* Pick-on-map banner */}
        {pickMode && (
          <div className="absolute left-1/2 top-[68px] z-[1000] flex -translate-x-1/2 items-center gap-3 rounded-md border-2 border-active bg-panel/95 px-4 py-2 shadow-[var(--shadow-active)]">
            <Crosshair className="size-4 text-primary" />
            <span className="text-sm text-foreground">Click on the map to set your control station location</span>
            <Button size="sm" variant="ghost" onClick={cancelPick} className="h-7 gap-1 px-2">
              <X className="size-3.5" /> Cancel
            </Button>
          </div>
        )}

        {/* Main control panel list — Force Positions widget is the leftmost control */}
        <nav
          aria-label="Map controls"
          className="absolute bottom-10 right-4 z-[300] flex items-end gap-2"
        >
          <C2Widget
            open={menuOpen}
            onOpenChange={setMenuOpen}
            settings={settings}
            rooms={OTHER_C2_ROOMS}
            visibleRoomIds={visibleRoomIds}
            onToggleRoom={(id) => setVisibleRoomIds((v) => toggleLayer(v, id))}
            onSetAll={(visible) =>
              setVisibleRoomIds(visible ? OTHER_C2_ROOMS.map((r) => r.id) : [])
            }
            onOpenSettings={openSettings}
          />
          {PLACEHOLDER_CONTROLS.map(({ label, icon: Icon }) => (
            <Tooltip key={label}>
              <TooltipTrigger asChild>
                <ControlButton aria-label={label}>
                  <Icon className="size-5" />
                </ControlButton>
              </TooltipTrigger>
              <TooltipContent side="top">{label}</TooltipContent>
            </Tooltip>
          ))}
        </nav>

        {/* Status bar */}
        <footer className="absolute inset-x-0 bottom-0 z-[200] flex h-6 items-center justify-end gap-6 bg-panel px-4 font-mono text-xs text-muted-foreground">
          <span>
            Lat: {cursor ? formatCoord(cursor.lat) : "-"}, Lon: {cursor ? formatCoord(cursor.lng) : "-"}
          </span>
        </footer>

        {videoInfo && (
          <VideoCard key={videoInfo.toolId} info={videoInfo} onClose={() => setVideoTarget(null)} />
        )}

        <C2SettingsDialog
          open={settingsOpen}
          draft={draft}
          onDraftChange={setDraft}
          onCancel={() => setSettingsOpen(false)}
          onApply={(s) => {
            setSettings(s);
            setSettingsOpen(false);
          }}
          onPickOnMap={startPick}
        />
      </div>
    </TooltipProvider>
  );
}
