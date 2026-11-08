import { Headset, Headphones, Megaphone, Mic } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { HornIcon, QuietLock } from "./icons";
import { IntercomPanel } from "./IntercomPanel";
import { ExternalCall } from "./ExternalCall";
import { useHold, type Intercom } from "./useIntercom";

function DockBtn({ children, className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <Button variant="ghost" type="button" {...rest}
      className={cn("flex size-11 p-0 shrink-0 touch-manipulation items-center justify-center hover:bg-accent disabled:opacity-45 [&_svg]:size-5", className)}>
      {children}
    </Button>
  );
}

/**
 * Compact control group: thin tinted frame with the label inside, along the top edge, so it takes no
 * width in the row. Icons shift down to make room; every button stays 44×44.
 */
function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="relative flex h-11 shrink-0 flex-row-reverse items-center overflow-hidden rounded-sm border border-primary/60 bg-primary/10 [&>button]:pt-3">
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0.5 z-10 text-center text-[10px] font-bold leading-none text-primary">{label}</span>
      {children}
    </div>
  );
}

/**
 * Intercom group for the top bar: room name, role-specific quick controls, the vehicle group
 * (audio, PA, hold-to-sound horn) and the headset launcher that drops the full menu.
 */
export function IntercomToolbar({ ic, open, onOpenChange }: { ic: Intercom; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { t } = ic;
  const broadcastHold = useHold(ic.startBroadcast, ic.stopBroadcast, 250);
  const hornHold = useHold(ic.startHorn, ic.stopHorn, 0);
  const room = ic.currentRoom;
  const connected = !!room;
  const micBlocked = (ic.broadcasting && !ic.isCommander) || ic.externalActive || ic.vehiclePA;
  const micOff = ic.micMuted || micBlocked;
  const deafened = ic.deafened || ic.externalActive;

  // Row-reverse: the Rooms group (headset launcher at the far right, room name + controls), then the Vehicle group.
  return (
    <div data-intercom-ui dir="ltr" className="flex h-[46px] shrink-0 flex-row-reverse items-center gap-0.5 rounded-sm border border-intercom-border bg-intercom-bar px-0.5">
      <Group label={t("Rooms", "חדרים")}>
      <Popover open={open} onOpenChange={onOpenChange}>
        <PopoverTrigger asChild>
          <button type="button" aria-label={t("Internal communication", "קשר פנימי")} title={t("Internal communication", "קשר פנימי")} aria-pressed={open}
            className={cn("relative flex size-11 shrink-0 touch-manipulation items-center justify-center hover:bg-accent",
              ic.incomingPrivate ? "text-warning hover:text-warning animate-broadcast" : open || connected ? "text-intercom-headset" : "text-foreground")}>
            <Headset className="size-6" strokeWidth={1.75} />
            {open && <span className={cn("absolute bottom-1 right-1 size-2 rounded-full", connected ? "bg-intercom-online" : "bg-muted-foreground")} />}
          </button>
        </PopoverTrigger>
        <PopoverContent side="bottom" align="end" sideOffset={6} collisionPadding={8}
          className="[zoom:var(--ui-zoom,1)] z-[1000] max-h-[calc(var(--radix-popover-content-available-height)/var(--ui-zoom,1))] w-[340px] max-w-[calc(100vw/var(--ui-zoom,1)-16px)] overflow-y-auto rounded-sm border-input bg-panel p-0 text-foreground scroll-thin"
          onOpenAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => {
            const target = e.target;
            if (target instanceof Element && target.closest("[data-intercom-ui]")) e.preventDefault();
          }}>
          {ic.externalCall && <div className="p-2"><ExternalCall ic={ic} /></div>}
          <IntercomPanel ic={ic} onClose={() => onOpenChange(false)} />
        </PopoverContent>
      </Popover>
          {room && <>
            <button type="button" dir={ic.dir} onClick={() => onOpenChange(true)} title={t("Open room settings", "פתיחת הגדרות החדר")}
              className="h-11 min-w-11 max-w-24 truncate px-1 text-xs font-semibold text-foreground hover:bg-accent">{room.name}</button>
            <DockBtn title={micOff ? t("Unmute microphone", "הפעלת מיקרופון") : t("Mute microphone", "השתקת מיקרופון")} aria-label={t("Room microphone", "מיקרופון החדר")} aria-pressed={micOff} disabled={micBlocked}
              onClick={() => ic.setMicMuted(!ic.micMuted)} className={micOff ? "text-foreground" : "text-primary hover:text-primary"}><Mic /></DockBtn>
            <DockBtn title={deafened ? t("Unmute audio", "הפעלת שמע") : t("Mute audio", "השתקת שמע")} aria-label={t("Room audio", "שמע החדר")} aria-pressed={deafened} disabled={ic.externalActive}
              onClick={() => ic.setDeafened(!ic.deafened)} className={deafened ? "text-foreground" : "text-primary hover:text-primary"}><Headphones /></DockBtn>
          </>}
          {ic.isCommander && (
            <DockBtn {...broadcastHold} title={t("Long-press — broadcast to all rooms", "לחיצה ארוכה — כריזה לכלל החדרים")} aria-label={t("Broadcast to all rooms (hold)", "כריזה לכלל החדרים (לחיצה ארוכה)")} aria-pressed={ic.broadcasting}
              className={cn("touch-none select-none", ic.broadcasting ? "bg-warning/20 text-warning hover:text-warning animate-broadcast" : "text-foreground")}><Megaphone /></DockBtn>
          )}
      </Group>
      {(ic.hasVehicleAudio || ic.hasVehiclePA || ic.hasHorn) && <Group label={t("Vehicle", "רכב")}>
        {ic.hasVehicleAudio && (
          <DockBtn title={t("Vehicle audio", "שמע מהרכב")} aria-label={t("Vehicle audio", "שמע מהרכב")} aria-pressed={ic.vehicleAudio} disabled={ic.externalActive}
            onClick={() => ic.setVehicleAudio(!ic.vehicleAudio)} className={ic.vehicleAudio ? "text-primary hover:text-primary" : "text-foreground"}><Headphones /></DockBtn>
        )}
        {ic.hasVehiclePA && (
          <DockBtn title={ic.quietMode ? t("Vehicle PA — blocked, quiet mode on", "כריזה לרכב — חסום, מצב שקט פעיל") : t("Vehicle PA", "כריזה לרכב")} aria-label={t("Vehicle PA", "כריזה לרכב")} aria-pressed={ic.vehiclePA} disabled={ic.quietMode}
            onClick={() => ic.setVehiclePA(!ic.vehiclePA)} className={cn("relative", ic.vehiclePA ? "text-primary hover:text-primary" : "text-foreground")}><Mic />{ic.quietMode && <QuietLock />}</DockBtn>
        )}
        {ic.hasHorn && <DockBtn {...hornHold} title={ic.quietMode ? t("Horn — blocked, quiet mode on", "צופר — חסום, מצב שקט פעיל") : t("Horn — press and hold", "צופר — לחיצה ממושכת")} aria-label={t("Horn (hold)", "צופר (לחיצה ממושכת)")} aria-pressed={ic.horn} disabled={ic.quietMode}
          className={cn("relative touch-none select-none [&_svg]:size-6", ic.horn ? "bg-primary/15 text-primary hover:text-primary" : "text-foreground")}>
          <HornIcon />{ic.quietMode && <QuietLock />}
        </DockBtn>}
      </Group>}
    </div>
  );
}
