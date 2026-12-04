"use client";

import { useEffect } from "react";
import {
  FramelessBookViewer,
  FramelessBooksAndCassette,
  FramelessResumePdf,
  FramelessUxPlusPin,
  StackedPoetryPapers,
} from "./FramelessArtifacts";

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
        // Yield Escape only if a nested dialog (e.g. mobile BookStack -> PubHtml5Modal) is open
        if (document.querySelectorAll('[role="dialog"][aria-modal="true"]').length > 1) {
          return;
        }
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [target, onClose]);

  if (!target || target.kind === "cluster") return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Inspect studio object"
      data-lenis-prevent
      onWheel={(e) => e.stopPropagation()}
      onClick={onClose}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0E0D0C]/76 p-4 backdrop-blur-md sm:p-8"
    >
      {/* Minimal floating close trigger in top-right corner — zero boxy modal header */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        className="fixed right-5 top-5 z-[72] cursor-pointer rounded-full border border-white/20 bg-[#171614]/85 px-4 py-1.5 font-mono-archival text-[11px] text-[#F2ECE2] shadow-lg backdrop-blur-md transition hover:border-[#D98852]"
      >
        × Close (Esc)
      </button>

      {/* Frameless Physical Artifact Floating Directly Over Dimmed Space */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative flex w-full flex-col items-center justify-center gap-7 lg:flex-row lg:gap-12 ${
          target.kind === "books" && target.bookId ? "max-w-[1160px]" : "max-w-5xl"
        }`}
      >
        {target.kind === "ux-plus" && <FramelessUxPlusPin />}

        {target.kind === "resume" && <FramelessResumePdf />}

        {target.kind === "poetry" && (
          <>
            <StackedPoetryPapers />
            <div className="max-w-sm text-center lg:text-left">
              <p className="font-mono-archival text-[10px] uppercase tracking-[0.18em] text-[#E59C68]">
                NOTEBOOK FOLIOS · 01–05
              </p>
              <p className="mt-3 text-base font-light leading-relaxed text-[#F2ECE2]">
                Whenever the noise in my head gets too loud, I close my laptop and just grab my pen
                as if it were the only weapon I had for the battles nobody else sees.
              </p>
            </div>
          </>
        )}

        {target.kind === "books" && target.bookId && (
          <FramelessBookViewer bookId={target.bookId} />
        )}

        {((target.kind === "books" && !target.bookId) || target.kind === "cassette") && (
          <FramelessBooksAndCassette kind={target.kind} />
        )}
      </div>
    </div>
  );
}
