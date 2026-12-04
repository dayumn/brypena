"use client";

import type { RefObject } from "react";
import { communityClusters } from "@/data/wall";
import type { StudioStoryBeatId } from "@/lib/studio-camera";
import { FramelessPhotoboothStrip, StackedPoetryPapers } from "./FramelessArtifacts";

const POETRY_STORY_COPY =
  "Whenever the noise in my head gets too loud, I close my laptop and just grab my pen as if it were the only weapon I had for the battles nobody else sees.";

const STORY_STEPS: { id: StudioStoryBeatId; label: string }[] = [
  { id: "cork-uxlb", label: "01 UXLB" },
  { id: "cork-yses", label: "02 YSES" },
  { id: "cork-outreach", label: "03 LOS BAÑOS" },
  { id: "desk-poetry", label: "04 POETRY" },
];

export function ScrollStoryOverlay({
  beat,
  overlayRef,
}: {
  beat: StudioStoryBeatId | null;
  overlayRef: RefObject<HTMLDivElement | null>;
}) {
  const cluster =
    beat === "cork-uxlb"
      ? communityClusters[0]
      : beat === "cork-yses"
        ? communityClusters[1]
        : beat === "cork-outreach"
          ? communityClusters[2]
          : null;

  return (
    <div
      ref={overlayRef}
      aria-live="polite"
      className="pointer-events-none fixed inset-0 z-[32] flex items-center justify-center px-6 py-12"
      style={{
        opacity: 0,
        visibility: "hidden",
        transform: "translate3d(0, 14px, 0) scale(0.98)",
      }}
    >
      {/* Translucent frosted dark backdrop letting the zoomed 3D corkboard/desk breathe underneath */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#0E0D0C]/68 backdrop-blur-[4px]"
      />

      {beat === "cork-intro" && (
        <div className="relative z-10 mx-auto max-w-xl text-center">
          <p className="font-mono-archival text-[10px] uppercase tracking-[0.2em] text-[#E59C68]">
            ON THE CORKBOARD
          </p>
          <p className="mt-3 text-xl font-light leading-relaxed text-[#F2ECE2] sm:text-2xl">
            Off the clock, most of my life lives right on this board.
          </p>
          <p className="mt-4 font-mono-archival text-[10px] uppercase tracking-[0.18em] text-[#ABA397]">
            Keep scrolling ↓
          </p>
        </div>
      )}

      {cluster && (
        <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center justify-center gap-8 lg:flex-row lg:gap-14">
          <div className="shrink-0">
            <FramelessPhotoboothStrip cluster={cluster} />
          </div>

          <div className="max-w-md text-center lg:text-left">
            <p className="font-mono-archival text-[10px] uppercase tracking-[0.18em] text-[#E59C68]">
              {cluster.org} · {cluster.period}
            </p>
            <p className="mt-3.5 text-lg font-light leading-relaxed text-[#F2ECE2] sm:text-[21px]">
              {cluster.storyLine}
            </p>
            <p className="mt-5 font-mono-archival text-[10px] uppercase tracking-[0.16em] text-[#ABA397]">
              Keep scrolling ↓
            </p>
          </div>
        </div>
      )}

      {beat === "desk-poetry" && (
        <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center justify-center gap-8 lg:flex-row lg:gap-14">
          <div className="w-full max-w-md shrink-0">
            <StackedPoetryPapers />
          </div>

          <div className="max-w-md text-center lg:text-left">
            <p className="font-mono-archival text-[10px] uppercase tracking-[0.18em] text-[#E59C68]">
              ON THE DESK · NOTEBOOK DRAFTS
            </p>
            <p className="mt-3.5 text-lg font-light leading-relaxed text-[#F2ECE2] sm:text-[21px]">
              {POETRY_STORY_COPY}
            </p>
            <p className="mt-5 font-mono-archival text-[10px] uppercase tracking-[0.16em] text-[#ABA397]">
              Click any peeking paper to shuffle · scroll to step back ↓
            </p>
          </div>
        </div>
      )}

      {/* Quiet bottom progress breadcrumb */}
      {beat && beat !== "cork-intro" && (
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-4 font-mono-archival text-[10px] uppercase tracking-[0.14em]">
          {STORY_STEPS.map((step) => (
            <span
              key={step.id}
              className={
                step.id === beat ? "text-[#E59C68]" : "text-[#F2ECE2]/40"
              }
            >
              {step.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
