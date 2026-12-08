"use client";

import { type PointerEvent as ReactPointerEvent, useEffect, useRef } from "react";
import { Check, Copy, FileDown, Mail } from "lucide-react";
import { publicResume } from "@/data/resume";

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function backOut(t: number): number {
  const x = clamp01(t);
  const c1 = 1.65;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

const SUNFLOWER_OUTER = Array.from({ length: 14 }, (_, i) => i * (360 / 14));
const SUNFLOWER_INNER = Array.from({ length: 12 }, (_, i) => i * (360 / 12) + 15);
const DAISY_PETALS = Array.from({ length: 10 }, (_, i) => i * 36);

function DaisyFlower({
  cx,
  cy,
  scale = 1,
  assignRef,
  assignTouchRef,
}: {
  cx: number;
  cy: number;
  scale?: number;
  assignRef: (el: SVGGElement | null) => void;
  assignTouchRef?: (el: SVGGElement | null) => void;
}) {
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      <g
        ref={assignTouchRef}
        style={{ transformOrigin: "0px 0px", willChange: "transform" }}
      >
        <g
          ref={assignRef}
          style={{
            transformOrigin: "0px 0px",
            transform: "scale(0)",
            opacity: 0,
            willChange: "transform, opacity",
          }}
        >
          <g transform={`scale(${scale})`}>
            {DAISY_PETALS.map((deg) => (
              <g key={deg} transform={`rotate(${deg})`}>
                <ellipse
                  cx="0"
                  cy="-7.6"
                  rx="2.35"
                  ry="5.4"
                  fill="url(#daisy-petal-grad)"
                  stroke="rgba(42,36,28,0.18)"
                  strokeWidth="0.45"
                />
                <line
                  x1="0"
                  y1="-3.4"
                  x2="0"
                  y2="-10.8"
                  stroke="rgba(164,150,126,0.22)"
                  strokeWidth="0.35"
                  strokeLinecap="round"
                />
              </g>
            ))}
            <circle cx="0" cy="0" r="3.45" fill="url(#daisy-center-grad)" stroke="rgba(155,102,14,0.35)" strokeWidth="0.4" />
            <circle cx="-0.7" cy="-0.8" r="1.05" fill="#FBE37D" opacity="0.72" />
          </g>
        </g>
      </g>
    </g>
  );
}

interface TouchNodeSpring {
  x: number;
  y: number;
  radius: number;
  tx: number;
  ty: number;
  rot: number;
  vx: number;
  vy: number;
  vRot: number;
}

const LEAF_ANCHORS: ReadonlyArray<[number, number]> = [
  [88, 76],
  [174, 52],
  [248, 56],
  [66, 88],
  [212, 98],
  [260, 66],
];

const DAISY_ANCHORS: ReadonlyArray<[number, number]> = [
  [58, 91],
  [118, 91],
  [232, 96],
];

/**
 * Contact sign-off section featuring real-time scroll-scrubbed botanical growth:
 * Olive-sage stems weave behind and in front of the word "together", unfurling sage filler
 * leaves, small white daisies, and a multi-petal golden sunflower in lockstep with scroll.
 */
