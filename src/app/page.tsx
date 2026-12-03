"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Lenis from "lenis";
import { CameraRig } from "@/components/studio/CameraRig";
import { MonitorFinale } from "@/components/studio/MonitorFinale";
import { MonitorPortal } from "@/components/studio/MonitorPortal";
import { RoomNav, type ActId } from "@/components/studio/RoomNav";
import { StudioLamp } from "@/components/studio/StudioLamp";
import { useStudioTheme, type StudioTheme } from "@/components/studio/StudioThemeProvider";
import { useStudioAudio } from "@/components/studio/AudioProvider";
import { CraftIndex } from "@/components/work/CraftIndex";
import { FlagshipGrid } from "@/components/work/FlagshipGrid";
import { WallStage } from "@/components/wall/WallStage";
import { DeskStage } from "@/components/desk/DeskStage";
import type { StudioTimelineState, StudioViewId } from "@/lib/studio-camera";

const StudioCanvas = dynamic(
  () => import("@/components/studio3d/StudioCanvas").then((m) => m.StudioCanvas),
  {
    ssr: false,
    loading: () => <div className="fixed inset-0 bg-[var(--bg-wall)]" />,
  }
);

const BOOT_KEY = "bry_studio_booted";
const emptySubscribe = () => () => {};

function getShouldBootIntro(): boolean {
  if (typeof window === "undefined") return false;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const alreadyBooted = sessionStorage.getItem(BOOT_KEY) === "1";
  const hasHash = window.location.hash.startsWith("#act-");
  return !reduced && !alreadyBooted && !hasHash;
}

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

function MonitorDesktopHero({
  theme,
  onScrollToProjects,
  onSelectView,
}: {
  theme: StudioTheme;
  onScrollToProjects?: () => void;
  onSelectView?: (view: StudioViewId) => void;
}) {
  const isDark = theme === "darkroom";

  return (
    <div
      className="flex min-h-[88vh] w-full flex-col justify-between px-8 py-12 sm:px-16 sm:py-16 lg:px-24"
      style={{
        backgroundColor: isDark ? "#131210" : "#F5F1EA",
        color: isDark ? "#F2ECE2" : "#171614",
      }}
    >
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
        <span
          className="font-mono-archival text-[11px] uppercase tracking-[0.14em] sm:text-xs"
          style={{ color: isDark ? "#8D857A" : "#6B645B" }}
        >
          Los Baños · BS Computer Science &apos;27
        </span>
        <span
          className="inline-flex items-center gap-2 font-mono-archival text-[11px] uppercase tracking-[0.14em] sm:text-xs"
          style={{ color: isDark ? "#BFB7AA" : "#4A453E" }}
        >
          <span className="h-2 w-2 rounded-full bg-[#D98852]" />
          Bryant Peña
        </span>
      </div>

      <div className="mx-auto my-auto w-full max-w-6xl py-16">
        <h1
          className="font-normal tracking-[-0.035em]"
          style={{ fontSize: "clamp(2.5rem, 6vw, 5rem)", lineHeight: 1.04 }}
        >
          Engineer, Designer &amp; AI
        </h1>
        <p
          className="mt-5 max-w-xl text-base leading-relaxed sm:text-lg"
          style={{ color: isDark ? "#BFB7AA" : "#4A453E" }}
        >
          Software, interfaces, and human-centered AI built from real constraints.
        </p>
      </div>

      <div
        className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 border-t pt-6"
        style={{
          borderColor: isDark ? "rgba(242, 236, 226, 0.14)" : "rgba(23, 22, 20, 0.12)",
        }}
      >
        <div className="flex flex-wrap items-center gap-5 text-sm font-medium">
          <button
            type="button"
            onClick={onScrollToProjects}
            data-cursor="SCROLL WORK"
            className="cursor-pointer rounded-full px-5 py-2.5 transition hover:opacity-90"
            style={{
              backgroundColor: isDark ? "#D98852" : "#9E5225",
              color: isDark ? "#171614" : "#FAF8F4",
            }}
          >
            Selected Work ↓
          </button>
          <button
            type="button"
            onClick={() => onSelectView?.("desk-left")}
            data-cursor="PRINTED RESUME"
            className="cursor-pointer underline underline-offset-4 transition hover:opacity-80"
          >
            Printed Resume
          </button>
        </div>
        <button
          type="button"
          onClick={() => onSelectView?.("wall")}
          data-cursor="STUDIO WALL"
          className="font-mono-archival cursor-pointer text-xs transition hover:opacity-100"
          style={{ color: isDark ? "#8D857A" : "#6B645B" }}
        >
          Look Up at Wall ↑
        </button>
      </div>
    </div>
  );
}

