import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ExpandedPanel } from "./ExpandedPanel";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { HealthIcon } from "./HealthIcons";
import { STATUS_LABEL, statusNote, worstStatus, type HealthItem, type HealthKey, type HealthStatus } from "./health";
import { UI_ZOOM_CLASS } from "./uiScale";

/** White = OK, orange = warning, red = fault. */
export const statusText: Record<HealthStatus, string> = {
  ok: "text-foreground",
  warning: "text-warning",
  critical: "text-destructive",
};

/** Status-colored trigger that drops a narrow column of health icons below it. */
export function HealthMenu({ title, items, children, okClassName }: { title: string; items: HealthItem<HealthKey>[]; children: ReactNode; /** Trigger color while everything is OK (default white). */ okClassName?: string }) {
  const status = worstStatus(items.map((i) => i.status));
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  return (
    <><Popover open={open && !expanded} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" type="button" aria-label={`${title} — ${STATUS_LABEL[status]}`} title={title} data-status={status}
          onDoubleClick={() => { setOpen(false); setExpanded(true); }}
          className={cn("flex size-11 touch-manipulation items-center justify-center rounded-sm hover:bg-accent data-[state=open]:bg-accent [&_svg]:size-5", status === "ok" && okClassName ? okClassName : statusText[status])}>
          {children}
        </Button>
      </PopoverTrigger>
      <PopoverContent side="bottom" align="center" sideOffset={6} collisionPadding={8} onOpenAutoFocus={(e) => e.preventDefault()}
        aria-label={title} className={`${UI_ZOOM_CLASS} flex w-[74px] flex-col rounded-sm border-input bg-panel p-1 text-foreground`}>
        {items.map((item) => (
          <div key={item.key} role="img" aria-label={`${item.label}${item.value ? ` ${item.value}` : ""} — ${STATUS_LABEL[item.status]}`}
            title={`${item.label} — ${STATUS_LABEL[item.status]}`} data-status={item.status}
            className={cn("flex flex-col items-center gap-0.5 px-0.5 py-1.5 text-center [&+&]:border-t [&+&]:border-border", statusText[item.status])}>
            <HealthIcon id={item.key} className={cn("size-7", item.lit && "drop-shadow-[0_0_6px_var(--color-warning)]")} />
            <span className={cn("leading-tight", item.value ? "text-[11px] font-bold tabular-nums" : "text-[10px]")}>{item.value ?? item.label}</span>
            {statusNote(item.key, item.status) && <span className="text-[9px] font-semibold uppercase leading-tight tracking-wide opacity-90">{statusNote(item.key, item.status)}</span>}
          </div>
        ))}
      </PopoverContent>
    </Popover>
    <ExpandedPanel title={title} open={expanded} onOpenChange={setExpanded}>
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => <div key={item.key} role="img" data-status={item.status}
          aria-label={`${item.label}${item.value ? ` ${item.value}` : ""} — ${STATUS_LABEL[item.status]}`}
          className={cn("flex min-h-48 flex-col items-center justify-center gap-3 rounded-sm border border-input bg-header2 p-4 text-center", statusText[item.status])}>
          <HealthIcon id={item.key} className={cn("size-16", item.lit && "drop-shadow-[0_0_6px_var(--color-warning)]")} />
          <span className="text-xl font-semibold">{item.label}</span>
          {item.value && <strong className="text-3xl tabular-nums">{item.value}</strong>}
          <span className="text-base font-semibold uppercase">{statusNote(item.key, item.status) ?? STATUS_LABEL[item.status]}</span>
        </div>)}
      </div>
    </ExpandedPanel></>
  );
}
