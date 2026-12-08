"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import Lenis from "lenis";
import { DeviceNav } from "@/components/studio/DeviceNav";
import { DesktopBootLoader, DesktopBootShell } from "@/components/studio/DesktopBootLoader";
import { GlobalNav, type GlobalNavTarget } from "@/components/studio/GlobalNav";
import { CommandPalette } from "@/components/studio/CommandPalette";
import { PixelToAboutReveal } from "@/components/studio/PixelToAboutReveal";
import { ContactBloomFooter } from "@/components/studio/ContactBloomFooter";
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
import { hasWebGLSupport, isCoarseTouchDevice } from "@/lib/device-tier";
import { acquireScrollLock } from "@/lib/scroll-lock";
import type { FlagshipProject } from "@/data/types";
import {
  evaluateStoryBeat,
  POETRY_STORY_EP,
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
    loading: () => <div className="fixed inset-0 z-[22] min-h-lvh bg-[#0E0D0C]" />,
  }
);

const emptySubscribe = () => () => {};

function subscribeViewport(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  mqReduced.addEventListener("change", cb);
  return () => {
    mqReduced.removeEventListener("change", cb);
  };
}

function getUse3DSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return hasWebGLSupport() && !reduced;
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
  const [insideDevice, setInsideDevice] = useState(true);
  const [aboutRevealed, setAboutRevealed] = useState(false);
  const [canvasPaused, setCanvasPaused] = useState(true);
  const [studioMounted, setStudioMounted] = useState(false);
  const [inExitStage, setInExitStage] = useState(false);
  const [exitTransitioning, setExitTransitioning] = useState(false);
  const [studioFinaleReached, setStudioFinaleReached] = useState(false);
  const [activeStoryBeat, setActiveStoryBeat] = useState<StudioStoryBeatId | null>(null);
  const [activeNavSection, setActiveNavSection] = useState<GlobalNavTarget>("about");
  const [poemIndex, setPoemIndex] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [inspectTarget, setInspectTarget] = useState<StudioInspectTarget>(null);
  const [openCaseStudySlug, setOpenCaseStudySlug] = useState<FlagshipProject["slug"] | null>(null);
  const [copied, setCopied] = useState(false);
  const [fadeVeil, setFadeVeil] = useState(false);
  const [bootDone, setBootDone] = useState(false);

  const zoomRunwayRef = useRef<HTMLDivElement>(null);
  const studioCueWrapRef = useRef<HTMLDivElement>(null);
  const pixelRevealWrapperRef = useRef<HTMLDivElement>(null);
  const insideContainerRef = useRef<HTMLDivElement>(null);
  const retroBridgeRef = useRef<HTMLDivElement>(null);
  const exitRunwayRef = useRef<HTMLDivElement>(null);
  const exitVeilRef = useRef<HTMLDivElement>(null);
  const exitVeilCopyRef = useRef<HTMLDivElement>(null);
  const storyOverlayRef = useRef<HTMLDivElement>(null);
  const zoomProgressRef = useRef(1);
  const exitProgressRef = useRef(0);
  const pendingStoryEpRef = useRef<number | null>(null);
  const pendingNavTargetRef = useRef<GlobalNavTarget | null>(null);
  const hasInitializedLandingRef = useRef(false);
  const hasLandedLenisRef = useRef(false);
  const lenisRef = useRef<Lenis | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const fadeTimersRef = useRef<number[]>([]);
  const runwayMetricsRef = useRef({ zoomH: 1, exitTop: 10000, exitH: 1 });

  useEffect(() => {
    if (!isMounted || !use3D || studioMounted) return;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const idleId = w.requestIdleCallback(() => setStudioMounted(true), { timeout: 1600 });
      return () => w.cancelIdleCallback?.(idleId);
    }
    const timer = window.setTimeout(() => setStudioMounted(true), 1200);
    return () => window.clearTimeout(timer);
  }, [isMounted, studioMounted, use3D]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      fadeTimersRef.current.forEach((id) => window.clearTimeout(id));
      fadeTimersRef.current = [];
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

    const scrollY = window.scrollY;
    const { zoomH, exitTop, exitH } = runwayMetricsRef.current;
    const exitRaw = exitRunway ? clamp01((scrollY + window.innerHeight - exitTop) / Math.max(1, exitH)) : 0;
    const inExit = exitRaw > 0.001;

    if (inExit) {
      setExitTransitioning((prev) => (prev ? prev : true));
      if (studioCueWrapRef.current) {
        studioCueWrapRef.current.style.opacity = "0";
        studioCueWrapRef.current.style.visibility = "hidden";
      }
      if (bridgeEl) {
        bridgeEl.style.opacity = "0";
        bridgeEl.style.visibility = "hidden";
      }

      // Phase A: rising solid sheet (0..0.08), copy fades out cleanly while opaque (0.08..0.12), empty solid fades into 3D room (0.13..0.185)
      const riseT = clamp01(exitRaw / 0.08);
      const easedRise = riseT * riseT * (3 - 2 * riseT);
      const translateY = (1 - easedRise) * 100;
      const topRadiusPx = Math.round((1 - easedRise) * 28);
      const veilOpacity =
        exitRaw < 0.13
          ? clamp01(exitRaw / 0.018)
          : 1 - clamp01((exitRaw - 0.13) / 0.055);
      const copyOpacity =
        exitRaw < 0.08
          ? clamp01((exitRaw - 0.008) / 0.045)
          : 1 - clamp01((exitRaw - 0.08) / 0.035);

      if (exitVeil) {
        exitVeil.style.transform = `translate3d(0, ${translateY.toFixed(2)}%, 0)`;
        exitVeil.style.borderTopLeftRadius = `${topRadiusPx}px`;
        exitVeil.style.borderTopRightRadius = `${topRadiusPx}px`;
        exitVeil.style.opacity = veilOpacity.toFixed(3);
        exitVeil.style.visibility = veilOpacity > 0.01 ? "visible" : "hidden";
      }
      if (exitVeilCopyRef.current) {
        exitVeilCopyRef.current.style.opacity = copyOpacity.toFixed(3);
      }

      // Phase B: once solid sheet fully covers viewport (>= 0.09), swap to Studio First Phase & scrub tour
      // Keep insideEl permanently visible so Firefox Gecko never invalidates position: sticky on return
      const exitSwapped = exitRaw >= 0.09;
      insideEl.style.pointerEvents = exitSwapped ? "none" : "auto";

      zoomProgressRef.current = 1;
      const ep = clamp01((exitRaw - 0.135) / 0.865);
      exitProgressRef.current = ep;

      const story = evaluateStoryBeat(ep);
      const beat = exitSwapped ? story.beat : null;
      const reachedFinale = exitSwapped && ep >= STORY_TIMELINE.poetry[1];
      setActiveStoryBeat((prev) => (prev === beat ? prev : beat));
      setStudioFinaleReached((prev) => (prev === reachedFinale ? prev : reachedFinale));
      setPoemIndex((prev) => (prev === story.poemIndex ? prev : story.poemIndex));

      const exitSection: GlobalNavTarget =
        beat === "cork-intro" || beat === "cork-uxlb" || beat === "cork-yses" || beat === "cork-outreach"
          ? "organizations"
          : beat === "desk-poetry-intro" || beat === "desk-poetry"
            ? "writing"
            : exitSwapped
              ? "studio"
              : "contact";
      setActiveNavSection((prev) => (prev === exitSection ? prev : exitSection));

      if (storyOverlayRef.current) {
        const el = storyOverlayRef.current;
        const live = beat !== null && story.strength > 0.005;
        el.style.visibility = live ? "visible" : "hidden";
        el.style.setProperty("--veil", live ? story.strength.toFixed(3) : "0");
        el.style.setProperty("--enter", story.enter.toFixed(3));
        el.style.setProperty("--exit", story.exit.toFixed(3));
      }

      setInsideDevice((prev) => (prev === !exitSwapped ? prev : !exitSwapped));
      if (exitSwapped) setStudioMounted(true);
      setCanvasPaused((prev) => (prev === !exitSwapped ? prev : !exitSwapped));
      setInExitStage((prev) => (prev === exitSwapped ? prev : exitSwapped));
      return;
    }

    setExitTransitioning((prev) => (prev ? false : prev));

    if (storyOverlayRef.current) {
      storyOverlayRef.current.style.visibility = "hidden";
      storyOverlayRef.current.style.setProperty("--veil", "0");
    }
    setActiveStoryBeat((prev) => (prev === null ? prev : null));
    setStudioFinaleReached((prev) => (prev ? false : prev));

    if (exitVeil) {
      exitVeil.style.transform = "translate3d(0, 100%, 0)";
      exitVeil.style.borderTopLeftRadius = "28px";
      exitVeil.style.borderTopRightRadius = "28px";
      exitVeil.style.opacity = "0";
      exitVeil.style.visibility = "hidden";
    }
    if (exitVeilCopyRef.current) {
      exitVeilCopyRef.current.style.opacity = "0";
    }
    exitProgressRef.current = 0;
    setInExitStage((prev) => (prev ? false : prev));

    // Bidirectional top 3D Studio <-> CRT Monitor scroll runway via pure solid black/white fade
    const total = Math.max(1, zoomH);
    const runwayBottom = total - scrollY;
    const raw = clamp01(scrollY / total);
    const zp = clamp01((raw - 0.06) / 0.88);
    zoomProgressRef.current = zp;

    const docked = runwayBottom <= 2;
    const bridgeOpacity = docked ? 0 : zp >= 0.72 ? clamp01((zp - 0.72) / 0.2) : 0;
    if (bridgeEl) {
      bridgeEl.style.opacity = bridgeOpacity.toFixed(3);
      bridgeEl.style.visibility = bridgeOpacity > 0.01 ? "visible" : "hidden";
    }

    insideEl.style.pointerEvents = docked ? "auto" : "none";

    const isIn = docked || zp >= 0.92;
    setInsideDevice((prev) => (prev === isIn ? prev : isIn));

    if (!docked && zp < 0.85) {
      setActiveNavSection((prev) => (prev === "studio" ? prev : "studio"));
    } else {
      const workEl = document.getElementById("work-showcase");
      const contactEl = document.getElementById("contact-stage");
      const midY = (window.innerHeight || 800) * 0.45;
      const contactTop = contactEl ? contactEl.getBoundingClientRect().top : 99999;
      const workTop = workEl ? workEl.getBoundingClientRect().top : 99999;
      const nextNav: GlobalNavTarget =
        contactTop <= midY ? "contact" : workTop <= midY ? "work" : "about";
      setActiveNavSection((prev) => (prev === nextNav ? prev : nextNav));
    }

    // Pause 3D studio immediately once docked inside CRT screen (0 WebGL draws on About/Experience/Work)
    const shouldPauseCanvas = docked;
    if (!shouldPauseCanvas) setStudioMounted(true);
    setCanvasPaused((prev) => (prev === shouldPauseCanvas ? prev : shouldPauseCanvas));

    const studioCueOpacity = docked ? 0 : clamp01(1 - raw / 0.16);
    if (studioCueWrapRef.current) {
      studioCueWrapRef.current.style.opacity = studioCueOpacity.toFixed(3);
      studioCueWrapRef.current.style.visibility = studioCueOpacity > 0.01 ? "visible" : "hidden";
    }
  }, [use3D]);

  // Seamless full-screen fade used for every desktop <-> studio hand-off.
  const runFadeTransition = useCallback((action: () => void) => {
    fadeTimersRef.current.forEach((id) => window.clearTimeout(id));
    fadeTimersRef.current = [];
    setFadeVeil(true);

    const swapTimer = window.setTimeout(() => {
      action();
    }, 300);
    const clearTimer = window.setTimeout(() => {
      setFadeVeil(false);
      fadeTimersRef.current = [];
    }, 620);
    fadeTimersRef.current = [swapTimer, clearTimer];
  }, []);

  // Ensure first load and every page reload start docked directly on the CRT hero screen
  useLayoutEffect(() => {
    if (!isMounted || mode !== "flow" || !use3D || hasInitializedLandingRef.current) return;
    hasInitializedLandingRef.current = true;
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    if (!window.location.hash && pendingStoryEpRef.current === null && zoomRunwayRef.current) {
      const dockedY = zoomRunwayRef.current.offsetHeight;
      zoomProgressRef.current = 1;
      window.scrollTo(0, dockedY);
    }
  }, [isMounted, mode, use3D]);

  // Wire smooth Lenis scroll on desktop and native hardware momentum scroll on touch mobile
  useEffect(() => {
    if (!isMounted || mode !== "flow") return;

    const measureRunways = () => {
      const zEl = zoomRunwayRef.current;
      const eEl = exitRunwayRef.current;
      runwayMetricsRef.current = {
        zoomH: zEl ? Math.max(1, zEl.offsetHeight) : 1,
        exitTop: eEl ? eEl.getBoundingClientRect().top + window.scrollY : 10000,
        exitH: eEl ? Math.max(1, eEl.offsetHeight) : 1,
      };
    };
    measureRunways();

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const useNativeScroll = reduced || isCoarseTouchDevice();

    let lenis: Lenis | null = null;
    let rafId = 0;
    let nativeScrollRaf: number | null = null;

    if (!useNativeScroll) {
      lenis = new Lenis({
        lerp: 0.11,
        smoothWheel: true,
      });
      lenisRef.current = lenis;
      const raf = (t: number) => {
        lenis!.raf(t);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
      lenis.on("scroll", syncFlowZoom);
    }

    const scheduleNativeSync = () => {
      if (nativeScrollRaf !== null) return;
      nativeScrollRaf = requestAnimationFrame(() => {
        nativeScrollRaf = null;
        syncFlowZoom();
      });
    };
    if (useNativeScroll) {
      window.addEventListener("scroll", scheduleNativeSync, { passive: true });
    }

    const handleResize = () => {
      measureRunways();
      syncFlowZoom();
    };
    window.addEventListener("resize", handleResize);

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            measureRunways();
            syncFlowZoom();
          })
        : null;
    if (ro && insideContainerRef.current) ro.observe(insideContainerRef.current);
    if (ro && zoomRunwayRef.current) ro.observe(zoomRunwayRef.current);

    if (!hasLandedLenisRef.current) {
      hasLandedLenisRef.current = true;
      if (!window.location.hash && pendingStoryEpRef.current === null && zoomRunwayRef.current) {
        const dockedY = zoomRunwayRef.current.offsetHeight;
        zoomProgressRef.current = 1;
        if (lenis) lenis.scrollTo(dockedY, { immediate: true });
        else window.scrollTo(0, dockedY);
      }
    }

    if (pendingStoryEpRef.current !== null && exitRunwayRef.current) {
      const targetEp = pendingStoryEpRef.current;
      pendingStoryEpRef.current = null;
      const exitEl = exitRunwayRef.current;
      const exitDocTop = exitEl.getBoundingClientRect().top + window.scrollY;
      const exitTotal = Math.max(1, exitEl.offsetHeight);
      const exitRaw = 0.135 + targetEp * 0.865;
      const targetY = Math.round(exitDocTop - window.innerHeight + exitRaw * exitTotal);
      exitProgressRef.current = targetEp;
      if (lenis) lenis.scrollTo(targetY, { immediate: true });
      else window.scrollTo(0, targetY);
      syncFlowZoom();
    }

    if (pendingNavTargetRef.current !== null) {
      const target = pendingNavTargetRef.current;
      pendingNavTargetRef.current = null;
      requestAnimationFrame(() => {
        if (target === "about" && pixelRevealWrapperRef.current) {
          const w = pixelRevealWrapperRef.current;
          const docTop = w.getBoundingClientRect().top + window.scrollY;
          const y = docTop + Math.max(0, w.offsetHeight - window.innerHeight) * 0.89;
          window.scrollTo(0, y);
        } else if (target === "work") {
          const el = document.getElementById("work-showcase");
          if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY);
        } else if (target === "contact") {
          const el = document.getElementById("contact-stage");
          if (el) {
            const docTop = el.getBoundingClientRect().top + window.scrollY;
            window.scrollTo(0, docTop + Math.round(window.innerHeight * 0.52));
          }
        }
        syncFlowZoom();
      });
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
        targetY = docTop + Math.max(0, w.offsetHeight - window.innerHeight) * 0.89;
      } else if (hash === "#craft-lab") {
        const target = document.getElementById("craft-lab");
        if (target) targetY = target.getBoundingClientRect().top + window.scrollY;
      } else if (hash === "#contact-stage") {
        const target = document.getElementById("contact-stage");
        if (target) {
          const docTop = target.getBoundingClientRect().top + window.scrollY;
          targetY = docTop + Math.round(window.innerHeight * 0.52);
        }
      }
      if (targetY !== null) {
        if (lenis) lenis.scrollTo(targetY, { immediate: true });
        else window.scrollTo(0, targetY);
        requestAnimationFrame(syncFlowZoom);
      }
    };

    syncHashPosition();
    window.addEventListener("hashchange", syncHashPosition);

    const initRaf = requestAnimationFrame(() => {
      measureRunways();
      syncFlowZoom();
    });

    return () => {
      cancelAnimationFrame(initRaf);
      if (rafId) cancelAnimationFrame(rafId);
      if (nativeScrollRaf !== null) cancelAnimationFrame(nativeScrollRaf);
      ro?.disconnect();
      window.removeEventListener("hashchange", syncHashPosition);
      window.removeEventListener("scroll", scheduleNativeSync);
      window.removeEventListener("resize", handleResize);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, [isMounted, mode, syncFlowZoom]);

  // Stop Lenis smooth scroll & lock root scrolling whenever any modal/reader/palette is open
  const anyModalOpen = Boolean(inspectTarget || paletteOpen || openCaseStudySlug);
  useEffect(() => {
    if (!anyModalOpen) return;
    const releaseScrollLock = acquireScrollLock();
    lenisRef.current?.stop();

    return () => {
      releaseScrollLock();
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
          ? docTop + Math.max(0, w.offsetHeight - window.innerHeight) * 0.89
          : docTop;
        scrollToY(targetY, 1.0);
        return;
      }
      const el = document.getElementById(id);
      if (el) {
        const docTop = el.getBoundingClientRect().top + window.scrollY;
        const targetY =
          id === "contact-stage"
            ? docTop + Math.round(window.innerHeight * 0.52)
            : docTop;
        scrollToY(targetY, 1.0);
      }
    },
    [scrollToY, use3D]
  );

  const scrollToStoryEp = useCallback(
    (targetEp: number, smooth: boolean) => {
      const exitEl = exitRunwayRef.current;
      if (!exitEl) return;
      const exitDocTop = exitEl.getBoundingClientRect().top + window.scrollY;
      const exitTotal = Math.max(1, exitEl.offsetHeight);
      const exitRaw = 0.135 + targetEp * 0.865;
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

  const enterBeyond = useCallback(
    (initialView: StudioViewId = "studio") => {
      setPaletteOpen(false);
      setInspectTarget(null);
      setCursorLabel(null);
      setEnteringScreen(false);
      if (!use3D) {
        setBeyondView(initialView);
        setMode("beyond");
        window.scrollTo(0, 0);
        return;
      }
      runFadeTransition(() => {
        setStudioMounted(true);
        scrollToStoryEp(1, false);
      });
    },
    [runFadeTransition, scrollToStoryEp, setCursorLabel, use3D]
  );

  const enterStoryEp = useCallback(
    (targetEp: number) => {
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
    },
    [inExitStage, mode, scrollToStoryEp, setCursorLabel]
  );

  const handleInspectObject = useCallback(
    (target: StudioInspectTarget) => {
      if (target?.kind === "cluster") {
        const go = () => enterStoryEp(CLUSTER_STORY_EP[target.clusterId] ?? 0.23);
        if (mode === "beyond") runFadeTransition(go);
        else go();
        return;
      }
      if (target?.kind === "poetry") {
        if ((mode === "flow" && activeStoryBeat === "desk-poetry") || mode === "beyond") {
          setInspectTarget(target);
        } else {
          enterStoryEp(POETRY_STORY_EP);
        }
        return;
      }
      setInspectTarget(target);
    },
    [activeStoryBeat, enterStoryEp, mode, runFadeTransition]
  );

  const jumpIntoScreenAt = useCallback(
    (resolveTargetY: () => number) => {
      setCursorLabel(null);
      setInspectTarget(null);
      if (!use3D) {
        setMode("flow");
        return;
      }
      setEnteringScreen(true);
      runFadeTransition(() => {
        setEnteringScreen(false);
        exitProgressRef.current = 0;
        setInExitStage(false);
        setMode("flow");
        requestAnimationFrame(() => {
          const targetY = resolveTargetY();
          if (lenisRef.current) {
            lenisRef.current.scrollTo(targetY, { immediate: true });
          } else {
            window.scrollTo(0, targetY);
          }
          requestAnimationFrame(syncFlowZoom);
        });
      });
    },
    [runFadeTransition, setCursorLabel, syncFlowZoom, use3D]
  );

  const reenterMonitorLoop = useCallback(() => {
    jumpIntoScreenAt(() => {
      const w = pixelRevealWrapperRef.current;
      return w ? w.getBoundingClientRect().top + window.scrollY : 0;
    });
  }, [jumpIntoScreenAt]);

  const openContactFromStudio = useCallback(() => {
    jumpIntoScreenAt(() => {
      const el = document.getElementById("contact-stage");
      if (!el) return 0;
      const docTop = el.getBoundingClientRect().top + window.scrollY;
      return docTop + Math.round(window.innerHeight * 0.52);
    });
  }, [jumpIntoScreenAt]);

  // Clicking the hero monitor (or its CTA) steps into the desktop with the same veil.
  const stepIntoDesktop = useCallback(() => {
    jumpIntoScreenAt(() => {
      const w = pixelRevealWrapperRef.current;
      if (!w) return 0;
      const docTop = w.getBoundingClientRect().top + window.scrollY;
      return docTop + Math.max(0, w.offsetHeight - window.innerHeight) * 0.89;
    });
  }, [jumpIntoScreenAt]);

  const returnToFlowScreen = useCallback(() => {
    reenterMonitorLoop();
  }, [reenterMonitorLoop]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      if (mode === "beyond" && inspectTarget === null) {
        if (beyondView !== "studio") setBeyondView("studio");
        else returnToFlowScreen();
      } else if (mode === "flow" && !anyModalOpen) {
        if (!insideDevice && !inExitStage) {
          scrollToY(zoomRunwayRef.current?.offsetHeight ?? 0, 0.95);
        } else if (inExitStage && activeStoryBeat !== null) {
          enterBeyond("studio");
        } else if (inExitStage && exitProgressRef.current >= 0.96) {
          reenterMonitorLoop();
        } else if (insideDevice && !aboutRevealed && !inExitStage) {
          scrollToY(0, 0.95);
        } else {
          enterBeyond("studio");
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    aboutRevealed,
    activeStoryBeat,
    anyModalOpen,
    beyondView,
    enterBeyond,
    inExitStage,
    insideDevice,
    inspectTarget,
    mode,
    reenterMonitorLoop,
    returnToFlowScreen,
    scrollToY,
  ]);

  const handleGlobalNavigate = useCallback(
    (target: GlobalNavTarget) => {
      setPaletteOpen(false);
      setInspectTarget(null);
      setCursorLabel(null);
      setEnteringScreen(false);

      if (target === "studio") {
        if (!use3D) {
          setBeyondView("studio");
          setMode("beyond");
          setActiveNavSection("studio");
          window.scrollTo(0, 0);
          return;
        }
        setStudioMounted(true);
        const goToStudio = () => {
          exitProgressRef.current = 0;
          setInExitStage(false);
          setStudioFinaleReached(false);
          setMode("flow");
          requestAnimationFrame(() => {
            if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true });
            else window.scrollTo(0, 0);
            syncFlowZoom();
            requestAnimationFrame(syncFlowZoom);
          });
        };
        if (mode === "beyond" || !inExitStage) runFadeTransition(goToStudio);
        else goToStudio();
        return;
      }

      if (target === "organizations") {
        if (!use3D) {
          setBeyondView("wall");
          setMode("beyond");
          setActiveNavSection("organizations");
          window.scrollTo(0, 0);
          return;
        }
        setStudioMounted(true);
        const goToOrganizations = () => enterStoryEp(CLUSTER_STORY_EP.uxlb ?? 0.23);
        if (mode === "beyond" || !inExitStage) runFadeTransition(goToOrganizations);
        else goToOrganizations();
        return;
      }

      if (target === "writing") {
        if (!use3D) {
          setBeyondView("desk-right");
          setMode("beyond");
          setActiveNavSection("writing");
          window.scrollTo(0, 0);
          return;
        }
        setStudioMounted(true);
        const goToWriting = () => enterStoryEp(POETRY_STORY_EP);
        if (mode === "beyond" || !inExitStage) runFadeTransition(goToWriting);
        else goToWriting();
        return;
      }

      const targetId =
        target === "about"
          ? "about-stage"
          : target === "work"
            ? "work-showcase"
            : "contact-stage";

      if (mode === "beyond") {
        runFadeTransition(() => {
          pendingNavTargetRef.current = target;
          setMode("flow");
        });
        return;
      }

      if (inExitStage) {
        runFadeTransition(() => {
          exitProgressRef.current = 0;
          setInExitStage(false);
          setStudioFinaleReached(false);
          let y = 0;
          if (target === "about" && pixelRevealWrapperRef.current) {
            const w = pixelRevealWrapperRef.current;
            const docTop = w.getBoundingClientRect().top + window.scrollY;
            y = docTop + Math.max(0, w.offsetHeight - window.innerHeight) * 0.89;
          } else {
            const el = document.getElementById(targetId);
            if (el) {
              const docTop = el.getBoundingClientRect().top + window.scrollY;
              y =
                target === "contact"
                  ? docTop + Math.round(window.innerHeight * 0.52)
                  : docTop;
            }
          }
          if (lenisRef.current) lenisRef.current.scrollTo(y, { immediate: true });
          else window.scrollTo(0, y);
          syncFlowZoom();
          requestAnimationFrame(syncFlowZoom);
        });
        return;
      }

      scrollToSection(targetId);
    },
    [enterStoryEp, inExitStage, mode, runFadeTransition, scrollToSection, setCursorLabel, syncFlowZoom, use3D]
  );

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

  // Sync root document & browser chrome background with the active edge-to-edge scene
  useEffect(() => {
    if (!isMounted) return;
    let edgeBg: string | null = null;
    if (!bootDone) {
      edgeBg = theme === "darkroom" ? "#CFC1A7" : "#0E0D0C";
    } else if (mode === "flow" && use3D && insideDevice && !aboutRevealed && !inExitStage) {
      edgeBg = theme === "darkroom" ? "#CFC1A7" : "#0E0D0C";
    } else if (mode === "flow" && use3D && exitTransitioning && !inExitStage) {
      edgeBg = theme === "darkroom" ? "#CFC1A7" : "#0E0D0C";
    } else if (mode === "beyond" || (mode === "flow" && use3D && (!insideDevice || inExitStage))) {
      edgeBg = activeStoryBeat !== null || theme === "darkroom" ? "#141312" : "#7E796F";
    }

    document.documentElement.style.backgroundColor = edgeBg ?? "";
    document.body.style.backgroundColor = edgeBg ?? "";

    const themeMetaContent = edgeBg ?? (theme === "darkroom" ? "#11100F" : "#F3EFE8");
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.appendChild(meta);
    }
    meta.content = themeMetaContent;
  }, [
    aboutRevealed,
    activeStoryBeat,
    bootDone,
    exitTransitioning,
    inExitStage,
    insideDevice,
    isMounted,
    mode,
    theme,
    use3D,
  ]);

  useEffect(() => {
    return () => {
      document.documentElement.style.backgroundColor = "";
      document.body.style.backgroundColor = "";
    };
  }, []);

  const fadeVeilNode = (
    <div
      aria-hidden="true"
      data-testid="section-fade-veil"
      className="fixed inset-0 z-[200] min-h-lvh transition-opacity duration-300 ease-out"
      style={{
        opacity: fadeVeil ? 1 : 0,
        pointerEvents: fadeVeil ? "auto" : "none",
        background: "var(--bg-wall)",
      }}
    />
  );

  if (!isMounted) {
    return <DesktopBootShell theme="daylight" />;
  }

  // MODE: LIFE BEYOND THE SCREEN (2D / Reduced-motion Fallback or Free Exploration)
  if (mode === "beyond") {
    const beyondActiveNav: GlobalNavTarget =
      beyondView === "wall"
        ? "organizations"
        : beyondView === "desk-right"
          ? "writing"
          : "studio";

    if (!use3D) {
      return (
        <>
          {fadeVeilNode}
          <main className="min-h-screen bg-[var(--bg-wall)] text-[var(--ink-primary)]">
            <GlobalNav
              activeSection={beyondActiveNav}
              tone={theme === "darkroom" ? "dark-surface" : "light-surface"}
              onSelect={handleGlobalNavigate}
            />
            <div className="sticky top-0 z-40 flex items-center justify-end border-b border-[var(--border-hairline)] bg-[var(--surface-popover)] px-5 py-3 backdrop-blur-md">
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
        </>
      );
    }

    return (
      <>
        {fadeVeilNode}
        <main
          className={`relative h-lvh min-h-dvh w-screen overflow-hidden transition-opacity duration-300 ${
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

          <GlobalNav
            activeSection={beyondActiveNav}
            tone={theme === "darkroom" ? "dark-surface" : "light-surface"}
            escHint="Inside Screen"
            onEscAction={returnToFlowScreen}
            onSelect={handleGlobalNavigate}
          />

          <StudioObjectModal target={inspectTarget} onClose={() => setInspectTarget(null)} />
        </main>
      </>
    );
  }

  // The 3D studio backdrop is light in daylight and dark in the darkroom, so the
  // nav follows the scene tone instead of difference-blending into mid-tones.
  const studioSceneTone: "dark-surface" | "light-surface" =
    theme === "darkroom" ? "dark-surface" : "light-surface";

  const globalNavTone: "auto" | "dark-surface" | "light-surface" =
    inExitStage && activeStoryBeat !== null
      ? "dark-surface"
      : use3D && !inExitStage && !insideDevice
        ? studioSceneTone
        : use3D && insideDevice && !aboutRevealed && !inExitStage
          ? theme === "darkroom"
            ? "light-surface"
            : "dark-surface"
          : "auto";

  const desktopEscHint: string | null =
    exitTransitioning && !inExitStage
      ? null
      : !insideDevice && !inExitStage
        ? "Inside Screen"
        : inExitStage && activeStoryBeat !== null
          ? "Studio"
          : inExitStage && activeStoryBeat === null
            ? "Inside Screen"
            : "Studio";

  const handleDesktopEscAction = () => {
    if (!insideDevice && !inExitStage) {
      scrollToY(zoomRunwayRef.current?.offsetHeight ?? 0, 0.95);
    } else if (inExitStage && activeStoryBeat !== null) {
      enterBeyond("studio");
    } else if (inExitStage && activeStoryBeat === null) {
      reenterMonitorLoop();
    } else if (insideDevice && !aboutRevealed && !inExitStage) {
      scrollToY(0, 0.95);
    } else {
      enterBeyond("studio");
    }
  };

  // MODE: FLOW (CRT Opening Hero -> Pixel Dissolve -> About Me -> Orbital Work -> Craft -> Studio First/Last Phases)
  return (
    <>
      {!bootDone && <DesktopBootLoader theme={theme} onComplete={() => setBootDone(true)} />}
      {fadeVeilNode}
      <main className="relative min-h-screen w-full overflow-x-clip bg-[var(--bg-wall)] text-[var(--ink-primary)]">
      <GlobalNav
        activeSection={activeNavSection}
        tone={globalNavTone}
        escHint={desktopEscHint}
        onEscAction={handleDesktopEscAction}
        onSelect={handleGlobalNavigate}
      />

      {use3D && studioMounted && (
        <StudioCanvas
          mode="flow"
          activeView={inExitStage ? "story" : "studio"}
          activeStoryBeat={activeStoryBeat}
          screenVariant={inExitStage ? (studioFinaleReached ? "finale" : "beyond-intro") : "hero"}
          allowWheelReenter={false}
          zoomProgressRef={zoomProgressRef}
          exitProgressRef={exitProgressRef}
          enteringScreen={enteringScreen}
          startFromScreen={true}
          paused={canvasPaused}
          onEnterScreen={() => {
            if (inExitStage) reenterMonitorLoop();
            else stepIntoDesktop();
          }}
          onOpenContact={openContactFromStudio}
          onSelectView={(view) => enterBeyond(view)}
          onInspectObject={handleInspectObject}
          fallback={null}
        />
      )}

      {/* Inside-Device Floating Header & Cmd+K Palette (Hidden during CRT Hero & Studio Exit) */}
      <DeviceNav
        visible={(!use3D || (insideDevice && aboutRevealed)) && !inExitStage && !exitTransitioning}
        theme={theme}
        onScrollToSection={scrollToSection}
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

      {/* Bidirectional 3D Studio <-> Monitor Entry Runway (above CRT Hero) */}
      {use3D && (
        <>
          <div
            ref={zoomRunwayRef}
            aria-hidden="true"
            className="pointer-events-none relative z-10 h-[110vh] w-full md:h-[145vh]"
          />

          {/* Zoomed-Out Studio Bottom Cue (visible when scrolled up to y = 0) */}
          <div
            ref={studioCueWrapRef}
            className="pointer-events-none fixed inset-0 z-[24] min-h-lvh"
            style={{ opacity: 0, visibility: "hidden" }}
          >
            <div className="fixed bottom-[calc(2rem+env(safe-area-inset-bottom))] left-1/2 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-col items-center gap-2.5">
              <div
                className={`flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 shadow-[0_16px_40px_rgba(0,0,0,0.32)] sm:gap-2.5 sm:px-5 sm:py-2.5 ${
                  theme === "darkroom" ? "bg-[#F2ECE2] text-[#171614]" : "bg-[#141312] text-[#F2ECE2]"
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                    theme === "darkroom"
                      ? "bg-[#C26D3A]/16 text-[#9E5225]"
                      : "bg-[#E59C68]/18 text-[#E59C68]"
                  }`}
                  aria-hidden="true"
                >
                  <span className="scroll-cue-bob inline-block text-[11px] font-semibold">↓</span>
                </span>
                <span className="whitespace-nowrap font-mono-archival text-[11px] font-semibold uppercase tracking-[0.16em] sm:text-[12px] sm:tracking-[0.2em]">
                  Scroll to enter
                </span>
              </div>
              <span
                className={`whitespace-nowrap font-mono-archival text-[9.5px] uppercase tracking-[0.18em] ${
                  theme === "darkroom" ? "text-[#F2ECE2]/60" : "text-[#F2ECE2]/72"
                }`}
              >
                or click the monitor
              </span>
            </div>
          </div>

          {/* Solid Fade Veil Bridging Top Studio Zoom-In & Zoom-Out (Pure Black in Daylight / Night Shift in Darkroom) */}
          <div
            ref={retroBridgeRef}
            aria-hidden="true"
            className={`pointer-events-none fixed inset-0 z-[24] min-h-lvh ${
              theme === "darkroom" ? "bg-[#CFC1A7]" : "bg-[#0E0D0C]"
            }`}
            style={{
              opacity: 0,
              visibility: "hidden",
            }}
          />
        </>
      )}

      {/* Inside-the-Screen Content Container (Starts directly on CRT Hero -> Pixel Dissolve -> Portfolio) */}
      <div
        ref={insideContainerRef}
        className="studio-grid-bg relative z-20 bg-[var(--bg-wall)]"
      >
        {/* 1. Black Retro Screen -> Blocky Pixel-Wave Dissolve -> Poetic Desktop OS Stage */}
        <div ref={pixelRevealWrapperRef} id="about-stage">
          <PixelToAboutReveal
            initialHidden={!use3D}
            onRevealChange={setAboutRevealed}
            onScrollToWork={() => scrollToSection("work-showcase")}
            onEnterBeyond={() => enterBeyond("studio")}
          />
        </div>

        {/* 2. True Continuous Scroll-Driven Orbital Work Showcase (Generous top/bottom space, unclipped screens) */}
        <section id="work-showcase" aria-label="Selected Flagship Work" className="pt-16 pb-20 sm:pt-24 sm:pb-24">
          <OrbitalWorkShowcase
            onScrollToY={scrollToY}
            onOpenCaseStudy={setOpenCaseStudySlug}
          />
        </section>

        {/* 3. Craft & Engineering Index */}
        <section id="craft-lab" className="px-6 py-24 sm:px-12">
          <CraftIndex />
        </section>

        {/* 4. Scroll-Scrubbed Blooming Sign-Off & Direct Contact + Life Beyond the Screen Entry */}
        <ContactBloomFooter
          copied={copied}
          onCopyEmail={() => handleCopyEmail()}
          onEnterBeyond={() => enterBeyond("studio")}
        />
      </div>

      {/* Literal Rising Bottom Sticky Sheet -> Choreographed Scroll-Driven Studio Story */}
      {use3D && (
        <>
          <div
            ref={exitVeilRef}
            data-testid="exit-transition-veil"
            aria-hidden="true"
            className={`pointer-events-none fixed inset-0 z-[25] flex min-h-lvh items-center justify-center px-6 text-center will-change-transform shadow-[0_-24px_64px_rgba(0,0,0,0.45)] sm:px-12 ${
              theme === "darkroom" ? "bg-[#CFC1A7]" : "bg-[#0E0D0C]"
            }`}
            style={{
              opacity: 0,
              visibility: "hidden",
              transform: "translate3d(0, 100%, 0)",
              borderTopLeftRadius: "28px",
              borderTopRightRadius: "28px",
            }}
          >
            <div ref={exitVeilCopyRef} data-testid="exit-transition-copy" className="text-center" style={{ opacity: 0 }}>
              <p
                className={`font-mono-archival mx-auto max-w-5xl font-medium uppercase tracking-[-0.035em] ${
                  theme === "darkroom" ? "text-[#1D1915]" : "text-[#F2ECE2]"
                }`}
                style={{
                  fontSize: "clamp(1.25rem, 3.1vw, 2.75rem)",
                  lineHeight: 1.24,
                }}
              >
                <span className="block">LIFE BEYOND</span>
                <span
                  className={`mt-1 block ${
                    theme === "darkroom" ? "text-[#93471E]" : "text-[#E59C68]"
                  }`}
                >
                  THE SCREEN.
                </span>
              </p>
              <p
                className={`mt-5 font-mono-archival text-[11px] uppercase tracking-[0.18em] ${
                  theme === "darkroom" ? "text-[#5A5043]" : "text-[#ABA397]"
                }`}
              >
                Keep scrolling to explore the studio ↓
              </p>
            </div>
          </div>

          {inExitStage && studioFinaleReached && activeStoryBeat === null && !inspectTarget && (
            <button
              type="button"
              onClick={reenterMonitorLoop}
              data-testid="finale-back-to-top"
              className="fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom))] left-1/2 z-[35] inline-flex -translate-x-1/2 cursor-pointer items-center gap-2 rounded-full border border-white/18 bg-[#141312]/68 px-4 py-1.5 font-mono-archival text-[10.5px] uppercase tracking-[0.14em] text-[#F2ECE2]/90 backdrop-blur-md transition hover:border-[#E59C68] hover:text-[#E59C68]"
            >
              <span aria-hidden="true">↑</span>
              <span>Back to top</span>
            </button>
          )}

          <div className={inspectTarget ? "pointer-events-none opacity-0" : ""}>
            <ScrollStoryOverlay
              beat={activeStoryBeat}
              poemIndex={poemIndex}
              overlayRef={storyOverlayRef}
              onOpenWriting={() => setInspectTarget({ kind: "poetry" })}
            />
          </div>

          <div
            ref={exitRunwayRef}
            aria-hidden="true"
            className="pointer-events-none relative z-10 -mt-[100vh] h-[920vh] w-full"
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
    </>
  );
}
