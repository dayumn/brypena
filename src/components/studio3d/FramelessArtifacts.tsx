"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, FileDown } from "lucide-react";
import { deskPoems } from "@/data/poetry";
import { publicResume } from "@/data/resume";
import { communityClusters, personalPins } from "@/data/wall";
import type { WallCluster } from "@/data/types";
import { useStudioAudio } from "@/components/studio/AudioProvider";
import { BookStack } from "@/components/desk/BookStack";
import { CassettePlayer } from "@/components/desk/CassettePlayer";

const UNDER_SHEET_POSES = [
  { rotateDeg: -4.2, offsetX: -14, offsetY: 10 },
  { rotateDeg: 3.4, offsetX: 14, offsetY: -6 },
  { rotateDeg: -2.1, offsetX: -8, offsetY: -10 },
  { rotateDeg: 4.8, offsetX: 10, offsetY: 12 },
];

export function FramelessPhotoboothStrip({
  cluster,
}: {
  cluster: WallCluster;
}) {
  const photos = cluster.photos;
  const isFourPhotos = photos.length >= 4;

  // Render 4 photos (e.g. UXLB) as a pair of tilted photobooth cardstock strips side-by-side
  // so every photo is crisp, large, and immediately readable without any box wrapper.
  if (isFourPhotos) {
    const leftStrip = photos.slice(0, 2);
    const rightStrip = photos.slice(2, 4);

    return (
      <div className="relative flex items-center justify-center gap-4 sm:gap-5">
        <div className="relative -rotate-[2.4deg] rounded-[3px] bg-[#FAF7F1] p-2.5 pb-7 text-[#171614] shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
          <span
            aria-hidden="true"
            className="mx-auto mb-2 block h-2.5 w-2.5 rounded-full bg-[#C26D3A] shadow-sm"
          />
          <div className="flex flex-col gap-2.5">
            {leftStrip.map((photo) => (
              <div
                key={photo.src}
                className="relative h-[132px] w-[186px] overflow-hidden bg-[#1D1B18] sm:h-[154px] sm:w-[218px]"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="220px"
                  unoptimized
                  className="object-cover"
                />
              </div>
            ))}
          </div>
          <p className="mt-3 text-center font-mono-archival text-[9px] uppercase tracking-[0.14em] text-[#5E5A54]">
            {cluster.org} · I
          </p>
        </div>

        <div className="relative translate-y-4 rotate-[2.2deg] rounded-[3px] bg-[#FAF7F1] p-2.5 pb-7 text-[#171614] shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
          <span
            aria-hidden="true"
            className="mx-auto mb-2 block h-2.5 w-2.5 rounded-full bg-[#4E6E58] shadow-sm"
          />
          <div className="flex flex-col gap-2.5">
            {rightStrip.map((photo) => (
              <div
                key={photo.src}
                className="relative h-[132px] w-[186px] overflow-hidden bg-[#1D1B18] sm:h-[154px] sm:w-[218px]"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="220px"
                  unoptimized
                  className="object-cover"
                />
              </div>
            ))}
          </div>
          <p className="mt-3 text-center font-mono-archival text-[9px] uppercase tracking-[0.14em] text-[#5E5A54]">
            {cluster.period} · II
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex items-center justify-center">
      <div className="relative -rotate-[1.6deg] rounded-[3px] bg-[#FAF7F1] p-3 pb-7 text-[#171614] shadow-[0_26px_68px_rgba(0,0,0,0.58)]">
        <span
          aria-hidden="true"
          className="mx-auto mb-2.5 block h-2.5 w-2.5 rounded-full bg-[#C26D3A] shadow-sm"
        />
        <div className="flex flex-col gap-2.5">
          {photos.slice(0, 3).map((photo) => (
            <div
              key={photo.src}
              className="relative h-[112px] w-[204px] overflow-hidden bg-[#1D1B18] sm:h-[126px] sm:w-[232px]"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="236px"
                unoptimized
                className="object-cover"
              />
            </div>
          ))}
        </div>
        <p className="mt-3 text-center font-mono-archival text-[9px] uppercase tracking-[0.14em] text-[#5E5A54]">
          {cluster.org} · {cluster.period}
        </p>
      </div>
    </div>
  );
}

interface PhraseMetric {
  el: HTMLElement;
  cx: number;
  cy: number;
  dx: number;
  dy: number;
  vx: number;
  vy: number;
}

export function StackedPoetryPapers() {
  const { playFoley } = useStudioAudio();
  const [activeIndex, setActiveIndex] = useState(0);
  const sheetRef = useRef<HTMLDivElement>(null);
  const metricsRef = useRef<PhraseMetric[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const rafRef = useRef<number | null>(null);
  const poem = deskPoems[activeIndex];

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;

    const measureAll = () => {
      const nodes = Array.from(sheet.querySelectorAll<HTMLElement>("[data-phrase]"));
      metricsRef.current = nodes.map((el) => {
        el.style.transform = "";
        const r = el.getBoundingClientRect();
        return {
          el,
          cx: r.left + window.scrollX + r.width / 2,
          cy: r.top + window.scrollY + r.height / 2,
          dx: 0,
          dy: 0,
          vx: 0,
          vy: 0,
        };
      });
    };

    const raf = requestAnimationFrame(measureAll);
    window.addEventListener("resize", measureAll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measureAll);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [activeIndex]);

  const scheduleStep = () => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    if (rafRef.current !== null) return;

    const step = () => {
      let moving = false;
      const { x, y, active } = pointerRef.current;
      for (const item of metricsRef.current) {
        const dist = active ? Math.hypot(x - item.cx, y - item.cy) : 9999;
        const influence = active && dist < 160 ? 1 - dist / 160 : 0;
        const tx = influence * ((item.cx - x) / Math.max(dist, 24)) * 6;
        const ty = influence * ((item.cy - y) / Math.max(dist, 24)) * 6;

        item.vx = (item.vx + (tx - item.dx) * 0.14) * 0.78;
        item.vy = (item.vy + (ty - item.dy) * 0.14) * 0.78;
        item.dx += item.vx;
        item.dy += item.vy;
        item.el.style.transform = `translate3d(${item.dx.toFixed(2)}px, ${item.dy.toFixed(2)}px, 0)`;
        item.el.style.fontVariationSettings = `"wght" ${Math.round(200 + influence * 45)}`;
        if (
          Math.abs(item.dx) > 0.05 ||
          Math.abs(item.dy) > 0.05 ||
          Math.abs(item.vx) > 0.05 ||
          Math.abs(item.vy) > 0.05
        ) {
          moving = true;
        }
      }
      if (moving || pointerRef.current.active) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const selectPoem = (index: number) => {
    if (index === activeIndex) return;
    playFoley("paper");
    setActiveIndex(index);
  };

  // Show the remaining 4 sheets physically layered underneath the active top sheet
  const underSheets = deskPoems
    .map((item, idx) => ({ item, idx }))
    .filter(({ idx }) => idx !== activeIndex);

  return (
    <div className="relative mx-auto w-full max-w-md py-4">
      {/* Peeking loose sheets stacked beneath the active paper */}
      {underSheets.map(({ item, idx }, stackIdx) => {
        const pose = UNDER_SHEET_POSES[stackIdx % UNDER_SHEET_POSES.length];
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => selectPoem(idx)}
            aria-label={`Bring folio 0${idx + 1} to top`}
            style={{
              transform: `translate3d(${pose.offsetX}px, ${pose.offsetY}px, 0) rotate(${pose.rotateDeg}deg)`,
            }}
            className="material-poetry pointer-events-auto absolute inset-0 cursor-pointer transition-transform duration-300 hover:brightness-[0.98]"
          />
        );
      })}

      {/* Active Front Paper Sheet */}
      <div
        ref={sheetRef}
        data-testid="concrete-poem-sheet"
        data-lenis-prevent
        onWheel={(e) => e.stopPropagation()}
        onPointerMove={(e) => {
          pointerRef.current = {
            x: e.clientX + window.scrollX,
            y: e.clientY + window.scrollY,
            active: true,
          };
          scheduleStep();
        }}
        onPointerLeave={() => {
          pointerRef.current.active = false;
          scheduleStep();
        }}
        className="material-poetry pointer-events-auto relative z-10 max-h-[72dvh] w-full -rotate-[0.6deg] overflow-y-auto overscroll-contain p-7 shadow-[0_28px_72px_rgba(0,0,0,0.58)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#171614]/10 pb-3">
          <span className="font-mono-archival text-[10px] uppercase tracking-[0.14em] text-[#5E5A54]">
            {poem.folio}
          </span>
          <div className="flex items-center gap-1" role="tablist" aria-label="Poem folios">
            {deskPoems.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectPoem(idx)}
                  className={`cursor-pointer rounded px-2 py-0.5 font-mono-archival text-[10px] transition ${
                    active
                      ? "bg-[#9E5225]/15 font-semibold text-[#7D3E19]"
                      : "text-[#5E5A54] hover:text-[#171614]"
                  }`}
                >
                  0{idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        <div
          key={poem.id}
          className={`mt-5 font-handwritten text-[15px] leading-[1.85] text-[#24211E] ${
            poem.layout === "concrete-drift" ? "overflow-x-auto pb-2" : ""
          }`}
        >
          {poem.lines.map((line, i) => (
            <p
              key={i}
              data-phrase
              style={
                line.indentCh
                  ? {
                      paddingLeft: `${Math.min(line.indentCh * 0.42, 16)}rem`,
                      fontStyle: line.italic ? "italic" : undefined,
                    }
                  : {
                      fontStyle: line.italic ? "italic" : undefined,
                    }
              }
              className="will-change-transform"
            >
              {line.text}
            </p>
          ))}
        </div>

        <p className="font-mono-archival mt-6 border-t border-[#171614]/10 pt-3 text-[10px] text-[#5E5A54]">
          {poem.note} · click peeking paper to shuffle
        </p>
      </div>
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
          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#171614]/85 px-4 py-1.5 font-mono-archival text-[11px] text-[#F2ECE2] backdrop-blur-md transition hover:border-[#D98852]"
        >
          <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Download PDF</span>
        </a>
        <a
          href={publicResume.pdfPath}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#171614]/85 px-4 py-1.5 font-mono-archival text-[11px] text-[#ABA397] backdrop-blur-md transition hover:border-[#D98852] hover:text-[#F2ECE2]"
        >
          <span>Open Original PDF</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      <iframe
        src={`${publicResume.pdfPath}#toolbar=0&view=FitH`}
        title="Bryant Peña Resume PDF"
        className="h-full w-full rounded-sm border border-white/15 bg-white shadow-[0_32px_80px_rgba(0,0,0,0.65)]"
      />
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

export function findWallCluster(clusterId: string): WallCluster | undefined {
  return communityClusters.find((c) => c.id === clusterId);
}
