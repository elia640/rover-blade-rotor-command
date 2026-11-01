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

/** Fast speed — hopping rabbit, rump raised and legs gathered under the body, head facing left (pose from the operator's reference) */
export function RabbitIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...thin} {...props}>
      {/* head, back, raised rump, belly, chest */}
      <path d="M2.4 14 Q2.6 11.2 6 10 Q8 9.4 9.6 10 Q15 8.4 21.4 8.8 Q27.4 9.2 29.2 12.4 Q30.4 15.4 27.6 18.6 L24.6 21.4 Q21.6 22.8 18.6 22.6 Q14.4 22.2 12.2 19.2 L10.6 16.8 Q8.6 16.6 6.8 16.6 Q3.2 16.4 2.4 14 Z" />
      {/* ears swept back */}
      <path d="M7.4 10 Q8.4 5.6 12 3 Q14.2 1.8 14.6 3.2 Q14.4 5.2 10.4 9.8" />
      <path d="M9.4 9.6 Q12.2 6.4 16.6 5.4 Q18 5.4 17.4 6.6 Q15.6 8.6 12.6 9.4" />
      {/* hind thigh */}
      <path d="M20.6 13.6 Q26 13 26.4 18.4" />
      {/* long hind foot */}
      <path d="M24.6 21.4 L21 27.6 Q20.2 28.6 18.8 28.4 H17.6 Q17 27.6 18 27 L19.6 26 L21 22.6" />
      {/* front legs */}
      <path d="M13 20.4 L13.6 26.4 Q13.6 27.4 12.4 27.4 H11.4" />
      <path d="M15.6 22.2 L16.2 25.8 Q16.2 26.8 15 26.8" />
      {/* fluffy tail */}
      <circle cx="29.6" cy="10.4" r="1.6" />
      {/* eye and nose */}
      <circle cx="5.6" cy="12.4" r="0.7" fill="currentColor" stroke="none" />
      <path d="M2.6 13.6 H3.4" />
    </svg>
  );
}
