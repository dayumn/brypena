"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight, FileDown } from "lucide-react";
import { deskPoems } from "@/data/poetry";
import { publicResume } from "@/data/resume";
import { personalPins } from "@/data/wall";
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
              className="material-poetry pointer-events-auto absolute inset-0 cursor-pointer overflow-hidden px-8 py-6"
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
          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#171614]/85 px-4 py-1.5 font-mono-archival text-[11px] text-[#F2ECE2] backdrop-blur-md transition hover:border-[#D98852]"
        >
          <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Download PDF</span>
        </a>
        <a
          href={pdfPath}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#171614]/85 px-4 py-1.5 font-mono-archival text-[11px] text-[#ABA397] backdrop-blur-md transition hover:border-[#D98852] hover:text-[#F2ECE2]"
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
    <FramelessPdfCanvas
      pdfPath={publicResume.pdfPath}
      title="Bryant Peña Resume PDF"
      maxWidthClass="max-w-[740px]"
    />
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

export function FramelessUxPlusPin() {
  const uxPlusPin = personalPins.find((p) => p.id === "ux-plus-badge");
  if (!uxPlusPin) return null;
  return (
    <div className="mx-auto max-w-md -rotate-[1.4deg] rounded-sm bg-[#FAF7F1] p-3 pb-6 text-[#171614] shadow-[0_28px_72px_rgba(0,0,0,0.58)]">
      {uxPlusPin.src && (
        <div className="relative h-[320px] w-full overflow-hidden bg-[#141312]">
          <Image
            src={uxPlusPin.src}
            alt={uxPlusPin.title}
            fill
            sizes="420px"
            unoptimized
            className="object-cover"
          />
        </div>
      )}
      <p className="mt-3 font-mono-archival text-xs font-semibold">{uxPlusPin.title}</p>
      <p className="mt-1 text-xs text-[#5E5A54]">{uxPlusPin.note}</p>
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
