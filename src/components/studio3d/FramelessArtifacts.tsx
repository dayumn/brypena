"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight, FileDown } from "lucide-react";
import { deskPoems } from "@/data/poetry";
import { publicResume } from "@/data/resume";
import { useStudioAudio } from "@/components/studio/AudioProvider";
import { BookStack } from "@/components/desk/BookStack";
import { CassettePlayer } from "@/components/desk/CassettePlayer";
import { deskBooks } from "@/data/books";
import { PoemPaperContent } from "./PoemTypewriterStage";

const UNDER_SHEET_POSES = [
  { rotateDeg: -4.2, offsetX: -14, offsetY: 10 },
  { rotateDeg: 3.4, offsetX: 14, offsetY: -6 },
  { rotateDeg: -2.1, offsetX: -8, offsetY: -10 },
  { rotateDeg: 4.8, offsetX: 10, offsetY: 12 },
];

export function StackedPoetryPapers() {
  const { playFoley } = useStudioAudio();
  const [order, setOrder] = useState<number[]>(() => deskPoems.map((_, i) => i));

  const sendTopToBack = () => {
    playFoley("paper");
    setOrder((prev) => [...prev.slice(1), prev[0]]);
  };

  const bringToTop = (idx: number) => {
    playFoley("paper");
    setOrder((prev) => [idx, ...prev.filter((i) => i !== idx)]);
  };

  return (
    <div className="relative mx-auto h-[min(540px,76dvh)] w-[min(500px,86vw)]">
      {order
        .slice()
        .reverse()
        .map((idx) => {
          const poem = deskPoems[idx];
          const pos = order.indexOf(idx);
          const pose = UNDER_SHEET_POSES[(pos - 1 + UNDER_SHEET_POSES.length) % UNDER_SHEET_POSES.length];
          const isTop = pos === 0;
          return (
            <div
              key={poem.id}
              role={isTop ? undefined : "button"}
              aria-label={isTop ? undefined : `Bring ${poem.folio} to top`}
              onClick={isTop ? sendTopToBack : () => bringToTop(idx)}
              data-testid={isTop ? "concrete-poem-sheet" : undefined}
              className="material-poetry pointer-events-auto absolute inset-0 cursor-pointer overflow-hidden px-9 py-8"
              style={{
                transform: isTop
                  ? "rotate(-0.6deg)"
                  : `translate3d(${pose.offsetX}px, ${pose.offsetY - pos * 4}px, 0) rotate(${pose.rotateDeg}deg)`,
                zIndex: 10 - pos,
                transition: "transform 450ms cubic-bezier(0.22, 1, 0.36, 1)",
                boxShadow: "0 28px 72px rgba(0,0,0,0.55)",
              }}
            >
              {isTop && (
                <PoemPaperContent poem={poem} index={idx} total={deskPoems.length} />
              )}
            </div>
          );
        })}
    </div>
  );
}

