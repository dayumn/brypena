"use client";

import { useEffect, useRef } from "react";
import { AboutStage } from "./AboutStage";
import { useStudioTheme } from "./StudioThemeProvider";

function hashCell(col: number, row: number): number {
  let n = col * 374761393 + row * 668265263;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967296;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Renders a velvety, full-viewport micro-mosaic dissolve sweep from bottom to top.
 * Every cell transitions smoothly along an organic multi-wave contour with subtle
 * intermediate ash/warm-sand and terracotta embers — eliminating hard straight-line edges.
 */
function drawPixelDissolveBand(
  canvas: HTMLCanvasElement,
  progress: number,
  isDarkReality: boolean
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  if (progress <= 0.005 || progress >= 0.995) return;

  const cell = Math.max(12, Math.min(18, Math.round(Math.min(w, h) / 56)));
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);

  const oldBg = isDarkReality ? "#F6F3EC" : "#0E0D0C";
  const midDark = isDarkReality ? "#DDD6CB" : "#221F1D";
  const midWarm = isDarkReality ? "#877E73" : "#5F574E";
  const accentPx = isDarkReality ? "#C26D3A" : "#B86432";

  const bandWidth = 0.4;
  // Sweep moves smoothly past 1 + bandWidth so the top edge clears to 0% opacity cleanly
  const sweep = progress * (1 + bandWidth * 1.15) - 0.04;

  for (let c = 0; c < cols; c++) {
    const waveOffset =
      Math.sin(c * 0.14 + progress * 2.2) * 0.065 +
      Math.sin(c * 0.31 + 1.4) * 0.032 +
      Math.cos(c * 0.065) * 0.038;

    for (let r = 0; r < rows; r++) {
      const normalizedFromBottom = (rows - 1 - r) / Math.max(1, rows - 1);
      const jitter = hashCell(c, r);
      const cellThreshold = normalizedFromBottom + waveOffset + (jitter - 0.5) * 0.24;

      const local = (sweep - cellThreshold) / bandWidth;
      if (local <= 0 || local >= 1) continue;

      // Smooth eased dissolve envelope per micro-tile
      const alpha = 1 - smoothstep(0.18, 0.98, local);
      if (alpha <= 0.015) continue;

      const shrink = 1 - smoothstep(0.28, 1, local) * 0.38;
      const tileSize = (cell + 0.6) * shrink;
      const inset = (cell - tileSize) * 0.5;
      const x = c * cell + inset;
      const y = r * cell + inset;

      if (local < 0.26) {
        ctx.fillStyle = jitter > 0.72 ? midDark : oldBg;
      } else if (local < 0.62) {
        if (jitter < 0.11) {
          ctx.fillStyle = accentPx;
        } else if (jitter < 0.48) {
          ctx.fillStyle = midWarm;
        } else {
          ctx.fillStyle = midDark;
        }
      } else {
        ctx.fillStyle = jitter < 0.16 ? accentPx : midWarm;
      }

      ctx.globalAlpha = alpha;
      ctx.fillRect(x, y, tileSize, tileSize);
    }
  }
  ctx.globalAlpha = 1;
}

