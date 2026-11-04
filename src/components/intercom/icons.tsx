import { useId, type SVGProps } from "react";
import { Lock } from "lucide-react";

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/** Bulb horn (same drawing as PANDA). */
export function HornIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={1.6} {...props}>
      <circle cx="4.4" cy="12" r="3.4" fill="currentColor" />
      <rect x="7.6" y="10.5" width="1.8" height="3" rx="0.4" fill="currentColor" />
      <path d="M11.6 11 V7.6 L13.4 7" />
      <path d="M9.4 11.2 L16 10.6 C18.4 10.2 19.8 8.2 20.8 6 M9.4 12.8 L16 13.4 C18.4 13.8 19.8 15.8 20.8 18" />
      <ellipse cx="21" cy="12" rx="1.4" ry="6" />
    </svg>
  );
}

/** Quiet (stealth) mode — eye crossed by a diagonal slash. */
export function QuietModeIcon(props: SVGProps<SVGSVGElement>) {
  const mask = `quiet-eye-${useId().replace(/:/g, "")}`;
  return (
    <svg {...base} strokeWidth={2.2} {...props}>
      <defs>
        <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <rect width="24" height="24" fill="white" />
          <path d="M3.5 3.5 L20.5 20.5" stroke="black" strokeWidth={4.4} />
        </mask>
      </defs>
      <g mask={`url(#${mask})`}>
        <path d="M1.8 12 C4.6 7 8 5 12 5 C16 5 19.4 7 22.2 12 C19.4 17 16 19 12 19 C8 19 4.6 17 1.8 12 Z" />
        <circle cx="12" cy="12" r="4.2" fill="currentColor" stroke="none" />
      </g>
      <path d="M3.5 3.5 L20.5 20.5" />
    </svg>
  );
}

/** Small orange lock on a control blocked by quiet mode. */
export function QuietLock() {
  return <Lock aria-hidden="true" strokeWidth={2.5} className="pointer-events-none absolute bottom-0.5 right-0.5 !size-3 text-warning" />;
}
