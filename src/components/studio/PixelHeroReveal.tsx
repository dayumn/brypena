"use client";

import { useEffect, useRef } from "react";
import { useStudioTheme } from "./StudioThemeProvider";

function hashCol(col: number, row: number): number {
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

  const cell = Math.max(22, Math.round(Math.min(w, h) / 28));
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  const frontierRow = (1 - progress) * rows;

  const oldBg = "#0E0D0C";
  const midDark = "#262320";
  const midWarm = "#6B6359";
  const realityBg = isDarkReality ? "#11100F" : "#F3EFE8";
  const accentPx = isDarkReality ? "#D98852" : "#9E5225";

  for (let c = 0; c < cols; c++) {
    const wave =
      Math.sin(c * 0.42 + progress * 4.5) * 1.15 +
      (hashCol(c, 7) - 0.5) * 2.2;
    const colEdge = frontierRow + wave;

    for (let r = 0; r < rows; r++) {
      const dist = r - colEdge;
      if (dist < -3.2 || dist > 3.2) continue;

      const jitter = hashCol(c, r);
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

function HeroTypography({
  variant,
}: {
  variant: "old" | "reality";
}) {
  const isOld = variant === "old";

  return (
    <div className="relative mx-auto flex h-full w-full max-w-6xl flex-col justify-between px-6 pb-12 pt-24 sm:px-12 sm:pt-28">
      <div
        className={`flex flex-wrap items-center justify-between gap-4 font-mono-archival text-[10px] uppercase tracking-[0.14em] sm:text-[11px] ${
          isOld ? "text-[#9A9185]" : "text-[var(--ink-muted)]"
        }`}
      >
        <span>LOS BAÑOS · PH</span>
        <span>SYSTEMS · INTERFACES · AI</span>
        <span>BS CS &apos;27</span>
      </div>

      <div className="my-auto text-center">
        <h1
          className={`mx-auto max-w-5xl tracking-[-0.035em] ${
            isOld
              ? "font-mono-archival font-medium uppercase text-[#F2ECE2]"
              : "font-normal text-[var(--ink-primary)]"
          }`}
          style={{
            fontSize: isOld
              ? "clamp(1.25rem, 3.1vw, 2.75rem)"
              : "clamp(2rem, 4.3vw, 4rem)",
            lineHeight: isOld ? 1.24 : 1.08,
            textShadow: isOld ? "0 0 18px rgba(242, 236, 226, 0.14)" : undefined,
          }}
        >
          <span className="block">Good design solves problems.</span>
          <span className="block">Great design moves hearts.</span>
          <span
            className={`mt-1 block ${
              isOld ? "text-[#E59C68]" : "text-[var(--accent-ink)]"
            }`}
            style={{
              textShadow: isOld ? "0 0 22px rgba(229, 156, 104, 0.35)" : undefined,
            }}
          >
            I do both.
          </span>
        </h1>
      </div>

      <div
        className={`flex items-center justify-between font-mono-archival text-[10px] uppercase tracking-[0.14em] sm:text-[11px] ${
          isOld ? "text-[#7A7268]" : "text-[var(--ink-muted)]"
        }`}
      >
        <span>Scroll to dissolve ↓</span>
        <span>Software · HCI · Applied AI</span>
      </div>
    </div>
  );
}

export function PixelHeroReveal({
  onScrollToWork,
  onEnterBeyond,
}: {
  onScrollToWork: () => void;
  onEnterBeyond: () => void;
}) {
  const { theme } = useStudioTheme();
  const isDark = theme === "darkroom";

  const runwayRef = useRef<HTMLDivElement>(null);
  const oldLayerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(0);

  useEffect(() => {
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const resizeCanvas = () => {
      const c = canvasRef.current;
      if (!c) return;
      c.width = window.innerWidth;
      c.height = window.innerHeight;
      drawPixelDissolveBand(c, progressRef.current, isDark);
    };

    const sync = () => {
      if (mqReduced.matches) {
        if (oldLayerRef.current) oldLayerRef.current.style.opacity = "0";
        if (canvasRef.current) canvasRef.current.style.opacity = "0";
        return;
      }
      const runway = runwayRef.current;
      const oldLayer = oldLayerRef.current;
      const canvas = canvasRef.current;
      if (!runway || !oldLayer || !canvas) return;

      const rect = runway.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const raw = Math.max(0, Math.min(1, -rect.top / scrollable));
      const p = Math.max(0, Math.min(1, (raw - 0.08) / 0.78));
      progressRef.current = p;

      const clipBottomPct = (p * 100).toFixed(2);
      oldLayer.style.clipPath = `inset(0% 0% ${clipBottomPct}% 0%)`;
      oldLayer.style.opacity = p >= 0.99 ? "0" : "1";

      drawPixelDissolveBand(canvas, p, isDark);
    };

    resizeCanvas();
    sync();

    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", resizeCanvas);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [isDark]);

  return (
    <section
      ref={runwayRef}
      aria-label="Design philosophy introduction"
      className="relative h-[185vh] w-full"
    >
      <div className="sticky top-0 h-dvh w-full overflow-hidden">
        {/* Bottom Reality Layer */}
        <div className="studio-grid-bg relative flex h-full w-full flex-col justify-between bg-[var(--bg-wall)]">
          <HeroTypography variant="reality" />
          <div className="pointer-events-auto absolute bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-3">
            <button
              type="button"
              onClick={onScrollToWork}
              data-cursor="SELECTED WORK"
              className="rounded-full bg-[#9E5225] px-4 py-1.5 font-mono-archival text-[10px] uppercase tracking-[0.12em] text-[#FAF8F4] transition hover:opacity-90 [[data-theme='darkroom']_&]:bg-[#D98852] [[data-theme='darkroom']_&]:text-[#171614]"
            >
              Work ↓
            </button>
            <button
              type="button"
              onClick={onEnterBeyond}
              data-cursor="STEP OUTSIDE"
              className="rounded-full border border-[var(--border-hairline)] bg-[var(--surface-popover)] px-4 py-1.5 font-mono-archival text-[10px] uppercase tracking-[0.12em] text-[var(--ink-secondary)] backdrop-blur-sm transition hover:border-[var(--accent-brand)] hover:text-[var(--ink-primary)]"
            >
              Life Beyond the Screen ↗
            </button>
          </div>
        </div>

        {/* Top Dark Retro Old-Screen Layer Swept Upward by Pixel Dissolve */}
        <div
          ref={oldLayerRef}
          data-testid="old-screen-hero"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#0E0D0C]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 4px)",
          }}
        >
          <HeroTypography variant="old" />
        </div>

        {/* Jagged Pixel-Block Dissolve Curtain */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      </div>
    </section>
  );
}