export function ContactBloomFooter({
  copied,
  onCopyEmail,
  onEnterBeyond,
}: {
  copied: boolean;
  onCopyEmail: () => void;
  onEnterBeyond: () => void;
}) {
  const runwayRef = useRef<HTMLElement>(null);
  const frontSvgRef = useRef<SVGSVGElement | null>(null);
  const backStemRefs = useRef<Array<SVGPathElement | null>>([]);
  const frontStemRefs = useRef<Array<SVGPathElement | null>>([]);
  const backVineTouchRef = useRef<SVGGElement | null>(null);
  const frontVineTouchRef = useRef<SVGGElement | null>(null);
  const leafRefs = useRef<Array<SVGGElement | null>>([]);
  const leafTouchRefs = useRef<Array<SVGGElement | null>>([]);
  const daisyRefs = useRef<Array<SVGGElement | null>>([]);
  const daisyTouchRefs = useRef<Array<SVGGElement | null>>([]);
  const sunflowerTouchRef = useRef<SVGGElement | null>(null);
  const sunflowerRingLagRef = useRef<SVGGElement | null>(null);
  const sunflowerOuterRef = useRef<SVGGElement | null>(null);
  const sunflowerInnerRef = useRef<SVGGElement | null>(null);
  const sunflowerCenterRef = useRef<SVGGElement | null>(null);

  const touchStateRef = useRef<{
    active: boolean;
    px: number;
    py: number;
    vx: number;
    vy: number;
    lastPx: number | null;
    lastPy: number | null;
    rafId: number | null;
    lastTs: number;
    vineRot: number;
    vineVRot: number;
    ringLagRot: number;
    ringLagVRot: number;
    sunflower: TouchNodeSpring;
    daisies: TouchNodeSpring[];
    leaves: TouchNodeSpring[];
  }>({
    active: false,
    px: 160,
    py: 70,
    vx: 0,
    vy: 0,
    lastPx: null,
    lastPy: null,
    rafId: null,
    lastTs: 0,
    vineRot: 0,
    vineVRot: 0,
    ringLagRot: 0,
    ringLagVRot: 0,
    sunflower: { x: 256, y: 35, radius: 98, tx: 0, ty: 0, rot: 0, vx: 0, vy: 0, vRot: 0 },
    daisies: DAISY_ANCHORS.map(([x, y]) => ({
      x,
      y,
      radius: 74,
      tx: 0,
      ty: 0,
      rot: 0,
      vx: 0,
      vy: 0,
      vRot: 0,
    })),
    leaves: LEAF_ANCHORS.map(([x, y]) => ({
      x,
      y,
      radius: 62,
      tx: 0,
      ty: 0,
      rot: 0,
      vx: 0,
      vy: 0,
      vRot: 0,
    })),
  });

  useEffect(() => {
    const ref = touchStateRef.current;
    return () => {
      if (ref.rafId !== null) cancelAnimationFrame(ref.rafId);
    };
  }, []);

  const startTouchLoop = () => {
    const s = touchStateRef.current;
    if (s.rafId !== null) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    s.lastTs = performance.now();
    const stepSpring = (
      node: TouchNodeSpring,
      stiffness: number,
      damping: number,
      pushScale: number,
      rotScale: number,
      dt: number
    ): number => {
      let targetTx = 0;
      let targetTy = 0;
      let targetRot = 0;

      if (s.active) {
        const dx = node.x - s.px;
        const dy = node.y - s.py;
        const dist = Math.hypot(dx, dy);
        if (dist < node.radius) {
          const proximity = Math.pow(1 - dist / node.radius, 1.35);
          const nx = dist > 0.5 ? dx / dist : 0;
          const ny = dist > 0.5 ? dy / dist : -1;
          targetTx = nx * proximity * pushScale + Math.max(-4, Math.min(4, s.vx * 0.24 * proximity));
          targetTy = ny * proximity * pushScale * 0.72 + Math.max(-3.5, Math.min(3.5, s.vy * 0.2 * proximity));
          targetRot = (nx * 0.85 + Math.max(-1.4, Math.min(1.4, s.vx * 0.08))) * proximity * rotScale;
        }
      }

      const ax = (targetTx - node.tx) * stiffness - node.vx * damping;
      const ay = (targetTy - node.ty) * stiffness - node.vy * damping;
      const aRot = (targetRot - node.rot) * stiffness - node.vRot * damping;

      node.vx += ax * dt;
      node.vy += ay * dt;
      node.vRot += aRot * dt;
      node.tx += node.vx * dt;
      node.ty += node.vy * dt;
      node.rot += node.vRot * dt;

      return (
        Math.abs(node.tx) +
        Math.abs(node.ty) +
        Math.abs(node.rot) +
        Math.abs(node.vx) +
        Math.abs(node.vy) +
        Math.abs(node.vRot)
      );
    };

    const tickTouch = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (now - s.lastTs) / 1000));
      s.lastTs = now;

      let energy = 0;
      energy += stepSpring(s.sunflower, 165, 11, 6.2, 15, dt);
      s.daisies.forEach((d) => {
        energy += stepSpring(d, 195, 12.5, 4.6, 17, dt);
      });
      s.leaves.forEach((l) => {
        energy += stepSpring(l, 220, 14, 3.2, 14, dt);
      });

      // Secondary petal ring follow lag & subtle vine bend
      const ringTarget = s.sunflower.rot * 0.45;
      const ringA = (ringTarget - s.ringLagRot) * 120 - s.ringLagVRot * 9;
      s.ringLagVRot += ringA * dt;
      s.ringLagRot += s.ringLagVRot * dt;

      const vineTarget = s.active ? ((s.px - 160) / 160) * 1.4 : 0;
      const vineA = (vineTarget - s.vineRot) * 90 - s.vineVRot * 10;
      s.vineVRot += vineA * dt;
      s.vineRot += s.vineVRot * dt;

      energy +=
        Math.abs(s.ringLagRot) +
        Math.abs(s.ringLagVRot) +
        Math.abs(s.vineRot) +
        Math.abs(s.vineVRot);

      // Decay pointer impulse smoothly
      s.vx *= Math.exp(-10 * dt);
      s.vy *= Math.exp(-10 * dt);

      if (sunflowerTouchRef.current) {
        const sf = s.sunflower;
        sunflowerTouchRef.current.style.transform = `translate(${sf.tx.toFixed(2)}px, ${sf.ty.toFixed(
          2
        )}px) rotate(${sf.rot.toFixed(2)}deg)`;
      }
      if (sunflowerRingLagRef.current) {
        sunflowerRingLagRef.current.style.transform = `rotate(${s.ringLagRot.toFixed(2)}deg)`;
      }
      daisyTouchRefs.current.forEach((el, idx) => {
        const d = s.daisies[idx];
        if (el && d) {
          el.style.transform = `translate(${d.tx.toFixed(2)}px, ${d.ty.toFixed(2)}px) rotate(${d.rot.toFixed(2)}deg)`;
        }
      });
      leafTouchRefs.current.forEach((el, idx) => {
        const l = s.leaves[idx];
        if (el && l) {
          el.style.transform = `translate(${l.tx.toFixed(2)}px, ${l.ty.toFixed(2)}px) rotate(${l.rot.toFixed(2)}deg)`;
        }
      });
      if (backVineTouchRef.current) {
        backVineTouchRef.current.style.transform = `rotate(${(-s.vineRot * 0.65).toFixed(2)}deg) translateY(${(-Math.abs(s.vineRot) * 0.5).toFixed(2)}px)`;
      }
      if (frontVineTouchRef.current) {
        frontVineTouchRef.current.style.transform = `rotate(${s.vineRot.toFixed(2)}deg) translateY(${(-Math.abs(s.vineRot) * 0.7).toFixed(2)}px)`;
      }

      if (!s.active && energy < 0.03) {
        s.rafId = null;
        return;
      }
      s.rafId = requestAnimationFrame(tickTouch);
    };

    s.rafId = requestAnimationFrame(tickTouch);
  };

  const handlePlantPointerMove = (e: ReactPointerEvent<HTMLSpanElement>) => {
    const svg = frontSvgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const px = ((e.clientX - rect.left) / rect.width) * 320;
    const py = ((e.clientY - rect.top) / rect.height) * 140;
    const s = touchStateRef.current;
    if (s.lastPx !== null && s.lastPy !== null) {
      s.vx = (px - s.lastPx) * 1.4;
      s.vy = (py - s.lastPy) * 1.4;
    }
    s.lastPx = px;
    s.lastPy = py;
    s.px = px;
    s.py = py;
    s.active = true;
    startTouchLoop();
  };

  const handlePlantPointerLeave = () => {
    const s = touchStateRef.current;
    s.active = false;
    s.lastPx = null;
    s.lastPy = null;
    startTouchLoop();
  };

  useEffect(() => {
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let targetP = mqReduced.matches ? 1 : 0;
    let currentP = targetP;
    let rafId: number | null = null;

    const applyBloomProgress = (p: number) => {
      // 1. Stems grow progressively (0.00 -> 0.56)
      const backP0 = smoothstep(0.0, 0.36, p);
      const backP1 = smoothstep(0.24, 0.52, p);
      [backP0, backP1].forEach((sp, i) => {
        const el = backStemRefs.current[i];
        if (el) el.style.strokeDashoffset = (1 - sp).toFixed(4);
      });

      const frontP0 = smoothstep(0.14, 0.44, p);
      const frontP1 = smoothstep(0.32, 0.60, p);
      const frontP2 = smoothstep(0.42, 0.66, p);
      [frontP0, frontP1, frontP2].forEach((sp, i) => {
        const el = frontStemRefs.current[i];
        if (el) el.style.strokeDashoffset = (1 - sp).toFixed(4);
      });

      // 2. Sage filler leaves unfurl cleanly (0.18 -> 0.72)
      const leafStarts = [0.16, 0.24, 0.32, 0.42, 0.50, 0.58];
      leafRefs.current.forEach((el, idx) => {
        if (!el) return;
        const start = leafStarts[idx] ?? 0.3;
        const lp = smoothstep(start, start + 0.18, p);
        const s = backOut(lp);
        el.style.transform = `scale(${s.toFixed(3)})`;
        el.style.opacity = clamp01(lp * 2.2).toFixed(3);
      });

      // 3. Small white daisies bloom sequentially along the woven vine (0.28 -> 0.80)
      const daisyStarts = [0.28, 0.40, 0.54];
      daisyRefs.current.forEach((el, idx) => {
        if (!el) return;
        const start = daisyStarts[idx] ?? 0.36;
        const dp = clamp01((p - start) / 0.24);
        const s = backOut(dp);
        const rot = (1 - smoothstep(0, 1, dp)) * -28;
        el.style.transform = `scale(${s.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
        el.style.opacity = clamp01(dp * 2.5).toFixed(3);
      });

      // 4. Crowning golden sunflower opens in outer amber ring -> inner saffron ring -> seed disk (0.48 -> 0.96)
      const outerT = clamp01((p - 0.48) / 0.34);
      const innerT = clamp01((p - 0.58) / 0.34);
      const centerT = clamp01((p - 0.50) / 0.28);

      if (sunflowerOuterRef.current) {
        const s = backOut(outerT);
        const r = (1 - smoothstep(0, 1, outerT)) * -32;
        sunflowerOuterRef.current.style.transform = `scale(${s.toFixed(3)}) rotate(${r.toFixed(1)}deg)`;
        sunflowerOuterRef.current.style.opacity = clamp01(outerT * 2.4).toFixed(3);
      }
      if (sunflowerInnerRef.current) {
        const s = backOut(innerT);
        const r = (1 - smoothstep(0, 1, innerT)) * 22;
        sunflowerInnerRef.current.style.transform = `scale(${s.toFixed(3)}) rotate(${r.toFixed(1)}deg)`;
        sunflowerInnerRef.current.style.opacity = clamp01(innerT * 2.4).toFixed(3);
      }
      if (sunflowerCenterRef.current) {
        const s = backOut(centerT);
        sunflowerCenterRef.current.style.transform = `scale(${s.toFixed(3)})`;
      }
    };

    const computeScrollProgress = (): number => {
      if (mqReduced.matches) return 1;
      const el = runwayRef.current;
      if (!el) return 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const bloomTravel = Math.max(1, vh * 0.48);
      // Begin gentle stem sprouting as the headline enters viewport bottom, reach full bloom & hold while sticky
      const preEnter = vh * 0.35;
      return clamp01((preEnter - rect.top) / (bloomTravel + preEnter * 0.65));
    };

    const tick = () => {
      targetP = computeScrollProgress();
      const diff = targetP - currentP;
      if (Math.abs(diff) < 0.0015 || mqReduced.matches) {
        currentP = targetP;
        applyBloomProgress(currentP);
        rafId = null;
        return;
      }
      currentP += diff * 0.16;
      applyBloomProgress(currentP);
      rafId = requestAnimationFrame(tick);
    };

    const schedule = () => {
      if (rafId === null) rafId = requestAnimationFrame(tick);
    };

    targetP = computeScrollProgress();
    currentP = targetP;
    applyBloomProgress(currentP);

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    mqReduced.addEventListener("change", schedule);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mqReduced.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <footer
      ref={runwayRef}
      id="contact-stage"
      data-testid="contact-bloom-footer"
      className="relative min-h-[260vh] w-full"
    >
      <div className="sticky top-0 flex h-dvh items-center justify-center overflow-hidden px-6 py-20 sm:px-12">
        <div className="mx-auto max-w-4xl text-center">
          <div aria-hidden="true" className="mx-auto mb-12 h-px w-20 bg-[var(--border-hairline)]" />

          {/* Tier 1: Display Headline with Scroll-Scrubbed Sunflowers & Daisies Weaving Around "together" */}
          <h2
            className="font-light tracking-[-0.03em] text-[var(--ink-primary)]"
            style={{ fontSize: "clamp(2rem, 4.5vw, 3.6rem)", lineHeight: 1.16 }}
          >
            <span className="inline-block">Let&apos;s build a story,</span>{" "}
            <span
              data-testid="together-flower-wrap"
              className="relative inline-block cursor-default px-1"
              onPointerMove={handlePlantPointerMove}
              onPointerLeave={handlePlantPointerLeave}
            >
              {/* BACK LAYER (z-0): Olive-sage stems & foliage passing BEHIND "together" */}
              <svg
                aria-hidden="true"
                viewBox="0 0 320 140"
                fill="none"
                className="pointer-events-none absolute -inset-x-[25%] -inset-y-[66%] z-0 h-[232%] w-[150%] overflow-visible"
              >
                <defs>
                  <filter id="botanical-shadow-back" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0.5" dy="1.3" stdDeviation="1.3" floodColor="#1A150E" floodOpacity="0.22" />
                  </filter>
                  <linearGradient id="stem-grad-back" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#3E5940" />
                    <stop offset="55%" stopColor="#5E7C5C" />
                    <stop offset="100%" stopColor="#789674" />
                  </linearGradient>
                  <linearGradient id="leaf-grad-back" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#476649" />
                    <stop offset="100%" stopColor="#6E8F6D" />
                  </linearGradient>
                </defs>
                <g
                  ref={backVineTouchRef}
                  filter="url(#botanical-shadow-back)"
                  style={{
                    transformOrigin: "170px 72px",
                    willChange: "transform",
                  }}
                >
                  <path
                    ref={(el) => {
                      backStemRefs.current[0] = el;
                    }}
                    data-bloom-stem="back-0"
                    pathLength={1}
                    d="M 44 98 C 60 90, 74 74, 98 78 C 124 83, 148 50, 178 52"
                    stroke="url(#stem-grad-back)"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeDasharray="1"
                    strokeDashoffset="1"
                  />
                  <path
                    ref={(el) => {
                      backStemRefs.current[1] = el;
                    }}
                    data-bloom-stem="back-1"
                    pathLength={1}
                    d="M 178 52 C 204 56, 218 96, 246 88"
                    stroke="url(#stem-grad-back)"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeDasharray="1"
                    strokeDashoffset="1"
                  />

                  {/* Back Sage Filler Leaves */}
                  <g transform="translate(88, 76) rotate(-32)">
                    <g
                      ref={(el) => {
                        leafTouchRefs.current[0] = el;
                      }}
                      style={{ transformOrigin: "0px 0px", willChange: "transform" }}
                    >
                      <g
                        ref={(el) => {
                          leafRefs.current[0] = el;
                        }}
                        style={{ transformOrigin: "0px 0px", transform: "scale(0)", opacity: 0 }}
                      >
                        <path d="M0 0 C 4 -9, 13 -11, 15 -2 C 10 2, 4 2, 0 0 Z" fill="url(#leaf-grad-back)" />
                        <path d="M1 0 C 6 -4, 10 -4, 14 -1" stroke="rgba(255,252,240,0.32)" strokeWidth="0.45" fill="none" />
                      </g>
                    </g>
                  </g>
                  <g transform="translate(174, 52) rotate(24)">
                    <g
                      ref={(el) => {
                        leafTouchRefs.current[1] = el;
                      }}
                      style={{ transformOrigin: "0px 0px", willChange: "transform" }}
                    >
                      <g
                        ref={(el) => {
                          leafRefs.current[1] = el;
                        }}
                        style={{ transformOrigin: "0px 0px", transform: "scale(0)", opacity: 0 }}
                      >
                        <path d="M0 0 C 4.5 -10, 14 -10, 16 0 C 10 3.5, 4 2.5, 0 0 Z" fill="#527055" />
                        <path d="M1 0 C 6 -4, 10 -4, 14 -1" stroke="rgba(255,252,240,0.3)" strokeWidth="0.45" fill="none" />
                      </g>
                    </g>
                  </g>
                  <g transform="translate(248, 56) rotate(-52)">
                    <g
                      ref={(el) => {
                        leafTouchRefs.current[2] = el;
                      }}
                      style={{ transformOrigin: "0px 0px", willChange: "transform" }}
                    >
                      <g
                        ref={(el) => {
                          leafRefs.current[2] = el;
                        }}
                        style={{ transformOrigin: "0px 0px", transform: "scale(0)", opacity: 0 }}
                      >
                        <path d="M0 0 C 4 -11, 15 -12.5, 17 -3 C 11 2.5, 4.5 2.5, 0 0 Z" fill="url(#leaf-grad-back)" />
                        <path d="M1 0 C 6 -4, 11 -4, 15 -2" stroke="rgba(255,252,240,0.32)" strokeWidth="0.45" fill="none" />
                      </g>
                    </g>
                  </g>
                </g>
              </svg>

              {/* WORD TEXT LAYER (z-10) */}
              <span className="relative z-10">together</span>

              {/* FRONT LAYER (z-20): Crossing stems, filler leaves, white daisies & crowning golden sunflower */}
              <svg
                ref={frontSvgRef}
                aria-hidden="true"
                viewBox="0 0 320 140"
                fill="none"
                className="pointer-events-none absolute -inset-x-[25%] -inset-y-[66%] z-20 h-[232%] w-[150%] overflow-visible"
              >
                <defs>
                  <filter id="botanical-shadow-front" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0.8" dy="1.8" stdDeviation="1.6" floodColor="#1A150E" floodOpacity="0.26" />
                  </filter>
                  <linearGradient id="stem-grad-front" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#3B563D" />
                    <stop offset="60%" stopColor="#537255" />
                    <stop offset="100%" stopColor="#6D8E6B" />
                  </linearGradient>
                  <linearGradient id="leaf-grad-front" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#466549" />
                    <stop offset="100%" stopColor="#729471" />
                  </linearGradient>
                  <linearGradient id="daisy-petal-grad" x1="0%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="#EBE3D4" />
                    <stop offset="55%" stopColor="#FAF7F0" />
                    <stop offset="100%" stopColor="#FFFDF9" />
                  </linearGradient>
                  <radialGradient id="daisy-center-grad" cx="38%" cy="35%" r="65%">
                    <stop offset="0%" stopColor="#FDE37A" />
                    <stop offset="62%" stopColor="#E6A420" />
                    <stop offset="100%" stopColor="#C27B12" />
                  </radialGradient>
                  <linearGradient id="sf-outer-grad" x1="0%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="#BE6F12" />
                    <stop offset="55%" stopColor="#E59922" />
                    <stop offset="100%" stopColor="#F5C041" />
                  </linearGradient>
                  <linearGradient id="sf-inner-grad" x1="0%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="#E29D1D" />
                    <stop offset="100%" stopColor="#FCD55A" />
                  </linearGradient>
                  <radialGradient id="sf-disk-grad" cx="42%" cy="38%" r="65%">
                    <stop offset="0%" stopColor="#4F321E" />
                    <stop offset="65%" stopColor="#2C1A0F" />
                    <stop offset="100%" stopColor="#1A0F08" />
                  </radialGradient>
                </defs>
                <g
                  ref={frontVineTouchRef}
                  filter="url(#botanical-shadow-front)"
                  style={{
                    transformOrigin: "175px 72px",
                    willChange: "transform",
                  }}
                >
                  {/* Front Weaving Vines Crossing In Front of Letterforms */}
                  <path
                    ref={(el) => {
                      frontStemRefs.current[0] = el;
                    }}
                    data-bloom-stem="front-0"
                    pathLength={1}
                    d="M 56 91 C 74 80, 90 96, 114 91 C 130 87, 140 76, 154 76"
                    stroke="url(#stem-grad-front)"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeDasharray="1"
                    strokeDashoffset="1"
                  />
                  <path
                    ref={(el) => {
                      frontStemRefs.current[1] = el;
                    }}
                    data-bloom-stem="front-1"
                    pathLength={1}
                    d="M 240 89 C 260 84, 268 58, 256 35"
                    stroke="url(#stem-grad-front)"
                    strokeWidth="2.0"
                    strokeLinecap="round"
                    strokeDasharray="1"
                    strokeDashoffset="1"
                  />
                  <path
                    ref={(el) => {
                      frontStemRefs.current[2] = el;
                    }}
                    data-bloom-stem="front-2"
                    pathLength={1}
                    d="M 192 86 C 204 100, 220 104, 232 96"
                    stroke="url(#stem-grad-front)"
                    strokeWidth="1.55"
                    strokeLinecap="round"
                    strokeDasharray="1"
                    strokeDashoffset="1"
                  />

                  {/* Front Sage Filler Leaves */}
                  <g transform="translate(66, 88) rotate(-135)">
                    <g
                      ref={(el) => {
                        leafTouchRefs.current[3] = el;
                      }}
                      style={{ transformOrigin: "0px 0px", willChange: "transform" }}
                    >
                      <g
                        ref={(el) => {
                          leafRefs.current[3] = el;
                        }}
                        style={{ transformOrigin: "0px 0px", transform: "scale(0)", opacity: 0 }}
                      >
                        <path d="M0 0 C 3.5 -8.5, 12 -9.5, 13 -1 C 8.5 2.5, 3.5 2, 0 0 Z" fill="url(#leaf-grad-front)" />
                        <path d="M1 0 C 5 -3.5, 9 -3.5, 12 -1" stroke="rgba(255,252,240,0.32)" strokeWidth="0.45" fill="none" />
                      </g>
                    </g>
                  </g>
                  <g transform="translate(212, 98) rotate(38)">
                    <g
                      ref={(el) => {
                        leafTouchRefs.current[4] = el;
                      }}
                      style={{ transformOrigin: "0px 0px", willChange: "transform" }}
                    >
                      <g
                        ref={(el) => {
                          leafRefs.current[4] = el;
                        }}
                        style={{ transformOrigin: "0px 0px", transform: "scale(0)", opacity: 0 }}
                      >
                        <path d="M0 0 C 3 -7.5, 10 -8.5, 12 -1 C 7.5 2, 3 2, 0 0 Z" fill="#719271" />
                        <path d="M1 0 C 4.5 -3, 8 -3, 11 -1" stroke="rgba(255,252,240,0.3)" strokeWidth="0.4" fill="none" />
                      </g>
                    </g>
                  </g>
                  <g transform="translate(260, 66) rotate(-18)">
                    <g
                      ref={(el) => {
                        leafTouchRefs.current[5] = el;
                      }}
                      style={{ transformOrigin: "0px 0px", willChange: "transform" }}
                    >
                      <g
                        ref={(el) => {
                          leafRefs.current[5] = el;
                        }}
                        style={{ transformOrigin: "0px 0px", transform: "scale(0)", opacity: 0 }}
                      >
                        <path d="M0 0 C 4.5 -10, 14 -10, 16 -2 C 10 3.5, 4 2.5, 0 0 Z" fill="url(#leaf-grad-front)" />
                        <path d="M1 0 C 6 -4, 10 -4, 14 -1.5" stroke="rgba(255,252,240,0.32)" strokeWidth="0.45" fill="none" />
                      </g>
                    </g>
                  </g>

                  {/* 3 Delicate White Daisies Blooming Around "together" */}
                  <DaisyFlower
                    cx={58}
                    cy={91}
                    scale={0.72}
                    assignRef={(el) => {
                      daisyRefs.current[0] = el;
                    }}
                    assignTouchRef={(el) => {
                      daisyTouchRefs.current[0] = el;
                    }}
                  />
                  <DaisyFlower
                    cx={118}
                    cy={91}
                    scale={0.80}
                    assignRef={(el) => {
                      daisyRefs.current[1] = el;
                    }}
                    assignTouchRef={(el) => {
                      daisyTouchRefs.current[1] = el;
                    }}
                  />
                  <DaisyFlower
                    cx={232}
                    cy={96}
                    scale={0.68}
                    assignRef={(el) => {
                      daisyRefs.current[2] = el;
                    }}
                    assignTouchRef={(el) => {
                      daisyTouchRefs.current[2] = el;
                    }}
                  />

                  {/* Crowning Multi-Layer Golden Sunflower above "er" of "together" */}
                  <g transform="translate(256, 35)">
                    <g
                      ref={sunflowerTouchRef}
                      style={{
                        transformOrigin: "0px 0px",
                        willChange: "transform",
                      }}
                    >
                      {/* Outer Amber-Ochre Petal Ring with secondary touch lag */}
                    <g
                      ref={sunflowerRingLagRef}
                      style={{ transformOrigin: "0px 0px", willChange: "transform" }}
                    >
                    <g
                      ref={sunflowerOuterRef}
                      data-testid="contact-sunflower-outer"
                      style={{
                        transformOrigin: "0px 0px",
                        transform: "scale(0)",
                        opacity: 0,
                        willChange: "transform, opacity",
                      }}
                    >
                      {SUNFLOWER_OUTER.map((deg) => (
                        <g key={deg} transform={`rotate(${deg})`}>
                          <path
                            d="M0,0 C-4,-9 -3,-22 0,-25 C3,-22 4,-9 0,0 Z"
                            fill="url(#sf-outer-grad)"
                          />
                          <line
                            x1="0"
                            y1="-7"
                            x2="0"
                            y2="-21.5"
                            stroke="rgba(165,92,16,0.22)"
                            strokeWidth="0.4"
                          />
                        </g>
                      ))}
                    </g>
                    </g>

                    {/* Inner Bright Saffron Petal Ring */}
                    <g
                      ref={sunflowerInnerRef}
                      data-testid="contact-sunflower-inner"
                      style={{
                        transformOrigin: "0px 0px",
                        transform: "scale(0)",
                        opacity: 0,
                        willChange: "transform, opacity",
                      }}
                    >
                      {SUNFLOWER_INNER.map((deg) => (
                        <g key={deg} transform={`rotate(${deg})`}>
                          <path
                            d="M0,0 C-3.2,-7 -2.4,-17.5 0,-20 C2.4,-17.5 3.2,-7 0,0 Z"
                            fill="url(#sf-inner-grad)"
                          />
                          <line
                            x1="0"
                            y1="-6"
                            x2="0"
                            y2="-17"
                            stroke="rgba(165,92,16,0.18)"
                            strokeWidth="0.35"
                          />
                        </g>
                      ))}
                    </g>

                    {/* Espresso Seed Center Disk with Organic Fibonacci Seed Dots */}
                    <g
                      ref={sunflowerCenterRef}
                      style={{
                        transformOrigin: "0px 0px",
                        transform: "scale(0)",
                        willChange: "transform",
                      }}
                    >
                      <circle
                        cx="0"
                        cy="0"
                        r="8.2"
                        fill="url(#sf-disk-grad)"
                        stroke="#8F5C24"
                        strokeWidth="1.15"
                      />
                      {Array.from({ length: 10 }, (_, idx) => {
                        const a = (idx * 36 * Math.PI) / 180;
                        const rad = idx % 2 === 0 ? 4.8 : 2.9;
                        return (
                          <circle
                            key={idx}
                            cx={(Math.cos(a) * rad).toFixed(2)}
                            cy={(Math.sin(a) * rad).toFixed(2)}
                            r="0.72"
                            fill={idx % 2 === 0 ? "#6E4627" : "#8C5C32"}
                            opacity="0.85"
                          />
                        );
                      })}
                    </g>
                    </g>
                  </g>
                </g>
              </svg>
            </span>
          </h2>

          {/* Tier 2: Direct Email + Icon-Only Copy & Mail Controls */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onCopyEmail}
              aria-label={`Copy email ${publicResume.email}`}
              className="cursor-pointer border-b border-[var(--ink-muted)]/40 pb-0.5 font-light tracking-[-0.02em] text-[var(--ink-primary)] hover:border-[var(--accent-brand)] hover:text-[var(--accent-ink)]"
              style={{ fontSize: "clamp(1.3rem, 2.7vw, 2rem)" }}
            >
              {publicResume.email}
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onCopyEmail}
                data-testid="contact-copy-email"
                aria-label={copied ? "Email copied" : "Copy email address"}
                aria-live="polite"
                title={copied ? "Copied!" : "Copy email"}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[6px] border border-[var(--border-hairline)] bg-[var(--surface-chrome)] text-[var(--ink-secondary)] hover:border-[var(--accent-brand)] hover:text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-brand)]"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-[var(--accent-ink)]" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
                <span className="sr-only">{copied ? "Copied" : "Copy email"}</span>
              </button>

              <a
                href={`mailto:${publicResume.email}`}
                data-testid="contact-mailto"
                aria-label="Send email"
                title="Open in mail app"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[6px] border border-[var(--border-hairline)] bg-[var(--surface-chrome)] text-[var(--ink-secondary)] hover:border-[var(--accent-brand)] hover:text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-brand)]"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Tier 3: Full-Label Resume Download CTA */}
          <div className="mt-9 flex justify-center">
            <a
              href={publicResume.pdfPath}
              download
              data-testid="contact-resume-cta"
              className="group inline-flex cursor-pointer items-center gap-2.5 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--surface-chrome)] px-6 py-3 text-[13px] font-medium text-[var(--ink-primary)] shadow-[var(--shadow-contact)] transition-all hover:border-[var(--accent-brand)] hover:text-[var(--accent-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-wall)]"
            >
              <FileDown className="h-4 w-4 text-[var(--accent-brand)]" strokeWidth={1.8} aria-hidden="true" />
              <span>Download Resume</span>
              <span className="font-mono-archival text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                PDF
              </span>
            </a>
          </div>

          {/* Tier 4: Quiet Secondary Social Links & Studio Exit */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 px-4 text-xs text-[var(--ink-muted)]">
            {publicResume.links.map((link, idx) => (
              <span key={link.href} className="inline-flex items-center gap-2.5 whitespace-nowrap">
                {idx > 0 && <span aria-hidden="true">·</span>}
                <a
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[var(--ink-primary)]"
                >
                  {link.label}
                </a>
              </span>
            ))}
          </div>

          <div className="mt-14 hidden pt-2 md:block">
            <button
              type="button"
              onClick={onEnterBeyond}
              className="group inline-flex cursor-pointer items-center gap-2.5 font-mono-archival text-xs uppercase tracking-[0.12em] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              <kbd className="inline-flex h-6 items-center rounded-[5px] border border-[var(--ink-muted)]/35 px-1.5 font-mono-archival text-[10px] font-medium text-[var(--ink-primary)] group-hover:border-[var(--accent-brand)] group-hover:text-[var(--accent-ink)]">
                Esc
              </kbd>
              <span>Step Outside to Studio</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
