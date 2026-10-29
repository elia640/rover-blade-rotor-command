import { LIMITS, bladeLowestEdge, pitchExceeded, rollExceeded, type ImplementMode, type ImplementState, type VehicleAttitude } from "./implements";

type V = [number, number, number];
type P2 = [number, number];
type Part = { poly: P2[]; z: [number, number]; fill: string; frame?: boolean; tilt?: boolean; track?: boolean };
const box = (x0: number, x1: number, y0: number, y1: number): P2[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

const rad = (d: number) => (d * Math.PI) / 180;
const rotX = ([x, y, z]: V, a: number): V => [x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
const rotY = ([x, y, z]: V, a: number): V => [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)];
const rotZ = ([x, y, z]: V, a: number): V => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z];
const LIGHT: V = [-0.4, 0.8, 0.45];

/** 3D D9 (front = -x, left side = +z) rotated by vehicle pitch/roll and viewed from a fixed 3/4 camera. */
export function D9Model({ state, mode, attitude }: { state: ImplementState; mode: ImplementMode; attitude: VehicleAttitude }) {
  const danger = pitchExceeded(attitude.pitch) || rollExceeded(attitude.roll);
  const bY = state.bladeHeight * 0.012;
  const bladeFill = bladeLowestEdge(state) < 0 ? "var(--destructive)" : mode === "blade" ? "var(--active)" : "var(--primary)";
  const T = (zz: [number, number]): Part => ({ poly: [[-3.5, 0.6], [-3.0, 0], [2.9, 0], [3.5, 0.6], [2.6, 2.3], [-3.0, 1.15]], z: zz, fill: "var(--muted)", frame: true, track: true });
  const body = "var(--muted-foreground)";
  const arm: P2[] = [[-4.4, 0.35 + bY * 0.6], [1.3, 0.5], [1.3, 0.85], [-4.4, 0.75 + bY * 0.6]];
  // Blade pitch is intentionally not drawn: the moldboard keeps its pose; only height and tilt move it.
  const onBlade = (x: number, y: number): P2 => [-4.5 + x, bY + 0.3 + y];
  const lift: P2[] = [[-2.7, 3.4], [-2.4, 3.3], onBlade(0.2, 1.6), onBlade(-0.1, 1.7)];
  const parts: Part[] = [
    T([-2, -1.2]),
    { poly: [[-3.1, 1.1], [0.4, 1.1], [0.4, 3.0], [-2.8, 3.0]], z: [-1.1, 1.1], fill: body, frame: true },
    { poly: box(-3.4, -2.9, 1.0, 3.0), z: [-1.0, 1.0], fill: body, frame: true },
    { poly: box(-3.0, 1.0, 0.9, 1.3), z: [-1.9, 1.9], fill: body },
    { poly: box(0.2, 3.3, 1.1, 2.7), z: [-1.3, 1.3], fill: body, frame: true },
    { poly: box(-3.0, -2.3, 1.1, 3.7), z: [-1.4, -1.0], fill: body },
    { poly: box(-3.0, -2.3, 1.1, 3.7), z: [1.0, 1.4], fill: body },
    { poly: box(-3.05, -2.55, 3.7, 4.0), z: [0.95, 1.4], fill: "var(--info)" },
    { poly: box(-0.4, -0.1, 3.0, 4.3), z: [-0.2, 0.1], fill: body },
    { poly: [[0.1, 2.7], [3.3, 2.7], [3.4, 4.9], [0.1, 4.9]], z: [-1.3, 1.3], fill: body, frame: true },
    { poly: box(0.5, 1.3, 3.4, 4.5), z: [-1.33, 1.33], fill: "var(--info)" },
    { poly: box(1.7, 2.5, 3.4, 4.5), z: [-1.33, 1.33], fill: "var(--info)" },
    { poly: [[-0.15, 2.9], [3.7, 2.9], [3.8, 5.1], [-0.15, 5.1]], z: [-1.5, -1.45], fill: body },
    { poly: box(1.3, 1.6, 5.1, 5.45), z: [-0.1, 0.1], fill: body },
    { poly: box(0.7, 2.3, 5.45, 5.6), z: [-0.05, 0.05], fill: body },
    { poly: [[3.3, 0.9], [4.1, 1.3], [4.1, 1.6], [3.3, 1.5]], z: [-0.7, 0.7], fill: body },
    { poly: [[3.85, -0.3], [4.1, -0.1], [4.2, 1.7], [3.95, 1.7]], z: [-0.15, 0.15], fill: body },
    { poly: arm, z: [-2.25, -2.0], fill: bladeFill },
    { poly: lift, z: [-1.3, -1.0], fill: bladeFill },
    { poly: lift, z: [1.0, 1.3], fill: bladeFill },
    { poly: [[-5.0, bY], [-4.3, bY + 0.3], [-4.3, bY + 2.6], [-4.7, bY + 2.7], [-4.85, bY + 1.0]], z: [-2.4, 2.4], fill: bladeFill, tilt: true },
    { poly: box(-4.55, -4.35, 2.7 + bY, 3.3 + bY), z: [-1.8, 1.8], fill: bladeFill, tilt: true },
    T([1.2, 2]),
    { poly: arm, z: [2.05, 2.3], fill: bladeFill },
  ];
  const xf = (p: V, tilt?: boolean): V => {
    let v = p;
    if (tilt) { v = [v[0], v[1] - bY - 0.8, v[2]]; v = rotX(v, rad(-state.bladeAngle)); v = [v[0], v[1] + bY + 0.8, v[2]]; }
    v = rotZ(v, rad(-attitude.pitch));
    v = rotX(v, rad(-attitude.roll));
    v = rotY(v, rad(0));
    return rotX(v, rad(0));
  };
  const S = 12, CX = 86, CY = 69;
  const bb = [Infinity, Infinity, -Infinity, -Infinity];
  const toS = (v: V) => {
    const x = CX + v[0] * S, y = CY - v[1] * S;
    bb[0] = Math.min(bb[0]!, x); bb[1] = Math.min(bb[1]!, y); bb[2] = Math.max(bb[2]!, x); bb[3] = Math.max(bb[3]!, y);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  };
  const faces: { pts: string; z: number; fill: string; op: number; frame?: boolean; track?: boolean }[] = [];
  for (const part of parts) {
    const n0 = part.poly.length;
    const vs: V[] = [...part.poly.map(([x, y]) => xf([x, y, part.z[0]], part.tilt)), ...part.poly.map(([x, y]) => xf([x, y, part.z[1]], part.tilt))];
    const idx = part.poly.map((_, i) => i);
    const polys = [idx, idx.map((i) => i + n0), ...idx.map((i) => [i, (i + 1) % n0, (i + 1) % n0 + n0, i + n0])];
    for (const f of polys) {
      const [a, b, c] = [vs[f[0]!]!, vs[f[1]!]!, vs[f[2]!]!];
      const u: V = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w: V = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const n: V = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const len = Math.hypot(...n) || 1;
      if (Math.abs(n[2] / len) < 1e-3) continue;
      const light = Math.abs(n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]) / len;
      faces.push({ pts: f.map((i) => toS(vs[i]!)).join(" "), z: f.reduce((s, i) => s + vs[i]![2], 0) / f.length, fill: part.fill, op: 0.55 + 0.45 * light, frame: !!part.frame, track: !!part.track });
    }
  }
  const wheel = (cx: number, cy: number, r: number) => Array.from({ length: 14 }, (_, i) => toS(xf([cx + r * Math.cos(i * Math.PI / 7), cy + r * Math.sin(i * Math.PI / 7), 2.02]))).join(" ");
  const wheels: [number, number, number][] = [[-3.0, 0.6, 0.5], [2.9, 0.6, 0.45], [2.55, 1.65, 0.62], ...[-2.2, -1.4, -0.6, 0.2, 1.0, 1.8].map((x): [number, number, number] => [x, 0.34, 0.28])];
  faces.sort((a, b) => a.z - b.z);
  // Fit the frame to the blade's full travel (not just its current height) so the scale stays steady while the blade moves.
  const [lo, hi] = [LIMITS.bladeHeight.min * 0.012, LIMITS.bladeHeight.max * 0.012];
  for (const y of [lo - 0.6, hi + 3.6]) for (const z of [-2.6, 2.6]) for (const x of [-5.2, -4.2]) toS(xf([x, y, z]));
  const pad = 3, fit = [bb[0]! - pad, bb[1]! - pad, bb[2]! - bb[0]! + pad * 2, bb[3]! - bb[1]! + pad * 2];
  const ground = ([[-6, 0, -3], [5, 0, -3], [5, 0, 3], [-6, 0, 3]] as V[]).map((p) => toS(xf(p))).join(" ");
  return (
    <svg viewBox={fit.map((n) => n.toFixed(1)).join(" ")} className="h-[96px] w-[150px] shrink-0 overflow-hidden" aria-label="Vehicle 3D view" strokeLinejoin="round">
      <polygon points={ground} fill="none" className="stroke-muted-foreground" strokeWidth="0.8" strokeDasharray="2 3" />
      {faces.map((f, i) => (
        <polygon key={i} points={f.pts} fill={`color-mix(in srgb, ${f.fill} ${Math.round(f.op * 100)}%, var(--background))`}
          stroke={danger && f.frame ? "var(--destructive)" : f.track ? "var(--foreground)" : "var(--background)"} strokeWidth={danger && f.frame ? 1.6 : f.track ? 1.2 : 0.5} strokeOpacity={danger && f.frame ? 1 : f.track ? 0.85 : 0.6} />
      ))}
      {wheels.map(([x, y, r]) => <polygon key={`${x}${y}`} points={wheel(x, y, r)} fill="var(--muted-foreground)" fillOpacity="1" stroke="var(--foreground)" strokeOpacity="0.7" strokeWidth="0.6" />)}
    </svg>
  );
}
