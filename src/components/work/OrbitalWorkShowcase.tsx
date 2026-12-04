"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { flagshipProjects } from "@/data/projects";
import type { FlagshipProject } from "@/data/types";
import { ProjectAppEmblem, StackLogoStrip } from "./ProjectBrandMarks";

function modIndex(i: number, len: number): number {
  return ((i % len) + len) % len;
}

function subscribeDesktopOrbit(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mqDesktop = window.matchMedia("(min-width: 1024px)");
  const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  mqDesktop.addEventListener("change", cb);
  mqReduced.addEventListener("change", cb);
  return () => {
    mqDesktop.removeEventListener("change", cb);
    mqReduced.removeEventListener("change", cb);
  };
}

function getDesktopOrbitSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(min-width: 1024px)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Shared curved screen bezel with animated film grain and inner glass vignette. */
function GrainyScreenFrame({
  project,
  sizes,
  hoverZoom = false,
}: {
  project: FlagshipProject;
  sizes: string;
  hoverZoom?: boolean;
}) {
  const image = project.images[0];

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[12px] bg-[#181614] p-2">
      {image && (
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          unoptimized
          className={
            hoverZoom
              ? "object-contain transition-transform duration-500 group-hover:scale-[1.02]"
              : "object-contain"
          }
        />
      )}
      <div
        aria-hidden="true"
        className="screen-grain-overlay pointer-events-none absolute inset-0 mix-blend-overlay"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[12px]"
        style={{
          boxShadow:
            "inset 0 0 36px rgba(17, 16, 15, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.2)",
        }}
      />
    </div>
  );
}

/** Minimalist center project identity, status pills, CTA, and navigation controls. */
function OrbitalCenterColumn({
  active,
  activeIdx,
  count,
  onPrev,
  onNext,
  onSelect,
  disablePrev = false,
  disableNext = false,
}: {
  active: FlagshipProject;
  activeIdx: number;
  count: number;
  onPrev: () => void;
  onNext: () => void;
  onSelect: (index: number) => void;
  disablePrev?: boolean;
  disableNext?: boolean;
}) {
  return (
    <div className="relative z-30 flex flex-col items-center px-2 text-center">
      <span className="font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
        N°{active.index} / 0{count}
      </span>

      <h3
        className="mt-3 font-medium tracking-[-0.03em] text-[var(--ink-primary)]"
        style={{ fontSize: "clamp(1.85rem, 3vw, 2.65rem)", lineHeight: 1.08 }}
      >
        {active.title}
      </h3>

      <p className="mt-3 max-w-sm text-sm leading-relaxed text-[var(--ink-secondary)]">
        {active.tagline}
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2 font-mono-archival text-[10px] uppercase tracking-[0.1em]">
        <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[var(--accent-ink)]">
          {active.status}
        </span>
        <span className="rounded-full border border-[var(--border-hairline)] px-3 py-1 text-[var(--ink-muted)]">
          {active.displayDate}
        </span>
      </div>

      <Link
        href={`/work/${active.slug}`}
        data-cursor="READ CASE STUDY"
        className="mt-7 inline-flex items-center gap-2 rounded-full border border-[var(--border-paper-edge)] bg-[var(--surface-popover)] px-5 py-2.5 text-xs font-medium text-[var(--ink-primary)] shadow-sm transition hover:border-[var(--accent-brand)] hover:text-[var(--accent-ink)]"
      >
        Read Case Study →
      </Link>

      <div className="mt-8 flex items-center gap-2.5">
        <button
          type="button"
          onClick={onPrev}
          disabled={disablePrev}
          data-cursor="PREV"
          aria-label="Previous project"
          className="rounded-full border border-[var(--border-hairline)] px-3 py-1.5 font-mono-archival text-[11px] whitespace-nowrap text-[var(--ink-secondary)] transition hover:border-[var(--accent-brand)] hover:text-[var(--ink-primary)] disabled:pointer-events-none disabled:opacity-35"
        >
          ← Prev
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
          Next →
        </button>
      </div>
    </div>
  );
}

