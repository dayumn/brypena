"use client";

import { useEffect, useRef, useState } from "react";
import { preloadBootAssets } from "@/lib/boot-assets";
import { acquireScrollLock } from "@/lib/scroll-lock";
import type { StudioTheme } from "./StudioThemeProvider";

export const BOOT_STORY_LINES = [
  "Building the experience for you...",
  "Setting up the desktop...",
  "Turning on the screen...",
] as const;

const BYPASS_HASHES = new Set(["#work-showcase", "#contact-stage", "#about-stage"]);

// The boot story belongs to a fresh page load, not every return to the studio.
// A module-level flag survives client-side navigation but resets on a hard load.
let bootHasRunThisRuntime = false;

function shouldBypassBoot(): boolean {
  if (typeof window === "undefined") return false;
  const reduced =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const deepHash = BYPASS_HASHES.has(window.location.hash);
  return reduced || deepHash || bootHasRunThisRuntime;
}

function getBootSurfaceTokens(theme: StudioTheme) {
  const isDark = theme === "darkroom";
  return {
    bgClass: isDark ? "bg-[#CFC1A7]" : "bg-[#0E0D0C]",
    subClass: isDark ? "text-[#5A5043]" : "text-[#ABA397]",
    trackClass: isDark ? "bg-[#1D1915]/14" : "bg-[#F2ECE2]/14",
    fillClass: isDark ? "bg-[#93471E]" : "bg-[#E59C68]",
  };
}

function getStoryLine(progress: number): string {
  if (progress >= 0.82) return BOOT_STORY_LINES[2];
  if (progress >= 0.42) return BOOT_STORY_LINES[1];
  return BOOT_STORY_LINES[0];
}

function BootStoryCopy({
  theme,
  storyLine,
  progress,
}: {
  theme: StudioTheme;
  storyLine: string;
  progress: number;
}) {
  const tokens = getBootSurfaceTokens(theme);
  const clamped = Math.max(0.06, Math.min(1, progress));

  return (
    <div className="text-center">
      <p
        aria-live="polite"
        className={`min-h-[1.25rem] font-mono-archival text-[11px] uppercase tracking-[0.18em] ${tokens.subClass}`}
      >
        {storyLine}
      </p>

      <div
        className={`mx-auto mt-4 h-[2.5px] w-36 overflow-hidden rounded-full sm:w-44 ${tokens.trackClass}`}
      >
        <div
          className={`h-full w-full origin-left rounded-full transition-transform duration-150 ease-out will-change-transform ${tokens.fillClass}`}
          style={{ transform: `scaleX(${clamped.toFixed(4)})` }}
        />
      </div>
    </div>
  );
}

/**
 * Static transition-matched boot surface rendered prior to client hydration so
 * first paint matches the active DesktopBootLoader without visual shift.
 */
export function DesktopBootShell({ theme = "daylight" }: { theme?: StudioTheme }) {
  const tokens = getBootSurfaceTokens(theme);
  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[180] flex min-h-lvh w-screen items-center justify-center px-6 text-center sm:px-12 ${tokens.bgClass}`}
    >
      <BootStoryCopy theme={theme} storyLine={BOOT_STORY_LINES[0]} progress={0.06} />
    </div>
  );
}

export interface DesktopBootLoaderProps {
  theme?: StudioTheme;
  onComplete?: () => void;
  preloadFn?: typeof preloadBootAssets;
  minDisplayMs?: number;
  maxWaitMs?: number;
}

/**
 * Narrative desktop boot loader sharing the transition screen palette and
 * typography while preloading critical fonts and Desktop OS imagery.
 */
export function DesktopBootLoader({
  theme = "daylight",
  onComplete,
  preloadFn = preloadBootAssets,
  minDisplayMs = 1150,
  maxWaitMs = 2800,
}: DesktopBootLoaderProps) {
  const [bypassed] = useState(shouldBypassBoot);
  const [phase, setPhase] = useState<"loading" | "settling" | "fading" | "done">(() =>
    bypassed ? "done" : "loading"
  );
  const [displayProgress, setDisplayProgress] = useState(0.06);

  const onCompleteRef = useRef(onComplete);
  const preloadFnRef = useRef(preloadFn);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    preloadFnRef.current = preloadFn;
  }, [preloadFn]);

  useEffect(() => {
    if (!bypassed) return;
    bootHasRunThisRuntime = true;
    onCompleteRef.current?.();
  }, [bypassed]);

  useEffect(() => {
    if (bypassed) return;

    let cancelled = false;
    const releaseLock = acquireScrollLock();
    let unlocked = false;
    const unlockOnce = () => {
      if (unlocked) return;
      unlocked = true;
      releaseLock();
    };

    const timers: number[] = [];
    const targetProgressRef = { current: 0.08 };
    let shownProgress = 0.06;
    let assetsReady = false;
    let minElapsed = false;
    let rafId: number | null = null;
    let handoffStarted = false;

    const triggerHandoff = () => {
      if (cancelled || handoffStarted || !assetsReady || !minElapsed) return;
      handoffStarted = true;
      targetProgressRef.current = 1;
      setDisplayProgress(1);
      setPhase("settling");

      const tFade = window.setTimeout(() => {
        if (cancelled) return;
        unlockOnce();
        setPhase("fading");
      }, 140);
      const tDone = window.setTimeout(() => {
        if (cancelled) return;
        bootHasRunThisRuntime = true;
        setPhase("done");
        onCompleteRef.current?.();
      }, 440);
      timers.push(tFade, tDone);
    };

    const step = () => {
      if (cancelled || handoffStarted) return;
      const target = targetProgressRef.current;
      shownProgress += (target - shownProgress) * 0.22;
      if (Math.abs(target - shownProgress) < 0.004) {
        shownProgress = target;
      }
      setDisplayProgress(shownProgress);
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);

    const minTimer = window.setTimeout(() => {
      minElapsed = true;
      triggerHandoff();
    }, minDisplayMs);
    timers.push(minTimer);

    void preloadFnRef
      .current(
        (p) => {
          targetProgressRef.current = Math.max(targetProgressRef.current, Math.min(1, 0.08 + p * 0.92));
        },
        { timeoutMs: maxWaitMs }
      )
      .then(() => {
        if (cancelled) return;
        assetsReady = true;
        targetProgressRef.current = 1;
        triggerHandoff();
      });

    return () => {
      cancelled = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      timers.forEach((id) => window.clearTimeout(id));
      unlockOnce();
    };
  }, [bypassed, maxWaitMs, minDisplayMs]);

  if (phase === "done") return null;

  const tokens = getBootSurfaceTokens(theme);
  const pct = Math.round(Math.max(0, Math.min(1, displayProgress)) * 100);
  const fadeOverlay = phase === "fading";

  return (
    <div
      data-testid="desktop-boot-loader"
      role="progressbar"
      aria-label="Setting up the studio"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className={`fixed inset-0 z-[180] flex min-h-lvh w-screen items-center justify-center px-6 text-center transition-opacity duration-300 ease-out sm:px-12 ${
        fadeOverlay ? "pointer-events-none opacity-0" : "opacity-100"
      } ${tokens.bgClass}`}
    >
      <div
        className={`transition-opacity duration-200 ease-out ${
          fadeOverlay ? "opacity-0" : "opacity-100"
        }`}
      >
        <BootStoryCopy
          theme={theme}
          storyLine={getStoryLine(displayProgress)}
          progress={displayProgress}
        />
      </div>
    </div>
  );
}
