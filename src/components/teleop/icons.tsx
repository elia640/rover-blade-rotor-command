import { useId, type SVGProps } from "react";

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

/** Fast speed — running rabbit traced from the operator's reference: single outline, two ears, raised tail, hind thigh, head facing left */
export function RabbitIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...thin} {...props}>
      {/* head, two ears, back, raised tail, rump, hind foot, front paw, chest */}
      <path d="M1.2 14 Q3 10.6 6.4 8.8 L12 2.8 Q14.2 1 15.4 2.6 Q15.8 4.2 14.4 6.6 L16.8 4.4 Q18.8 3.4 19.2 5.4 Q18.8 7.4 15.6 9.6 L12.8 11.4 Q13.2 12.8 14.8 12.6 Q19.4 10.8 23.6 11 L25.8 11.2 Q26.2 8.2 28.4 7.2 Q30.4 7.2 30.6 9.6 Q30.6 12.2 29.2 13.6 Q28 17.6 24.2 21 L19.2 25.4 L18.6 28.4 Q17.8 29.6 16.2 29.4 L14.6 28.2 L14.8 26.6 L12.6 26.8 L10.2 27.6 Q9 27.2 9.4 26 L11 23.6 Q9.6 19.4 7.4 17.6 Q5.4 16.2 2.6 15.8 Q0.8 15.4 1.2 14 Z" />
      {/* hind thigh */}
      <path d="M14.4 19.8 H21.4 Q21.4 22.6 19.6 23.6 H16 Q14.4 22.4 14.4 19.8 Z" />
      {/* eye */}
      <circle cx="5.6" cy="12.2" r="0.7" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Road lights (low-beam headlight) — lamp with horizontal beams to the left */
export function HeadlightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={1.5} {...props}>
      <path d="M13.5 5.5 C18.5 5.5 21 8.5 21 12 C21 15.5 18.5 18.5 13.5 18.5 C12.5 16.5 12 14.3 12 12 C12 9.7 12.5 7.5 13.5 5.5 Z" />
      <path d="M3 7.5 H9.5 M3 10.5 H9.5 M3 13.5 H9.5 M3 16.5 H9.5" />
    </svg>
  );
}

/** Rear lights — mirrored lamp with beams pointing back (right) */
export function RearLightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={1.5} {...props}>
      <g transform="matrix(-1 0 0 1 24 0)">
        <path d="M13.5 5.5 C18.5 5.5 21 8.5 21 12 C21 15.5 18.5 18.5 13.5 18.5 C12.5 16.5 12 14.3 12 12 C12 9.7 12.5 7.5 13.5 5.5 Z" />
        <path d="M3 7.5 H9.5 M3 10.5 H9.5 M3 13.5 H9.5 M3 16.5 H9.5" />
      </g>
    </svg>
  );
}

/** Front cylinder lights — small lamp shining forward above a hydraulic lift cylinder */
export function CylinderLightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={1.5} {...props}>
      <path d="M16.5 2.5 C19.8 2.5 21.5 4.4 21.5 6.6 C21.5 8.8 19.8 10.7 16.5 10.7 C15.9 9.4 15.6 8 15.6 6.6 C15.6 5.2 15.9 3.8 16.5 2.5 Z" />
      <path d="M8.5 4 H13 M8.5 6.6 H13 M8.5 9.2 H13" />
      <rect x="9.5" y="14.5" width="11" height="5" rx="1" />
      <path d="M4 17 H9.5" />
      <circle cx="2.8" cy="17" r="1.2" />
      <circle cx="21.8" cy="17" r="0.6" fill="currentColor" />
    </svg>
  );
}

/** Riper lights — ripper shank with a lamp shining back (right) */
export function RiperLightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={1.5} {...props}>
      <path d="M3 3.5 H8 L7.5 14 C7 17 5.8 19.5 4 21.5 L4.6 15.5 L3 14.5 Z" />
      <path d="M11.5 4 C14.8 4 16.5 5.9 16.5 8.1 C16.5 10.3 14.8 12.2 11.5 12.2 C10.9 10.9 10.6 9.5 10.6 8.1 C10.6 6.7 10.9 5.3 11.5 4 Z" transform="matrix(-1 0 0 1 27.1 0)" />
      <path d="M18.5 5.5 H22 M18.5 8.1 H22 M18.5 10.7 H22" />
    </svg>
  );
}