export function PixelToAboutReveal({
  onScrollToWork,
  onEnterBeyond,
  onRevealChange,
  initialHidden = false,
}: {
  onScrollToWork: () => void;
  onEnterBeyond: () => void;
  onRevealChange?: (revealed: boolean) => void;
  initialHidden?: boolean;
}) {
  const { theme } = useStudioTheme();
  const isDark = theme === "darkroom";

  const runwayRef = useRef<HTMLDivElement>(null);
  const oldLayerRef = useRef<HTMLDivElement>(null);
  const heroCopyRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(initialHidden ? 1 : 0);
  const lastRevealedRef = useRef<boolean | null>(null);

  useEffect(() => {
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const emitReveal = (revealed: boolean) => {
      if (lastRevealedRef.current !== revealed) {
        lastRevealedRef.current = revealed;
        onRevealChange?.(revealed);
      }
    };

    const hideCurtain = () => {
      if (oldLayerRef.current) {
        oldLayerRef.current.style.opacity = "0";
        oldLayerRef.current.style.pointerEvents = "none";
        oldLayerRef.current.style.maskImage = "linear-gradient(to bottom, transparent 0%, transparent 100%)";
        oldLayerRef.current.style.webkitMaskImage = "linear-gradient(to bottom, transparent 0%, transparent 100%)";
      }
      if (canvasRef.current) {
        canvasRef.current.style.opacity = "0";
        const ctx = canvasRef.current.getContext("2d");
        ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    };

    const resizeCanvas = () => {
      const c = canvasRef.current;
      if (!c) return;
      c.width = window.innerWidth;
      c.height = window.innerHeight;
      if (initialHidden || mqReduced.matches) {
        hideCurtain();
      } else {
        drawPixelDissolveBand(c, progressRef.current, isDark);
      }
    };

    const sync = () => {
      if (initialHidden || mqReduced.matches) {
        hideCurtain();
        emitReveal(true);
        return;
      }
      const runway = runwayRef.current;
      const oldLayer = oldLayerRef.current;
      const canvas = canvasRef.current;
      if (!runway || !oldLayer || !canvas) return;

      const rect = runway.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const raw = Math.max(0, Math.min(1, -rect.top / scrollable));
      const linearP = Math.max(0, Math.min(1, (raw - 0.04) / 0.84));
      const p = smoothstep(0, 1, linearP);
      progressRef.current = p;

      // Soft feathered mask overlaps seamlessly behind the mosaic dissolve canvas
      if (p <= 0.005) {
        oldLayer.style.maskImage = "none";
        oldLayer.style.webkitMaskImage = "none";
      } else {
        const fadeEdgePct = (1 - p) * 104;
        const solidStopPct = Math.max(-18, fadeEdgePct - 24).toFixed(2);
        const fadeStopPct = Math.min(108, fadeEdgePct + 10).toFixed(2);
        const mask = `linear-gradient(to bottom, #000 ${solidStopPct}%, transparent ${fadeStopPct}%)`;
        oldLayer.style.maskImage = mask;
        oldLayer.style.webkitMaskImage = mask;
      }

      if (heroCopyRef.current) {
        heroCopyRef.current.style.transform = `translate3d(0, ${(-p * 18).toFixed(1)}px, 0)`;
        heroCopyRef.current.style.opacity = String(Math.max(0, 1 - smoothstep(0.32, 0.78, p)));
      }

      oldLayer.style.pointerEvents = p >= 0.8 ? "none" : "auto";
      oldLayer.style.opacity = p >= 0.94 ? "0" : "1";

      canvas.style.opacity = p >= 0.995 ? "0" : "1";
      drawPixelDissolveBand(canvas, p, isDark);

      emitReveal(p >= 0.56);
    };

    resizeCanvas();
    const initRaf = requestAnimationFrame(sync);

    if (initialHidden) {
      return () => {
        cancelAnimationFrame(initRaf);
      };
    }

    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", resizeCanvas);
    mqReduced.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(initRaf);
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", resizeCanvas);
      mqReduced.removeEventListener("change", sync);
    };
  }, [initialHidden, isDark, onRevealChange]);

  return (
    <section
      ref={runwayRef}
      aria-label="Design philosophy and studio introduction"
      className={initialHidden ? "relative min-h-dvh w-full" : "relative h-[195vh] w-full"}
    >
      <div
        className={
          initialHidden
            ? "relative min-h-dvh w-full"
            : "sticky top-0 h-dvh w-full overflow-hidden"
        }
      >
        {/* Bottom Reality Layer */}
        <AboutStage onScrollToWork={onScrollToWork} onEnterBeyond={onEnterBeyond} />

        {/* Top Terminal Screen Dissolved by Pixel Wave (Dark CRT in Daylight, Luminous White when Lit) */}
        <div
          ref={oldLayerRef}
          data-testid="old-screen-hero"
          aria-hidden={initialHidden ? "true" : undefined}
          className={`absolute inset-0 z-30 ${isDark ? "bg-[#F6F3EC]" : "bg-[#0E0D0C]"}`}
          style={{
            backgroundImage: isDark
              ? "repeating-linear-gradient(0deg, rgba(23,22,20,0.025) 0px, rgba(23,22,20,0.025) 1px, transparent 1px, transparent 4px)"
              : "repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 4px)",
            opacity: initialHidden ? 0 : 1,
            pointerEvents: initialHidden ? "none" : "auto",
          }}
        >
          <div className="flex h-full w-full items-center justify-center px-6 sm:px-12">
            <div ref={heroCopyRef} className="text-center will-change-transform">
              <h2
                className={`font-mono-archival mx-auto max-w-5xl font-medium uppercase tracking-[-0.035em] ${
                  isDark ? "text-[#171614]" : "text-[#F2ECE2]"
                }`}
                style={{
                  fontSize: "clamp(1.25rem, 3.1vw, 2.75rem)",
                  lineHeight: 1.24,
                  textShadow: isDark
                    ? "0 0 24px rgba(255, 255, 255, 0.45)"
                    : "0 0 18px rgba(242, 236, 226, 0.14)",
                }}
              >
                <span className="block">GOOD DESIGN SOLVES PROBLEMS.</span>
                <span className="block">GREAT DESIGN MOVES HEARTS.</span>
                <span
                  className={`mt-1 block ${isDark ? "text-[#9E5225]" : "text-[#E59C68]"}`}
                  style={{
                    textShadow: isDark
                      ? "0 0 20px rgba(158, 82, 37, 0.22)"
                      : "0 0 22px rgba(229, 156, 104, 0.35)",
                  }}
                >
                  I DO BOTH.
                </span>
              </h2>
            </div>
          </div>
        </div>

        {/* Full-Viewport Eased Pixel Mosaic Dissolve Layer */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-40 h-full w-full"
          style={{ opacity: initialHidden ? 0 : 1 }}
        />
      </div>
    </section>
  );
}
