import { AlertTriangle, Megaphone, Mic, Phone, Speaker } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ExternalCall } from "./ExternalCall";
import type { Intercom } from "./useIntercom";

function Alert({ icon, children, tone = "info", incoming = false }: { icon: ReactNode; children: ReactNode; tone?: "info" | "warning" | "danger"; incoming?: boolean }) {
  return (
    <div className={cn(
      "flex items-center gap-2 rounded-sm border border-current bg-panel/90 px-2 py-1.5 text-sm leading-snug [&>svg]:size-4 [&>svg]:shrink-0 [&_p]:text-xs [&_p]:text-muted-foreground",
      tone === "danger" ? "text-destructive" : tone === "warning" ? "text-warning" : "text-info",
      incoming && "min-h-20 text-base [&_p]:text-sm",
    )}>
      {icon}<div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/** Communication alerts shown over the central video while the intercom menu is closed. */
export function IntercomVideoAlerts({ ic }: { ic: Intercom }) {
  const from = ic.users.find((u) => u.id === ic.incomingPrivate);
  const target = ic.users.find((u) => u.id === ic.privateTarget);
  return (
    <div role="region" aria-label="Intercom alerts" aria-live="polite"
      className="pointer-events-none absolute right-3 top-3 z-30 flex max-h-[75%] w-[min(300px,40%)] flex-col gap-1 overflow-y-auto [&_button]:pointer-events-auto">
      {ic.broadcasting && <Alert incoming tone="danger" icon={<Megaphone />}><b>Commander all-rooms broadcast active</b><p>{ic.isCommander ? "All rooms are muted — everyone hears you" : "Microphone and room switching are blocked during the broadcast"}</p></Alert>}
      {ic.incomingPrivate && <Alert incoming tone="warning" icon={<Phone />}><b>Incoming private call · {from?.name}</b><p>Only you hear this call</p></Alert>}
      {target && <Alert tone="warning" icon={<Mic />}><b>Private call active · {target.name}</b><p>Only {target.name} hears you</p></Alert>}
      <ExternalCall ic={ic} />
      {ic.vehiclePA && <Alert tone="warning" icon={<Speaker />}><b>Vehicle PA active</b><p>Intercom microphone is muted</p></Alert>}
      {ic.deletedNotice && <Alert tone="danger" icon={<AlertTriangle />}><b>Room "{ic.deletedNotice}" deleted</b><p>You were disconnected — pick another room</p><Button variant="ghost" size="sm" className="h-9" onClick={() => ic.setDeletedNotice(null)}>Got it</Button></Alert>}
      {ic.notice && <Alert tone={ic.notice.tone === "error" ? "danger" : "info"} icon={<AlertTriangle />}>{ic.notice.text}</Alert>}
    </div>
  );
}
