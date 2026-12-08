"use client";

import { useEffect, useRef, useState } from "react";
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

interface MosaicGridCache {
  w: number;
  h: number;
  cell: number;
  cols: number;
  rows: number;
  jitter: Float32Array;
  baseWave: Float32Array;
}

function buildMosaicGridCache(w: number, h: number): MosaicGridCache {
  const cell = Math.max(22, Math.min(30, Math.round(Math.min(w, h) / 34)));
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  const jitter = new Float32Array(cols * rows);
  const baseWave = new Float32Array(cols);

  for (let c = 0; c < cols; c++) {
    baseWave[c] =
      Math.sin(c * 0.24 + 1.4) * 0.036 + Math.cos(c * 0.09) * 0.04;
    for (let r = 0; r < rows; r++) {
      jitter[c * rows + r] = hashCell(c, r);
    }
  }
  return { w, h, cell, cols, rows, jitter, baseWave };
}

const QUANT_ALPHAS = [0.22, 0.5, 0.78, 1.0] as const;

function drawPixelDissolveBand(
  canvas: HTMLCanvasElement,
  grid: MosaicGridCache | null,
  progress: number,
  isDarkReality: boolean
) {
  const ctx = canvas.getContext("2d");
  if (!ctx || !grid) return;

  const { w, h, cell, cols, rows, jitter, baseWave } = grid;
  ctx.clearRect(0, 0, w, h);

  if (progress <= 0.005 || progress >= 0.995) return;

  const colors = isDarkReality
    ? ["#CFC1A7", "#BCAE96", "#877A66", "#93471E"]
    : ["#0E0D0C", "#221F1D", "#5F574E", "#B86432"];

  const buckets: number[][] = Array.from({ length: 16 }, () => []);
  const solidStrips: number[] = [];

  const bandWidth = 0.4;
  const sweep = progress * (1 + bandWidth * 1.15) - 0.04;
  const invRowsMinusOne = 1 / Math.max(1, rows - 1);
  const waveTime = progress * 2.2;

  for (let c = 0; c < cols; c++) {
    const waveOffset = Math.sin(c * 0.18 + waveTime) * 0.062 + baseWave[c];
    const colBase = c * rows;
    let solidRunStart = -1;

    for (let r = 0; r < rows; r++) {
      const normalizedFromBottom = (rows - 1 - r) * invRowsMinusOne;
      const jit = jitter[colBase + r];
      const cellThreshold = normalizedFromBottom + waveOffset + (jit - 0.5) * 0.24;

      const local = (sweep - cellThreshold) / bandWidth;
      if (local <= 0) {
        if (solidRunStart === -1) solidRunStart = r;
        continue;
      }

      if (solidRunStart !== -1) {
        solidStrips.push(
          c * cell,
          solidRunStart * cell,
          cell + 0.75,
          (r - solidRunStart) * cell + 0.75
        );
        solidRunStart = -1;
      }

      if (local >= 1) continue;

      const alpha = 1 - smoothstep(0.18, 0.98, local);
      if (alpha <= 0.06) continue;

      // Keep leading mosaic tiles welded flush to the solid upper curtain
      const isWeldedEdge = local < 0.16;
      const shrink = isWeldedEdge ? 1 : 1 - smoothstep(0.28, 1, local) * 0.38;
      const tileSize = (cell + 0.75) * shrink;
      const inset = (cell - tileSize) * 0.5;
      const x = c * cell + inset;
      const y = r * cell + inset;

      let colorIdx = 1;
      if (local < 0.26) {
        colorIdx = jit > 0.72 ? 1 : 0;
      } else if (local < 0.62) {
        colorIdx = jit < 0.11 ? 3 : jit < 0.48 ? 2 : 1;
      } else {
        colorIdx = jit < 0.16 ? 3 : 2;
      }

      const alphaIdx = isWeldedEdge
        ? 3
        : alpha < 0.36
          ? 0
          : alpha < 0.64
            ? 1
            : alpha < 0.88
              ? 2
              : 3;
      buckets[colorIdx * 4 + alphaIdx].push(x, y, tileSize);
    }

    if (solidRunStart !== -1) {
      solidStrips.push(
        c * cell,
        solidRunStart * cell,
        cell + 0.75,
        (rows - solidRunStart) * cell + 0.75
      );
    }
  }

  // Paint solid contiguous curtain above the jagged pixel frontier first
  if (solidStrips.length > 0) {
    ctx.globalAlpha = 1;
    ctx.fillStyle = colors[0];
    for (let i = 0; i < solidStrips.length; i += 4) {
      ctx.fillRect(
        solidStrips[i],
        solidStrips[i + 1],
        solidStrips[i + 2],
        solidStrips[i + 3]
      );
    }

    // Subtle horizontal CRT raster scanlines confined strictly inside solid curtain strips
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < solidStrips.length; i += 4) {
      ctx.rect(
        solidStrips[i],
        solidStrips[i + 1],
        solidStrips[i + 2],
        solidStrips[i + 3]
      );
    }
    ctx.clip();
    ctx.fillStyle = isDarkReality
      ? "rgba(29, 25, 21, 0.028)"
      : "rgba(255, 255, 255, 0.03)";
    for (let y = 0; y < h; y += 4) {
      ctx.fillRect(0, y, w, 1);
    }
    ctx.restore();
  }

  for (let cIdx = 0; cIdx < 4; cIdx++) {
    ctx.fillStyle = colors[cIdx];
    for (let aIdx = 0; aIdx < 4; aIdx++) {
      const coords = buckets[cIdx * 4 + aIdx];
      if (coords.length === 0) continue;
      ctx.globalAlpha = QUANT_ALPHAS[aIdx];
      for (let i = 0; i < coords.length; i += 3) {
        ctx.fillRect(coords[i], coords[i + 1], coords[i + 2], coords[i + 2]);
      }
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
  onScrollToWork?: () => void;
  onEnterBeyond?: () => void;
  onRevealChange?: (revealed: boolean) => void;
  initialHidden?: boolean;
}) {
  const { theme } = useStudioTheme();
  const isDark = theme === "darkroom";

  const [aboutStageRevealed, setAboutStageRevealed] = useState(initialHidden);
  const runwayRef = useRef<HTMLDivElement>(null);
  const oldLayerRef = useRef<HTMLDivElement>(null);
  const heroCopyRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gridCacheRef = useRef<MosaicGridCache | null>(null);
  const dissolvePRef = useRef(initialHidden ? 1 : 0);
  const lastDrawnPRef = useRef<number | null>(null);
  const lastRevealedRef = useRef<boolean | null>(null);
  const boundsRef = useRef({ top: 0, scrollable: 1 });

  useEffect(() => {
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const emitReveal = (revealed: boolean) => {
      if (lastRevealedRef.current !== revealed) {
        lastRevealedRef.current = revealed;
        setAboutStageRevealed(revealed);
        onRevealChange?.(revealed);
      }
    };

    const hideCurtain = () => {
      if (oldLayerRef.current) {
        oldLayerRef.current.style.opacity = "0";
        oldLayerRef.current.style.pointerEvents = "none";
      }
      if (canvasRef.current) {
        canvasRef.current.style.opacity = "0";
        const ctx = canvasRef.current.getContext("2d");
        ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
      lastDrawnPRef.current = 1;
    };

    const measureBounds = () => {
      const runway = runwayRef.current;
      if (!runway) return;
      const rect = runway.getBoundingClientRect();
      boundsRef.current = {
        top: rect.top + window.scrollY,
        scrollable: Math.max(1, rect.height - window.innerHeight),
      };
    };

    const resizeCanvas = () => {
      const c = canvasRef.current;
      if (!c) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      c.width = w;
      c.height = h;
      gridCacheRef.current = buildMosaicGridCache(w, h);
      measureBounds();
      lastDrawnPRef.current = null;

      if (initialHidden || mqReduced.matches) {
        hideCurtain();
      } else {
        drawPixelDissolveBand(c, gridCacheRef.current, dissolvePRef.current, isDark);
      }
    };

    const syncNow = () => {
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

      // CRT Pixel Dissolve sweeps cleanly across the About Desktop OS stage
      const linearP = Math.max(0, Math.min(1, (raw - 0.04) / 0.84));
      const p = smoothstep(0, 1, linearP);
      dissolvePRef.current = p;

      emitReveal(p >= 0.45);

      const prevP = lastDrawnPRef.current;
      if (prevP !== null) {
        if ((p <= 0.002 && prevP <= 0.002) || (p >= 0.998 && prevP >= 0.998)) {
          return;
        }
        if (Math.abs(p - prevP) < 0.004 && p > 0.002 && p < 0.998) {
          return;
        }
      }
      lastDrawnPRef.current = p;

      if (p <= 0.005) {
        oldLayer.style.backgroundColor = "";
        oldLayer.style.backgroundImage = "";
      } else {
        oldLayer.style.backgroundColor = "transparent";
        oldLayer.style.backgroundImage = "none";
      }

      if (heroCopyRef.current) {
        heroCopyRef.current.style.transform = `translate3d(0, ${(-p * 18).toFixed(1)}px, 0)`;
        heroCopyRef.current.style.opacity = String(Math.max(0, 1 - smoothstep(0.32, 0.78, p)));
      }

      oldLayer.style.pointerEvents = p >= 0.8 ? "none" : "auto";
      oldLayer.style.opacity = p >= 0.94 ? "0" : "1";

      canvas.style.opacity = p <= 0.005 || p >= 0.995 ? "0" : "1";
      drawPixelDissolveBand(canvas, gridCacheRef.current, p, isDark);
    };

    let rafId: number | null = null;
    const scheduleSync = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        syncNow();
      });
    };

    resizeCanvas();
    const initRaf = requestAnimationFrame(syncNow);

    if (initialHidden) {
      return () => {
        cancelAnimationFrame(initRaf);
      };
    }

    const ro =
      typeof ResizeObserver !== "undefined" && runwayRef.current?.parentElement?.parentElement
        ? new ResizeObserver(() => {
            measureBounds();
            scheduleSync();
          })
        : null;
    if (ro && runwayRef.current?.parentElement?.parentElement) {
      ro.observe(runwayRef.current.parentElement.parentElement);
    }

    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", resizeCanvas);
    mqReduced.addEventListener("change", scheduleSync);
    return () => {
      cancelAnimationFrame(initRaf);
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", resizeCanvas);
      mqReduced.removeEventListener("change", scheduleSync);
    };
  }, [initialHidden, isDark, onRevealChange]);

  return (
    <section
      ref={runwayRef}
      aria-label="Design philosophy and Desktop OS studio introduction"
      className={initialHidden ? "relative min-h-dvh w-full" : "relative h-[195vh] w-full"}
    >
      <div
        className={
          initialHidden
            ? "relative min-h-dvh w-full"
            : "sticky top-0 h-lvh min-h-dvh w-full overflow-clip"
        }
      >
        {/* Bottom Reality Layer: Poetic Desktop OS Stage */}
        <AboutStage
          revealed={aboutStageRevealed}
          onScrollToWork={onScrollToWork}
          onEnterBeyond={onEnterBeyond}
        />

        {/* Top Terminal Screen Dissolved by Pixel Wave (Dark CRT in Daylight, Night Shift Parchment in Darkroom) */}
        <div
          ref={oldLayerRef}
          data-testid="old-screen-hero"
          aria-hidden={initialHidden ? "true" : undefined}
          className={`absolute inset-0 z-30 ${isDark ? "bg-[#CFC1A7]" : "bg-[#0E0D0C]"}`}
          style={{
            backgroundImage: isDark
              ? "repeating-linear-gradient(0deg, rgba(29,25,21,0.028) 0px, rgba(29,25,21,0.028) 1px, transparent 1px, transparent 4px)"
              : "repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 4px)",
            ...(initialHidden ? { opacity: 0, pointerEvents: "none" } : {}),
          }}
        >
          <div className="flex h-full w-full items-center justify-center px-6 sm:px-12">
            <div ref={heroCopyRef} className="text-center will-change-transform">
              <h2
                className={`font-mono-archival mx-auto max-w-5xl font-medium uppercase tracking-[-0.035em] ${
                  isDark ? "text-[#1D1915]" : "text-[#F2ECE2]"
                }`}
                style={{
                  fontSize: "clamp(1.6rem, 4.4vw, 4rem)",
                  lineHeight: 1.14,
                }}
              >
                <span className="block">DESIGN IS A MINDSET.</span>
                <span
                  className={`mt-1 block ${isDark ? "text-[#93471E]" : "text-[#E59C68]"}`}
                >
                  I BUILD WITH IT.
                </span>
              </h2>

              <p
                className={`mx-auto mt-6 max-w-xl text-[12px] leading-relaxed tracking-[0.02em] sm:text-[13px] ${
                  isDark ? "text-[#3B342C]" : "text-[#C7BFB1]"
                }`}
              >
                Product, software engineering, AI.
              </p>
            </div>
          </div>
        </div>

        {/* Full-Viewport Connected Pixel Curtain Canvas (sits directly behind CRT hero copy) */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[28]"
          style={{
            opacity: initialHidden ? 0 : 1,
          }}
        />
      </div>
    </section>
  );
}
