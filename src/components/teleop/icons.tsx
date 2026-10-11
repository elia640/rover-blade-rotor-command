import type { SVGProps } from "react";

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/** Front blade (D9, left side) — curved moldboard with cutting edge, push arm and tilt cylinder */
export function BladeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      {/* moldboard: concave face, top lip, cutting edge pointing forward-down */}
      <path d="M9 3 L6 4 C3.5 8 3.5 14 5 18 L1.5 21 L9 20 C8 15 8 9 10 5 Z" />
      {/* push arm to the tractor */}
      <path d="M8.5 16 L22 18" />
      {/* tilt cylinder */}
      <path d="M9.5 8 L19 12" />
      <circle cx="19.5" cy="12.2" r="1" />
    </svg>
  );
}

/** Rear rotor / ripper (D9, right side) — parallelogram linkage and shank with tooth */
export function RotorIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      {/* mounting frame on the tractor */}
      <path d="M2 5 V15" />
      {/* parallelogram linkage */}
      <path d="M2 6.5 L13 4.5" />
      <path d="M2 13 L13 11" />
      {/* lift cylinder */}
      <path d="M2 9.5 L13 6.5" strokeDasharray="1.5 1.5" />
      {/* shank with curved tooth pointing down/back */}
      <path d="M13 2.5 H19 L18 15 C17.5 18 16 20.5 14 22 L14.8 16 L13 15 Z" />
    </svg>
  );
}
