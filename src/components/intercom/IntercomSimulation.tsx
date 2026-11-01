import { PhoneIncoming } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROLE_LABEL, type Intercom, type Role } from "./useIntercom";

const roles: Role[] = ["commander", "driver", "gunner", "comms", "external"];

function Check({ label, checked, disabled, onChange }: { label: string; checked: boolean; disabled?: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-9 items-center gap-2">
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="size-5 accent-active" />{label}
    </label>
  );
}

/** Simulation inputs for the intercom: my role and incoming call scenarios. */
export function IntercomSimulation({ ic }: { ic: Intercom }) {
  return (
    <div className="mt-2 border-t border-border pt-2" data-intercom-ui>
      <div className="mb-1 text-muted-foreground">Intercom</div>
      <label className="grid grid-cols-[auto_1fr] items-center gap-2">
        <span className="text-muted-foreground">My role</span>
        <select aria-label="My intercom role" value={ic.me.role} onChange={(e) => { const r = roles.find((x) => x === e.target.value); if (r) ic.setMyRole(r); }}
          className="h-10 rounded-sm border border-input bg-drawer px-2 text-foreground">
          {roles.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
        </select>
      </label>
      <Check label="Incoming private call" checked={Boolean(ic.incomingPrivate)} disabled={ic.broadcasting || ic.externalActive} onChange={ic.simulateIncomingPrivate} />
      <Check label={ic.isCommander ? "All-rooms broadcast" : "Incoming commander broadcast"} checked={ic.broadcasting} disabled={Boolean(ic.privateTarget) || ic.externalActive}
        onChange={(v) => { if (ic.isCommander) { if (v) ic.startBroadcast(); else ic.stopBroadcast(); } else ic.simulateCommanderBroadcast(v); }} />
      {ic.me.role === "gunner" && (
        <Button variant="outline" size="sm" className="mt-1 h-10 w-full" disabled={Boolean(ic.externalCall)} onClick={ic.simulateExternalCall}><PhoneIncoming /> Incoming external call</Button>
      )}
    </div>
  );
}
