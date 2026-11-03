import { useEffect, useState } from "react";
import { countdownActive } from "./health";

/** Seconds-left state that ticks down once per second until it reaches 0. */
export function useCountdown(initial = 0) {
  const [seconds, setSeconds] = useState(initial);
  const running = countdownActive(seconds);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);
  return [seconds, setSeconds] as const;
}
