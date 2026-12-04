"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Lenis from "lenis";
import { DeviceNav } from "@/components/studio/DeviceNav";
import { CommandPalette } from "@/components/studio/CommandPalette";
import { PixelToAboutReveal } from "@/components/studio/PixelToAboutReveal";
import { RoomNav } from "@/components/studio/RoomNav";
import { useStudioTheme } from "@/components/studio/StudioThemeProvider";
import { useStudioAudio } from "@/components/studio/AudioProvider";
import { useStudioCursor } from "@/components/studio/StudioCursor";
import { OrbitalWorkShowcase } from "@/components/work/OrbitalWorkShowcase";
import { CaseStudyReaderOverlay } from "@/components/work/CaseStudyReaderOverlay";
import { CraftIndex } from "@/components/work/CraftIndex";
import { WallStage } from "@/components/wall/WallStage";
import { DeskStage } from "@/components/desk/DeskStage";
import { MonitorFinale } from "@/components/studio/MonitorFinale";
import { ScrollStoryOverlay } from "@/components/studio3d/ScrollStoryOverlay";
import { StudioObjectModal, type StudioInspectTarget } from "@/components/studio3d/StudioObjectModal";
import { publicResume } from "@/data/resume";
import type { FlagshipProject } from "@/data/types";
import {
  evaluateStoryBeat,
  STORY_TIMELINE,
  type StudioStoryBeatId,
  type StudioViewId,
} from "@/lib/studio-camera";

const CLUSTER_STORY_EP: Record<string, number> = {
  uxlb: (STORY_TIMELINE.uxlb[0] + STORY_TIMELINE.uxlb[1]) / 2,
  yses: (STORY_TIMELINE.yses[0] + STORY_TIMELINE.yses[1]) / 2,
  "los-banos": (STORY_TIMELINE.outreach[0] + STORY_TIMELINE.outreach[1]) / 2,
};

const StudioCanvas = dynamic(
  () => import("@/components/studio3d/StudioCanvas").then((m) => m.StudioCanvas),
  {
    ssr: false,
    loading: () => <div className="fixed inset-0 bg-[var(--bg-wall)]" />,
  }
);

const emptySubscribe = () => () => {};

function subscribeViewport(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  const mqDesktop = window.matchMedia("(min-width: 768px)");
  const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  mqDesktop.addEventListener("change", cb);
  mqReduced.addEventListener("change", cb);
  return () => {
    mqDesktop.removeEventListener("change", cb);
    mqReduced.removeEventListener("change", cb);
  };
}

