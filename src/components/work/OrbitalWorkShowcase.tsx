"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { flagshipProjects } from "@/data/projects";
import type { FlagshipProject } from "@/data/types";
import { useStudioTheme } from "@/components/studio/StudioThemeProvider";
import { getGraphicsTier, hasWebGLSupport } from "@/lib/device-tier";
import { preloadOrbitalAssets } from "@/lib/orbital-asset-cache";
import { ProjectAppEmblem, StackLogoStrip } from "./ProjectBrandMarks";
import { KineticProjectText } from "./KineticProjectText";

const OrbitalStage3D = dynamic(
  () => import("./OrbitalStage3D").then((m) => m.OrbitalStage3D),
  { ssr: false }
);

function modIndex(i: number, len: number): number {
  return ((i % len) + len) % len;
}

function subscribeOrbitCapabilities(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  mqReduced.addEventListener("change", cb);
  window.addEventListener("resize", cb);
  return () => {
    mqReduced.removeEventListener("change", cb);
    window.removeEventListener("resize", cb);
  };
}

function getOrbitEnabledSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return (
    hasWebGLSupport() &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function getPortraitSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.innerWidth < 768;
}

function getQuietMeta(project: FlagshipProject): string {
  if (project.slug === "justifui") return `${project.displayDate} · RESEARCH PoC`;
  if (project.slug === "agap-ckd") return `${project.displayDate} · CONCEPT`;
  return project.displayDate.toUpperCase();
}

