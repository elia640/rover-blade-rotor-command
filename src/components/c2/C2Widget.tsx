import { Eye, EyeOff, MapPin, Settings, Video, VideoOff } from "lucide-react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { UI_ZOOM_CLASS } from "@/components/teleop/uiScale";
import { cn } from "@/lib/utils";
import { formatLatLng, type C2Settings, type ForeignC2Room } from "@/lib/c2";
import { C2RoomIcon, ForcePositionsIcon } from "./c2-icons";
import { ControlButton } from "./ControlButton";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: C2Settings;
  rooms: ForeignC2Room[];
  visibleRoomIds: string[];
  onToggleRoom: (id: string) => void;
  onSetAll: (visible: boolean) => void;
  onOpenSettings: () => void;
};

export function C2Widget({
  open,
  onOpenChange,
  settings,
  rooms,
  visibleRoomIds,
  onToggleRoom,
  onSetAll,
  onOpenSettings,
}: Props) {
  const allVisible = rooms.every((r) => visibleRoomIds.includes(r.id));

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <ControlButton active={open} aria-label="Force Positions" className="relative">
              <ForcePositionsIcon className="size-7" />
              {visibleRoomIds.length > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex size-4 items-center justify-center rounded-full bg-foreign text-[10px] font-bold text-foreground ring-1 ring-foreground/60">
                  {visibleRoomIds.length}
                </span>
              )}
            </ControlButton>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent side="top" className={UI_ZOOM_CLASS}>Force Positions</TooltipContent>
      </Tooltip>

      <PopoverContent
        side="top"
        align="start"
        sideOffset={10}
        className={`${UI_ZOOM_CLASS} w-80 overflow-hidden border-border bg-popover p-0 shadow-[var(--shadow-card)]`}
      >
        <div className="flex items-center gap-2 border-b-2 border-primary/40 bg-card px-3 py-2.5">
          <ForcePositionsIcon className="size-5 text-primary" />
          <h2 className="text-sm font-semibold tracking-wide text-primary">Force Positions</h2>
        </div>

        <div className="p-2">
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex w-full items-center gap-3 rounded-md border border-border bg-muted px-3 py-2.5 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span
              className="relative ml-0.5 flex size-9 shrink-0 items-center justify-center rounded-md bg-own text-foreground"
              style={{
                boxShadow:
                  "0 0 0 2px color-mix(in oklab, var(--foreground) 95%, transparent), 0 0 10px color-mix(in oklab, var(--own) 70%, transparent)",
              }}
              data-testid="settings-station-icon"
            >
              <C2RoomIcon className="size-[22px]" />
              <span className="absolute -right-1.5 -bottom-1.5 flex size-[18px] items-center justify-center rounded-full border border-own bg-panel text-foreground">
                <Settings className="size-3" strokeWidth={2.4} />
              </span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-foreground">Control Station Settings</span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                {settings.videoSharing === "stream" ? (
                  <>
                    <Video className="size-3" /> Video streaming allowed
                  </>
                ) : (
                  <>
                    <MapPin className="size-3" /> Location only
                  </>
                )}
              </span>
              <span className="block truncate font-mono text-[11px] text-muted-foreground">
                {formatLatLng(settings.location)}
              </span>
            </span>
          </button>
        </div>

        <div className="flex items-center justify-between px-3 pb-1 pt-1">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Control stations in space ({rooms.length})
          </span>
          <button
            type="button"
            onClick={() => onSetAll(!allVisible)}
            className="text-xs text-primary hover:underline"
          >
            {allVisible ? "Hide all" : "Show all"}
          </button>
        </div>

        <ul className="max-h-72 space-y-1 overflow-y-auto px-2 pb-2">
          {rooms.map((room) => {
            const visible = visibleRoomIds.includes(room.id);
            return (
              <li key={room.id}>
                <button
                  type="button"
                  aria-pressed={visible}
                  onClick={() => onToggleRoom(room.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-md px-2 py-2 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    visible ? "bg-accent" : "opacity-60",
                  )}
                >
                  <span
                    className="flex size-8 shrink-0 items-center justify-center rounded-md bg-foreign/65 text-foreground"
                    style={{ boxShadow: `0 0 0 3px ${room.ringColor}` }}
                  >
                    <C2RoomIcon className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">{room.name}</span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      {room.tools.length} tools ·
                      {room.sharesVideo ? (
                        <>
                          <Video className="size-3" /> video
                        </>
                      ) : (
                        <>
                          <VideoOff className="size-3" /> location only
                        </>
                      )}
                    </span>
                  </span>
                  {visible ? (
                    <Eye className="size-4 text-primary" aria-label="Visible on map" />
                  ) : (
                    <EyeOff className="size-4 text-muted-foreground" aria-label="Hidden" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
