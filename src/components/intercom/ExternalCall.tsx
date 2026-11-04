import { useEffect, useState } from "react";
import { PhoneIncoming, PhoneOff, Phone, VolumeX } from "lucide-react";
import type { Intercom } from "./useIntercom";
import { Button } from "@/components/ui/button";

function Timer({ from }: { from: number }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const i = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);
  const s = Math.max(0, Math.floor((now - from) / 1000));
  return <span dir="ltr" className="tabular-nums">{String(Math.floor(s / 60)).padStart(2, "0")}:{String(s % 60).padStart(2, "0")}</span>;
}

/** External call card (gunner only) — shown inside the intercom menu and over the map. */
export function ExternalCall({ ic }: { ic: Intercom }) {
  const call = ic.externalCall;
  const { t } = ic;
  if (!call) return null;

  if (call.status === "incoming") {
    return (
      <div dir={ic.dir} className="pointer-events-auto rounded-sm border border-info bg-panel/95 p-3 text-foreground">
        <div className="flex items-center gap-3">
          <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-info/20">
            <span className="absolute inset-0 animate-ping rounded-full bg-info/30" />
            <PhoneIncoming className="relative size-5 text-info" />
          </span>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-info">{t("Incoming external call", "שיחה נכנסת מגורם חיצוני")}</div>
            <div className="text-base font-bold">{call.caller}</div>
          </div>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          {ic.currentRoom
            ? t(`Accepting mutes room "${ic.currentRoom.name}" until the call ends.`, `בקבלת השיחה החדר "${ic.currentRoom.name}" יושתק עד לסיום השיחה.`)
            : t("You are not in a room.", "אינך נמצא בחדר כרגע.")}
        </p>
        <div className="mt-2 flex gap-2">
          <Button onClick={ic.acceptExternal} className="h-11 flex-1 gap-2 rounded-sm bg-success font-semibold text-primary-foreground glow-success hover:bg-success/90">
            <Phone className="size-4" /> {t("Accept", "קבלת שיחה")}
          </Button>
          <Button variant="ghost" onClick={ic.declineExternal} className="h-11 flex-1 gap-2 rounded-sm border-2 border-destructive font-semibold text-destructive hover:bg-destructive/15">
            <PhoneOff className="size-4" /> {t("Decline", "דחייה")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div dir={ic.dir} className="pointer-events-auto flex flex-col gap-2 rounded-sm border border-info bg-panel/95 p-3 text-foreground">
      <div className="flex items-center gap-2 text-sm">
        <span className="size-2.5 rounded-full bg-info animate-broadcast" />
        <span className="text-muted-foreground">{t("External call active · ", "שיחה חיצונית פעילה · ")}</span>
        <b>{call.caller}</b>
        {call.startedAt !== undefined && <span className="ms-auto text-info"><Timer from={call.startedAt} /></span>}
      </div>
      {ic.currentRoom && (
        <span className="flex items-center gap-1 self-start rounded-sm bg-destructive/20 px-1.5 py-0.5 text-xs text-destructive">
          <VolumeX className="size-3" /> {t(`${ic.currentRoom.name} muted`, `${ic.currentRoom.name} מושתק`)}
        </span>
      )}
      <Button variant="destructive" onClick={ic.endExternal} className="h-10 gap-1.5 rounded-sm font-semibold glow-danger">
        <PhoneOff className="size-4" /> {t("End call", "סיום שיחה")}
      </Button>
    </div>
  );
}