function OrbitalCenterColumn({
  active,
  activeIdx,
  direction,
  count,
  showEmblemBelowCounter = false,
  onPrev,
  onNext,
  onSelect,
  onOpenCaseStudy,
  disablePrev = false,
  disableNext = false,
  showControls = false,
}: {
  active: FlagshipProject;
  activeIdx: number;
  direction: 1 | -1;
  count: number;
  showEmblemBelowCounter?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  onSelect?: (index: number) => void;
  onOpenCaseStudy: (slug: FlagshipProject["slug"]) => void;
  disablePrev?: boolean;
  disableNext?: boolean;
  showControls?: boolean;
}) {
  return (
    <div className="pointer-events-auto relative z-30 flex max-w-[290px] flex-col items-center px-3 text-center">
      <KineticProjectText
        text={`${active.index} / 0${count}`}
        direction={direction}
        scramble
        as="span"
        className="font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]"
      />

      {showEmblemBelowCounter && (
        <button
          key={active.slug}
          type="button"
          data-testid="mobile-work-emblem"
          onClick={() => onOpenCaseStudy(active.slug)}
          aria-label={`Open ${active.title} case study`}
          className="kinetic-char-enter mt-2.5 mb-0.5 cursor-pointer transition-transform active:scale-95"
        >
          <ProjectAppEmblem slug={active.slug} size="sm" />
        </button>
      )}

      <KineticProjectText
        text={active.title}
        direction={direction}
        as="h3"
        className="mt-2 font-medium tracking-[-0.03em] text-[var(--ink-primary)]"
        style={{ fontSize: "clamp(1.75rem, 2.75vw, 2.5rem)", lineHeight: 1.08 }}
      />

      <div className="mt-3 flex min-h-[2.85rem] items-start justify-center">
        <KineticProjectText
          text={active.tagline}
          direction={direction}
          as="p"
          className="text-sm leading-relaxed text-[var(--ink-secondary)]"
        />
      </div>

      <KineticProjectText
        text={getQuietMeta(active)}
        direction={direction}
        scramble
        as="p"
        className="mt-4 font-mono-archival text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)]"
      />

      <button
        type="button"
        onClick={() => onOpenCaseStudy(active.slug)}
        className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--surface-chrome)] px-5 py-2 text-xs font-medium text-[var(--ink-primary)] backdrop-blur-sm hover:border-[var(--accent-brand)] hover:text-[var(--accent-ink)]"
      >
        Read Case Study
      </button>

      {showControls && onPrev && onNext && onSelect && (
        <div className="mt-7 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onPrev}
            disabled={disablePrev}
            data-cursor="PREV"
            aria-label="Previous project"
            className="rounded-full border border-[var(--border-hairline)] px-3 py-1.5 font-mono-archival text-[11px] whitespace-nowrap text-[var(--ink-secondary)] transition hover:border-[var(--accent-brand)] hover:text-[var(--ink-primary)] disabled:pointer-events-none disabled:opacity-35"
          >
            ←
          </button>
          <div className="flex items-center gap-1.5 px-1">
            {flagshipProjects.map((p, idx) => (
              <button
                key={p.slug}
                type="button"
                aria-label={`Select ${p.title}`}
                aria-pressed={idx === activeIdx}
                onClick={() => onSelect(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === activeIdx
                    ? "w-6 bg-[var(--accent-brand)]"
                    : "w-1.5 bg-[var(--ink-muted)]/35 hover:bg-[var(--ink-muted)]"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={onNext}
            disabled={disableNext}
            data-cursor="NEXT"
            aria-label="Next project"
            className="rounded-full border border-[var(--border-hairline)] px-3 py-1.5 font-mono-archival text-[11px] whitespace-nowrap text-[var(--ink-secondary)] transition hover:border-[var(--accent-brand)] hover:text-[var(--ink-primary)] disabled:pointer-events-none disabled:opacity-35"
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}

export function OrbitalWorkShowcase({
  onScrollToY,
  onOpenCaseStudy,
}: {
  onScrollToY?: (top: number, duration?: number) => void;
  onOpenCaseStudy?: (slug: FlagshipProject["slug"]) => void;
} = {}) {
  const isOrbital3D = useSyncExternalStore(
    subscribeOrbitCapabilities,
    getOrbitEnabledSnapshot,
    () => false
  );
  const isPortrait = useSyncExternalStore(
    subscribeOrbitCapabilities,
    getPortraitSnapshot,
    () => false
  );
  const tier = isPortrait ? "mobile" : getGraphicsTier();
  const { theme } = useStudioTheme();

  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const count = flagshipProjects.length;
  const active = flagshipProjects[activeIdx];

  const runwayRef = useRef<HTMLDivElement | null>(null);
  const smoothFloatRef = useRef(0);
  const velocityRef = useRef(0);
  const lastRoundedRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const snapTimerRef = useRef<number | null>(null);
  const snapLockTimerRef = useRef<number | null>(null);
  const isSnappingRef = useRef(false);
  const touchStartXRef = useRef<number | null>(null);

  const handleOpenCaseStudy = useCallback(
    (slug: FlagshipProject["slug"]) => {
      if (onOpenCaseStudy) onOpenCaseStudy(slug);
    },
    [onOpenCaseStudy]
  );

  const scrollToProject = useCallback(
    (targetIndex: number) => {
      const clamped = Math.max(0, Math.min(count - 1, targetIndex));
      if (!isOrbital3D) {
        setDirection(clamped >= lastRoundedRef.current ? 1 : -1);
        lastRoundedRef.current = clamped;
        setActiveIdx(clamped);
        return;
      }
      const runway = runwayRef.current;
      if (!runway) return;
      const rect = runway.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) return;
      const runwayDocTop = window.scrollY + rect.top;
      const ratio = count > 1 ? clamped / (count - 1) : 0;
      const targetTop = runwayDocTop + ratio * scrollable;
      if (onScrollToY) {
        onScrollToY(targetTop, 0.78);
      } else {
        window.scrollTo({ top: targetTop, behavior: "smooth" });
      }
    },
    [count, isOrbital3D, onScrollToY]
  );

  useEffect(() => {
    const timer = window.setTimeout(() => preloadOrbitalAssets(flagshipProjects), 250);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isOrbital3D) return;

    const computeRunwayState = () => {
      const runway = runwayRef.current;
      if (!runway) {
        return { rawProgress: 0, targetFloat: 0, runwayDocTop: 0, scrollable: 0 };
      }
      const rect = runway.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) {
        return { rawProgress: 0, targetFloat: 0, runwayDocTop: 0, scrollable: 0 };
      }
      const rawProgress = Math.min(1, Math.max(0, -rect.top / scrollable));
      const targetFloat = rawProgress * Math.max(0, count - 1);
      return {
        rawProgress,
        targetFloat,
        runwayDocTop: window.scrollY + rect.top,
        scrollable,
      };
    };

    const tick = () => {
      const { targetFloat } = computeRunwayState();
      const diff = targetFloat - smoothFloatRef.current;

      if (Math.abs(diff) < 0.0005 && Math.abs(velocityRef.current) < 0.001) {
        smoothFloatRef.current = targetFloat;
        velocityRef.current = 0;
        const rounded = Math.round(targetFloat);
        if (rounded !== lastRoundedRef.current) {
          setDirection(rounded >= lastRoundedRef.current ? 1 : -1);
          lastRoundedRef.current = rounded;
          setActiveIdx(rounded);
        }
        rafIdRef.current = null;
        return;
      }

      const prevFloat = smoothFloatRef.current;
      smoothFloatRef.current += diff * 0.22;
      const instVel = (smoothFloatRef.current - prevFloat) * 18;
      velocityRef.current = velocityRef.current * 0.72 + instVel * 0.28;

      const rounded = Math.round(smoothFloatRef.current);
      if (rounded !== lastRoundedRef.current) {
        setDirection(rounded >= lastRoundedRef.current ? 1 : -1);
        lastRoundedRef.current = rounded;
        setActiveIdx(rounded);
      }

      rafIdRef.current = requestAnimationFrame(tick);
    };

    const cancelSnap = () => {
      if (snapTimerRef.current !== null) {
        window.clearTimeout(snapTimerRef.current);
        snapTimerRef.current = null;
      }
      if (snapLockTimerRef.current !== null) {
        window.clearTimeout(snapLockTimerRef.current);
        snapLockTimerRef.current = null;
      }
      isSnappingRef.current = false;
    };

    const scheduleSnap = () => {
      if (isSnappingRef.current) return;
      if (snapTimerRef.current !== null) {
        window.clearTimeout(snapTimerRef.current);
      }
      snapTimerRef.current = window.setTimeout(() => {
        snapTimerRef.current = null;
        const { rawProgress, targetFloat, runwayDocTop, scrollable } = computeRunwayState();
        if (rawProgress <= 0.025 || rawProgress >= 0.975 || scrollable <= 0) return;
        const nearestIdx = Math.round(targetFloat);
        if (Math.abs(targetFloat - nearestIdx) <= 0.02) return;

        const ratio = count > 1 ? nearestIdx / (count - 1) : 0;
        const snapTop = runwayDocTop + ratio * scrollable;
        isSnappingRef.current = true;
        if (snapLockTimerRef.current !== null) {
          window.clearTimeout(snapLockTimerRef.current);
        }
        snapLockTimerRef.current = window.setTimeout(() => {
          isSnappingRef.current = false;
          snapLockTimerRef.current = null;
        }, 520);

        if (onScrollToY) {
          onScrollToY(snapTop, 0.42);
        } else {
          window.scrollTo({ top: snapTop, behavior: "smooth" });
        }
      }, 145);
    };

    const scheduleTick = (withSnap = true) => {
      if (rafIdRef.current === null) {
        rafIdRef.current = requestAnimationFrame(tick);
      }
      if (withSnap) {
        scheduleSnap();
      }
    };

    const onScroll = () => scheduleTick(true);
    const onResize = () => scheduleTick(false);
    const onUserInterrupt = () => cancelSnap();

    const { targetFloat: initialTarget } = computeRunwayState();
    smoothFloatRef.current = initialTarget;
    scheduleTick(false);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("wheel", onUserInterrupt, { passive: true });
    window.addEventListener("touchstart", onUserInterrupt, { passive: true });
    window.addEventListener("pointerdown", onUserInterrupt, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("wheel", onUserInterrupt);
      window.removeEventListener("touchstart", onUserInterrupt);
      window.removeEventListener("pointerdown", onUserInterrupt);
      cancelSnap();
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [count, isOrbital3D, onScrollToY]);

  const stepFallback = (dir: -1 | 1) => {
    setDirection(dir);
    setActiveIdx((i) => modIndex(i + dir, count));
  };

  if (isOrbital3D) {
    return (
      <div
        ref={runwayRef}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
            e.preventDefault();
            scrollToProject(activeIdx - 1);
          } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
            e.preventDefault();
            scrollToProject(activeIdx + 1);
          }
        }}
        className="relative h-[340vh] outline-none md:h-[460vh]"
      >
        <div className="sticky top-0 relative h-dvh w-full overflow-hidden">
          {/* Layer 1: Dual-Wheel Three.js WebGL Curved Grainy Screens + 3D Beveled Emblem Slabs */}
          <OrbitalStage3D
            projects={flagshipProjects}
            activeIdx={activeIdx}
            smoothFloatRef={smoothFloatRef}
            velocityRef={velocityRef}
            theme={theme}
            isPortrait={isPortrait}
            tier={tier}
            onFocusIndex={scrollToProject}
            onOpenCaseStudy={handleOpenCaseStudy}
          />

          {/* Layer 2: Center Kinetic Text + CTA (Centered on Desktop, Tightened Directly Below Photos on Mobile) */}
          <div
            className={`pointer-events-none absolute inset-0 z-20 flex justify-center ${
              isPortrait ? "items-end pb-[8dvh]" : "items-center"
            }`}
          >
            <OrbitalCenterColumn
              active={active}
              activeIdx={activeIdx}
              direction={direction}
              count={count}
              showEmblemBelowCounter={isPortrait}
              onOpenCaseStudy={handleOpenCaseStudy}
            />
          </div>

          {/* Layer 3: Parallel Stack & Methods beside the Centered Right Emblem */}
          <div
            key={active.slug}
            className="pointer-events-none absolute top-1/2 z-20 hidden w-[15vw] max-w-[220px] -translate-y-1/2 xl:block"
            style={{ left: "calc(50% + 31.5%)" }}
          >
            <div className="kinetic-char-enter">
              <StackLogoStrip tools={active.methodsOrStack} align="start" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Responsive Mobile / Reduced-Motion Fallback
  const image = active.images[0];

  return (
    <div
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          stepFallback(-1);
        } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          stepFallback(1);
        }
      }}
      onTouchStart={(e) => {
        touchStartXRef.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        const startX = touchStartXRef.current;
        touchStartXRef.current = null;
        if (startX === null) return;
        const endX = e.changedTouches[0]?.clientX ?? startX;
        const deltaX = endX - startX;
        if (Math.abs(deltaX) > 42) {
          stepFallback(deltaX < 0 ? 1 : -1);
        }
      }}
      className="relative overflow-hidden px-6 py-20 outline-none sm:px-12"
    >
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col items-center gap-10">
          <button
            type="button"
            onClick={() => handleOpenCaseStudy(active.slug)}
            aria-label={`Read Case Study: ${active.title}`}
            data-cursor="READ CASE STUDY"
            className="group relative block aspect-[16/10] w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border-paper-edge)] bg-[#141312] p-2 shadow-[var(--shadow-lifted)]"
          >
            {image && (
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 576px"
                unoptimized
                className="object-contain p-2 transition-transform duration-500 group-hover:scale-[1.02]"
              />
            )}
            <div
              aria-hidden="true"
              className="screen-grain-overlay pointer-events-none absolute inset-0 mix-blend-overlay"
            />
          </button>

          <OrbitalCenterColumn
            active={active}
            activeIdx={activeIdx}
            direction={direction}
            count={count}
            onPrev={() => stepFallback(-1)}
            onNext={() => stepFallback(1)}
            onSelect={setActiveIdx}
            onOpenCaseStudy={handleOpenCaseStudy}
            showControls
          />

          <div className="flex w-full max-w-md flex-row items-center gap-4 sm:gap-5">
            <button
              type="button"
              onClick={() => handleOpenCaseStudy(active.slug)}
              data-cursor="READ CASE STUDY"
              aria-label={`Read Case Study: ${active.title}`}
              className="block shrink-0"
            >
              <ProjectAppEmblem slug={active.slug} size="lg" />
            </button>

            <div className="min-w-0 flex-1 text-left">
              <StackLogoStrip tools={active.methodsOrStack} align="start" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
