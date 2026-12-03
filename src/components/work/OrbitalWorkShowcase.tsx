"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { flagshipProjects } from "@/data/projects";
import { ProjectAppEmblem, StackLogoStrip } from "./ProjectBrandMarks";

function modIndex(i: number, len: number): number {
  return ((i % len) + len) % len;
}

export function OrbitalWorkShowcase() {
  const [activeIdx, setActiveIdx] = useState(0);
  const count = flagshipProjects.length;

  const prevIdx = modIndex(activeIdx - 1, count);
  const nextIdx = modIndex(activeIdx + 1, count);

  const active = flagshipProjects[activeIdx];
  const prev = flagshipProjects[prevIdx];
  const next = flagshipProjects[nextIdx];

  const step = (dir: -1 | 1) => {
    setActiveIdx((i) => modIndex(i + dir, count));
  };

  return (
    <div
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          step(-1);
        } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          step(1);
        }
      }}
      className="studio-grid-bg relative overflow-hidden border-y border-[var(--border-hairline)] bg-[var(--bg-wall)] px-6 py-20 outline-none sm:px-12 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex items-baseline justify-between border-b border-[var(--border-hairline)] pb-4">
          <h2 className="font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            Selected Work
          </h2>
          <span className="font-mono-archival text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
            N°{active.index} / 0{count}
          </span>
        </div>

        {/* 3-Zone Orbital Stage: Left Curved Grainy Screens | Center Concise Info | Right App Logo + Stack */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.18fr_0.92fr_0.82fr]">
          {/* LEFT ARC: Living Grainy Project Screens */}
          <div className="relative flex flex-col items-center lg:items-start">
            {/* Prev Orbit Peek */}
            <button
              type="button"
              onClick={() => step(-1)}
              data-cursor="PREVIOUS"
              aria-label={`Preview previous project ${prev.title}`}
              className="mb-3 hidden w-52 -translate-x-4 -rotate-6 overflow-hidden rounded-xl border border-[var(--border-hairline)] opacity-45 shadow-sm transition duration-300 hover:opacity-80 lg:block"
            >
              {prev.images[0] && (
                <div className="relative aspect-[16/10] w-full bg-[#171614]">
                  <Image
                    src={prev.images[0].src}
                    alt={prev.images[0].alt}
                    fill
                    sizes="220px"
                    unoptimized
                    className="object-cover object-top"
                  />
                  <div className="screen-grain-overlay pointer-events-none absolute inset-0" />
                </div>
              )}
            </button>

            {/* Active Curved Grainy Screen */}
            <Link
              href={`/work/${active.slug}`}
              aria-label={`Read Case Study: ${active.title}`}
              data-cursor="READ CASE STUDY"
              className="group relative block w-full max-w-xl -rotate-[1deg] overflow-hidden rounded-2xl border border-[var(--border-paper-edge)] bg-[#141312] p-1.5 shadow-[var(--shadow-lifted)] transition duration-500 hover:rotate-0 hover:scale-[1.012]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[12px] bg-[#1A1816] p-2">
                {active.images[0] && (
                  <Image
                    key={active.slug}
                    src={active.images[0].src}
                    alt={active.images[0].alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 580px"
                    unoptimized
                    className="object-contain transition duration-500 group-hover:scale-[1.02]"
                  />
                )}
                {/* Living CRT/Screen Grain + Vignette Curvature */}
                <div
                  aria-hidden="true"
                  className="screen-grain-overlay pointer-events-none absolute inset-0 mix-blend-overlay"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[12px]"
                  style={{
                    boxShadow:
                      "inset 0 0 36px rgba(17, 16, 15, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.22)",
                  }}
                />
              </div>
            </Link>

            {/* Next Orbit Peek */}
            <button
              type="button"
              onClick={() => step(1)}
              data-cursor="NEXT"
              aria-label={`Preview next project ${next.title}`}
              className="mt-3 hidden w-52 translate-x-6 rotate-6 overflow-hidden rounded-xl border border-[var(--border-hairline)] opacity-45 shadow-sm transition duration-300 hover:opacity-80 lg:block"
            >
              {next.images[0] && (
                <div className="relative aspect-[16/10] w-full bg-[#171614]">
                  <Image
                    src={next.images[0].src}
                    alt={next.images[0].alt}
                    fill
                    sizes="220px"
                    unoptimized
                    className="object-cover object-top"
                  />
                  <div className="screen-grain-overlay pointer-events-none absolute inset-0" />
                </div>
              )}
            </button>
          </div>

          {/* CENTER COLUMN: Minimal Identity, Single Tagline, Date & CTA */}
          <div className="flex flex-col items-center text-center">
            <span className="font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              N°{active.index} / 0{count}
            </span>

            <h3
              className="mt-3 font-medium tracking-[-0.03em] text-[var(--ink-primary)]"
              style={{ fontSize: "clamp(1.85rem, 3.2vw, 2.75rem)", lineHeight: 1.08 }}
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

            {/* Orbital Switch Controls */}
            <div className="mt-9 flex items-center gap-3">
              <button
                type="button"
                onClick={() => step(-1)}
                data-cursor="PREV"
                aria-label="Previous project"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] font-mono-archival text-xs text-[var(--ink-secondary)] transition hover:border-[var(--accent-brand)] hover:text-[var(--ink-primary)]"
              >
                ←
              </button>
              <div className="flex items-center gap-1.5">
                {flagshipProjects.map((p, idx) => (
                  <button
                    key={p.slug}
                    type="button"
                    aria-label={`Select ${p.title}`}
                    aria-pressed={idx === activeIdx}
                    onClick={() => setActiveIdx(idx)}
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
                onClick={() => step(1)}
                data-cursor="NEXT"
                aria-label="Next project"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] font-mono-archival text-xs text-[var(--ink-secondary)] transition hover:border-[var(--accent-brand)] hover:text-[var(--ink-primary)]"
              >
                →
              </button>
            </div>
          </div>

          {/* RIGHT ARC: Beveled Application Emblem + Tech/Tool Stack Logos */}
          <div className="flex flex-col items-center gap-5 lg:items-start">
            <div className="flex items-center gap-4 lg:flex-col lg:items-start">
              <button
                type="button"
                onClick={() => step(-1)}
                data-cursor={prev.title.toUpperCase()}
                aria-label={`Jump to ${prev.title}`}
                className="hidden -rotate-6 opacity-40 transition hover:opacity-75 lg:block lg:translate-x-10"
              >
                <ProjectAppEmblem slug={prev.slug} size="sm" />
              </button>

              <Link
                href={`/work/${active.slug}`}
                data-cursor="READ CASE STUDY"
                className="block rotate-2 transition duration-300 hover:rotate-0"
              >
                <ProjectAppEmblem slug={active.slug} size="lg" />
              </Link>

              <button
                type="button"
                onClick={() => step(1)}
                data-cursor={next.title.toUpperCase()}
                aria-label={`Jump to ${next.title}`}
                className="hidden rotate-6 opacity-40 transition hover:opacity-75 lg:block lg:translate-x-8"
              >
                <ProjectAppEmblem slug={next.slug} size="sm" />
              </button>
            </div>

            <div className="w-full max-w-xs space-y-2 text-center lg:text-left">
              <p className="font-mono-archival text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                Stack &amp; Methods
              </p>
              <StackLogoStrip tools={active.methodsOrStack} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