/** Vehicle horn — bulb air horn from the operator's reference: solid rubber bulb (left), collar and mounting bracket, long tube flaring to an open bell (right) */
export function HornIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={1.6} {...props}>
      {/* rubber bulb */}
      <circle cx="4.4" cy="12" r="3.4" fill="currentColor" />
      {/* collar */}
      <rect x="7.6" y="10.5" width="1.8" height="3" rx="0.4" fill="currentColor" />
      {/* mounting bracket */}
      <path d="M11.6 11 V7.6 L13.4 7" />
      {/* tube flaring into the bell */}
      <path d="M9.4 11.2 L16 10.6 C18.4 10.2 19.8 8.2 20.8 6 M9.4 12.8 L16 13.4 C18.4 13.8 19.8 15.8 20.8 18" />
      {/* open bell mouth */}
      <ellipse cx="21" cy="12" rx="1.4" ry="6" />
    </svg>
  );
}

/** D9 dozer in profile — blade at the front (left), cab, hull, track with rollers and ripper at the rear (right) */
export function D9Icon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={1.5} {...props}>
      {/* blade moldboard and push arm */}
      <path d="M3.2 7.5 Q1.6 12 2.6 17.6 L4 17" />
      <path d="M3 14.6 L6.6 15.4 M3.4 10.4 L6.6 12" />
      {/* hull and engine hood */}
      <path d="M6.6 16 V11.4 H9 V10 H17.6 V16" />
      {/* cab with window */}
      <path d="M10.6 10 V4.6 H16.4 L17.2 10" />
      <path d="M12 6 H15.4 L15.8 8.6 H12 Z" />
      {/* exhaust stack */}
      <path d="M8 11.4 V7.6" />
      {/* track with rollers */}
      <path d="M6.4 16.4 H18.6 Q20.8 16.4 20.8 18.6 Q20.8 20.8 18.6 20.8 H7.6 Q5.4 20.8 5.2 18.6 Q5.2 16.4 6.4 16.4 Z" />
      <circle cx="8" cy="18.6" r="1" /><circle cx="12.6" cy="18.6" r="1" /><circle cx="17.6" cy="18.6" r="1.4" />
      {/* ripper */}
      <path d="M17.6 12.6 L21.6 13.4 V17.4 L22.8 19.6" />
    </svg>
  );
}

/** Ignition — solid key traced from the operator's reference: upright key head on the left, short shank, round bow with a hole on the right */
export function IgnitionKeyIcon(props: SVGProps<SVGSVGElement>) {
  const mask = `ignition-key-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="14 4 38 38" fill="currentColor" aria-hidden {...props}>
      <defs>
        <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="66" height="49">
          <rect x="15.5" y="11.5" width="12.5" height="24" rx="6" fill="white" />
          <rect x="27" y="20" width="6" height="6" fill="white" />
          <circle cx="40.5" cy="23" r="10" fill="white" />
          {/* hole in the bow and the groove where the shank meets the head */}
          <circle cx="39.5" cy="23" r="2.8" fill="black" />
          <path d="M29 19.6 H22.3 V26.4 H29" fill="none" stroke="black" strokeWidth="1.2" />
        </mask>
      </defs>
      <rect x="14" y="4" width="38" height="38" mask={`url(#${mask})`} />
    </svg>
  );
}

/** Engine block — cylinder head with intake, fan on the left and exhaust on the right */
export function EngineIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={1.6} {...props}>
      <path d="M7 8 H15 V10 H18 L20.5 8 V18 L18 16 V18 H9 L7 16 H4.5 V11 H7 Z" />
      <path d="M9 8 V5.5 H13 V8 M8 5.5 H14" />
      <path d="M4.5 13.5 H2 M2 11 V16" />
    </svg>
  );
}

/** Quiet (stealth) mode — eye crossed by a diagonal slash ("unseen"); bold strokes, solid pupil and a cut gap around the slash keep it readable small */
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
        {/* almond eye */}
        <path d="M1.8 12 C4.6 7 8 5 12 5 C16 5 19.4 7 22.2 12 C19.4 17 16 19 12 19 C8 19 4.6 17 1.8 12 Z" />
        {/* solid pupil */}
        <circle cx="12" cy="12" r="4.2" fill="currentColor" stroke="none" />
      </g>
      {/* slash */}
      <path d="M3.5 3.5 L20.5 20.5" />
    </svg>
  );
}
