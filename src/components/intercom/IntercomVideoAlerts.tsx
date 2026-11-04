import { AlertTriangle, Megaphone, Mic, Phone } from "lucide-react";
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

/** Communication alerts shown over the main screen while the intercom menu is closed. */
export function IntercomVideoAlerts({ ic }: { ic: Intercom }) {
  const { t } = ic;
  const from = ic.users.find((u) => u.id === ic.incomingPrivate);
  const target = ic.users.find((u) => u.id === ic.privateTarget);
  return (
    <div role="region" aria-label={t("Intercom alerts", "התראות קשר פנימי")} aria-live="polite" dir={ic.dir}
      className="pointer-events-none absolute right-3 top-3 z-30 flex max-h-[75%] w-[min(300px,40%)] flex-col gap-1 overflow-y-auto [&_button]:pointer-events-auto">
      {ic.broadcasting && (
        <Alert incoming tone="danger" icon={<Megaphone />}>
          <b>{t("Commander all-rooms broadcast active", "כריזת מפקד לכלל החדרים פעילה")}</b>
          <p>{ic.isCommander ? t("All rooms are muted — everyone hears you", "כל החדרים מושתקים — כולם שומעים אותך") : t("Microphone and room switching are blocked during the broadcast", "המיקרופון ומעבר בין חדרים חסומים בזמן הכריזה")}</p>
        </Alert>
      )}
      {ic.incomingPrivate && (
        <Alert incoming tone="warning" icon={<Phone />}>
          <b>{t("Incoming private call", "שיחה פרטית נכנסת")} · {from?.name}</b>
          <p>{t("Only you hear this call", "רק אתה שומע את השיחה")}</p>
        </Alert>
      )}
      {target && (
        <Alert tone="warning" icon={<Mic />}>
          <b>{t("Private call active", "שיחה פרטית פעילה")} · {target.name}</b>
          <p>{t(`Only ${target.name} hears you`, `רק ${target.name} שומע אותך`)}</p>
        </Alert>
      )}
      <ExternalCall ic={ic} />
      {ic.vehiclePA && (
        <Alert tone="warning" icon={<Mic />}>
          <b>{t("Vehicle PA active", "כריזה לרכב פעילה")}</b>
          <p>{t("Intercom microphone is muted", "מיקרופון הקשר הפנימי מושתק")}</p>
        </Alert>
      )}
      {ic.deletedNotice && (
        <Alert tone="danger" icon={<AlertTriangle />}>
          <b>{t(`Room "${ic.deletedNotice}" deleted`, `החדר "${ic.deletedNotice}" נמחק`)}</b>
          <p>{t("You were disconnected — pick another room", "נותקת מהחדר — בחר חדר אחר")}</p>
          <Button variant="ghost" size="sm" className="h-9" onClick={() => ic.setDeletedNotice(null)}>{t("Got it", "הבנתי")}</Button>
        </Alert>
      )}
      {ic.notice && <Alert tone={ic.notice.tone === "error" ? "danger" : "info"} icon={<AlertTriangle />}>{ic.notice.text}</Alert>}
    </div>
  );
}