function Fallback2DRoom() {
  const [activeAct, setActiveAct] = useState<ActId>("studio");
  const [compactLamp, setCompactLamp] = useState(false);
  const scrollToRef = useRef<(id: ActId) => void>(() => {});

  return (
    <>
      <StudioLamp compact={compactLamp} />
      <CameraRig
        onActChange={setActiveAct}
        onCompactLampChange={setCompactLamp}
        scrollToRef={scrollToRef}
      >
        <MonitorPortal>
          <FlagshipGrid />
          <CraftIndex />
        </MonitorPortal>
        <WallStage />
        <DeskStage />
        <MonitorFinale onBackToTop={() => scrollToRef.current("studio")} />
      </CameraRig>
      <RoomNav activeAct={activeAct} onSelectAct={(id) => scrollToRef.current(id)} />
    </>
  );
}

export default function HomePage() {
  const isMounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const use3D = useSyncExternalStore(subscribeViewport, getUse3DSnapshot, () => false);
  const shouldBoot = useSyncExternalStore(emptySubscribe, getShouldBootIntro, () => false);
  const [bootPhase, setBootPhase] = useState<"holding" | "dollying" | "done">("holding");

  const { theme, toggleTheme } = useStudioTheme();
  const { playFoley } = useStudioAudio();

  const [activeView, setActiveView] = useState<StudioViewId>("studio");
  const timelineRef = useRef<StudioTimelineState>({
    segment: "studio",
    progress: 0,
    activeView: "studio",
  });

  const studioSpacerRef = useRef<HTMLDivElement>(null);
  const zoomInSpacerRef = useRef<HTMLDivElement>(null);
  const workSectionRef = useRef<HTMLElement>(null);
  const workGridAnchorRef = useRef<HTMLDivElement>(null);
  const zoomOutWallSpacerRef = useRef<HTMLDivElement>(null);
  const wallHoldSpacerRef = useRef<HTMLDivElement>(null);
  const deskLeftSpacerRef = useRef<HTMLDivElement>(null);
  const deskRightSpacerRef = useRef<HTMLDivElement>(null);
  const storySpacerRef = useRef<HTMLDivElement>(null);

  const workContainerRef = useRef<HTMLDivElement>(null);
  const bridgeVeilRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const effectiveBootState = shouldBoot ? bootPhase : "done";

  // First-load inside-screen hold -> smooth dolly out to studio desk
  useEffect(() => {
    if (!use3D || !shouldBoot) return;

    const finishBoot = () => {
      sessionStorage.setItem(BOOT_KEY, "1");
      setBootPhase("done");
    };

    const startDolly = () => {
      setBootPhase((prev) => (prev === "holding" ? "dollying" : prev));
    };

    const holdTimer = window.setTimeout(startDolly, 450);
    const doneTimer = window.setTimeout(finishBoot, 1650);

    const onInterrupt = () => {
      window.clearTimeout(holdTimer);
      window.clearTimeout(doneTimer);
      sessionStorage.setItem(BOOT_KEY, "1");
      setBootPhase("done");
    };

    window.addEventListener("pointerdown", onInterrupt, { once: true });
    window.addEventListener("keydown", onInterrupt, { once: true });
    window.addEventListener("wheel", onInterrupt, { once: true, passive: true });

    return () => {
      window.clearTimeout(holdTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener("pointerdown", onInterrupt);
      window.removeEventListener("keydown", onInterrupt);
      window.removeEventListener("wheel", onInterrupt);
    };
  }, [use3D, shouldBoot]);

  // Continuous scroll evaluator updating 3D camera timeline and seamless DOM crossfades with zero re-renders per frame
  const syncTimelineFromScroll = useCallback(() => {
    const vh = window.innerHeight || 900;
    const zoomIn = zoomInSpacerRef.current?.getBoundingClientRect();
    const work = workSectionRef.current?.getBoundingClientRect();
    const zoomOutWall = zoomOutWallSpacerRef.current?.getBoundingClientRect();
    const wallHold = wallHoldSpacerRef.current?.getBoundingClientRect();
    const deskLeft = deskLeftSpacerRef.current?.getBoundingClientRect();
    const deskRight = deskRightSpacerRef.current?.getBoundingClientRect();
    const story = storySpacerRef.current?.getBoundingClientRect();

    let segment: StudioTimelineState["segment"] = "studio";
    let progress = 0;
    let view: StudioViewId = "studio";
    let bridgeOpacity = 0;
    let workOpacity = 0;
    let workInteractive = false;

    if (story && story.top < vh * 0.5) {
      segment = "story";
      progress = clamp01((vh * 0.5 - story.top) / (story.height * 0.55));
      view = "story";
    } else if (deskRight && deskRight.top < vh * 0.5) {
      segment = "desk-right";
      progress = clamp01((vh * 0.5 - deskRight.top) / (deskRight.height * 0.65));
      view = "desk-right";
    } else if (deskLeft && deskLeft.top < vh * 0.5) {
      segment = "desk-left";
      progress = clamp01((vh * 0.5 - deskLeft.top) / (deskLeft.height * 0.65));
      view = "desk-left";
    } else if (wallHold && wallHold.top < vh * 0.55) {
      segment = "wall";
      progress = 1;
      view = "wall";
    } else if (zoomOutWall && zoomOutWall.top < vh * 0.72) {
      segment = "zoom-out-wall";
      progress = clamp01((vh * 0.45 - zoomOutWall.top) / (zoomOutWall.height + vh * 0.25));
      view = progress > 0.72 ? "wall" : "work";
      workOpacity = clamp01((zoomOutWall.top - vh * 0.36) / (vh * 0.36));
      workInteractive = workOpacity > 0.35;
    } else if (work && work.top <= 2 && work.bottom > vh * 0.4) {
      segment = "work";
      progress = 1;
      view = "work";
      workOpacity = 1;
      workInteractive = true;
    } else if (zoomIn && zoomIn.top <= 0 && zoomIn.bottom > 0) {
      segment = "zoom-in";
      progress = clamp01(-zoomIn.top / zoomIn.height);
      view = progress > 0.85 ? "work" : "studio";
      if (progress > 0.84) {
        bridgeOpacity = clamp01((progress - 0.84) / 0.16);
      }
      workOpacity = progress > 0.96 ? clamp01((progress - 0.96) / 0.04) : 0;
      workInteractive = progress > 0.98;
    }

    timelineRef.current = { segment, progress, activeView: view };

    if (bridgeVeilRef.current) {
      bridgeVeilRef.current.style.opacity = bridgeOpacity.toFixed(3);
      bridgeVeilRef.current.style.visibility = bridgeOpacity > 0.01 ? "visible" : "hidden";
    }

    if (workContainerRef.current) {
      workContainerRef.current.style.opacity = workOpacity.toFixed(3);
      workContainerRef.current.style.visibility = workOpacity > 0.01 ? "visible" : "hidden";
      workContainerRef.current.style.pointerEvents = workInteractive ? "auto" : "none";
    }

    setActiveView((prev) => (prev === view ? prev : view));
  }, []);

  // Wire Lenis smooth scroll + resize + hash anchor jump
  useEffect(() => {
    if (!use3D) return;

    const lenis = new Lenis({
      lerp: 0.11,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    lenis.on("scroll", syncTimelineFromScroll);
    window.addEventListener("scroll", syncTimelineFromScroll, { passive: true });
    window.addEventListener("resize", syncTimelineFromScroll);

    const hash = window.location.hash;
    if (hash === "#act-work" && workSectionRef.current) {
      window.scrollTo(0, workSectionRef.current.offsetTop);
    } else if (hash === "#act-wall" && wallHoldSpacerRef.current) {
      window.scrollTo(0, wallHoldSpacerRef.current.offsetTop);
    } else if (hash === "#act-desk" && deskLeftSpacerRef.current) {
      window.scrollTo(
        0,
        deskLeftSpacerRef.current.offsetTop + deskLeftSpacerRef.current.offsetHeight * 0.45
      );
    } else if (hash === "#act-story" && storySpacerRef.current) {
      window.scrollTo(0, document.documentElement.scrollHeight - window.innerHeight);
    }

    syncTimelineFromScroll();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", syncTimelineFromScroll);
      window.removeEventListener("resize", syncTimelineFromScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [use3D, syncTimelineFromScroll]);

  const scrollToY = useCallback((top: number, duration = 1.05) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(top, { duration });
    } else {
      window.scrollTo({ top, behavior: "smooth" });
    }
  }, []);

  const selectView = useCallback(
    (view: StudioViewId) => {
      sessionStorage.setItem(BOOT_KEY, "1");
      setBootPhase("done");

      switch (view) {
        case "studio":
          scrollToY(0);
          break;
        case "work":
          if (workSectionRef.current) scrollToY(workSectionRef.current.offsetTop);
          break;
        case "wall":
          if (wallHoldSpacerRef.current) scrollToY(wallHoldSpacerRef.current.offsetTop);
          break;
        case "desk-left":
          if (deskLeftSpacerRef.current) {
            scrollToY(
              deskLeftSpacerRef.current.offsetTop + deskLeftSpacerRef.current.offsetHeight * 0.42
            );
          }
          break;
        case "desk-right":
          if (deskRightSpacerRef.current) {
            scrollToY(
              deskRightSpacerRef.current.offsetTop + deskRightSpacerRef.current.offsetHeight * 0.42
            );
          }
          break;
        case "story":
          scrollToY(document.documentElement.scrollHeight - window.innerHeight);
          break;
      }
    },
    [scrollToY]
  );

  const handleToggleLamp = useCallback(() => {
    playFoley("lamp");
    toggleTheme();
  }, [playFoley, toggleTheme]);

  if (!isMounted) {
    return <div className="min-h-screen w-full bg-[var(--bg-wall)]" />;
  }

  if (!use3D) {
    return <Fallback2DRoom />;
  }

  return (
    <main className="relative min-h-screen w-full overflow-x-clip">
      <StudioCanvas
        timelineRef={timelineRef}
        activeView={activeView}
        bootState={effectiveBootState}
        onEnterWork={() => selectView("work")}
        onSelectView={selectView}
        fallback={<Fallback2DRoom />}
      />

      {/* First-load inside-the-monitor hold (smoothly fades out as camera dollies backward) */}
      {effectiveBootState !== "done" && (
        <div
          data-testid="boot-screen-overlay"
          className={`fixed inset-0 z-25 transition-opacity duration-200 ${
            effectiveBootState === "holding"
              ? "pointer-events-auto opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <MonitorDesktopHero
            theme={theme}
            onScrollToProjects={() => selectView("work")}
            onSelectView={selectView}
          />
        </div>
      )}

      {/* Seamless Screen-Dock Crossfade Veil During Final 16% of Camera Zoom-In */}
      <div
        ref={bridgeVeilRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10"
        style={{ opacity: 0, visibility: "hidden" }}
      >
        <MonitorDesktopHero theme={theme} />
      </div>

      {/* Continuous Scroll Runway (spacers pass clicks/drags directly through to the 3D scene) */}
      <div className="pointer-events-none relative z-20">
        {/* A: Studio Establishing Hold */}
        <div id="act-studio" ref={studioSpacerRef} className="h-[88vh]" />

        {/* B: Continuous Camera Zoom Into Monitor Screen */}
        <div ref={zoomInSpacerRef} className="h-[105vh]" />

        {/* C: Inside the Monitor (Hero -> Minimalist 2-Col Work Grid -> Craft Index -> Monitor Exit Buffer) */}
        <section
          id="act-work"
          ref={workSectionRef}
          className="relative"
        >
          <div
            ref={workContainerRef}
            className="pointer-events-auto relative transition-none"
            style={{
              backgroundColor: theme === "darkroom" ? "#131210" : "#F5F1EA",
            }}
          >
            <MonitorDesktopHero
              theme={theme}
              onScrollToProjects={() => {
                if (workGridAnchorRef.current) {
                  scrollToY(
                    workGridAnchorRef.current.getBoundingClientRect().top + window.scrollY - 56,
                    0.85
                  );
                }
              }}
              onSelectView={selectView}
            />

            <div ref={workGridAnchorRef} className="px-6 pb-20 pt-8 sm:px-12 lg:px-20">
              <FlagshipGrid />
              <CraftIndex />
            </div>

            <div className="flex h-[58vh] flex-col items-center justify-center px-6 text-center">
              <p className="font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                Continue scrolling to step back out to the Studio Wall ↓
              </p>
            </div>
          </div>
        </section>

        {/* D: Zoom Back Out From Monitor & Tilt Up to Wall */}
        <div ref={zoomOutWallSpacerRef} className="h-[105vh]" />

        {/* E: Studio Wall Hold */}
        <div id="act-wall" ref={wallHoldSpacerRef} className="h-[85vh]" />

        {/* F: Pan Down to Desk Left (Clean Resume Side) */}
        <div id="act-desk" ref={deskLeftSpacerRef} className="h-[100vh]" />

        {/* G: Pan Across Desk to Right (Messy Craft Side) */}
        <div id="act-desk-right" ref={deskRightSpacerRef} className="h-[100vh]" />

        {/* H: Return to Monitor Story Finale */}
        <div id="act-story" ref={storySpacerRef} className="h-[115vh]" />
      </div>

      <RoomNav
        activeView={activeView}
        onSelectView={selectView}
        theme={theme}
        onToggleLamp={handleToggleLamp}
      />
    </main>
  );
}
