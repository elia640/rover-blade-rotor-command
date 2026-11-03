import { Lock } from "lucide-react";

/** Small orange lock on a control blocked by quiet mode (same mark as NADAV&IZHAKI). */
export function QuietLock() {
  return <Lock aria-hidden="true" strokeWidth={2.5} className="pointer-events-none absolute bottom-0.5 right-0.5 !size-3 text-warning" />;
}
