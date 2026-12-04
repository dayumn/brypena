"use client";

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";

const SCRAMBLE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·";

function scrambleChar(ch: string, seed: number): string {
  if (ch === " ") return " ";
  return SCRAMBLE_GLYPHS[(ch.charCodeAt(0) + seed) % SCRAMBLE_GLYPHS.length] ?? ch;
}

function CharacterDrumLine({
  text,
  phase,
  scrambleTick,
}: {
  text: string;
  phase: "static" | "enter" | "exit";
  scrambleTick: number | null;
}) {
  const words = text.split(" ");
  const wordEntries = words.reduce<Array<{ chars: string[]; startOffset: number }>>((acc, word) => {
    const prev = acc[acc.length - 1];
    const startOffset = prev ? prev.startOffset + prev.chars.length + 1 : 0;
    acc.push({ chars: Array.from(word), startOffset });
    return acc;
  }, []);

  return (
    <>
      {wordEntries.map(({ chars, startOffset }, wordIdx) => (
        <span key={`${phase}-w-${wordIdx}`}>
          <span className="inline-flex whitespace-nowrap align-top">
            {chars.map((char, cIdx) => {
              const idx = startOffset + cIdx;
              const display =
                scrambleTick !== null && idx % 2 === scrambleTick % 2
                  ? scrambleChar(char, scrambleTick * 7 + idx * 3)
                  : char;

              const cls =
                phase === "enter"
                  ? "inline-block kinetic-char-enter"
                  : phase === "exit"
                    ? "inline-block kinetic-char-exit"
                    : "inline-block";

              const delayMs =
                phase === "enter"
                  ? Math.min(idx * 16, 220)
                  : phase === "exit"
                    ? Math.min(idx * 10, 140)
                    : 0;

              return (
                <span
                  key={`${phase}-${idx}`}
                  aria-hidden="true"
                  className="inline-block overflow-hidden align-top"
                >
                  <span
                    className={cls}
                    style={{
                      animationDelay: delayMs ? `${delayMs}ms` : undefined,
                    }}
                  >
                    {display}
                  </span>
                </span>
              );
            })}
          </span>
          {wordIdx < wordEntries.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}

export function KineticProjectText({
  text,
  direction = 1,
  scramble = false,
  as = "p",
  className = "",
  style,
}: {
  text: string;
  direction?: 1 | -1;
  scramble?: boolean;
  as?: "h3" | "p" | "span";
  className?: string;
  style?: CSSProperties;
}) {
  const prevTextRef = useRef(text);
  const [slot, setSlot] = useState<{
    seq: number;
    exiting: string | null;
    entering: string;
    dir: 1 | -1;
  }>({
    seq: 0,
    exiting: null,
    entering: text,
    dir: direction,
  });
  const [scrambleStep, setScrambleStep] = useState<number | null>(null);

  useEffect(() => {
    if (text === prevTextRef.current) return;
    const oldText = prevTextRef.current;
    prevTextRef.current = text;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let clearTimer: ReturnType<typeof setTimeout> | null = null;
    let scrambleInterval: ReturnType<typeof setInterval> | null = null;

    const raf = requestAnimationFrame(() => {
      if (reduced) {
        setSlot((prev) => ({
          seq: prev.seq + 1,
          exiting: null,
          entering: text,
          dir: direction,
        }));
        setScrambleStep(null);
        return;
      }

      setSlot((prev) => ({
        seq: prev.seq + 1,
        exiting: oldText,
        entering: text,
        dir: direction,
      }));

      if (scramble) {
        let step = 1;
        setScrambleStep(step);
        scrambleInterval = setInterval(() => {
          step += 1;
          if (step > 4) {
            if (scrambleInterval) clearInterval(scrambleInterval);
            scrambleInterval = null;
            setScrambleStep(null);
          } else {
            setScrambleStep(step);
          }
        }, 48);
      }

      clearTimer = setTimeout(() => {
        setSlot((prev) => (prev.entering === text ? { ...prev, exiting: null } : prev));
        setScrambleStep(null);
      }, 440);
    });

    return () => {
      cancelAnimationFrame(raf);
      if (clearTimer) clearTimeout(clearTimer);
      if (scrambleInterval) clearInterval(scrambleInterval);
    };
  }, [direction, scramble, text]);

  const Tag = as;

  return (
    <Tag
      className={`relative block ${className}`}
      style={{
        ...style,
        ["--kinetic-dir" as string]: slot.dir,
      }}
    >
      <span className="sr-only">{text}</span>

      {slot.exiting !== null && (
        <span
          key={`exit-${slot.seq}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0"
        >
          <CharacterDrumLine text={slot.exiting} phase="exit" scrambleTick={null} />
        </span>
      )}

      <span key={`enter-${slot.seq}`} aria-hidden="true">
        <CharacterDrumLine
          text={slot.entering}
          phase={slot.seq === 0 ? "static" : "enter"}
          scrambleTick={scrambleStep}
        />
      </span>
    </Tag>
  );
}
