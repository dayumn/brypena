"use client";

import { useEffect, useRef } from "react";
import { AboutStage } from "./AboutStage";
import { useStudioTheme } from "./StudioThemeProvider";

function hashCell(col: number, row: number): number {
  let n = col * 374761393 + row * 668265263;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967296;
}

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

  if (progress <= 0.01 || progress >= 0.99) return;

  const cell = Math.max(24, Math.min(36, Math.round(Math.min(w, h) / 26)));
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  const frontierRow = (1 - progress) * rows;

  // Lit mode (darkroom) starts from a luminous warm-white screen (#F6F3EC) and dissolves into #11100F;
  // Daylight starts from dark CRT (#0E0D0C) and dissolves into #F3EFE8.
  const oldBg = isDarkReality ? "#F6F3EC" : "#0E0D0C";
  const midDark = isDarkReality ? "#D8D1C6" : "#262320";
  const midWarm = isDarkReality ? "#7A7268" : "#6B6359";
  const realityBg = isDarkReality ? "#11100F" : "#F3EFE8";
  const accentPx = isDarkReality ? "#C26D3A" : "#9E5225";

  for (let c = 0; c < cols; c++) {
    const wave =
      Math.sin(c * 0.42 + progress * 4.5) * 1.15 +
      (hashCell(c, 7) - 0.5) * 2.2;
    const colEdge = frontierRow + wave;

    for (let r = 0; r < rows; r++) {
      const dist = r - colEdge;
      if (dist < -3.2 || dist > 3.2) continue;

      const jitter = hashCell(c, r);
      const x = c * cell;
      const y = r * cell;

      if (dist < -1.1) {
        if (jitter > 0.35) {
          ctx.fillStyle = jitter > 0.78 ? midDark : oldBg;
          ctx.fillRect(x, y, cell + 0.5, cell + 0.5);
        }
      } else if (dist < 0.4) {
        if (jitter > 0.78) {
          ctx.fillStyle = realityBg;
        } else if (jitter > 0.55) {
          ctx.fillStyle = midWarm;
        } else if (jitter > 0.12) {
          ctx.fillStyle = midDark;
        } else {
          ctx.fillStyle = accentPx;
        }
        ctx.fillRect(x, y, cell + 0.5, cell + 0.5);
      } else {
        if (jitter > 0.48) {
          ctx.fillStyle = jitter > 0.88 ? midWarm : realityBg;
          ctx.fillRect(x, y, cell + 0.5, cell + 0.5);
        }
      }
    }
  }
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
        oldLayerRef.current.style.clipPath = "inset(0% 0% 100% 0%)";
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
      const p = Math.max(0, Math.min(1, (raw - 0.06) / 0.78));
      progressRef.current = p;

      const clipBottomPct = (p * 100).toFixed(2);
      oldLayer.style.clipPath = `inset(0% 0% ${clipBottomPct}% 0%)`;
      oldLayer.style.pointerEvents = p >= 0.86 ? "none" : "auto";
      oldLayer.style.opacity = p >= 0.96 ? "0" : "1";

      canvas.style.opacity = p >= 0.99 ? "0" : "1";
      drawPixelDissolveBand(canvas, p, isDark);

      emitReveal(p >= 0.58);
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
      className={initialHidden ? "relative min-h-dvh w-full" : "relative h-[185vh] w-full"}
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
            clipPath: initialHidden ? "inset(0% 0% 100% 0%)" : undefined,
          }}
        >
          <div className="flex h-full w-full items-center justify-center px-6 sm:px-12">
            <div className="text-center">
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

        {/* Jagged Pixel-Block Dissolve Curtain */}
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
