"use client";

import { useEffect, useRef, useState } from "react";
import {
  buildOrigamiMesh,
  clamp01,
  easeInOutCubic,
  easeOutCubic,
  flightBasis,
  flightPos,
  foldBasis,
  lerpBasis,
  seg,
  shadeCottonPaper,
  smoothSvgPath,
  toWorld,
  vCross,
  vNorm,
  type Vec3,
} from "./paper-plane-math";

const WIND_GUST_SPECS = [
  { d: "M 140,760 Q 520,620 940,290 T 1430,70", width: 2.0, start: 0.42, end: 0.94 },
  { d: "M 260,840 Q 650,670 1060,360 T 1480,170", width: 1.5, start: 0.48, end: 0.98 },
  { d: "M 60,580 Q 430,470 830,190 T 1320,-20", width: 1.6, start: 0.46, end: 0.92 },
  { d: "M 410,870 Q 800,720 1190,430 T 1510,250", width: 1.2, start: 0.54, end: 1.0 },
];

const DURATION_MS = 2350; // Approved cinematic Slow-Mo paper airplane fold + glide + wind
const CAM_Z = 6.6;
const FOCAL = 820;

function projectPoint(w: Vec3): [number, number, number] {
  const dz = Math.max(0.32, CAM_Z - w[2]);
  const sc = FOCAL / dz;
  return [720 + w[0] * sc, 450 - w[1] * sc, dz];
}

/**
 * Full-viewport, pointer-events-none Slow-Mo 3D Origami Paper Airplane transition:
 * Folds from a natural cotton paper sheet -> glides smoothly toward screen -> banks & climbs
 * out toward top-right with wingtip vortex ribbons & ambient wind gusts. Self-unmounts at end.
 */
