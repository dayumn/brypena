"use client";

import Image from "next/image";
import { useEffect } from "react";
import { communityClusters, personalPins } from "@/data/wall";
import { PrintedResumeSheet } from "@/components/desk/PrintedResumeSheet";
import { ConcretePoemSheet } from "@/components/desk/ConcretePoemSheet";
import { BookStack } from "@/components/desk/BookStack";
import { CassettePlayer } from "@/components/desk/CassettePlayer";

export type StudioInspectTarget =
  | { kind: "cluster"; clusterId: string }
  | { kind: "resume" }
  | { kind: "poetry" }
  | { kind: "books"; bookId?: string }
  | { kind: "cassette" }
  | { kind: "ux-plus" }
  | null;

export function StudioObjectModal({
  target,
  onClose,
}: {
  target: StudioInspectTarget;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        // Leave inner book flipbook modal Escape handling to PubHtml5Modal
        if (document.querySelector('[role="dialog"][aria-modal="true"] iframe')) {
          return;
        }
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [target, onClose]);

  if (!target) return null;

  const cluster =
    target.kind === "cluster"
      ? communityClusters.find((c) => c.id === target.clusterId)
      : null;
  const uxPlusPin =
    target.kind === "ux-plus"
      ? personalPins.find((p) => p.id === "ux-plus-badge")
      : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Inspect studio object"
      data-lenis-prevent
      onWheel={(e) => e.stopPropagation()}
      onClick={onClose}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0E0D0C]/75 p-4 backdrop-blur-sm sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[var(--border-paper-edge)] bg-[var(--surface-popover)] text-[var(--ink-primary)] shadow-[var(--shadow-lifted)]"
      >
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[var(--border-hairline)] px-6 py-4 sm:px-8">
          <span className="font-mono-archival text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
            {target.kind === "cluster" && cluster
              ? cluster.org
              : target.kind === "ux-plus"
                ? "UX+ Conference 2025"
                : target.kind === "resume"
                  ? "Printed Resume"
                  : target.kind === "poetry"
                    ? "Poetry Drafts"
                    : target.kind === "books"
                      ? "Books & Anthologies"
                      : "Smoked Cassette Deck"}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[var(--border-hairline)] px-3 py-1 font-mono-archival text-[11px] text-[var(--ink-secondary)] transition hover:border-[var(--accent-brand)] hover:text-[var(--ink-primary)]"
          >
            Close (Esc)
          </button>
        </div>

        <div
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-6 sm:px-8"
        >

        {target.kind === "cluster" && cluster && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
                {cluster.org}
              </h3>
              <p className="mt-1 font-mono-archival text-xs text-[var(--ink-secondary)]">
                {cluster.role}
              </p>
            </div>

            <div className="mx-auto max-w-sm rounded-sm border border-[var(--border-paper-edge)] bg-[#FAF8F4] p-3 pb-5 shadow-[var(--shadow-resting)]">
              <div className="space-y-2.5">
                {cluster.photos.map((photo) => (
                  <div key={photo.src} className="relative overflow-hidden bg-[#171614]/10">
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      width={640}
                      height={420}
                      unoptimized
                      className="h-44 w-full object-cover"
                    />
                  </div>
                ))}
              </div>
              <p className="mt-3 font-mono-archival text-[10px] uppercase tracking-[0.1em] text-[#5E5A54]">
                {cluster.period}
              </p>
            </div>

            <div className="space-y-2 text-sm">
              <p className="font-medium text-[var(--accent-ink)]">{cluster.scaleMetric}</p>
              <p className="leading-relaxed text-[var(--ink-secondary)]">{cluster.humanLesson}</p>
            </div>
          </div>
        )}

        {target.kind === "ux-plus" && uxPlusPin && (
          <div className="space-y-4">
            {uxPlusPin.src && (
              <div className="overflow-hidden rounded-xl border border-[var(--border-paper-edge)] bg-[#141312]">
                <Image
                  src={uxPlusPin.src}
                  alt={uxPlusPin.title}
                  width={960}
                  height={640}
                  unoptimized
                  className="max-h-[420px] w-full object-cover"
                />
              </div>
            )}
            <h3 className="text-lg font-semibold text-[var(--ink-primary)]">{uxPlusPin.title}</h3>
            <p className="text-sm text-[var(--ink-secondary)]">{uxPlusPin.note}</p>
          </div>
        )}

        {target.kind === "resume" && <PrintedResumeSheet />}

        {target.kind === "poetry" && (
          <div className="flex justify-center">
            <ConcretePoemSheet />
          </div>
        )}

        {target.kind === "books" && <BookStack />}

        {target.kind === "cassette" && <CassettePlayer />}
        </div>
      </div>
    </div>
  );
}