function FramelessPdfCanvas({
  pdfPath,
  title,
  maxWidthClass = "max-w-[740px]",
}: {
  pdfPath: string;
  title: string;
  maxWidthClass?: string;
}) {
  return (
    <div
      data-lenis-prevent
      onWheel={(e) => e.stopPropagation()}
      className={`relative flex h-[84dvh] w-full flex-col items-center ${maxWidthClass}`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
        <a
          href={pdfPath}
          download
          className="inline-flex items-center gap-1.5 rounded-full border border-white/38 bg-[#171614]/92 px-4 py-1.5 font-mono-archival text-[11px] text-[#FAF6EE] backdrop-blur-md transition hover:border-[#D98852]"
        >
          <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Download PDF</span>
        </a>
        <a
          href={pdfPath}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/38 bg-[#171614]/92 px-4 py-1.5 font-mono-archival text-[11px] text-[#E6DFD3] backdrop-blur-md transition hover:border-[#D98852] hover:text-[#FAF6EE]"
        >
          <span>Open Original PDF</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      <iframe
        src={`${pdfPath}#toolbar=0&view=FitH`}
        title={title}
        className="h-full w-full rounded-sm border border-white/15 bg-white shadow-[0_32px_80px_rgba(0,0,0,0.65)]"
      />
    </div>
  );
}

export function FramelessResumePdf() {
  return (
    <div
      data-lenis-prevent
      onWheel={(e) => e.stopPropagation()}
      className="relative flex h-[84dvh] w-full max-w-[740px] flex-col items-center"
    >
      <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
        <a
          href={publicResume.pdfPath}
          download
          className="inline-flex items-center gap-1.5 rounded-full border border-white/38 bg-[#171614]/92 px-4 py-1.5 font-mono-archival text-[11px] text-[#FAF6EE] backdrop-blur-md transition hover:border-[#D98852]"
        >
          <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Download PDF</span>
        </a>
        <a
          href={publicResume.pdfPath}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/38 bg-[#171614]/92 px-4 py-1.5 font-mono-archival text-[11px] text-[#E6DFD3] backdrop-blur-md transition hover:border-[#D98852] hover:text-[#FAF6EE]"
        >
          <span>Open Original PDF</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      <div className="min-h-0 w-full flex-1 overflow-y-auto overscroll-contain rounded-sm border border-white/15 bg-[#EFEAE1] p-3 shadow-[0_32px_80px_rgba(0,0,0,0.65)] sm:p-5">
        <div className="mx-auto max-w-[640px] overflow-hidden rounded-xs bg-white shadow-sm">
          <Image
            src="/images/resume-sheet-render.webp?v=2"
            alt={`${publicResume.name} Resume Sheet`}
            width={1654}
            height={2339}
            unoptimized
            className="h-auto w-full object-contain"
          />
        </div>
      </div>
    </div>
  );
}

export function FramelessBookViewer({ bookId }: { bookId: string }) {
  const book = deskBooks.find((b) => b.id === bookId) ?? deskBooks[0];

  if (book.embedUrl) {
    return (
      <div
        data-lenis-prevent
        onWheel={(e) => e.stopPropagation()}
        className="flex h-[88dvh] w-[min(1120px,92vw)] flex-col items-center"
      >
        <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
          <span className="rounded-full border border-white/15 bg-[#171614]/80 px-4 py-1.5 font-mono-archival text-[11px] text-[#F2ECE2] backdrop-blur-md">
            {book.title}
          </span>
          {book.publicUrl && (
            <a
              href={book.publicUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#171614]/85 px-4 py-1.5 font-mono-archival text-[11px] text-[#E59C68] backdrop-blur-md transition hover:border-[#D98852]"
            >
              <span>Open on PubHTML5</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>

        <iframe
          src={book.embedUrl}
          title={book.title}
          className="h-full w-full border-0 bg-transparent shadow-[0_32px_90px_rgba(0,0,0,0.65)]"
          allow="fullscreen"
          allowFullScreen
          scrolling="no"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    );
  }

  if (book.pdfPath) {
    return (
      <FramelessPdfCanvas
        pdfPath={book.pdfPath}
        title={book.title}
        maxWidthClass="w-[min(860px,92vw)]"
      />
    );
  }

  return (
    <div className="mx-auto max-w-md text-center text-[#F2ECE2]">
      <p className="text-lg font-medium">{book.title}</p>
      <p className="mt-2 text-sm text-[#ABA397]">{book.note}</p>
    </div>
  );
}

export function FramelessUpIdCard() {
  return (
    <div className="mx-auto w-[280px] -rotate-[1.2deg] overflow-hidden rounded-[12px] border border-[#D8CFC0] bg-[#FAF8F4] text-[#1A1816] shadow-[0_28px_72px_rgba(0,0,0,0.58)]">
      {/* Lanyard Slot Punch */}
      <div className="flex justify-center bg-[#7B1113] pt-2.5">
        <span aria-hidden="true" className="h-2 w-10 rounded-full bg-[#1A1816]/55" />
      </div>

      {/* UP Maroon + Forest Green Header */}
      <div className="flex items-center gap-3 bg-[#7B1113] px-4 pb-3.5 pt-2 text-[#FAF8F4]">
        <Image
          src="/images/stickers/uplb.png"
          alt="University of the Philippines seal"
          width={48}
          height={48}
          unoptimized
          className="h-11 w-11 shrink-0 object-contain"
        />
        <div className="min-w-0 leading-tight">
          <p className="text-[10px] font-bold tracking-[0.04em]">
            UNIVERSITY OF THE PHILIPPINES
          </p>
          <p className="mt-0.5 font-mono-archival text-[10px] tracking-[0.14em] text-[#F5D98B]">
            LOS BAÑOS
          </p>
        </div>
      </div>
      <div className="h-2 w-full bg-[#014421]" />

      {/* Photo & Student Metadata */}
      <div className="px-5 pb-5 pt-4 text-center">
        <div className="relative mx-auto h-36 w-32 overflow-hidden rounded-[3px] border-2 border-[#7B1113] bg-[#E6DFD3]">
          <Image
            src="/images/bry-portrait.jpg"
            alt="Bryant Peña student ID portrait"
            fill
            sizes="128px"
            unoptimized
            className="object-cover object-[56%_28%]"
          />
        </div>

        <p className="mt-3.5 text-sm font-bold leading-snug tracking-[-0.01em] text-[#1A1816]">
          PEÑA, JUSTIN DAYNE BRYANT L.
        </p>
        <p className="mt-1 font-mono-archival text-[10.5px] font-semibold tracking-[0.06em] text-[#7B1113]">
          BS COMPUTER SCIENCE
        </p>
        <p className="mt-0.5 font-mono-archival text-[10px] tracking-[0.08em] text-[#014421]">
          COLLEGE OF ARTS AND SCIENCES
        </p>

        {/* Decorative PVC Barcode */}
        <div
          aria-hidden="true"
          className="mx-auto mt-4 flex h-6 w-40 items-stretch justify-center gap-[2px] opacity-80"
        >
          {[3, 1, 4, 2, 1, 3, 2, 1, 2, 4, 1, 3, 2, 3, 1, 2, 4, 1, 2, 3, 1].map((w, idx) => (
            <span key={idx} className="bg-[#1A1816]" style={{ width: `${w}px` }} />
          ))}
        </div>
        <p className="mt-1.5 font-mono-archival text-[9px] uppercase tracking-[0.14em] text-[#6B645B]">
          STUDENT CREDENTIAL · UPLB
        </p>
      </div>
    </div>
  );
}

export function FramelessBooksAndCassette({ kind }: { kind: "books" | "cassette" }) {
  return (
    <div
      data-lenis-prevent
      onWheel={(e) => e.stopPropagation()}
      className="mx-auto w-full max-w-2xl"
    >
      {kind === "books" ? <BookStack /> : <CassettePlayer />}
    </div>
  );
}
