import type { SVGProps } from "react";

/** Front blade (dozer) — side profile */
export function BladeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 4c3 2 4 7 3 14" />
      <path d="M3 18h6" />
      <path d="M7 11h6l2-3h4v8h-8" />
      <circle cx="13" cy="18" r="2" />
      <circle cx="19" cy="18" r="2" />
    </svg>
  );
}

/** Rear rotor (tiller) */
export function RotorIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 8h4l2 3h6" />
      <circle cx="5" cy="16" r="2" />
      <circle cx="17" cy="15" r="4" />
      <path d="M17 11v-1M17 20v-1M13 15h-1M22 15h-1M14.2 12.2l-.7-.7M20.5 18.5l-.7-.7M14.2 17.8l-.7.7M20.5 11.5l-.7.7" />
    </svg>
  );
}
