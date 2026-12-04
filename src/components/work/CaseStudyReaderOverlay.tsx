"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { flagshipProjects } from "@/data/projects";
import type { FlagshipProject } from "@/data/types";
import { useStudioCursor } from "@/components/studio/StudioCursor";
import { ProjectAppEmblem } from "./ProjectBrandMarks";
import { CaseStudyReaderBody } from "./CaseStudyReaderBody";

export function CaseStudyReaderOverlay({
  slug,
  onSelectSlug,
  onClose,
}: {
  slug: FlagshipProject["slug"] | null;
  onSelectSlug: (slug: FlagshipProject["slug"]) => void;
  onClose: () => void;
}) {
  const { setCursorLabel } = useStudioCursor();
  const [closing, setClosing] = useState(false);
  const [readProgress, setReadProgress] = useState(0);
  const scrollPaneRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentIdx = slug ? flagshipProjects.findIndex((p) => p.slug === slug) : -1;
  const project = currentIdx >= 0 ? flagshipProjects[currentIdx] : null;
  const prevProject =
    currentIdx >= 0
      ? flagshipProjects[(currentIdx - 1 + flagshipProjects.length) % flagshipProjects.length]
      : null;
  const nextProject =
    currentIdx >= 0
      ? flagshipProjects[(currentIdx + 1) % flagshipProjects.length]
      : null;

  const triggerClose = useCallback(() => {
    setClosing(true);
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      setClosing(false);
      onClose();
    }, 190);
  }, [onClose]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  // Lock background page scroll & clear lingering trigger cursor label while open
  useEffect(() => {
    if (!project) return;
    setCursorLabel(null);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [project, setCursorLabel]);

  // Reset reader scroll position cleanly when switching projects
  useEffect(() => {
    if (!slug) return;
    const raf = requestAnimationFrame(() => {
      if (scrollPaneRef.current) {
        scrollPaneRef.current.scrollTop = 0;
      }
      setReadProgress(0);
    });
    return () => cancelAnimationFrame(raf);
  }, [slug]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        triggerClose();
      } else if (e.key === "ArrowLeft" && prevProject) {
        e.preventDefault();
        onSelectSlug(prevProject.slug);
      } else if (e.key === "ArrowRight" && nextProject) {
        e.preventDefault();
        onSelectSlug(nextProject.slug);
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [nextProject, onSelectSlug, prevProject, project, triggerClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} reader`}
      onClick={triggerClose}
      className={`fixed inset-0 z-[75] flex items-center justify-center bg-[#0E0D0C]/72 p-2 backdrop-blur-md transition-opacity duration-200 sm:p-5 ${
        closing ? "opacity-0" : "opacity-100"
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`flex h-[90dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[var(--border-paper-edge)] bg-[var(--bg-wall)] text-[var(--ink-primary)] shadow-[0_32px_90px_-16px_rgba(0,0,0,0.65)] ${
          closing ? "reader-window-exit" : "reader-window-enter"
        }`}
      >
        {/* Desktop Reader Application Titlebar */}
        <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--surface-popover)] px-4 backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={triggerClose}
                data-cursor="CLOSE READER"
                aria-label="Close reader"
                className="h-3 w-3 rounded-full bg-[#C26D3A] transition hover:brightness-110"
              />
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-full bg-[var(--ink-muted)]/25"
              />
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-full bg-[var(--ink-muted)]/25"
              />
            </div>

            <div className="flex min-w-0 items-center gap-2 border-l border-[var(--border-hairline)] pl-3">
              <ProjectAppEmblem slug={project.slug} size="xs" />
              <span className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                {project.title}
              </span>
            </div>
          </div>

          <div className="hidden items-center gap-2 font-mono-archival text-[11px] text-[var(--ink-muted)] sm:flex">
            {prevProject && (
              <button
                type="button"
                onClick={() => onSelectSlug(prevProject.slug)}
                data-cursor="PREV"
                aria-label="Previous case study"
                className="rounded px-1.5 py-0.5 transition hover:bg-[var(--accent-soft)] hover:text-[var(--ink-primary)]"
              >
                ←
              </button>
            )}
            <span>{project.index} / 05</span>
            {nextProject && (
              <button
                type="button"
                onClick={() => onSelectSlug(nextProject.slug)}
                data-cursor="NEXT"
                aria-label="Next case study"
                className="rounded px-1.5 py-0.5 transition hover:bg-[var(--accent-soft)] hover:text-[var(--ink-primary)]"
              >
                →
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/work/${project.slug}`}
              data-cursor="FULL PAGE"
              className="hidden rounded-full border border-[var(--border-hairline)] px-2.5 py-1 font-mono-archival text-[10px] text-[var(--ink-secondary)] transition hover:border-[var(--accent-brand)] hover:text-[var(--ink-primary)] sm:inline-block"
            >
              Open Full Page ↗
            </Link>
            <button
              type="button"
              onClick={triggerClose}
              data-cursor="CLOSE"
              className="rounded-full border border-[var(--border-hairline)] px-2.5 py-1 font-mono-archival text-[10px] uppercase text-[var(--ink-secondary)] transition hover:border-[var(--accent-brand)] hover:text-[var(--ink-primary)]"
            >
              Esc
            </button>
          </div>
        </header>

        {/* Hairline Reading Progress Bar */}
        <div
          aria-hidden="true"
          className="h-[2px] w-full shrink-0 bg-[var(--border-hairline)]"
        >
          <div
            className="h-full bg-[var(--accent-brand)] transition-[width] duration-75"
            style={{ width: `${(readProgress * 100).toFixed(1)}%` }}
          />
        </div>

        {/* Independent Scrollable Desktop Reader Viewport */}
        <div
          ref={scrollPaneRef}
          data-lenis-prevent
          onScroll={(e) => {
            const el = e.currentTarget;
            const max = Math.max(1, el.scrollHeight - el.clientHeight);
            setReadProgress(Math.max(0, Math.min(1, el.scrollTop / max)));
          }}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-10 sm:px-12 sm:py-12"
        >
          <article className="mx-auto max-w-3xl">
            <CaseStudyReaderBody project={project} />

            {nextProject && (
              <div className="mt-10 flex items-center justify-between border-t border-[var(--border-hairline)] pt-6 text-xs font-medium">
                <button
                  type="button"
                  onClick={triggerClose}
                  data-cursor="CLOSE READER"
                  className="text-[var(--ink-secondary)] transition hover:text-[var(--ink-primary)]"
                >
                  ← Return to Selected Work
                </button>
                <button
                  type="button"
                  onClick={() => onSelectSlug(nextProject.slug)}
                  data-cursor="NEXT"
                  className="text-[var(--accent-ink)] underline underline-offset-4 transition hover:opacity-80"
                >
                  Next: {nextProject.title} →
                </button>
              </div>
            )}
          </article>
        </div>
      </div>
    </div>
  );
}
