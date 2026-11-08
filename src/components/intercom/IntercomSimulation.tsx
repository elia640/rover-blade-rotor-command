import { PhoneIncoming } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { type Intercom, type Lang, type Role } from "./useIntercom";

const roles: Role[] = ["commander", "driver", "gunner", "comms", "external"];

function Check({ label, checked, disabled, onChange }: { label: string; checked: boolean; disabled?: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-9 items-center gap-2">
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="size-5 accent-active" />{label}
    </label>
  );
}

/** Hebrew / English switch for the intercom. */
export function LangSwitch({ ic, className }: { ic: Intercom; className?: string }) {
  // This console is English only: the switch stays in code to match the source project but is hidden.
  if (!ic.setLang.length || ic.lang === "en") return null;
  const opts: { v: Lang; label: string }[] = [{ v: "he", label: "עב" }, { v: "en", label: "EN" }];
  return (
    <div role="radiogroup" aria-label={ic.t("Language", "שפה")} dir="ltr" className={cn("flex shrink-0 overflow-hidden rounded-sm border border-input", className)}>
      {opts.map((o) => (
        <button key={o.v} type="button" role="radio" aria-checked={ic.lang === o.v} onClick={() => ic.setLang(o.v)}
          className={cn("h-8 min-w-9 px-1.5 text-xs font-bold", ic.lang === o.v ? "bg-gradient-active text-foreground" : "text-muted-foreground hover:bg-hover")}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Simulation inputs for the intercom: language, my role, quiet mode and incoming call scenarios. */
export function IntercomSimulation({ ic }: { ic: Intercom }) {
  const { t } = ic;
  return (
    <div dir={ic.dir} className="text-sm text-foreground" data-intercom-ui>
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="font-semibold">{t("Intercom simulation", "הדמיית קשר פנימי")}</span>
        <LangSwitch ic={ic} />
      </div>
      <label className="grid grid-cols-[auto_1fr] items-center gap-2">
        <span className="text-muted-foreground">{t("My role", "התפקיד שלי")}</span>
        <select aria-label={t("My intercom role", "התפקיד שלי בקשר")} value={ic.me.role} onChange={(e) => { const r = roles.find((x) => x === e.target.value); if (r) ic.setMyRole(r); }}
          className="h-10 rounded-sm border border-input bg-drawer px-2 text-foreground">
          {roles.map((r) => <option key={r} value={r}>{ic.roleLabel(r)}</option>)}
        </select>
      </label>
      <Check label={t("Incoming private call", "שיחה פרטית נכנסת")} checked={Boolean(ic.incomingPrivate)} disabled={ic.broadcasting || ic.externalActive} onChange={ic.simulateIncomingPrivate} />
      <Check label={ic.isCommander ? t("All-rooms broadcast", "כריזה לכלל החדרים") : t("Incoming commander broadcast", "פריצת מפקד לקשר")} checked={ic.broadcasting} disabled={Boolean(ic.privateTarget) || ic.externalActive}
        onChange={(v) => { if (ic.isCommander) { if (v) ic.startBroadcast(); else ic.stopBroadcast(); } else ic.simulateCommanderBroadcast(v); }} />
      {(ic.hasHorn || ic.hasVehiclePA) && <Check label={t("Vehicle quiet mode", "מצב שקט ברכב")} checked={ic.quietMode} onChange={ic.setQuietMode} />}
      {ic.hasVehicleTelephonyStatus && <Check label={t("Vehicle telephony connected", "טלפוניה בין הכלים מחוברת")} checked={ic.vehicleTelephonyConnected} onChange={ic.setVehicleTelephonyConnected} />}
      {ic.canReceiveExternal && (
        <Button variant="outline" size="sm" className="mt-1 h-10 w-full" disabled={Boolean(ic.externalCall)} onClick={ic.simulateExternalCall}><PhoneIncoming /> {t("Incoming external call", "שיחה נכנסת מגורם חיצוני")}</Button>
      )}
    </div>
  );
}
