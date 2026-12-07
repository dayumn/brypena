"use client";

import { motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { deskPoems } from "@/data/poetry";
import type { ConcretePoem } from "@/data/types";

const INTRO_CHARS_PER_SECOND = 65;

function useTypewriter(text: string): string {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const next = reduced
        ? text.length
        : Math.min(text.length, Math.floor(((now - start) / 1000) * INTRO_CHARS_PER_SECOND));
      setCount(next);
      if (next < text.length) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text]);

  return text.slice(0, count);
}

/** Auto-scales handwritten typography so every folio fits a fixed sheet without scrolling. */
export function getPoemTypography(poem: ConcretePoem): CSSProperties {
  if (poem.lines.length >= 18) {
    return { fontSize: "clamp(10px, 1.22vh, 11.8px)", lineHeight: 1.38 };
  }
  if (poem.lines.length > 12) {
    return { fontSize: "clamp(11.5px, 1.44vh, 13.5px)", lineHeight: 1.46 };
  }
  if (poem.layout === "concrete-drift" || poem.lines.length > 9) {
    return { fontSize: "clamp(13px, 1.68vh, 15.5px)", lineHeight: 1.6 };
  }
  return { fontSize: "clamp(14px, 1.85vh, 17px)", lineHeight: 1.7 };
}

/** Shared fixed-fit paper interior rendered pre-written in both story stack and inspect stack. */
export function PoemPaperContent({
  poem,
  index,
  total,
}: {
  poem: ConcretePoem;
  index: number;
  total: number;
}) {
  const isConcrete = poem.layout === "concrete-drift";
  const typography = getPoemTypography(poem);

  return (
    <div className="flex h-full flex-col justify-between overflow-hidden">
      <div className="font-handwritten text-[#24211E]" style={typography}>
        {poem.lines.map((line, i) => {
          const indent =
            isConcrete && line.indentCh ? `${Math.min(line.indentCh * 0.34, 6.2)}rem` : undefined;
          return (
            <p
              key={i}
              style={{
                paddingLeft: indent,
                fontStyle: line.italic ? "italic" : undefined,
                marginBottom: i === 0 && line.text === "love." ? "0.45rem" : undefined,
              }}
            >
              {line.text}
            </p>
          );
        })}
      </div>

      <span className="self-end pt-2 font-mono-archival text-[11px] text-[#5E5A54]">
        0{index + 1} / 0{total}
      </span>
    </div>
  );
}

/** Centered cinematic intro prose typed character-by-character before raising the poem stack. */
export function PoetryIntroTypewriter({ text }: { text: string }) {
  const visible = useTypewriter(text);

  return (
    <div className="story-prose absolute inset-0 flex items-center justify-center px-8">
      <div className="max-w-2xl text-center">
        <p className="text-[21px] font-medium leading-[1.45] tracking-[-0.01em] text-[#F2ECE2] sm:text-[26px]">
          {visible}
          <span className="pen-caret" aria-hidden="true" />
        </p>
      </div>
    </div>
  );
}

const STACK_POSES = [
  { x: 0, y: 0, r: -0.6 },
  { x: 14, y: -8, r: 3.1 },
  { x: -12, y: -15, r: -3.5 },
  { x: 18, y: -21, r: 2.3 },
  { x: -15, y: -27, r: -2.2 },
];

/**
 * Raised deck of pre-written, non-scrolling poem sheets.
 * Scrolling cycles the top sheet cleanly to the back of the stack.
 */
export function PoemStackStage({ poemIndex }: { poemIndex: number }) {
  const count = deskPoems.length;

  return (
    <div
      aria-label="Poem drafts"
      className="poem-stack-rise pointer-events-none absolute inset-0"
    >
      {deskPoems.map((poem, idx) => {
        const stackPos = (idx - poemIndex + count) % count;
        const pose = STACK_POSES[Math.min(stackPos, STACK_POSES.length - 1)];

        return (
          <div
            key={poem.id}
            data-poem-sheet={stackPos === 0 ? "top" : "under"}
            className="material-poetry absolute left-1/2 top-1/2 h-[min(540px,76dvh)] w-[min(500px,86vw)] overflow-hidden px-9 py-8"
            style={{
              transform: `translate(-50%, -50%) translate3d(${pose.x}px, ${pose.y}px, 0) rotate(${pose.r}deg)`,
              zIndex: 10 - stackPos,
              transition: "transform 650ms cubic-bezier(0.22, 1, 0.36, 1)",
              boxShadow: "0 28px 72px rgba(0,0,0,0.55)",
            }}
          >
            <PoemPaperContent poem={poem} index={idx} total={count} />
          </div>
        );
      })}
    </div>
  );
}

