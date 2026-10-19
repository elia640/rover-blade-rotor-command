import { bladeLowestEdge, pitchExceeded, rollExceeded, type ImplementMode, type ImplementState, type VehicleAttitude } from "./implements";

type V = [number, number, number];
type Part = { box: [number, number, number, number, number, number]; fill: string; frame?: boolean; tilt?: boolean };

const rad = (d: number) => (d * Math.PI) / 180;
const rotX = ([x, y, z]: V, a: number): V => [x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
const rotY = ([x, y, z]: V, a: number): V => [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)];
const rotZ = ([x, y, z]: V, a: number): V => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z];
const FACES = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]];
const LIGHT: V = [-0.4, 0.8, 0.45];

/** 3D D9 (front = -x, left side = +z) rotated by vehicle pitch/roll and viewed from a fixed 3/4 camera. */
export function D9Model({ state, mode, attitude }: { state: ImplementState; mode: ImplementMode; attitude: VehicleAttitude }) {
  const danger = pitchExceeded(attitude.pitch) || rollExceeded(attitude.roll);
  const bY = state.bladeHeight * 0.012;
  const bladeFill = bladeLowestEdge(state) < 0 ? "var(--destructive)" : mode === "blade" ? "var(--active)" : "var(--primary)";
  const parts: Part[] = [
    { box: [-3.4, 3.4, 0, 1.1, 1.2, 2], fill: "var(--muted)", frame: true },
    { box: [-3.4, 3.4, 0, 1.1, -2, -1.2], fill: "var(--muted)", frame: true },
    { box: [-3, 3, 1.1, 1.6, -1.3, 1.3], fill: "var(--muted-foreground)", frame: true },
    { box: [-3, 0.8, 1.6, 2.6, -1.1, 1.1], fill: "var(--muted-foreground)", frame: true },
    { box: [-2.2, -2, 2.6, 3.2, -0.15, 0.05], fill: "var(--muted-foreground)" },
    { box: [0.6, 2.8, 1.6, 3.8, -1.1, 1.1], fill: "var(--muted-foreground)", frame: true },
    { box: [0.75, 2.65, 2.4, 3.6, -1.12, 1.12], fill: "var(--info)" },
    { box: [2.8, 3.7, 1.0, 1.4, -0.6, 0.6], fill: "var(--muted-foreground)" },
    { box: [3.5, 3.8, -0.2, 1.8, -0.15, 0.15], fill: "var(--muted-foreground)" },
    { box: [-4.3, -3, 0.5 + bY / 2, 0.8 + bY / 2, 1.4, 1.7], fill: bladeFill },
    { box: [-4.3, -3, 0.5 + bY / 2, 0.8 + bY / 2, -1.7, -1.4], fill: bladeFill },
    { box: [-4.7, -4.3, bY, bY + 1.6, -2.4, 2.4], fill: bladeFill, tilt: true },
  ];
  const xf = (p: V, tilt?: boolean): V => {
    let v = p;
    if (tilt) { v = [v[0], v[1] - bY - 0.8, v[2]]; v = rotX(v, rad(-state.bladeAngle)); v = [v[0], v[1] + bY + 0.8, v[2]]; }
    v = rotZ(v, rad(-attitude.pitch));
    v = rotX(v, rad(-attitude.roll));
    v = rotY(v, rad(-32));
    return rotX(v, rad(18));
  };
  const S = 13, CX = 78, CY = 60;
  const toS = (v: V) => `${(CX + v[0] * S).toFixed(1)},${(CY - v[1] * S).toFixed(1)}`;
  const faces: { pts: string; z: number; fill: string; op: number; frame?: boolean }[] = [];
  for (const part of parts) {
    const [x0, x1, y0, y1, z0, z1] = part.box;
    const vs: V[] = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => xf([i & 4 ? x1 : x0, i & 2 ? y1 : y0, i & 1 ? z1 : z0], part.tilt));
    for (const f of FACES) {
      const [a, b, c] = f.map((i) => vs[i]!) as [V, V, V];
      const u: V = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w: V = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const n: V = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const len = Math.hypot(...n) || 1;
      const nz = n[2] / len;
      if (Math.abs(nz) < 1e-3) continue;
      const sign = Math.sign(nz);
      const light = Math.max(0, sign * (n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]) / len);
      faces.push({ pts: f.map((i) => toS(vs[i]!)).join(" "), z: f.reduce((s, i) => s + vs[i]![2], 0) / 4, fill: part.fill, op: 0.35 + 0.6 * light, frame: !!part.frame });
    }
  }
  faces.sort((a, b) => a.z - b.z);
  const ground = ([[-6, 0, -3], [5, 0, -3], [5, 0, 3], [-6, 0, 3]] as V[]).map((p) => toS(xf(p))).join(" ");
  return (
    <svg viewBox="8 6 150 70" className="h-[96px] w-[150px] shrink-0" aria-label="Vehicle 3D view" strokeLinejoin="round">
      <polygon points={ground} fill="none" className="stroke-muted-foreground" strokeWidth="0.8" strokeDasharray="2 3" />
      {faces.map((f, i) => (
        <polygon key={i} points={f.pts} fill={f.fill} fillOpacity={f.op}
          stroke={danger && f.frame ? "var(--destructive)" : "var(--background)"} strokeWidth={danger && f.frame ? 1.6 : 0.3} strokeOpacity={danger && f.frame ? 1 : 0.6} />
      ))}
    </svg>
  );
}
