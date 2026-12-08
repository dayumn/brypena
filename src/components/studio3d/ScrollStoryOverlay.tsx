"use client";

import type { RefObject } from "react";
import { Feather } from "lucide-react";
import { communityClusters } from "@/data/wall";
import type { StudioStoryBeatId } from "@/lib/studio-camera";
import { StoryWords } from "./StoryWords";

const INTRO_COPY = "Off the clock, most of my life lives right here on this board.";
const POETRY_COPY =
  "Whenever the noise in my head gets too loud, I just grab my pen—like it's the only weapon I have for the battles nobody else sees.";

const CORK_SPOTLIGHT_MASK =
  "linear-gradient(to right, #000 0, #000 22.5%, transparent 25.5%, transparent 50.5%, #000 53.5%, #000 100%)";

const POETRY_SPOTLIGHT_MASK =
  "linear-gradient(to right, #000 0, #000 10%, transparent 14%, transparent 51%, #000 55%, #000 100%)";

const SPOTLIGHT_PORTRAIT_MASK =
  "linear-gradient(to bottom, rgba(0,0,0,0.58) 0%, transparent 6%, transparent 53%, #000 59%, #000 100%)";

/**
 * Scroll-driven story overlay. Photobooths and poetry sheets stay physical in
 * the 3D scene; this layer adds a clean spotlight veil plus animated prose and
 * an optional minimalist CTA to read poems without forcing a multi-poem scroll.
 */
export function ScrollStoryOverlay({
  beat,
  poemIndex: _poemIndex,
  overlayRef,
  onOpenWriting,
}: {
  beat: StudioStoryBeatId | null;
  poemIndex?: number;
  overlayRef: RefObject<HTMLDivElement | null>;
  onOpenWriting?: () => void;
}) {
  void _poemIndex;
  const isCork = beat === "cork-uxlb" || beat === "cork-yses" || beat === "cork-outreach";
  const isPoetry = beat === "desk-poetry" || beat === "desk-poetry-intro";
  const isSpotlight = isCork || isPoetry;
  const cluster =
    beat === "cork-uxlb"
      ? communityClusters[0]
      : beat === "cork-yses"
        ? communityClusters[1]
        : beat === "cork-outreach"
          ? communityClusters[2]
          : null;

  const desktopMask = isCork
    ? CORK_SPOTLIGHT_MASK
    : isPoetry
      ? POETRY_SPOTLIGHT_MASK
      : undefined;

  return (
    <div
      ref={overlayRef}
      aria-live="polite"
      className="pointer-events-none fixed inset-0 z-[32] min-h-lvh"
      style={{ visibility: "hidden" }}
    >
      {/* Focus veil: desktop horizontal left-spotlight vs mobile vertical top-spotlight */}
      <div
        aria-hidden="true"
        className="absolute inset-0 hidden md:block"
        style={{
          opacity: "var(--veil, 0)",
          background: isSpotlight ? "rgba(14,13,12,0.66)" : "rgba(14,13,12,0.68)",
          backdropFilter: isSpotlight ? "blur(9px)" : "blur(5px)",
          WebkitBackdropFilter: isSpotlight ? "blur(9px)" : "blur(5px)",
          maskImage: desktopMask,
          WebkitMaskImage: desktopMask,
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 md:hidden"
        style={{
          opacity: "var(--veil, 0)",
          background: isSpotlight ? "rgba(14,13,12,0.68)" : "rgba(14,13,12,0.7)",
          backdropFilter: isSpotlight ? "blur(7px)" : "blur(4px)",
          WebkitBackdropFilter: isSpotlight ? "blur(7px)" : "blur(4px)",
          maskImage: isSpotlight ? SPOTLIGHT_PORTRAIT_MASK : undefined,
          WebkitMaskImage: isSpotlight ? SPOTLIGHT_PORTRAIT_MASK : undefined,
        }}
      />

      {beat === "cork-intro" && (
        <div className="absolute inset-0 flex items-center justify-center px-6 sm:px-8">
          <div className="max-w-xl text-center">
            <StoryWords
              text={INTRO_COPY}
              className="text-xl font-medium leading-snug tracking-[-0.01em] text-[#F2ECE2] sm:text-2xl md:text-[30px]"
            />
          </div>
        </div>
      )}

      {isCork && cluster && (
        <div className="absolute inset-x-0 bottom-0 flex h-[44%] items-center px-6 pb-[calc(2rem+env(safe-area-inset-bottom))] md:inset-y-0 md:left-auto md:right-0 md:h-auto md:w-[45%] md:pb-0 md:pl-16 md:pr-[6vw]">
          <StoryWords
            key={cluster.id}
            text={cluster.storyLine}
            links={cluster.storyLinks}
            className="text-[18px] font-medium leading-[1.42] tracking-[-0.01em] text-[#F2ECE2] sm:text-[22px] md:text-[26px]"
          />
        </div>
      )}

      {isPoetry && (
        <div className="absolute inset-x-0 bottom-0 flex h-[44%] flex-col justify-center px-6 pb-[calc(2rem+env(safe-area-inset-bottom))] md:inset-y-0 md:left-auto md:right-0 md:h-auto md:w-[45%] md:pb-0 md:pl-16 md:pr-[6vw]">
          <StoryWords
            key="desk-poetry-prose"
            text={POETRY_COPY}
            links={[{ phrase: "grab my pen", color: "#E59C68" }]}
            className="text-[18px] font-medium leading-[1.42] tracking-[-0.01em] text-[#F2ECE2] sm:text-[22px] md:text-[26px]"
          />

          <div
            className="mt-6"
            style={{
              opacity: "calc(var(--enter, 1) * (1 - var(--exit, 0)))",
            }}
          >
            <button
              type="button"
              onClick={onOpenWriting}
              data-testid="open-writing-cta"
              className="pointer-events-auto group inline-flex w-fit cursor-pointer items-center gap-2.5 rounded-full border border-white/20 bg-white/[0.06] px-4 py-2 text-xs font-medium tracking-[-0.01em] text-[#F2ECE2] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E59C68]/65 hover:bg-white/[0.12]"
            >
              <Feather className="h-3.5 w-3.5 text-[#E59C68]" aria-hidden="true" />
              <span>Read</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
