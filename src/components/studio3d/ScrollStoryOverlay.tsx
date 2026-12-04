"use client";

import type { RefObject } from "react";
import { communityClusters } from "@/data/wall";
import type { StudioStoryBeatId } from "@/lib/studio-camera";
import { PoetryIntroTypewriter, PoemStackStage } from "./PoemTypewriterStage";
import { StoryWords } from "./StoryWords";

const INTRO_COPY = "Off the clock, most of my life lives right here on this board.";
const POETRY_COPY =
  "Whenever the noise in my head gets too loud, I just grab my pen — like it's the only weapon I have for the battles nobody else sees.";

const CORK_SPOTLIGHT_MASK =
  "linear-gradient(to right, #000 0, #000 22.5%, transparent 25.5%, transparent 50.5%, #000 53.5%, #000 100%)";

/**
 * Scroll-driven story overlay. The photocards themselves stay mounted on the 3D
 * corkboard; this layer only provides the focus veil (blur + dim around the
 * picked card) and the prose. CSS vars --veil / --enter / --exit are scrubbed
 * from the scroll handler via `overlayRef`.
 */
export function ScrollStoryOverlay({
  beat,
  poemIndex,
  overlayRef,
}: {
  beat: StudioStoryBeatId | null;
  poemIndex: number;
  overlayRef: RefObject<HTMLDivElement | null>;
}) {
  const isCork = beat === "cork-uxlb" || beat === "cork-yses" || beat === "cork-outreach";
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
      className="pointer-events-none fixed inset-0 z-[32]"
      style={{ visibility: "hidden" }}
    >
      {/* Focus veil: blurs + dims everything except the picked photocard */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          opacity: "var(--veil, 0)",
          background: isCork ? "rgba(14,13,12,0.46)" : "rgba(14,13,12,0.62)",
          backdropFilter: isCork ? "blur(9px)" : "blur(5px)",
          WebkitBackdropFilter: isCork ? "blur(9px)" : "blur(5px)",
          maskImage: isCork ? CORK_SPOTLIGHT_MASK : undefined,
          WebkitMaskImage: isCork ? CORK_SPOTLIGHT_MASK : undefined,
        }}
      />

      {beat === "cork-intro" && (
        <div className="absolute inset-0 flex items-center justify-center px-8">
          <div className="max-w-xl text-center">
            <StoryWords
              text={INTRO_COPY}
              className="text-2xl font-medium leading-snug tracking-[-0.01em] text-[#F2ECE2] sm:text-[30px]"
            />
          </div>
        </div>
      )}

      {isCork && cluster && (
        <div className="absolute inset-y-0 right-0 flex w-[45%] items-center pl-12 pr-[6vw] sm:pl-16 lg:pl-20">
          <StoryWords
            key={cluster.id}
            text={cluster.storyLine}
            className="text-[22px] font-medium leading-[1.4] tracking-[-0.01em] text-[#F2ECE2] sm:text-[27px]"
          />
        </div>
      )}

      {beat === "desk-poetry-intro" && <PoetryIntroTypewriter text={POETRY_COPY} />}

      {beat === "desk-poetry" && <PoemStackStage poemIndex={poemIndex} />}
    </div>
  );
}
