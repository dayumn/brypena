"use client";

import { useEffect } from "react";
import type { DeskBook } from "@/data/types";

export function PubHtml5Modal({
  book,
  onClose,
}: {
  book: DeskBook | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!book) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [book, onClose]);

  if (!book) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={book.title}
      data-lenis-prevent
      onWheel={(e) => e.stopPropagation()}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#11100F]/80 p-2 backdrop-blur-sm sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[95dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[var(--border-paper-edge)] bg-[#1B1917] text-[#F2ECE2] sm:h-[85vh]"
      >
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F2ECE2]/10 px-5 py-3">
          <div>
            <h3 className="text-sm font-semibold">{book.title}</h3>
            <p className="font-mono-archival text-[10px] text-[#ABA397]">{book.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {book.publicUrl && (
              <a
                href={book.publicUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[#E59C68] transition hover:bg-[#D98852]/25"
              >
                Read Fullscreen / Open on PubHTML5 ↗
              </a>
            )}
            {book.pdfPath && (
              <a
                href={book.pdfPath}
                download
                className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[#E59C68] transition hover:bg-[#D98852]/25"
              >
                Download PDF ↓
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#F2ECE2]/20 px-3 py-1 text-xs transition hover:border-[#F2ECE2]/50"
            >
              Close (Esc)
            </button>
          </div>
        </header>

        <div className="relative flex-1 bg-[#231F1B]">
          {book.embedUrl ? (
            <iframe
              src={book.embedUrl}
              title={book.title}
              className="h-full w-full border-0"
              allow="fullscreen"
              allowFullScreen
              scrolling="no"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : book.pdfPath ? (
            <iframe
              src={`${book.pdfPath}#toolbar=0&view=FitH`}
              title={book.title}
              className="h-full w-full border-0 bg-white"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-8 text-center">
              <p className="text-base font-medium">{book.title}</p>
              <p className="mt-2 max-w-md text-sm text-[#ABA397]">{book.note}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
