import { ZuptIcon } from "./HealthIcons";
import { countdownActive, formatCountdown } from "./health";

/** Orange operator alert: ZUPT in progress — keep the vehicle stopped until the countdown ends. Renders nothing at 0. */
export function ZuptAlert({ secondsLeft }: { secondsLeft: number }) {
  if (!countdownActive(secondsLeft)) return null;
  const time = formatCountdown(secondsLeft);
  return (
    <div role="status" aria-live="polite" aria-label={`ZUPT — stop the vehicle, ${time} left`} title="ZUPT — zero-velocity update: keep the vehicle stopped"
      className="flex h-10 shrink-0 items-stretch overflow-hidden rounded-sm border-2 border-warning bg-warning/10 text-warning shadow-glow-warning">
      {/* icon + label */}
      <div className="flex items-center gap-1.5 px-2">
        <ZuptIcon className="size-7 shrink-0 animate-pulse" />
        <div className="flex flex-col justify-center gap-0.5 leading-none">
          <span className="text-sm font-black tracking-wider">ZUPT</span>
          <span className="text-[9px] font-bold uppercase tracking-wide">Stop vehicle</span>
        </div>
      </div>
      {/* countdown in its own segment */}
      <div className="flex min-w-[64px] items-center justify-center bg-warning px-2 text-lg font-bold leading-none tabular-nums text-background">
        {time}
      </div>
    </div>
  );
}