let hasShownPoetrySwipeHint = false;

/**
 * Interactive minimalist poem stack modal content (opened on click from the
 * optional Writing showcase CTA or direct desk poetry inspection).
 */
export function InteractivePoemDeck() {
  const [index, setIndex] = useState(0);
  const count = deskPoems.length;
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [nudgeSwipe] = useState(() => {
    if (hasShownPoetrySwipeHint) return false;
    hasShownPoetrySwipeHint = true;
    return true;
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setIndex((prev) => (prev + 1) % count);
      } else if (e.key === "ArrowLeft") {
        setIndex((prev) => (prev - 1 + count) % count);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [count]);

  return (
    <div className="flex flex-col items-center gap-6">
      <motion.div
        aria-label="Poetry drafts stack"
        initial={nudgeSwipe ? { x: 0 } : false}
        animate={nudgeSwipe ? { x: [0, -14, 0] } : undefined}
        transition={{ duration: 0.72, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        onTouchStart={(e) => {
          const t = e.touches[0];
          touchStartRef.current = t ? { x: t.clientX, y: t.clientY } : null;
        }}
        onTouchEnd={(e) => {
          const start = touchStartRef.current;
          touchStartRef.current = null;
          if (!start) return;
          const end = e.changedTouches[0];
          if (!end) return;
          const dx = end.clientX - start.x;
          const dy = end.clientY - start.y;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            setIndex((prev) => (dx < 0 ? (prev + 1) % count : (prev - 1 + count) % count));
          }
        }}
        className="relative h-[min(480px,64dvh)] w-[min(460px,86vw)] touch-pan-y select-none"
      >
        {deskPoems.map((poem, idx) => {
          const stackPos = (idx - index + count) % count;
          const pose = STACK_POSES[Math.min(stackPos, STACK_POSES.length - 1)];
          const isTop = stackPos === 0;

          return (
            <div
              key={poem.id}
              role={isTop ? "button" : undefined}
              tabIndex={isTop ? 0 : -1}
              aria-label={isTop ? `${poem.title} — click for next poem` : undefined}
              onClick={isTop ? () => setIndex((prev) => (prev + 1) % count) : undefined}
              onKeyDown={
                isTop
                  ? (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setIndex((prev) => (prev + 1) % count);
                      }
                    }
                  : undefined
              }
              className={`material-poetry absolute inset-0 overflow-hidden px-6 py-6 sm:px-9 sm:py-8 ${
                isTop ? "cursor-pointer" : "pointer-events-none"
              }`}
              style={{
                transform: `translate3d(${pose.x}px, ${pose.y}px, 0) rotate(${pose.r}deg)`,
                zIndex: 10 - stackPos,
                transition: "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
                boxShadow: "0 28px 72px rgba(0,0,0,0.55)",
              }}
            >
              <PoemPaperContent poem={poem} index={idx} total={count} />
            </div>
          );
        })}
      </motion.div>

      {/* High-contrast dark frosted pagination dock */}
      <div className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/30 bg-[#171614]/92 p-1.5 font-mono-archival shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-md">
        <button
          type="button"
          aria-label="Previous poem"
          onClick={() => setIndex((prev) => (prev - 1 + count) % count)}
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/38 bg-[#24221F] text-[#FAF6EE] transition hover:border-[#E59C68] hover:bg-[#2E2A26] hover:text-[#E59C68] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E59C68]"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <span className="whitespace-nowrap px-2.5 text-[12px] font-medium tracking-[0.14em] text-[#FAF6EE]">
          0{index + 1} / 0{count}
        </span>
        <button
          type="button"
          aria-label="Next poem"
          onClick={() => setIndex((prev) => (prev + 1) % count)}
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/38 bg-[#24221F] text-[#FAF6EE] transition hover:border-[#E59C68] hover:bg-[#2E2A26] hover:text-[#E59C68] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E59C68]"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
