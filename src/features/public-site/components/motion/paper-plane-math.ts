export type Vec3 = [number, number, number];

export interface Basis3D {
  right: Vec3;
  up: Vec3;
  forward: Vec3;
}

export type FacetKind =
  | "keelL"
  | "keelR"
  | "wingL"
  | "wingR"
  | "flapL"
  | "flapR"
  | "coralMark";

export interface OrigamiTri {
  pts: [Vec3, Vec3, Vec3];
  kind: FacetKind;
}

export interface OrigamiMesh {
  tris: OrigamiTri[];
  wingTipL: Vec3;
  wingTipR: Vec3;
  tailPt: Vec3;
}

const vSub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vAdd = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const vScale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
export const vDot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const vCross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const vLen = (a: Vec3) => Math.hypot(a[0], a[1], a[2]) || 1e-6;
export const vNorm = (a: Vec3): Vec3 => {
  const l = vLen(a);
  return [a[0] / l, a[1] / l, a[2] / l];
};

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function rotateAroundLine(p: Vec3, a: Vec3, b: Vec3, rad: number): Vec3 {
  const u = vNorm(vSub(b, a));
  const v = vSub(p, a);
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const uCrossV = vCross(u, v);
  const uDotV = vDot(u, v);
  return [
    a[0] + v[0] * c + uCrossV[0] * s + u[0] * uDotV * (1 - c),
    a[1] + v[1] * c + uCrossV[1] * s + u[1] * uDotV * (1 - c),
    a[2] + v[2] * c + uCrossV[2] * s + u[2] * uDotV * (1 - c),
  ];
}

// Smooth Catmull-Rom 3D Spline: Center fold -> slight air-catch dip -> glide toward screen -> soar to top-right
const FLIGHT_WAYPOINTS: Vec3[] = [
  [0.0, 0.0, 0.0],
  [-0.75, -0.34, 1.35],
  [-0.08, -0.14, 3.85],
  [1.75, 0.72, 3.55],
  [5.25, 3.25, 1.6],
];

