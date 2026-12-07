"use client";

import Image from "next/image";
import { motion } from "motion/react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  FileDown,
  Mail,
  Send,
  X,
} from "lucide-react";
import { type ReactNode, type TouchEventHandler, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { publicResume } from "@/data/resume";
import { acquireScrollLock } from "@/lib/scroll-lock";
import type { ClusterFileItem } from "./types";

let hasShownQuickLookSwipeHint = false;

function MacWindowShell({
  ariaLabel,
  pathLabel,
  maxWidthClass = "max-w-lg",
  windowMotionKey,
  nudgeSwipe = false,
  onTouchStart,
  onTouchEnd,
  bottomControls,
  onClose,
  children,
}: {
  ariaLabel: string;
  pathLabel: string;
  maxWidthClass?: string;
  windowMotionKey?: string;
  nudgeSwipe?: boolean;
  onTouchStart?: TouchEventHandler<HTMLDivElement>;
  onTouchEnd?: TouchEventHandler<HTMLDivElement>;
  bottomControls?: ReactNode;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    return acquireScrollLock();
  }, []);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      data-lenis-prevent
      onWheel={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onClick={onClose}
      className={`fixed inset-0 z-[90] flex touch-none flex-col items-center justify-center bg-[#0E0D0C]/54 px-4 backdrop-blur-[4px] ${
        bottomControls ? "pb-24 pt-6" : "pb-14 pt-6"
      }`}
    >
      <motion.div
        key={windowMotionKey ?? "static"}
        initial={nudgeSwipe ? { x: 0 } : windowMotionKey ? { opacity: 0.78, x: 14 } : false}
        animate={nudgeSwipe ? { x: [0, -16, 0] } : { opacity: 1, x: 0 }}
        transition={
          nudgeSwipe
            ? { duration: 0.72, delay: 0.25, ease: [0.22, 1, 0.36, 1] }
            : { duration: 0.2, ease: [0.22, 1, 0.36, 1] }
        }
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidthClass} overflow-hidden rounded-2xl border border-[var(--border-paper-edge)] bg-[var(--bg-wall)] text-[var(--ink-primary)] shadow-[var(--shadow-lifted)]`}
      >
        {/* Compact macOS Traffic-Light Titlebar */}
        <div className="flex h-8 items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--surface-popover)] px-3">
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${ariaLabel}`}
              className="group flex h-2.5 w-2.5 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#FF5F56] text-[#4C0D09]"
            >
              <X className="h-2 w-2 opacity-0 transition-opacity group-hover:opacity-100" />
            </button>
            <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#FFBD2E]/85" />
            <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#27C93F]/85" />
            <span className="ml-1.5 min-w-0 flex-1 truncate font-mono-archival text-[11.5px] font-medium text-[var(--ink-secondary)]">
              {pathLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="hidden shrink-0 cursor-pointer rounded border border-[var(--border-hairline)] px-1.5 py-0.5 font-mono-archival text-[11px] uppercase text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] md:inline-flex"
          >
            esc
          </button>
        </div>

        {children}
      </motion.div>

      {/* Fixed Bottom Controls Outside Window + Close Hint */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="fixed bottom-5 left-1/2 z-[92] flex -translate-x-1/2 flex-col items-center gap-2"
      >
        {bottomControls}
        <p className="pointer-events-none whitespace-nowrap rounded-full bg-[#171614]/82 px-3 py-0.5 font-mono-archival text-[11px] tracking-[0.06em] text-[#F2ECE2]">
          <span className="md:hidden">Tap outside to close</span>
          <span className="hidden md:inline">Click outside to close</span>
        </p>
      </div>
    </div>,
    document.body
  );
}

const CLUSTER_LABELS: Record<ClusterFileItem["clusterId"], string> = {
  professional: "Professional",
  communities: "Communities",
  education: "Education",
  honors: "Honors & Awards",
};

/**
 * macOS Quick Look dialog where the entire window swipes horizontally,
 * pagination stays fixed outside at the bottom, and links read simply as "Visit".
 */
