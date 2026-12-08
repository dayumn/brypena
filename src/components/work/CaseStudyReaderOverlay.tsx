"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { flagshipProjects } from "@/data/projects";
import type { FlagshipProject } from "@/data/types";
import { useStudioCursor } from "@/components/studio/StudioCursor";
import { acquireScrollLock } from "@/lib/scroll-lock";
import { ProjectAppEmblem } from "./ProjectBrandMarks";
import { CaseStudyReaderBody } from "./CaseStudyReaderBody";

let hasShownCaseStudySwipeHint = false;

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
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [nudgeSwipe] = useState(() => {
    if (hasShownCaseStudySwipeHint) return false;
    hasShownCaseStudySwipeHint = true;
    return true;
  });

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

  // Lock root page scroll via ref-counted lock & clear lingering trigger cursor label while open
  useEffect(() => {
    if (!project) return;
    setCursorLabel(null);
    return acquireScrollLock();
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

  if (!project || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} reader`}
      data-lenis-prevent
      onWheel={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onClick={triggerClose}
      className={`fixed inset-0 z-[90] flex touch-none flex-col items-center justify-center bg-[#0E0D0C]/72 pb-[calc(6rem+env(safe-area-inset-bottom))] pl-[calc(0.75rem+env(safe-area-inset-left))] pr-[calc(0.75rem+env(safe-area-inset-right))] pt-[calc(1rem+env(safe-area-inset-top))] backdrop-blur-md transition-opacity duration-200 sm:pl-[calc(1.25rem+env(safe-area-inset-left))] sm:pr-[calc(1.25rem+env(safe-area-inset-right))] ${
        closing ? "opacity-0" : "opacity-100"
      }`}
    >
      <motion.div
        key={project.slug}
        initial={nudgeSwipe ? { x: 0 } : { opacity: 0.78, x: 14 }}
        animate={nudgeSwipe ? { x: [0, -14, 0] } : { opacity: 1, x: 0 }}
        transition={
          nudgeSwipe
            ? { duration: 0.72, delay: 0.25, ease: [0.22, 1, 0.36, 1] }
            : { duration: 0.2, ease: [0.22, 1, 0.36, 1] }
        }
        onTouchStart={(e) => {
          const t = e.touches[0];
          touchStartRef.current = t ? { x: t.clientX, y: t.clientY } : null;
        }}
        onTouchEnd={(e) => {
          const start = touchStartRef.current;
          touchStartRef.current = null;
          if (!start) return;
          const end = e.changedTouches[0];
          if (!end) return;
          const dx = end.clientX - start.x;
          const dy = end.clientY - start.y;
          if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.35) {
            if (dx < 0 && nextProject) onSelectSlug(nextProject.slug);
            else if (dx > 0 && prevProject) onSelectSlug(prevProject.slug);
          }
        }}
        onClick={(e) => e.stopPropagation()}
        className={`flex h-[78dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[var(--border-paper-edge)] bg-[var(--bg-wall)] text-[var(--ink-primary)] shadow-[0_32px_90px_-16px_rgba(0,0,0,0.65)] ${
          closing ? "reader-window-exit" : ""
        }`}
      >
        {/* Compact Reader Titlebar */}
        <header className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--surface-popover)] px-3 backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={triggerClose}
                aria-label="Close reader"
                className="group flex h-2.5 w-2.5 cursor-pointer items-center justify-center rounded-full bg-[#FF5F56] text-[#4C0D09]"
              >
                <X className="h-2 w-2 opacity-0 transition-opacity group-hover:opacity-100" />
              </button>
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]/85" />
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[#27C93F]/85" />
            </div>

            <div className="flex min-w-0 items-center gap-1.5 border-l border-[var(--border-hairline)] pl-2.5">
              <ProjectAppEmblem slug={project.slug} size="xs" />
              <span className="truncate font-mono-archival text-[10.5px] font-medium text-[var(--ink-primary)]">
                {project.title}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/work/${project.slug}`}
              className="hidden rounded-md border border-[var(--border-hairline)] px-2 py-0.5 font-mono-archival text-[9.5px] text-[var(--ink-secondary)] transition hover:border-[var(--accent-brand)] hover:text-[var(--ink-primary)] sm:inline-block"
            >
              Open Full Page ↗
            </Link>
            <button
              type="button"
              onClick={triggerClose}
              className="hidden cursor-pointer rounded border border-[var(--border-hairline)] px-1.5 py-0.5 font-mono-archival text-[9px] uppercase text-[var(--ink-muted)] transition hover:text-[var(--ink-primary)] md:inline-flex"
            >
              esc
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
          onWheel={(e) => e.stopPropagation()}
          onScroll={(e) => {
            const el = e.currentTarget;
            const max = Math.max(1, el.scrollHeight - el.clientHeight);
            setReadProgress(Math.max(0, Math.min(1, el.scrollTop / max)));
          }}
          className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain px-5 py-7 sm:px-10 sm:py-10"
        >
          <article className="mx-auto max-w-3xl">
            <CaseStudyReaderBody project={project} />
          </article>
        </div>
      </motion.div>

      {/* Fixed Bottom Controls Outside Window + Close Hint */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="fixed bottom-5 left-1/2 z-[92] flex -translate-x-1/2 flex-col items-center gap-2"
      >
        <div className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-white/30 bg-[#171614]/92 p-1.5 font-mono-archival shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-md">
          <button
            type="button"
            aria-label="Previous case study"
            onClick={() => prevProject && onSelectSlug(prevProject.slug)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/38 bg-[#24221F] text-[#FAF6EE] transition hover:border-[#E59C68] hover:bg-[#2E2A26] hover:text-[#E59C68] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E59C68]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="px-2.5 text-[12px] font-medium tracking-[0.14em] text-[#FAF6EE]">
            {project.index} / 05
          </span>
          <button
            type="button"
            aria-label="Next case study"
            onClick={() => nextProject && onSelectSlug(nextProject.slug)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/38 bg-[#24221F] text-[#FAF6EE] transition hover:border-[#E59C68] hover:bg-[#2E2A26] hover:text-[#E59C68] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E59C68]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <p className="pointer-events-none whitespace-nowrap rounded-full bg-[#171614]/82 px-3 py-0.5 font-mono-archival text-[11px] tracking-[0.06em] text-[#F2ECE2]">
          <span className="md:hidden">Tap outside to close</span>
          <span className="hidden md:inline">Click outside to close</span>
        </p>
      </div>
    </div>,
    document.body
  );
}
