"use client";

import { type CSSProperties, useEffect, useState } from "react";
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
      <div>
        <div className="mb-3 flex items-center justify-between border-b border-[#171614]/10 pb-2.5">
          <p className="font-mono-archival text-[10px] uppercase tracking-[0.14em] text-[#5E5A54]">
            {poem.folio}
          </p>
          <span className="font-mono-archival text-[10px] text-[#5E5A54]">
            0{index + 1} / 0{total}
          </span>
        </div>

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
      </div>

      <p className="font-mono-archival pt-3 text-[10px] text-[#5E5A54]/85">{poem.note}</p>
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
            className="material-poetry absolute left-1/2 top-1/2 h-[min(540px,76dvh)] w-[min(500px,86vw)] overflow-hidden px-8 py-6"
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