function getUse3DSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  const isDesktop = window.matchMedia("(min-width: 768px)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return isDesktop && !reduced;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export default function HomePage() {
  const isMounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const use3D = useSyncExternalStore(subscribeViewport, getUse3DSnapshot, () => false);

  const { theme, toggleTheme } = useStudioTheme();
  const { playFoley } = useStudioAudio();
  const { setCursorLabel } = useStudioCursor();

  const [mode, setMode] = useState<"flow" | "beyond">("flow");
  const [beyondView, setBeyondView] = useState<StudioViewId>("studio");
  const [enteringScreen, setEnteringScreen] = useState(false);
  const [insideDevice, setInsideDevice] = useState(false);
  const [aboutRevealed, setAboutRevealed] = useState(false);
  const [canvasPaused, setCanvasPaused] = useState(false);
  const [inExitStage, setInExitStage] = useState(false);
  const [activeStoryBeat, setActiveStoryBeat] = useState<StudioStoryBeatId | null>(null);
  const [poemIndex, setPoemIndex] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [inspectTarget, setInspectTarget] = useState<StudioInspectTarget>(null);
  const [openCaseStudySlug, setOpenCaseStudySlug] = useState<FlagshipProject["slug"] | null>(null);
  const [copied, setCopied] = useState(false);

  const zoomRunwayRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const studioEscCueRef = useRef<HTMLDivElement>(null);
  const pixelRevealWrapperRef = useRef<HTMLDivElement>(null);
  const insideContainerRef = useRef<HTMLDivElement>(null);
  const retroBridgeRef = useRef<HTMLDivElement>(null);
  const exitRunwayRef = useRef<HTMLDivElement>(null);
  const exitVeilRef = useRef<HTMLDivElement>(null);
  const storyOverlayRef = useRef<HTMLDivElement>(null);
  const zoomProgressRef = useRef(0);
  const exitProgressRef = useRef(0);
  const pendingStoryEpRef = useRef<number | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const enterTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (enterTimerRef.current !== null) window.clearTimeout(enterTimerRef.current);
    };
  }, []);

  // Global Cmd+K / Ctrl+K shortcut for inside-device Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const syncFlowZoom = useCallback(() => {
    if (!use3D) {
      zoomProgressRef.current = 1;
      if (insideContainerRef.current) {
        insideContainerRef.current.style.opacity = "1";
        insideContainerRef.current.style.visibility = "visible";
        insideContainerRef.current.style.pointerEvents = "auto";
      }
      setInsideDevice(true);
      setCanvasPaused(true);
      setInExitStage(false);
      exitProgressRef.current = 0;
      return;
    }

    const runway = zoomRunwayRef.current;
    const insideEl = insideContainerRef.current;
    const bridgeEl = retroBridgeRef.current;
    const exitRunway = exitRunwayRef.current;
    const exitVeil = exitVeilRef.current;
    if (!runway || !insideEl) return;

    const exitRect = exitRunway?.getBoundingClientRect();
    const exitTotal = exitRect ? Math.max(1, exitRect.height) : 1;
    const exitRaw = exitRect ? clamp01((window.innerHeight - exitRect.top) / exitTotal) : 0;
    const inExit = exitRaw > 0.004;

    if (inExit) {
      if (scrollCueRef.current) {
        scrollCueRef.current.style.opacity = "0";
        scrollCueRef.current.style.visibility = "hidden";
      }
      if (studioEscCueRef.current) {
        studioEscCueRef.current.style.opacity = "0";
        studioEscCueRef.current.style.visibility = "hidden";
      }
      if (bridgeEl) {
        bridgeEl.style.opacity = "0";
        bridgeEl.style.visibility = "hidden";
      }

      // Phase A: literal rising bottom sheet (0..0.12), fullscreen hold (0.12..0.18), dissolve into 3D room (0.18..0.24)
      const riseT = clamp01(exitRaw / 0.08);
      const easedRise = riseT * riseT * (3 - 2 * riseT);
      const translateY = (1 - easedRise) * 100;
      const topRadiusPx = Math.round((1 - easedRise) * 28);
      const veilOpacity =
        exitRaw < 0.115
          ? clamp01(exitRaw / 0.018)
          : 1 - clamp01((exitRaw - 0.115) / 0.045);

      if (exitVeil) {
        exitVeil.style.transform = `translate3d(0, ${translateY.toFixed(2)}%, 0)`;
        exitVeil.style.borderTopLeftRadius = `${topRadiusPx}px`;
        exitVeil.style.borderTopRightRadius = `${topRadiusPx}px`;
        exitVeil.style.opacity = veilOpacity.toFixed(3);
        exitVeil.style.visibility = veilOpacity > 0.01 ? "visible" : "hidden";
      }

      // Phase B: once rising sheet covers screen (>= 0.13), swap to 3D Studio & scrub continuous story tour
      const exitSwapped = exitRaw >= 0.085;
      if (exitSwapped) {
        insideEl.style.opacity = "0";
        insideEl.style.visibility = "hidden";
        insideEl.style.pointerEvents = "none";
      } else {
        insideEl.style.opacity = "1";
        insideEl.style.visibility = "visible";
        insideEl.style.pointerEvents = "auto";
      }

      zoomProgressRef.current = 1;
      const ep = clamp01((exitRaw - 0.115) / 0.885);
      exitProgressRef.current = ep;

      const story = evaluateStoryBeat(ep);
      const beat = exitSwapped ? story.beat : null;
      setActiveStoryBeat((prev) => (prev === beat ? prev : beat));
      setPoemIndex((prev) => (prev === story.poemIndex ? prev : story.poemIndex));

      if (storyOverlayRef.current) {
        const el = storyOverlayRef.current;
        const live = beat !== null && story.strength > 0.005;
        el.style.visibility = live ? "visible" : "hidden";
        el.style.setProperty("--veil", live ? story.strength.toFixed(3) : "0");
        el.style.setProperty("--enter", story.enter.toFixed(3));
        el.style.setProperty("--exit", story.exit.toFixed(3));
      }

      setInsideDevice((prev) => (prev === !exitSwapped ? prev : !exitSwapped));
      setCanvasPaused((prev) => (prev === !exitSwapped ? prev : !exitSwapped));
      setInExitStage((prev) => (prev === exitSwapped ? prev : exitSwapped));
      return;
    }

    if (storyOverlayRef.current) {
      storyOverlayRef.current.style.visibility = "hidden";
      storyOverlayRef.current.style.setProperty("--veil", "0");
    }
    setActiveStoryBeat((prev) => (prev === null ? prev : null));

    if (exitVeil) {
      exitVeil.style.transform = "translate3d(0, 100%, 0)";
      exitVeil.style.borderTopLeftRadius = "28px";
      exitVeil.style.borderTopRightRadius = "28px";
      exitVeil.style.opacity = "0";
      exitVeil.style.visibility = "hidden";
    }
    exitProgressRef.current = 0;
    setInExitStage((prev) => (prev ? false : prev));

    const rect = runway.getBoundingClientRect();
    // Keep y = 0 zoomed out at full 3D Studio Desk, then smoothly zoom into the monitor
    const total = Math.max(1, rect.height);
    const raw = clamp01(-rect.top / total);
    const zp = clamp01((raw - 0.06) / 0.88);
    zoomProgressRef.current = zp;

    const docked = rect.bottom <= 2;
    const cueOpacity = docked ? 0 : clamp01(1 - raw / 0.14);
    if (scrollCueRef.current) {
      scrollCueRef.current.style.opacity = cueOpacity.toFixed(3);
      scrollCueRef.current.style.visibility = cueOpacity > 0.01 ? "visible" : "hidden";
    }
    if (studioEscCueRef.current) {
      studioEscCueRef.current.style.opacity = cueOpacity.toFixed(3);
      studioEscCueRef.current.style.visibility = cueOpacity > 0.01 ? "visible" : "hidden";
    }
    const bridgeOpacity = docked ? 0 : zp >= 0.85 ? clamp01((zp - 0.85) / 0.14) : 0;

    if (bridgeEl) {
      bridgeEl.style.opacity = bridgeOpacity.toFixed(3);
      bridgeEl.style.visibility = bridgeOpacity > 0.01 ? "visible" : "hidden";
    }

    insideEl.style.opacity = docked ? "1" : "0";
    insideEl.style.visibility = docked ? "visible" : "hidden";
    insideEl.style.pointerEvents = docked ? "auto" : "none";

    const isIn = docked || zp >= 0.92;
    setInsideDevice((prev) => (prev === isIn ? prev : isIn));

    const shouldPauseCanvas = rect.bottom <= -40;
    setCanvasPaused((prev) => (prev === shouldPauseCanvas ? prev : shouldPauseCanvas));
  }, [use3D]);

  // Wire smooth Lenis scroll in flow mode
  useEffect(() => {
    if (!isMounted || mode !== "flow") return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = new Lenis({
      lerp: reduced ? 1 : 0.11,
      smoothWheel: !reduced,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (t: number) => {
      lenis.raf(t);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    lenis.on("scroll", syncFlowZoom);
    window.addEventListener("scroll", syncFlowZoom, { passive: true });
    window.addEventListener("resize", syncFlowZoom);

    if (pendingStoryEpRef.current !== null && exitRunwayRef.current) {
      const targetEp = pendingStoryEpRef.current;
      pendingStoryEpRef.current = null;
      const exitEl = exitRunwayRef.current;
      const exitDocTop = exitEl.getBoundingClientRect().top + window.scrollY;
      const exitTotal = Math.max(1, exitEl.offsetHeight);
      const exitRaw = 0.115 + targetEp * 0.885;
      const targetY = Math.round(exitDocTop - window.innerHeight + exitRaw * exitTotal);
      exitProgressRef.current = targetEp;
      lenis.scrollTo(targetY, { immediate: true });
      syncFlowZoom();
    }

    const syncHashPosition = () => {
      const hash = window.location.hash;
      let targetY: number | null = null;
      if (hash === "#act-work" || hash === "#work-showcase") {
        const target = document.getElementById("work-showcase");
        if (target) targetY = target.getBoundingClientRect().top + window.scrollY;
      } else if (hash === "#about-stage" && pixelRevealWrapperRef.current) {
        const w = pixelRevealWrapperRef.current;
        const docTop = w.getBoundingClientRect().top + window.scrollY;
        targetY = docTop + Math.max(0, w.offsetHeight - window.innerHeight) * 0.94;
      } else if (hash === "#craft-lab") {
        const target = document.getElementById("craft-lab");
        if (target) targetY = target.getBoundingClientRect().top + window.scrollY;
      } else if (hash === "#contact-stage") {
        const target = document.getElementById("contact-stage");
        if (target) targetY = target.getBoundingClientRect().top + window.scrollY;
      }
      if (targetY !== null) {
        lenis.scrollTo(targetY, { immediate: true });
        requestAnimationFrame(syncFlowZoom);
      }
    };

    // Handle initial deep link (e.g. from /work/[slug]) and subsequent hash changes
    syncHashPosition();
    window.addEventListener("hashchange", syncHashPosition);

    const initRaf = requestAnimationFrame(syncFlowZoom);

    return () => {
      cancelAnimationFrame(initRaf);
      cancelAnimationFrame(rafId);
      window.removeEventListener("hashchange", syncHashPosition);
      window.removeEventListener("scroll", syncFlowZoom);
      window.removeEventListener("resize", syncFlowZoom);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isMounted, mode, syncFlowZoom]);

  // Stop Lenis smooth scroll & lock viewport scrolling whenever any modal/reader/palette is open
  const anyModalOpen = Boolean(inspectTarget || paletteOpen || openCaseStudySlug);
  useEffect(() => {
    if (!anyModalOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    lenisRef.current?.stop();

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      lenisRef.current?.start();
    };
  }, [anyModalOpen]);

  const scrollToY = useCallback((top: number, duration = 0.95) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(top, { duration });
    } else {
      window.scrollTo({ top, behavior: "smooth" });
    }
  }, []);

  const scrollToSection = useCallback(
    (id: string) => {
      if (id === "about-stage" && pixelRevealWrapperRef.current) {
        const w = pixelRevealWrapperRef.current;
        const docTop = w.getBoundingClientRect().top + window.scrollY;
        const targetY = use3D
          ? docTop + Math.max(0, w.offsetHeight - window.innerHeight) * 0.94
          : docTop;
        scrollToY(targetY, 1.0);
        return;
      }
      const el = document.getElementById(id);
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY;
        scrollToY(top, 1.0);
      }
    },
    [scrollToY, use3D]
  );

  const enterBeyond = useCallback(
    (initialView: StudioViewId = "studio") => {
      setPaletteOpen(false);
      setCursorLabel(null);
      setEnteringScreen(false);
      setBeyondView(initialView);
      setMode("beyond");
      window.scrollTo(0, 0);
    },
    [setCursorLabel]
  );

  const scrollToStoryEp = useCallback(
    (targetEp: number, smooth: boolean) => {
      const exitEl = exitRunwayRef.current;
      if (!exitEl) return;
      const exitDocTop = exitEl.getBoundingClientRect().top + window.scrollY;
      const exitTotal = Math.max(1, exitEl.offsetHeight);
      const exitRaw = 0.115 + targetEp * 0.885;
      const targetY = Math.round(exitDocTop - window.innerHeight + exitRaw * exitTotal);
      if (smooth && lenisRef.current) {
        lenisRef.current.scrollTo(targetY, { duration: 0.75 });
        return;
      }
      exitProgressRef.current = targetEp;
      if (lenisRef.current) lenisRef.current.scrollTo(targetY, { immediate: true });
      else window.scrollTo(0, targetY);
      syncFlowZoom();
      requestAnimationFrame(syncFlowZoom);
    },
    [syncFlowZoom]
  );

  const handleInspectObject = useCallback(
    (target: StudioInspectTarget) => {
      if (target?.kind === "cluster") {
        const targetEp = CLUSTER_STORY_EP[target.clusterId] ?? 0.23;
        setCursorLabel(null);
        setInspectTarget(null);
        setEnteringScreen(false);
        if (mode === "beyond") {
          pendingStoryEpRef.current = targetEp;
          exitProgressRef.current = targetEp;
          setMode("flow");
        } else {
          scrollToStoryEp(targetEp, inExitStage);
        }
        return;
      }
      setInspectTarget(target);
    },
    [inExitStage, mode, scrollToStoryEp, setCursorLabel]
  );

  const reenterMonitorLoop = useCallback(() => {
    setCursorLabel(null);
    setInspectTarget(null);
    if (!use3D) {
      setMode("flow");
      return;
    }
    setEnteringScreen(true);
    if (enterTimerRef.current !== null) window.clearTimeout(enterTimerRef.current);
    enterTimerRef.current = window.setTimeout(() => {
      enterTimerRef.current = null;
      setEnteringScreen(false);
      exitProgressRef.current = 0;
      setInExitStage(false);
      setAboutRevealed(false);
      setMode("flow");
      requestAnimationFrame(() => {
        const w = pixelRevealWrapperRef.current;
        const targetY = w
          ? w.getBoundingClientRect().top + window.scrollY
          : 0;
        if (lenisRef.current) {
          lenisRef.current.scrollTo(targetY, { immediate: true });
        } else {
          window.scrollTo(0, targetY);
        }
        requestAnimationFrame(syncFlowZoom);
      });
    }, 440);
  }, [setCursorLabel, syncFlowZoom, use3D]);

  const returnToFlowScreen = useCallback(() => {
    reenterMonitorLoop();
  }, [reenterMonitorLoop]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (mode === "beyond" && inspectTarget === null) {
        if (beyondView !== "studio") setBeyondView("studio");
        else returnToFlowScreen();
      } else if (mode === "flow" && !anyModalOpen) {
        if (inExitStage || insideDevice) enterBeyond("studio");
        else scrollToSection("about-stage");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [anyModalOpen, beyondView, enterBeyond, inExitStage, insideDevice, inspectTarget, mode, returnToFlowScreen, scrollToSection]);

  const handleToggleLamp = useCallback(() => {
    playFoley("lamp");
    toggleTheme();
  }, [playFoley, toggleTheme]);

  const handleCopyEmail = useCallback(async () => {
    playFoley("paper");
    await navigator.clipboard?.writeText(publicResume.email).catch(() => undefined);
    setCopied(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      copyTimerRef.current = null;
      setCopied(false);
    }, 2000);
  }, [playFoley]);

  if (!isMounted) {
    return <div className="min-h-screen w-full bg-[var(--bg-wall)]" />;
  }

  // MODE: LIFE BEYOND THE SCREEN (Free 3D Studio Desk Exploration)
  if (mode === "beyond") {
    if (!use3D) {
      return (
        <main className="min-h-screen bg-[var(--bg-wall)] text-[var(--ink-primary)]">
          <div className="sticky top-0 z-40 flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--surface-popover)] px-5 py-3 backdrop-blur-md">
            <button
              type="button"
              onClick={returnToFlowScreen}
              className="font-mono-archival text-xs text-[var(--accent-ink)]"
            >
              ← Back Into Screen
            </button>
            <button
              type="button"
              onClick={handleToggleLamp}
              className="rounded-full border border-[var(--border-hairline)] px-3 py-1 font-mono-archival text-[10px]"
            >
              {theme === "daylight" ? "Day · L" : "Warm · L"}
            </button>
          </div>
          <WallStage />
          <DeskStage />
          <MonitorFinale onBackToTop={returnToFlowScreen} />
        </main>
      );
    }

    return (
      <main
        className={`relative h-dvh w-screen overflow-hidden transition-opacity duration-300 ${
          enteringScreen ? "opacity-90" : "opacity-100"
        }`}
      >
        <StudioCanvas
          mode="beyond"
          activeView={beyondView}
          screenVariant="beyond"
          allowWheelReenter
          enteringScreen={enteringScreen}
          startFromScreen={true}
          onEnterScreen={returnToFlowScreen}
          onSelectView={setBeyondView}
          onInspectObject={handleInspectObject}
          fallback={
            <div className="p-8">
              <WallStage />
              <DeskStage />
            </div>
          }
        />

        <div className="fixed left-5 top-5 z-40 flex items-center gap-2">
          {beyondView !== "studio" ? (
            <>
              <button
                type="button"
                onClick={() => setBeyondView("studio")}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-popover)] px-3 py-1.5 font-mono-archival text-[11px] text-[var(--ink-secondary)] shadow-[var(--shadow-resting)] backdrop-blur-md transition hover:border-[var(--accent-brand)] hover:text-[var(--ink-primary)]"
              >
                <kbd className="rounded border border-[var(--border-paper-edge)] bg-[var(--bg-wall)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--ink-primary)]">
                  Esc
                </kbd>
                <span>Studio</span>
              </button>
              <button
                type="button"
                onClick={returnToFlowScreen}
                data-testid="beyond-esc-screen"
                className="cursor-pointer rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-popover)] px-3 py-1.5 font-mono-archival text-[11px] text-[var(--ink-secondary)] shadow-[var(--shadow-resting)] backdrop-blur-md transition hover:border-[var(--accent-brand)] hover:text-[var(--ink-primary)]"
              >
                Inside Screen
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={returnToFlowScreen}
              data-testid="beyond-esc-screen"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-popover)] px-3 py-1.5 font-mono-archival text-[11px] text-[var(--ink-secondary)] shadow-[var(--shadow-resting)] backdrop-blur-md transition hover:border-[var(--accent-brand)] hover:text-[var(--ink-primary)]"
            >
              <kbd className="rounded border border-[var(--border-paper-edge)] bg-[var(--bg-wall)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--ink-primary)]">
                Esc
              </kbd>
              <span>Inside Screen</span>
            </button>
          )}
        </div>

        <RoomNav
          activeView={beyondView}
          onSelectView={(view) => {
            if (view === "work") returnToFlowScreen();
            else setBeyondView(view);
          }}
          theme={theme}
          onToggleLamp={handleToggleLamp}
        />

        <StudioObjectModal target={inspectTarget} onClose={() => setInspectTarget(null)} />
      </main>
    );
  }

  // MODE: FLOW (Zoomed-Out 3D Wow Opening -> Zoom Into Screen -> Pixel Dissolve -> About Me -> Orbital Work -> Craft -> Sign-Off)
  return (
    <main className="relative min-h-screen w-full overflow-x-clip bg-[var(--bg-wall)] text-[var(--ink-primary)]">
      {use3D && (
        <StudioCanvas
          mode="flow"
          activeView={inExitStage ? "story" : "studio"}
          activeStoryBeat={activeStoryBeat}
          screenVariant={inExitStage ? "beyond" : "hero"}
          allowWheelReenter={inExitStage}
          zoomProgressRef={zoomProgressRef}
          exitProgressRef={exitProgressRef}
          enteringScreen={enteringScreen}
          startFromScreen={false}
          paused={canvasPaused}
          onEnterScreen={() => {
            if (inExitStage) reenterMonitorLoop();
            else scrollToSection("about-stage");
          }}
          onSelectView={(view) => enterBeyond(view)}
          onInspectObject={handleInspectObject}
          fallback={null}
        />
      )}

      {/* Inside-Device Floating Header & Cmd+K Palette (Hidden during Black Hero & Studio Exit) */}
      <DeviceNav
        visible={(!use3D || (insideDevice && aboutRevealed)) && !inExitStage}
        theme={theme}
        onScrollTop={() => scrollToY(0, 1.1)}
        onScrollToSection={scrollToSection}
        onEnterBeyond={() => enterBeyond("studio")}
        onOpenPalette={() => setPaletteOpen(true)}
        onToggleLamp={handleToggleLamp}
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onScrollToSection={scrollToSection}
        onEnterBeyond={() => enterBeyond("studio")}
        onToggleLamp={handleToggleLamp}
        onOpenCaseStudy={setOpenCaseStudySlug}
      />

      {/* Transparent 3D Entry Runway + Initial Scroll Signifier at y = 0 */}
      {use3D && (
        <>
          <div
            ref={zoomRunwayRef}
            aria-hidden="true"
            className="pointer-events-none relative z-10 h-[145vh] w-full"
          />
          <div
            ref={studioEscCueRef}
            className="pointer-events-none fixed left-5 top-5 z-[18]"
            style={{ opacity: 1, visibility: "visible" }}
          >
            <button
              type="button"
              onClick={() => scrollToSection("about-stage")}
              data-testid="studio-esc-screen"
              aria-label="Press Esc to enter inside the screen"
              className="pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-popover)] px-3 py-1.5 font-mono-archival text-[11px] text-[var(--ink-secondary)] shadow-[var(--shadow-resting)] backdrop-blur-md transition hover:border-[var(--accent-brand)] hover:text-[var(--ink-primary)]"
            >
              <kbd className="rounded border border-[var(--border-paper-edge)] bg-[var(--bg-wall)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--ink-primary)]">
                Esc
              </kbd>
              <span>Inside Screen</span>
            </button>
          </div>
          <div
            ref={scrollCueRef}
            data-testid="initial-scroll-cue"
            className="pointer-events-none fixed bottom-7 left-1/2 z-[14] flex -translate-x-1/2 items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-popover)] px-4 py-1.5 font-mono-archival text-[11px] uppercase tracking-[0.18em] text-[var(--ink-secondary)] shadow-[var(--shadow-resting)] backdrop-blur-md"
            style={{ opacity: 1, visibility: "visible" }}
          >
            <span className="scroll-cue-bob inline-block text-[var(--accent-ink)]" aria-hidden="true">
              ↓
            </span>
            <span>Scroll to enter</span>
          </div>
        </>
      )}

      {/* Seamless Full-Screen Terminal Veil Bridging Final 15% of Monitor Zoom-In */}
      {use3D && (
        <div
          ref={retroBridgeRef}
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 z-[15] ${
            theme === "darkroom" ? "bg-[#F6F3EC]" : "bg-[#0E0D0C]"
          }`}
          style={{
            opacity: 0,
            visibility: "hidden",
            backgroundImage:
              theme === "darkroom"
                ? "repeating-linear-gradient(0deg, rgba(23,22,20,0.025) 0px, rgba(23,22,20,0.025) 1px, transparent 1px, transparent 4px)"
                : "repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 4px)",
          }}
        >
          <div className="flex h-full w-full items-center justify-center px-6 sm:px-12">
            <div className="text-center">
              <p
                className={`font-mono-archival mx-auto max-w-5xl font-medium uppercase tracking-[-0.035em] ${
                  theme === "darkroom" ? "text-[#171614]" : "text-[#F2ECE2]"
                }`}
                style={{
                  fontSize: "clamp(1.25rem, 3.1vw, 2.75rem)",
                  lineHeight: 1.24,
                  textShadow:
                    theme === "darkroom"
                      ? "0 0 24px rgba(255, 255, 255, 0.45)"
                      : "0 0 18px rgba(242, 236, 226, 0.14)",
                }}
              >
                <span className="block">GOOD DESIGN SOLVES PROBLEMS.</span>
                <span className="block">GREAT DESIGN MOVES HEARTS.</span>
                <span
                  className={`mt-1 block ${
                    theme === "darkroom" ? "text-[#9E5225]" : "text-[#E59C68]"
                  }`}
                  style={{
                    textShadow:
                      theme === "darkroom"
                        ? "0 0 20px rgba(158, 82, 37, 0.22)"
                        : "0 0 22px rgba(229, 156, 104, 0.35)",
                  }}
                >
                  I DO BOTH.
                </span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Inside-the-Screen Content Container (Unified studio-grid-bg canvas, hidden until 3D camera docks) */}
      <div
        ref={insideContainerRef}
        className="studio-grid-bg relative z-20 bg-[var(--bg-wall)]"
        style={
          use3D
            ? { opacity: 0, visibility: "hidden", pointerEvents: "none" }
            : undefined
        }
      >
        {/* 1. Black Retro Screen -> Blocky Pixel-Wave Dissolve Directly Into About Me */}
        <div ref={pixelRevealWrapperRef} id="about-stage">
          <PixelToAboutReveal
            initialHidden={!use3D}
            onRevealChange={setAboutRevealed}
            onScrollToWork={() => scrollToSection("work-showcase")}
            onEnterBeyond={() => enterBeyond("studio")}
          />
        </div>

        {/* 2. True Continuous Scroll-Driven Orbital Work Showcase (Stack & Methods Parallel Beside Logo) */}
        <section id="work-showcase" aria-label="Selected Flagship Work">
          <OrbitalWorkShowcase
            onScrollToY={scrollToY}
            onOpenCaseStudy={setOpenCaseStudySlug}
          />
        </section>

        {/* 3. Craft & Engineering Index */}
        <section id="craft-lab" className="px-6 py-24 sm:px-12">
          <CraftIndex />
        </section>

        {/* 4. Architectural Sign-Off & Direct Contact + Life Beyond the Screen Entry */}
        <footer
          id="contact-stage"
          className="flex min-h-dvh items-center justify-center px-6 py-24 sm:px-12"
        >
          <div className="mx-auto max-w-4xl text-center">
            <div aria-hidden="true" className="mx-auto mb-14 h-px w-24 bg-[var(--border-hairline)]" />

            <h2
              className="font-light tracking-[-0.03em] text-[var(--ink-primary)]"
              style={{ fontSize: "clamp(2rem, 4.5vw, 3.6rem)", lineHeight: 1.08 }}
            >
              Let&apos;s build a story, together
            </h2>

            {/* Minimal centered email with simple text actions */}
            <button
              type="button"
              onClick={() => handleCopyEmail()}
              aria-label={`Copy email ${publicResume.email}`}
              className="mt-10 border-b border-[var(--ink-muted)]/50 pb-1 font-light tracking-[-0.02em] text-[var(--ink-primary)] transition hover:border-[var(--accent-brand)] hover:text-[var(--accent-ink)]"
              style={{ fontSize: "clamp(1.35rem, 3vw, 2.2rem)" }}
            >
              {publicResume.email}
            </button>

            <div className="mt-6 flex items-center justify-center gap-6 text-sm font-medium text-[var(--ink-secondary)]">
              <button
                type="button"
                onClick={() => handleCopyEmail()}
                aria-live="polite"
                className="underline-offset-4 transition hover:text-[var(--ink-primary)] hover:underline"
              >
                {copied ? "Copied" : "Copy"}
              </button>
              <a
                href={`mailto:${publicResume.email}`}
                className="underline-offset-4 transition hover:text-[var(--ink-primary)] hover:underline"
              >
                Email
              </a>
              <a
                href={publicResume.pdfPath}
                download
                className="underline-offset-4 transition hover:text-[var(--ink-primary)] hover:underline"
              >
                Resume
              </a>
            </div>

            <div className="mt-5 flex items-center justify-center gap-5 text-xs text-[var(--ink-muted)]">
              {publicResume.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="transition hover:text-[var(--ink-primary)]"
                >
                  {link.label}
                </a>
              ))}
            </div>

            <div className="mt-10 pt-4">
              <button
                type="button"
                onClick={() => enterBeyond("studio")}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--border-paper-edge)] bg-[var(--surface-popover)] px-5 py-2.5 font-mono-archival text-xs uppercase tracking-[0.1em] text-[var(--ink-primary)] shadow-sm transition hover:border-[var(--accent-brand)] hover:text-[var(--accent-ink)]"
              >
                <kbd className="rounded border border-[var(--border-paper-edge)] bg-[var(--bg-wall)] px-1.5 py-0.5 text-[10px] font-semibold">
                  Esc
                </kbd>
                <span>Back to Studio</span>
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Literal Rising Bottom Sticky Sheet -> Choreographed Scroll-Driven Studio Story */}
      {use3D && (
        <>
          <div
            ref={exitVeilRef}
            aria-hidden="true"
            className={`pointer-events-none fixed inset-0 z-[25] flex items-center justify-center px-6 text-center will-change-transform shadow-[0_-24px_64px_rgba(0,0,0,0.45)] sm:px-12 ${
              theme === "darkroom" ? "bg-[#F6F3EC]" : "bg-[#0E0D0C]"
            }`}
            style={{
              opacity: 0,
              visibility: "hidden",
              transform: "translate3d(0, 100%, 0)",
              borderTopLeftRadius: "28px",
              borderTopRightRadius: "28px",
              backgroundImage:
                theme === "darkroom"
                  ? "repeating-linear-gradient(0deg, rgba(23,22,20,0.025) 0px, rgba(23,22,20,0.025) 1px, transparent 1px, transparent 4px)"
                  : "repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 4px)",
            }}
          >
            <div className="text-center">
              <p
                className={`font-mono-archival mx-auto max-w-5xl font-medium uppercase tracking-[-0.035em] ${
                  theme === "darkroom" ? "text-[#171614]" : "text-[#F2ECE2]"
                }`}
                style={{
                  fontSize: "clamp(1.25rem, 3.1vw, 2.75rem)",
                  lineHeight: 1.24,
                  textShadow:
                    theme === "darkroom"
                      ? "0 0 24px rgba(255, 255, 255, 0.45)"
                      : "0 0 18px rgba(242, 236, 226, 0.14)",
                }}
              >
                <span className="block">LIFE BEYOND</span>
                <span
                  className={`mt-1 block ${
                    theme === "darkroom" ? "text-[#9E5225]" : "text-[#E59C68]"
                  }`}
                  style={{
                    textShadow:
                      theme === "darkroom"
                        ? "0 0 20px rgba(158, 82, 37, 0.22)"
                        : "0 0 22px rgba(229, 156, 104, 0.35)",
                  }}
                >
                  THE SCREEN.
                </span>
              </p>
              <p
                className={`mt-5 font-mono-archival text-[11px] uppercase tracking-[0.18em] ${
                  theme === "darkroom" ? "text-[#5E5A54]" : "text-[#ABA397]"
                }`}
              >
                Keep scrolling to explore the studio ↓
              </p>
            </div>
          </div>

          {!inspectTarget && (
            <ScrollStoryOverlay beat={activeStoryBeat} poemIndex={poemIndex} overlayRef={storyOverlayRef} />
          )}

          {inExitStage && !inspectTarget && (
            <button
              type="button"
              onClick={() => enterBeyond("studio")}
              data-testid="story-esc-studio"
              aria-label="Press Esc to go back to the studio"
              className="pointer-events-auto fixed left-5 top-5 z-[36] inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/20 bg-[#171614]/82 px-3 py-1.5 font-mono-archival text-[11px] text-[#F2ECE2] shadow-lg backdrop-blur-md transition hover:border-[#D98852]"
            >
              <kbd className="rounded border border-white/25 bg-black/35 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                Esc
              </kbd>
              <span>Studio</span>
            </button>
          )}

          <div
            ref={exitRunwayRef}
            aria-hidden="true"
            className="pointer-events-none relative z-10 h-[1200vh] w-full"
          />
        </>
      )}

      <StudioObjectModal target={inspectTarget} onClose={() => setInspectTarget(null)} />
      <CaseStudyReaderOverlay
        slug={openCaseStudySlug}
        onSelectSlug={setOpenCaseStudySlug}
        onClose={() => setOpenCaseStudySlug(null)}
      />
    </main>
  );
}
