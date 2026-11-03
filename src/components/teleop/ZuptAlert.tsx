import { ZuptIcon } from "./HealthIcons";
import { countdownActive, formatCountdown } from "./health";

/** Orange operator alert: ZUPT in progress — keep the vehicle stopped until the countdown ends. Renders nothing at 0. */
export function ZuptAlert({ secondsLeft }: { secondsLeft: number }) {
  if (!countdownActive(secondsLeft)) return null;
  const time = formatCountdown(secondsLeft);
  return (
    <div role="status" aria-live="polite" aria-label={`ZUPT — stop the vehicle, ${time} left`} title="ZUPT — zero-velocity update: keep the vehicle stopped"
      className="flex h-9 shrink-0 items-center gap-2 rounded-sm border border-warning/60 bg-warning/10 pl-1.5 pr-2.5 text-warning">
      <ZuptIcon className="size-6 shrink-0" />
      <div className="flex flex-col justify-center gap-0.5 leading-none">
        <span className="text-xs font-semibold tracking-wider">ZUPT</span>
        <span className="text-[9px] uppercase tracking-wide text-warning/80">Stop</span>
      </div>
      <span className="h-5 w-px bg-warning/40" aria-hidden />
      <span className="text-base font-medium leading-none tabular-nums">{time}</span>
      <span className="size-1.5 animate-pulse rounded-full bg-warning" aria-hidden />
    </div>
  );
}