export function flightPos(u: number): Vec3 {
  const pts = FLIGHT_WAYPOINTS;
  const n = pts.length - 1;
  const scaled = clamp01(u) * n;
  const i = Math.min(n - 1, Math.floor(scaled));
  const t = scaled - i;
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[Math.min(n, i + 1)];
  const p3 = pts[Math.min(n, i + 2)];
  const t2 = t * t;
  const t3 = t2 * t;

  const out: Vec3 = [0, 0, 0];
  for (let k = 0; k < 3; k++) {
    out[k] =
      0.5 *
      (2 * p1[k] +
        (-p0[k] + p2[k]) * t +
        (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 +
        (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
  }
  return out;
}

export function flightBasis(u: number): Basis3D {
  const eps = 0.012;
  const pPrev = flightPos(Math.max(0, u - eps));
  const pCurr = flightPos(u);
  const pNext = flightPos(Math.min(1, u + eps));

  const forward = vNorm(vSub(pNext, pPrev));
  const accel = vSub(vAdd(pNext, pPrev), vScale(pCurr, 2));
  const turnBank = clamp01(Math.abs(accel[0]) * 22) * Math.sign(accel[0] || 1) * 0.62;
  const climbBank = seg(u, 0.42, 0.88) * 0.58;
  const breezeFlutter = Math.sin(u * Math.PI * 5.2) * 0.055 * (1 - seg(u, 0.85, 1.0));
  const bankRad = turnBank * 0.45 + climbBank + breezeFlutter;

  const worldUp: Vec3 = [Math.sin(bankRad), Math.cos(bankRad), 0];
  let right = vCross(worldUp, forward);
  if (vLen(right) < 0.01) right = [1, 0, 0];
  right = vNorm(right);
  const up = vNorm(vCross(forward, right));

  return { right, up, forward };
}

export function foldBasis(tFold: number): Basis3D {
  const pitch = -0.24 - tFold * 0.52;
  const yaw = -tFold * 0.26;
  const roll = -tFold * 0.14;

  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cr = Math.cos(roll), sr = Math.sin(roll);

  const rot = (v: Vec3): Vec3 => {
    const x = v[0] * cr - v[1] * sr;
    const y = v[0] * sr + v[1] * cr;
    const z = v[2];
    const y2 = y * cp - z * sp;
    const z2 = y * sp + z * cp;
    return [x * cy + z2 * sy, y2, -x * sy + z2 * cy];
  };

  return { right: rot([1, 0, 0]), up: rot([0, 0, -1]), forward: rot([0, 1, 0]) };
}

export function lerpBasis(b0: Basis3D, b1: Basis3D, k: number): Basis3D {
  const forward = vNorm(vAdd(vScale(b0.forward, 1 - k), vScale(b1.forward, k)));
  const uRaw = vAdd(vScale(b0.up, 1 - k), vScale(b1.up, k));
  const right = vNorm(vCross(uRaw, forward));
  const up = vNorm(vCross(forward, right));
  return { right, up, forward };
}

export function buildOrigamiMesh(
  foldCornerL: number,
  foldCornerR: number,
  foldDart: number,
): OrigamiMesh {
  const N: Vec3 = [0, 0, 1.38];
  const T: Vec3 = [0, 0, -1.05];
  const KL: Vec3 = [-0.25, 0, -1.05];
  const KR: Vec3 = [0.25, 0, -1.05];
  const WL: Vec3 = [-0.94, 0, -1.05];
  const WR: Vec3 = [0.94, 0, -1.05];
  const ML: Vec3 = [-0.94, 0, 0.14];
  const MR: Vec3 = [0.94, 0, 0.14];
  const CL0: Vec3 = [-0.94, 0, 1.38];
  const CR0: Vec3 = [0.94, 0, 1.38];

  const CL = rotateAroundLine(CL0, N, ML, -foldCornerL * Math.PI * 0.985);
  const CR = rotateAroundLine(CR0, N, MR, foldCornerR * Math.PI * 0.985);

  const keelRad = foldDart * ((74 * Math.PI) / 180);
  const wingFlareRad = foldDart * ((81 * Math.PI) / 180);

  const kL = rotateAroundLine(KL, N, T, -keelRad);
  let wL = rotateAroundLine(WL, N, T, -keelRad);
  let mL = rotateAroundLine(ML, N, T, -keelRad);
  let cL = rotateAroundLine(CL, N, T, -keelRad);
  wL = rotateAroundLine(wL, N, kL, wingFlareRad);
  mL = rotateAroundLine(mL, N, kL, wingFlareRad);
  cL = rotateAroundLine(cL, N, kL, wingFlareRad);

  const kR = rotateAroundLine(KR, N, T, keelRad);
  let wR = rotateAroundLine(WR, N, T, keelRad);
  let mR = rotateAroundLine(MR, N, T, keelRad);
  let cR = rotateAroundLine(CR, N, T, keelRad);
  wR = rotateAroundLine(wR, N, kR, -wingFlareRad);
  mR = rotateAroundLine(mR, N, kR, -wingFlareRad);
  cR = rotateAroundLine(cR, N, kR, -wingFlareRad);

  const tris: OrigamiTri[] = [
    { pts: [N, T, kL], kind: "keelL" },
    { pts: [N, kR, T], kind: "keelR" },
    { pts: [N, kL, wL], kind: "wingL" },
    { pts: [N, wR, kR], kind: "wingR" },
  ];

  if (foldDart < 0.92) {
    const s = 1 - easeInOutCubic(foldDart);
    const mLB = vAdd(vScale(mL, s), vScale(wL, 1 - s));
    const mRB = vAdd(vScale(mR, s), vScale(wR, 1 - s));
    const cLB = vAdd(vScale(cL, s), vScale(kL, 1 - s));
    const cRB = vAdd(vScale(cR, s), vScale(kR, 1 - s));
    tris.push(
      { pts: [N, wL, mLB], kind: "wingL" },
      { pts: [N, mRB, wR], kind: "wingR" },
      { pts: [N, mLB, cLB], kind: "flapL" },
      { pts: [N, cRB, mRB], kind: "flapR" },
    );
  }

  const sA = vAdd(vScale(N, 0.25), vScale(wL, 0.75));
  const sB = vAdd(vScale(N, 0.14), vScale(wL, 0.86));
  const sC = vAdd(vScale(kL, 0.44), vScale(wL, 0.56));
  tris.push({ pts: [sA, sB, sC], kind: "coralMark" });

  return { tris, wingTipL: wL, wingTipR: wR, tailPt: T };
}

export function toWorld(localPt: Vec3, pos: Vec3, basis: Basis3D, scale: number): Vec3 {
  const sx = localPt[0] * scale;
  const sy = localPt[1] * scale;
  const sz = localPt[2] * scale;
  return [
    pos[0] + basis.right[0] * sx + basis.up[0] * sy + basis.forward[0] * sz,
    pos[1] + basis.right[1] * sx + basis.up[1] * sy + basis.forward[1] * sz,
    pos[2] + basis.right[2] * sx + basis.up[2] * sy + basis.forward[2] * sz,
  ];
}

const LIGHT_DIR = vNorm([-0.36, 0.74, 0.56]);

export function shadeCottonPaper(normal: Vec3, kind: FacetKind) {
  if (kind === "coralMark") return { fill: "#ff4632", stroke: "none" };
  const rawDot = vDot(normal, LIGHT_DIR);
  const facing = Math.abs(rawDot);
  const undersideBias = rawDot < 0 ? -0.09 : 0.04;
  const keelBias =
    kind === "keelL" ? -0.1 : kind === "keelR" ? -0.16 : kind.startsWith("flap") ? 0.03 : 0;
  const lum = clamp01(0.68 + facing * 0.28 + undersideBias + keelBias);

  const r = Math.round(208 + lum * 46);
  const g = Math.round(194 + lum * 55);
  const b = Math.round(176 + lum * 67);
  return { fill: `rgb(${r}, ${g}, ${b})`, stroke: "rgba(58, 48, 40, 0.16)" };
}

export function smoothSvgPath(pts: [number, number][]): string {
  if (pts.length < 2) return "";
  let d = `M ${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
    const my = (pts[i][1] + pts[i + 1][1]) * 0.5;
    d += ` Q ${pts[i][0].toFixed(1)},${pts[i][1].toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  return `${d} L ${last[0].toFixed(1)},${last[1].toFixed(1)}`;
}