export function OrbitalWorkShowcase() {
  const isDesktopOrbit = useSyncExternalStore(
    subscribeDesktopOrbit,
    getDesktopOrbitSnapshot,
    () => false
  );

  const [activeIdx, setActiveIdx] = useState(0);
  const count = flagshipProjects.length;
  const active = flagshipProjects[activeIdx];

  const runwayRef = useRef<HTMLDivElement | null>(null);
  const leftRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const rightRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stackRefs = useRef<(HTMLDivElement | null)[]>([]);

  const smoothFloatRef = useRef(0);
  const lastRoundedRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const scrollToProject = useCallback(
    (targetIndex: number) => {
      const clamped = Math.max(0, Math.min(count - 1, targetIndex));
      if (!isDesktopOrbit) {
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
      window.scrollTo({ top: targetTop, behavior: "smooth" });
    },
    [count, isDesktopOrbit]
  );

  useEffect(() => {
    if (!isDesktopOrbit) return;

    const computeTargetFloat = (): number => {
      const runway = runwayRef.current;
      if (!runway) return 0;
      const rect = runway.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) return 0;
      const clampedProgress = Math.min(1, Math.max(0, -rect.top / scrollable));
      return clampedProgress * Math.max(0, count - 1);
    };

    const applyOrbitalTransforms = (smoothFloat: number) => {
      for (let i = 0; i < count; i += 1) {
        const d = i - smoothFloat;
        const absD = Math.abs(d);
        const theta = d * 0.56;

        const leftEl = leftRefs.current[i];
        if (leftEl) {
          const tx = (Math.cos(theta) - 1) * 230;
          const ty = Math.sin(theta) * 390;
          const rot = d * 15;
          const scale = Math.max(0.56, 1 - absD * 0.24);
          const opacity = Math.max(0, 1 - absD * 0.62);
          const zIndex = 20 - Math.round(absD * 5);

          leftEl.style.transform = `translate3d(calc(-50% + ${tx.toFixed(2)}px), calc(-50% + ${ty.toFixed(2)}px), 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
          leftEl.style.opacity = opacity.toFixed(4);
          leftEl.style.zIndex = String(zIndex);
          leftEl.style.pointerEvents = opacity > 0.08 ? "auto" : "none";
          leftEl.tabIndex = opacity > 0.08 ? 0 : -1;
        }

        const rightEl = rightRefs.current[i];
        if (rightEl) {
          const rTx = (1 - Math.cos(theta)) * 180;
          const rTy = Math.sin(theta) * 330;
          const rRot = -d * 13;
          const rScale = Math.max(0.54, 1 - absD * 0.26);
          const rOpacity = Math.max(0, 1 - absD * 0.62);
          const rZIndex = 20 - Math.round(absD * 5);

          rightEl.style.transform = `translate3d(${rTx.toFixed(2)}px, calc(-50% + ${rTy.toFixed(2)}px), 0) rotate(${rRot.toFixed(2)}deg) scale(${rScale.toFixed(4)})`;
          rightEl.style.opacity = rOpacity.toFixed(4);
          rightEl.style.zIndex = String(rZIndex);
          rightEl.style.pointerEvents = rOpacity > 0.08 ? "auto" : "none";
        }

        const stackEl = stackRefs.current[i];
        if (stackEl) {
          const stackOpacity = Math.max(0, 1 - absD * 1.6);
          stackEl.style.opacity = stackOpacity.toFixed(4);
          stackEl.style.pointerEvents = stackOpacity > 0.08 ? "auto" : "none";
        }
      }
    };

    const tick = () => {
      const targetFloat = computeTargetFloat();
      const diff = targetFloat - smoothFloatRef.current;

      if (Math.abs(diff) < 0.0005) {
        smoothFloatRef.current = targetFloat;
        applyOrbitalTransforms(targetFloat);
        const rounded = Math.round(targetFloat);
        if (rounded !== lastRoundedRef.current) {
          lastRoundedRef.current = rounded;
          setActiveIdx(rounded);
        }
        rafIdRef.current = null;
        return;
      }

      smoothFloatRef.current += diff * 0.16;
      applyOrbitalTransforms(smoothFloatRef.current);

      const rounded = Math.round(smoothFloatRef.current);
      if (rounded !== lastRoundedRef.current) {
        lastRoundedRef.current = rounded;
        setActiveIdx(rounded);
      }

      rafIdRef.current = requestAnimationFrame(tick);
    };

    const scheduleTick = () => {
      if (rafIdRef.current === null) {
        rafIdRef.current = requestAnimationFrame(tick);
      }
    };

    const initialTarget = computeTargetFloat();
    smoothFloatRef.current = initialTarget;
    applyOrbitalTransforms(initialTarget);
    scheduleTick();

    window.addEventListener("scroll", scheduleTick, { passive: true });
    window.addEventListener("resize", scheduleTick, { passive: true });

    return () => {
      window.removeEventListener("scroll", scheduleTick);
      window.removeEventListener("resize", scheduleTick);
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [count, isDesktopOrbit]);

  const stepFallback = (dir: -1 | 1) => {
    setActiveIdx((i) => modIndex(i + dir, count));
  };

  if (isDesktopOrbit) {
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
        className="studio-grid-bg relative h-[440vh] border-y border-[var(--border-hairline)] bg-[var(--bg-wall)] outline-none"
      >
        <div className="sticky top-0 flex h-dvh w-full flex-col overflow-hidden px-6 pt-20 pb-8 sm:px-10 lg:px-12">
          <div className="mx-auto flex w-full max-w-7xl shrink-0 items-baseline justify-between border-b border-[var(--border-hairline)] pb-3">
            <h2 className="font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              Selected Work
            </h2>
            <span className="font-mono-archival text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              N°{active.index} / 0{count}
            </span>
          </div>

          {/* 3-Zone Sticky Orbital Stage */}
          <div className="mx-auto grid min-h-0 w-full max-w-7xl flex-1 grid-cols-[1.15fr_0.85fr_1fr] items-center gap-6 xl:gap-10">
            {/* LEFT ARC: Curved Grainy Project Screens */}
            <div className="relative h-full min-h-[440px]">
              {flagshipProjects.map((project, i) => {
                const isCentered = i === activeIdx;
                return (
                  <Link
                    key={project.slug}
                    ref={(el) => {
                      leftRefs.current[i] = el;
                    }}
                    href={`/work/${project.slug}`}
                    onClick={(e) => {
                      if (!isCentered) {
                        e.preventDefault();
                        scrollToProject(i);
                      }
                    }}
                    data-cursor={isCentered ? "READ CASE STUDY" : "FOCUS PROJECT"}
                    aria-label={
                      isCentered
                        ? `Read Case Study: ${project.title}`
                        : `Focus project: ${project.title}`
                    }
                    style={{
                      transformOrigin: "center center",
                      willChange: "transform, opacity",
                    }}
                    className="group absolute top-1/2 left-1/2 block w-[min(100%,440px)] overflow-hidden rounded-2xl border border-[var(--border-paper-edge)] bg-[#141312] p-1.5 shadow-[var(--shadow-lifted)] transition-colors duration-300 hover:border-[var(--accent-brand)]"
                  >
                    <GrainyScreenFrame
                      project={project}
                      sizes="(max-width: 1280px) 36vw, 440px"
                      hoverZoom
                    />
                  </Link>
                );
              })}
            </div>

            {/* CENTER COLUMN: Pure Minimalism */}
            <OrbitalCenterColumn
              active={active}
              activeIdx={activeIdx}
              count={count}
              onPrev={() => scrollToProject(activeIdx - 1)}
              onNext={() => scrollToProject(activeIdx + 1)}
              onSelect={scrollToProject}
              disablePrev={activeIdx === 0}
              disableNext={activeIdx === count - 1}
            />

            {/* RIGHT ARC: Beveled App Emblem + Parallel Stack & Methods */}
            <div className="relative h-full min-h-[440px]">
              {flagshipProjects.map((project, i) => {
                const isCentered = i === activeIdx;
                return (
                  <div
                    key={project.slug}
                    ref={(el) => {
                      rightRefs.current[i] = el;
                    }}
                    // Pivot around the emblem center so adjacent items orbit without swinging into the center column.
                    style={{
                      transformOrigin: "56px 50%",
                      willChange: "transform, opacity",
                    }}
                    className="absolute top-1/2 left-0 flex w-full max-w-[390px] flex-row items-center gap-4 sm:gap-5"
                  >
                    <Link
                      href={`/work/${project.slug}`}
                      onClick={(e) => {
                        if (!isCentered) {
                          e.preventDefault();
                          scrollToProject(i);
                        }
                      }}
                      data-cursor={isCentered ? "READ CASE STUDY" : "FOCUS PROJECT"}
                      aria-label={
                        isCentered
                          ? `Read Case Study: ${project.title}`
                          : `Focus project: ${project.title}`
                      }
                      tabIndex={isCentered ? 0 : -1}
                      className="block shrink-0 transition-transform duration-300 hover:scale-[1.03]"
                    >
                      <ProjectAppEmblem slug={project.slug} size="lg" />
                    </Link>

                    <div
                      ref={(el) => {
                        stackRefs.current[i] = el;
                      }}
                      style={{ willChange: "opacity" }}
                      className="min-w-0 flex-1 space-y-2 text-left"
                    >
                      <p className="font-mono-archival text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                        Stack &amp; Methods
                      </p>
                      <StackLogoStrip tools={project.methodsOrStack} align="start" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Responsive Fallback (< 1024px or prefers-reduced-motion: reduce)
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
      className="studio-grid-bg relative overflow-hidden border-y border-[var(--border-hairline)] bg-[var(--bg-wall)] px-6 py-20 outline-none sm:px-12"
    >
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 flex items-baseline justify-between border-b border-[var(--border-hairline)] pb-4">
          <h2 className="font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            Selected Work
          </h2>
          <span className="font-mono-archival text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
            N°{active.index} / 0{count}
          </span>
        </div>

        <div className="flex flex-col items-center gap-10">
          <Link
            href={`/work/${active.slug}`}
            aria-label={`Read Case Study: ${active.title}`}
            data-cursor="READ CASE STUDY"
            className="group relative block w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border-paper-edge)] bg-[#141312] p-1.5 shadow-[var(--shadow-lifted)]"
          >
            <GrainyScreenFrame
              key={active.slug}
              project={active}
              sizes="(max-width: 1024px) 100vw, 576px"
            />
          </Link>

          <OrbitalCenterColumn
            active={active}
            activeIdx={activeIdx}
            count={count}
            onPrev={() => stepFallback(-1)}
            onNext={() => stepFallback(1)}
            onSelect={setActiveIdx}
          />

          {/* Horizontal Side-by-Side Emblem + Stack & Methods */}
          <div className="flex w-full max-w-md flex-row items-center gap-4 sm:gap-5">
            <Link
              href={`/work/${active.slug}`}
              data-cursor="READ CASE STUDY"
              aria-label={`Read Case Study: ${active.title}`}
              className="block shrink-0"
            >
              <ProjectAppEmblem slug={active.slug} size="lg" />
            </Link>

            <div className="min-w-0 flex-1 space-y-2 text-left">
              <p className="font-mono-archival text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                Stack &amp; Methods
              </p>
              <StackLogoStrip tools={active.methodsOrStack} align="start" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
