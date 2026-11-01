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

const thin = { viewBox: "0 0 32 32", fill: "none", stroke: "currentColor", strokeWidth: 1.1, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

/** Slow speed — turtle in profile, head facing left */
export function TurtleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...thin} {...props}>
      {/* domed shell with rim */}
      <path d="M7.5 20 Q8.5 9.5 17.5 9.5 Q26.5 9.5 27.5 20" />
      <path d="M5.5 20 H29" />
      {/* shell plates */}
      <path d="M11.5 20 L13.5 14.5 H21.5 L23.5 20" />
      <path d="M13.5 14.5 L11 11.8 M21.5 14.5 L24 11.8 M17.5 9.5 V14.5" />
      {/* head and neck */}
      <path d="M7.8 17.2 Q5.5 13.8 3.4 14.3 Q1.4 15 1.8 17.4 Q2.3 19.6 5.8 19.9" />
      <circle cx="3.6" cy="16.1" r="0.55" fill="currentColor" stroke="none" />
      {/* legs */}
      <path d="M9.5 20 L9 24.2 H11.8 L12.2 20" />
      <path d="M22.8 20 L23.2 24.2 H26 L25.6 20" />
      {/* tail */}
      <path d="M29 20 Q30.8 19.8 31 18.4" />
    </svg>
  );
}

/** Fast speed — rabbit mid-leap, head facing left */
export function RabbitIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...thin} {...props}>
      {/* ears swept back */}
      <path d="M7.6 11 Q11 5.4 15.8 4.4 Q13.8 7.8 10.2 11.3" />
      <path d="M9.4 11.4 Q13.4 8 17.6 7.6 Q15 10 11.4 12" />
      {/* head + stretched body */}
      <path d="M11.4 12 Q17 9.8 22.5 11.2 Q27.4 12.6 27.6 16.6 Q27.6 19.2 24.8 19.6 L15 19.2 Q11.2 19.2 9.2 17.4 Q5.6 18 3.6 16.4 Q2.2 15.4 2.6 14.4 Q3.4 11.6 7.6 11" />
      <circle cx="6" cy="13.6" r="0.6" fill="currentColor" stroke="none" />
      {/* front legs reaching forward */}
      <path d="M10.6 18 L5.4 21.6 H3.4" />
      <path d="M13.4 19.2 L8.4 24.4 H6.4" />
      {/* hind legs pushing back */}
      <path d="M25.6 19.2 L29.4 23 H31" />
      <path d="M22.6 19.5 L26.4 25.6 H28.6" />
      {/* tail */}
      <circle cx="28.6" cy="13.4" r="1.3" />
    </svg>
  );
}
