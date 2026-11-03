import { Headset, Headphones, HeadphoneOff, Megaphone, Mic, MicOff, Speaker, Volume2, VolumeX } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { HornIcon } from "@/components/teleop/icons";
import { QuietLock } from "@/components/teleop/QuietLock";
import { IntercomPanel } from "./IntercomPanel";
import { ExternalCall } from "./ExternalCall";
import { useHold, type Intercom } from "./useIntercom";


function DockBtn({ children, className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button type="button" {...rest}
      className={cn("flex size-11 shrink-0 touch-manipulation items-center justify-center rounded-sm hover:bg-accent disabled:opacity-45 [&_svg]:size-5", className)}>
      {children}
    </button>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex h-11 shrink-0 flex-row-reverse items-center gap-0.5 rounded-[2px] border border-primary pl-0.5">
      <span className="flex h-full items-center border-l border-primary bg-panel px-1.5 text-xs font-bold leading-tight">{label}</span>
      {children}
    </div>
  );
}

/**
 * Intercom group for the top bar (right side): room name, role-specific quick controls, the
 * vehicle group (audio, PA, hold-to-sound horn) and the headset launcher that drops the full menu.
 */
export function IntercomToolbar({ ic, open, onOpenChange }: { ic: Intercom; open: boolean; onOpenChange: (open: boolean) => void }) {
  const broadcastHold = useHold(ic.startBroadcast, ic.stopBroadcast, 250);
  const hornHold = useHold(ic.startHorn, ic.stopHorn, 250);
  const room = ic.currentRoom;
  const connected = !!room;
  const micBlocked = (ic.broadcasting && !ic.isCommander) || ic.externalActive || ic.vehiclePA;
  const micOff = ic.micMuted || micBlocked;
  const deafened = ic.deafened || ic.externalActive;

  // Row-reverse: headset at the far right, then room name, then the Intercom and Vehicle groups (matches the operator reference).
  return (
    <div data-intercom-ui className="flex h-[46px] shrink-0 flex-row-reverse items-center gap-1 rounded-[3px] border border-intercom-border bg-intercom-bar px-1">
      <Popover open={open} onOpenChange={onOpenChange}>
        <PopoverTrigger asChild>
          <button type="button" aria-label="Internal communication" title="Internal communication" aria-pressed={open}
            className={cn("relative flex size-11 shrink-0 touch-manipulation items-center justify-center rounded-sm hover:bg-accent",
              ic.incomingPrivate ? "text-warning animate-broadcast" : open || connected ? "text-intercom-headset" : "text-foreground")}>
            <Headset className="size-6" strokeWidth={1.75} />
            <span className={cn("absolute right-1 top-1 size-2 rounded-full", connected ? "bg-intercom-online" : "bg-muted-foreground")} />
          </button>
        </PopoverTrigger>
        <PopoverContent side="bottom" align="end" sideOffset={6} collisionPadding={8}
          className="[zoom:var(--ui-zoom,1)] z-[1000] max-h-[calc(var(--radix-popover-content-available-height)/var(--ui-zoom,1))] w-[340px] max-w-[calc(100vw/var(--ui-zoom,1)-16px)] overflow-y-auto rounded-sm border-input bg-panel p-0 text-foreground"
          onOpenAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => {
            const t = e.target;
            if (t instanceof Element && t.closest("[data-intercom-ui]")) e.preventDefault();
          }}>
          {ic.externalCall && <div className="p-2"><ExternalCall ic={ic} /></div>}
          <IntercomPanel ic={ic} onClose={() => onOpenChange(false)} />
        </PopoverContent>
      </Popover>
      {room && (
        <button type="button" onClick={() => onOpenChange(true)} title="Open room settings"
          className="h-11 max-w-28 truncate rounded-sm px-1.5 text-sm text-foreground hover:bg-accent">{room.name}</button>
      )}
      {(room || ic.isCommander) && (
        <Group label="Intercom">
          {room && <>
            <DockBtn title={micOff ? "Unmute microphone" : "Mute microphone"} aria-label="Room microphone" aria-pressed={micOff} disabled={micBlocked}
              onClick={() => ic.setMicMuted(!ic.micMuted)} className={micOff ? "text-destructive" : "text-foreground"}>{micOff ? <MicOff /> : <Mic />}</DockBtn>
            <DockBtn title={deafened ? "Unmute audio" : "Mute audio"} aria-label="Room audio" aria-pressed={deafened} disabled={ic.externalActive}
              onClick={() => ic.setDeafened(!ic.deafened)} className={deafened ? "text-destructive" : "text-foreground"}>{deafened ? <HeadphoneOff /> : <Headphones />}</DockBtn>
          </>}
          {ic.isCommander && (
            <DockBtn {...broadcastHold} title="Long-press — broadcast to all rooms" aria-label="Broadcast to all rooms (hold)" aria-pressed={ic.broadcasting}
              className={cn("touch-none text-destructive", ic.broadcasting && "bg-destructive text-destructive-foreground animate-broadcast")}><Megaphone /></DockBtn>
          )}
        </Group>
      )}
      <Group label="Vehicle">
        {ic.hasVehicleAudio && (
          <DockBtn title="Vehicle audio" aria-label="Vehicle audio" aria-pressed={ic.vehicleAudio} disabled={ic.externalActive}
            onClick={() => ic.setVehicleAudio(!ic.vehicleAudio)} className={ic.vehicleAudio ? "text-primary" : "text-destructive"}>{ic.vehicleAudio ? <Volume2 /> : <VolumeX />}</DockBtn>
        )}
        {ic.hasVehiclePA && (
          <DockBtn title={ic.quietMode ? "Vehicle PA — blocked, quiet mode on" : "Vehicle PA"} aria-label="Vehicle PA" aria-pressed={ic.vehiclePA} disabled={ic.quietMode}
            onClick={() => ic.setVehiclePA(!ic.vehiclePA)} className={cn("relative", ic.vehiclePA ? "text-primary" : "text-destructive")}><Speaker />{ic.quietMode && <QuietLock />}</DockBtn>
        )}
        <DockBtn {...hornHold} title={ic.quietMode ? "Horn — blocked, quiet mode on" : "Horn — press and hold"} aria-label="Horn (hold)" aria-pressed={ic.horn} disabled={ic.quietMode}
          className={cn("relative touch-none select-none [&_svg]:size-6", ic.horn ? "bg-warning text-primary-foreground animate-broadcast" : "text-foreground")}>
          <HornIcon />{ic.quietMode && <QuietLock />}
        </DockBtn>
      </Group>
    </div>
  );
}