export function ItemQuickLookWindow({
  item,
  items,
  onSelectItem,
  onClose,
}: {
  item: ClusterFileItem;
  items?: ClusterFileItem[];
  onSelectItem?: (next: ClusterFileItem) => void;
  onClose: () => void;
}) {
  const list = items && items.length > 0 ? items : [item];
  const currentIdx = Math.max(
    0,
    list.findIndex((entry) => entry.id === item.id)
  );
  const hasMultiple = list.length > 1 && Boolean(onSelectItem);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [nudgeSwipe] = useState(() => {
    if (hasShownQuickLookSwipeHint || !hasMultiple) return false;
    hasShownQuickLookSwipeHint = true;
    return true;
  });

  const stepItem = (dir: -1 | 1) => {
    if (!onSelectItem || list.length <= 1) return;
    const nextIdx = (currentIdx + dir + list.length) % list.length;
    onSelectItem(list[nextIdx]);
  };

  useEffect(() => {
    if (!hasMultiple) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        stepItem(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepItem(-1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <MacWindowShell
      ariaLabel={`${item.title} Quick Look`}
      pathLabel={CLUSTER_LABELS[item.clusterId]}
      maxWidthClass="max-w-lg"
      windowMotionKey={item.id}
      nudgeSwipe={nudgeSwipe}
      onTouchStart={(e) => {
        const t = e.touches[0];
        touchStartRef.current = t ? { x: t.clientX, y: t.clientY } : null;
      }}
      onTouchEnd={(e) => {
        const start = touchStartRef.current;
        touchStartRef.current = null;
        if (!start || !hasMultiple) return;
        const end = e.changedTouches[0];
        if (!end) return;
        const dx = end.clientX - start.x;
        const dy = end.clientY - start.y;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          stepItem(dx < 0 ? 1 : -1);
        }
      }}
      bottomControls={
        hasMultiple ? (
          <div className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-white/30 bg-[#171614]/92 p-1.5 font-mono-archival shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-md">
            <button
              type="button"
              aria-label="Previous card"
              onClick={() => stepItem(-1)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/38 bg-[#24221F] text-[#FAF6EE] transition hover:border-[#E59C68] hover:bg-[#2E2A26] hover:text-[#E59C68] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E59C68]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="px-2.5 text-[12px] font-medium tracking-[0.14em] text-[#FAF6EE]">
              {String(currentIdx + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              aria-label="Next card"
              onClick={() => stepItem(1)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/38 bg-[#24221F] text-[#FAF6EE] transition hover:border-[#E59C68] hover:bg-[#2E2A26] hover:text-[#E59C68] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E59C68]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : undefined
      }
      onClose={onClose}
    >
      <div className="max-h-[65vh] touch-pan-y overflow-y-auto overscroll-contain p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-photo-matte)] p-1 shadow-2xs">
            <Image
              src={item.src}
              alt={item.alt}
              width={40}
              height={40}
              unoptimized
              className="h-full w-full object-contain"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-[14.5px] font-semibold leading-snug tracking-tight text-[var(--ink-primary)]">
                {item.title}
              </h2>
              {item.period && (
                <span className="font-mono-archival text-[11px] text-[var(--accent-ink)]">
                  {item.period}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-[12px] leading-snug text-[var(--ink-secondary)]">
              {item.role ?? item.subtitle}
            </p>
          </div>
        </div>

        <p className="mt-3 text-[12.5px] leading-[1.56] text-[var(--ink-secondary)]">
          {item.summary}
        </p>

        {item.highlights.length > 0 && (
          <ul className="mt-3 space-y-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-popover)] p-3 text-[12px] leading-[1.48] text-[var(--ink-secondary)]">
            {item.highlights.map((point) => (
              <li key={point} className="flex gap-2">
                <span aria-hidden="true" className="text-[var(--accent-ink)]">
                  •
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        )}

        {item.href && (
          <div className="mt-3.5 flex justify-end">
            <a
              href={item.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--accent-brand)] px-3.5 font-mono-archival text-[11.5px] font-medium text-[#FAF8F4] hover:brightness-110"
            >
              <span>Visit</span>
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          </div>
        )}
      </div>
    </MacWindowShell>
  );
}

/**
 * macOS Preview application window for Resume.pdf.
 */
export function ResumePreviewWindow({
  onClose,
  onDownload,
}: {
  onClose: () => void;
  onDownload: () => void;
}) {
  return (
    <MacWindowShell
      ariaLabel="Resume.pdf Preview"
      pathLabel="Resume.pdf"
      maxWidthClass="max-w-2xl"
      onClose={onClose}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--surface-chrome)] px-4 py-2">
        <span className="font-mono-archival text-[11.5px] text-[var(--ink-secondary)]">
          Justin Dayne Bryant Lunar Peña · CV
        </span>
        <div className="flex items-center gap-2">
          <a
            href={publicResume.pdfPath}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-popover)] px-2.5 font-mono-archival text-[11.5px] font-medium text-[var(--ink-primary)] hover:border-[var(--accent-brand)]"
          >
            <span>Open PDF</span>
            <ExternalLink className="h-2.5 w-2.5" />
          </a>
          <a
            href={publicResume.pdfPath}
            download
            onClick={onDownload}
            aria-label="Download resume (PDF)"
            title="Download resume (PDF)"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[var(--accent-brand)] text-[#FAF8F4] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only">Download resume (PDF)</span>
          </a>
        </div>
      </div>

      <div className="max-h-[65vh] overflow-y-auto overscroll-contain bg-[var(--bg-desk-recess)] p-4 sm:p-6">
        <div className="mx-auto max-w-[540px] overflow-hidden rounded-sm border border-[var(--border-paper-edge)] bg-white shadow-[var(--shadow-lifted)]">
          <Image
            src="/images/resume-sheet-render.png?v=2"
            alt="Bryant Peña Curriculum Vitae rendered sheet"
            width={1100}
            height={1420}
            unoptimized
            className="h-auto w-full object-contain"
          />
        </div>
      </div>
    </MacWindowShell>
  );
}

/**
 * macOS Mail compose sheet for contacting Bryant directly.
 */
export function MailComposeWindow({
  copied,
  onCopyEmail,
  onScrollToContact,
  onClose,
}: {
  copied: boolean;
  onCopyEmail: () => void;
  onScrollToContact: () => void;
  onClose: () => void;
}) {
  const siteHost = publicResume.links[2]?.label ?? "brypena.com";
  const mailSubject = `Hello from ${siteHost}`;

  return (
    <MacWindowShell
      ariaLabel="Mail — New Message"
      pathLabel="Mail — New Message"
      maxWidthClass="max-w-md"
      onClose={onClose}
    >
      <div className="space-y-3 p-4 sm:p-5">
        <div className="divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-popover)] font-mono-archival text-[12px]">
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
            <span className="text-[var(--ink-muted)]">To:</span>
            <span className="min-w-0 flex-1 truncate font-medium text-[var(--ink-primary)]">
              {publicResume.email}
            </span>
            <button
              type="button"
              onClick={onCopyEmail}
              className="inline-flex cursor-pointer items-center gap-1 rounded border border-[var(--border-hairline)] px-2 py-0.5 text-[11px] text-[var(--ink-primary)] hover:border-[var(--accent-brand)] hover:text-[var(--accent-ink)]"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-[var(--accent-ink)]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <div className="flex items-center gap-2 px-3.5 py-2.5">
            <span className="text-[var(--ink-muted)]">Subject:</span>
            <span className="text-[var(--ink-secondary)]">{mailSubject}</span>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
          Open your default mail client, copy my address directly, or jump straight down to the
          contact section.
        </p>

        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onScrollToContact}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-chrome)] px-3 font-mono-archival text-[11.5px] font-medium text-[var(--ink-primary)] hover:border-[var(--accent-brand)]"
          >
            <Send className="h-3 w-3" />
            <span>Contact Form</span>
          </button>
          <a
            href={`mailto:${publicResume.email}?subject=${encodeURIComponent(mailSubject)}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--accent-brand)] px-3.5 font-mono-archival text-[11.5px] font-medium text-[#FAF8F4] hover:brightness-110"
          >
            <Mail className="h-3 w-3" />
            <span>Open Mail App</span>
          </a>
        </div>
      </div>
    </MacWindowShell>
  );
}