export function PaperPlaneOverlay({ onComplete }: { onComplete?: () => void }) {
  const [done, setDone] = useState(false);
  const veilRef = useRef<HTMLDivElement>(null);
  const meshGroupRef = useRef<SVGGElement>(null);
  const castShadowRef = useRef<SVGEllipseElement>(null);
  const trailLeftRef = useRef<SVGPathElement>(null);
  const trailRightRef = useRef<SVGPathElement>(null);
  const trailTailRef = useRef<SVGPathElement>(null);
  const gustRefs = useRef<(SVGPathElement | null)[]>([]);

  useEffect(() => {
    let rafId = 0;
    const leftRibbon: [number, number][] = [];
    const rightRibbon: [number, number][] = [];
    const tailRibbon: [number, number][] = [];
    const gustLengths = gustRefs.current.map((el) => el?.getTotalLength() ?? 0);
    const startTime = performance.now();

    const frame = (now: number) => {
      const t = clamp01((now - startTime) / DURATION_MS);

      const foldCornerL = easeInOutCubic(seg(t, 0.02, 0.2));
      const foldCornerR = easeInOutCubic(seg(t, 0.06, 0.24));
      const foldDart = easeInOutCubic(seg(t, 0.2, 0.4));
      const flyU = easeInOutCubic(seg(t, 0.36, 1.0));

      const pos = flyU > 0 ? flightPos(flyU) : ([0, 0, 0] as Vec3);
      const bFold = foldBasis(foldDart);
      const bFly = flightBasis(Math.max(0.004, flyU));
      const basis = lerpBasis(bFold, bFly, easeInOutCubic(seg(t, 0.32, 0.48)));

      const mesh = buildOrigamiMesh(foldCornerL, foldCornerR, foldDart);
      const scaleFactor = 1.0 - foldDart * 0.14;

      const projectedTris = mesh.tris.map((tri) => {
        const worldPts = tri.pts.map((p) => toWorld(p, pos, basis, scaleFactor));
        const e1: Vec3 = [
          worldPts[1][0] - worldPts[0][0],
          worldPts[1][1] - worldPts[0][1],
          worldPts[1][2] - worldPts[0][2],
        ];
        const e2: Vec3 = [
          worldPts[2][0] - worldPts[0][0],
          worldPts[2][1] - worldPts[0][1],
          worldPts[2][2] - worldPts[0][2],
        ];
        const normal = vNorm(vCross(e1, e2));
        const style = shadeCottonPaper(normal, tri.kind);
        const proj = worldPts.map(projectPoint);
        const avgDepth = (proj[0][2] + proj[1][2] + proj[2][2]) / 3;
        return { proj, avgDepth, style, kind: tri.kind };
      });

      projectedTris.sort((a, b) => {
        if (a.kind === "coralMark" && Math.abs(a.avgDepth - b.avgDepth) < 0.25) return 1;
        if (b.kind === "coralMark" && Math.abs(a.avgDepth - b.avgDepth) < 0.25) return -1;
        return b.avgDepth - a.avgDepth;
      });

      const planeOpacity = t > 0.88 ? Math.max(0, 1 - (t - 0.88) / 0.12) : 1;
      if (meshGroupRef.current) {
        meshGroupRef.current.setAttribute("opacity", planeOpacity.toFixed(3));
        meshGroupRef.current.innerHTML = projectedTris
          .map(
            (tri) =>
              `<polygon points="${tri.proj.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ")}" fill="${tri.style.fill}" stroke="${tri.style.stroke}" stroke-width="1.15" stroke-linejoin="round" />`,
          )
          .join("");
      }

      if (flyU > 0.02) {
        const pWL = projectPoint(toWorld(mesh.wingTipL, pos, basis, scaleFactor));
        const pWR = projectPoint(toWorld(mesh.wingTipR, pos, basis, scaleFactor));
        const pT = projectPoint(toWorld(mesh.tailPt, pos, basis, scaleFactor));

        leftRibbon.push([pWL[0], pWL[1]]);
        rightRibbon.push([pWR[0], pWR[1]]);
        tailRibbon.push([pT[0], pT[1]]);
        if (leftRibbon.length > 26) leftRibbon.shift();
        if (rightRibbon.length > 26) rightRibbon.shift();
        if (tailRibbon.length > 20) tailRibbon.shift();

        const trailFade = Math.min(1, seg(flyU, 0.02, 0.14)) * (1 - seg(t, 0.84, 1.0));
        trailLeftRef.current?.setAttribute("d", smoothSvgPath(leftRibbon));
        trailRightRef.current?.setAttribute("d", smoothSvgPath(rightRibbon));
        trailTailRef.current?.setAttribute("d", smoothSvgPath(tailRibbon));
        trailLeftRef.current?.setAttribute("opacity", (trailFade * 0.88).toFixed(3));
        trailRightRef.current?.setAttribute("opacity", (trailFade * 0.92).toFixed(3));
        trailTailRef.current?.setAttribute("opacity", (trailFade * 0.5).toFixed(3));
      }

      WIND_GUST_SPECS.forEach((spec, idx) => {
        const el = gustRefs.current[idx];
        const len = gustLengths[idx];
        if (!el || !len) return;
        const p = seg(t, spec.start, spec.end);
        if (p <= 0 || p >= 1) {
          el.setAttribute("opacity", "0");
          return;
        }
        const streakLen = len * 0.34;
        el.setAttribute("stroke-dasharray", `${streakLen.toFixed(1)} ${len.toFixed(1)}`);
        el.setAttribute(
          "stroke-dashoffset",
          `${(len * (1 - p * 1.25) + streakLen * 0.4).toFixed(1)}`,
        );
        el.setAttribute("opacity", (Math.sin(p * Math.PI) * 0.82).toFixed(3));
      });

      if (castShadowRef.current) {
        const centerProj = projectPoint([pos[0], -1.25, pos[2]]);
        const shadowFade = Math.max(0, 1 - flyU * 1.65) * 0.2;
        castShadowRef.current.setAttribute("cx", centerProj[0].toFixed(1));
        castShadowRef.current.setAttribute("cy", Math.min(820, centerProj[1]).toFixed(1));
        castShadowRef.current.setAttribute("rx", (120 - foldDart * 36).toFixed(1));
        castShadowRef.current.setAttribute("fill", `rgba(28,24,20,${shadowFade.toFixed(3)})`);
      }

      if (veilRef.current) {
        const veilOpacity = Math.max(0, 1 - easeOutCubic(seg(t, 0.14, 0.48)));
        veilRef.current.style.opacity = veilOpacity.toFixed(3);
      }

      if (t < 1) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        setDone(true);
        onComplete?.();
      }
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [onComplete]);

  if (done) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <div
        ref={veilRef}
        className="absolute inset-0 bg-[var(--pub-bg,#faf8f5)] will-change-[opacity]"
      />
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <filter id="efikaPlaneShadow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <linearGradient id="efikaVortexL" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#8a847d" stopOpacity="0" />
            <stop offset="55%" stopColor="#8a847d" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#57534e" stopOpacity="0.44" />
          </linearGradient>
          <linearGradient id="efikaVortexR" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#ff4632" stopOpacity="0" />
            <stop offset="60%" stopColor="#ff4632" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#ff4632" stopOpacity="0.52" />
          </linearGradient>
          <linearGradient id="efikaGustGrad" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#a8a29e" stopOpacity="0" />
            <stop offset="50%" stopColor="#78716c" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#78716c" stopOpacity="0" />
          </linearGradient>
        </defs>

        <ellipse
          ref={castShadowRef}
          cx="720"
          cy="560"
          rx="120"
          ry="30"
          fill="rgba(28,24,20,0.18)"
          filter="url(#efikaPlaneShadow)"
        />

        <g>
          {WIND_GUST_SPECS.map((g, i) => (
            <path
              key={g.d}
              ref={(el) => {
                gustRefs.current[i] = el;
              }}
              d={g.d}
              fill="none"
              stroke="url(#efikaGustGrad)"
              strokeWidth={g.width}
              strokeLinecap="round"
              opacity="0"
            />
          ))}
        </g>

        <path
          ref={trailLeftRef}
          fill="none"
          stroke="url(#efikaVortexL)"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0"
        />
        <path
          ref={trailRightRef}
          fill="none"
          stroke="url(#efikaVortexR)"
          strokeWidth="2.6"
          strokeLinecap="round"
          opacity="0"
        />
        <path
          ref={trailTailRef}
          fill="none"
          stroke="url(#efikaVortexL)"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="14 12"
          opacity="0"
        />

        <g ref={meshGroupRef} />
      </svg>
    </div>
  );
}
