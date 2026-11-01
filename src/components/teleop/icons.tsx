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

const thin = { viewBox: "0 0 32 32", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

/** Slow speed — simple outline turtle (traced from the operator's reference), head facing left */
export function TurtleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...thin} {...props}>
      {/* domed shell with flat base */}
      <path d="M8.6 14.4 Q10.8 9 15 8.8 H22.6 Q27 9 29.6 15 Q30.2 16.4 29.4 17.4 Q28.2 19 25.6 19 H12.2 Q9.6 19 8.6 17 Z" />
      {/* head */}
      <path d="M8.6 14.6 Q5 13.4 2.4 14.8 Q1.6 15.6 2.4 16.4 Q5 17.8 8.6 17" />
      {/* feet */}
      <path d="M10 19 L9.4 22 H12.6 L12.4 19" />
      <path d="M23.8 19 L23.6 22 H26.8 L26.4 19" />
    </svg>
  );
}

/** Fast speed — single-outline running rabbit (traced from the operator's reference), head facing left */
export function RabbitIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...thin} {...props}>
      {/* head, curled ear, back, raised rump, hind leg, feet, chest */}
      <path d="M2.6 13.2 Q5.6 9.6 9.2 8 L12.6 3.4 Q15 1.6 17.4 4 Q17.6 5.4 15.6 6.2 L13.4 7.4 Q12.6 10.6 15.4 12.2 Q21 10.4 27 10 L29.6 8.2 Q31.2 10.4 30.6 13 L24.2 23.6 L20.2 25.2 L18.6 29.8 L16.4 28.6 L12.6 25.4 Q11.2 21.6 10.4 17.4 Q6.4 16.8 3.4 15.4 Z" />
      {/* front leg */}
      <path d="M15.2 19.4 H20.6 L19.8 24 H16.4 Z" />
    </svg>
  );
}
