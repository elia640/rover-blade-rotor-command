import { ZuptIcon } from "./HealthIcons";
import { formatCountdown, zuptActive } from "./health";

/** Orange operator alert: ZUPT in progress — keep the vehicle stopped until the countdown ends. Renders nothing at 0. */
export function ZuptAlert({ secondsLeft }: { secondsLeft: number }) {
  if (!zuptActive(secondsLeft)) return null;
  const time = formatCountdown(secondsLeft);
  return (
    <div role="status" aria-live="polite" aria-label={`ZUPT — stop the vehicle, ${time} left`} title="ZUPT — zero-velocity update: keep the vehicle stopped"
      className="flex h-11 items-center gap-2 rounded-sm border-2 border-warning bg-warning/15 pl-1.5 pr-2.5 text-warning shadow-glow-warning">
      <ZuptIcon className="size-8 shrink-0 animate-pulse" />
      <div className="flex flex-col leading-none">
        <span className="text-xs font-black tracking-wider">ZUPT · STOP</span>
        <span className="mt-0.5 text-lg font-bold tabular-nums">{time}</span>
      </div>
    </div>
  );
}
