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

const thin = { viewBox: "0 0 32 32", fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

/** Slow speed — turtle in profile with patterned shell, head facing left (pose from the operator's reference) */
export function TurtleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...thin} {...props}>
      {/* shell dome */}
      <path d="M8.4 16.6 Q9.4 9 16 8.4 H21.6 Q28.4 9 29.8 16.6" />
      {/* shell rim band */}
      <path d="M7.4 16.6 H30.6 Q30.6 18.8 28.4 18.8 H9.6 Q7.4 18.8 7.4 16.6 Z" />
      {/* shell plates */}
      <path d="M14.4 16.6 L15.6 12.6 H22.4 L23.6 16.6" />
      <path d="M15.6 12.6 L13.2 10 M22.4 12.6 L24.8 10 M19 8.4 V12.6" />
      <path d="M10.4 16.6 L11.4 13.6 M27.6 16.6 L26.6 13.6" />
      {/* head and neck */}
      <path d="M8.6 15 Q6.4 13.2 4 13.2 Q1.6 13.4 1.6 15.4 Q1.8 17.4 4.6 17.4 Q6.4 17.4 7.6 18.6" />
      <circle cx="3.6" cy="14.8" r="0.65" fill="currentColor" stroke="none" />
      {/* legs */}
      <path d="M10 18.8 L9.4 22.6 H12.8 L12.6 18.8" />
      <path d="M24.8 18.8 L24.6 22.6 H28 L27.4 18.8" />
    </svg>
  );
}

/** Fast speed — hopping rabbit spread across the button, rump raised and legs under the body, head facing left */
export function RabbitIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...thin} {...props}>
      {/* head and body */}
      <path d="M1.4 16.4 Q1.4 13 5.2 11.8 Q7.6 11.2 9.4 12 Q15.6 10.2 22 10.6 Q28 11.2 29.8 14.6 Q31 17.8 28 21 Q25.2 23.6 20.8 23.8 Q15.4 24 12.6 21.2 L11 19.2 Q8.4 19.2 6 19 Q1.6 18.8 1.4 16.4 Z" />
      {/* ears, fanned apart */}
      <path d="M6.2 11.6 Q5.6 6 8.2 1.8 Q9.6 0.8 10.2 2.4 Q10.8 6.6 8.8 11.6" />
      <path d="M10.6 11.4 Q12.6 6.4 17.4 3.6 Q19 3.2 18.8 4.8 Q17.4 8.6 13.6 11" />
      {/* hind thigh */}
      <path d="M21.4 15.2 Q27 15 26.8 20.8" />
      {/* legs: two front reaching forward, hind pushing back */}
      <path d="M12.4 21 L8.8 28 H5.8" />
      <path d="M16.6 23.4 L15.6 29.8 H12.6" />
      <path d="M25.6 22.6 L27 29.6 H23.4" />
      {/* fluffy tail */}
      <circle cx="30" cy="12.6" r="1.5" />
      {/* eye */}
      <circle cx="5.4" cy="14.6" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  );
}
