"use client";

import type { CSSProperties } from "react";
import type { StoryInlineLink } from "@/data/types";

type Segment =
  | { kind: "text"; text: string }
  | { kind: "highlight"; text: string; href?: string; color?: string; hoverColor?: string };

function segmentTextWithLinks(text: string, links?: StoryInlineLink[]): Segment[] {
  if (!links || links.length === 0) return [{ kind: "text", text }];

  const segments: Segment[] = [];
  let cursor = 0;

  while (cursor < text.length) {
    let bestMatch: {
      start: number;
      phrase: string;
      href?: string;
      color?: string;
      hoverColor?: string;
    } | null = null;
    for (const link of links) {
      if (!link.phrase) continue;
      const idx = text.indexOf(link.phrase, cursor);
      if (idx !== -1 && (bestMatch === null || idx < bestMatch.start)) {
        bestMatch = {
          start: idx,
          phrase: link.phrase,
          href: link.href,
          color: link.color,
          hoverColor: link.hoverColor,
        };
      }
    }

    if (!bestMatch) {
      segments.push({ kind: "text", text: text.slice(cursor) });
      break;
    }

    if (bestMatch.start > cursor) {
      segments.push({ kind: "text", text: text.slice(cursor, bestMatch.start) });
    }
    segments.push({
      kind: "highlight",
      text: bestMatch.phrase,
      href: bestMatch.href,
      color: bestMatch.color,
      hoverColor: bestMatch.hoverColor,
    });
    cursor = bestMatch.start + bestMatch.phrase.length;
  }

  return segments;
}

/**
 * Word-by-word prose whose entrance is scrubbed by the `--enter` CSS variable
 * and exit by `--exit` (both set on an ancestor by the scroll story driver).
 * Preserves sequential word timing across optional clickable inline links and
 * non-linked brand-colored highlights.
 */
export function StoryWords({
  text,
  links,
  className = "",
}: {
  text: string;
  links?: StoryInlineLink[];
  className?: string;
}) {
  const segments = segmentTextWithLinks(text, links);
  let totalWords = 0;
  for (const seg of segments) {
    const trimmed = seg.text.trim();
    if (trimmed) totalWords += trimmed.split(/\s+/).length;
  }

  let runningIndex = 0;

  const renderWords = (chunk: string, highlightColor?: string) => {
    const hasLeadingSpace = /^\s/.test(chunk);
    const hasTrailingSpace = /\s$/.test(chunk);
    const words = chunk.trim().split(/\s+/).filter(Boolean);
    return (
      <>
        {hasLeadingSpace ? " " : null}
        {words.map((word, wIdx) => {
          const i = runningIndex++;
          const isLastWord = wIdx === words.length - 1;
          return (
            <span key={`${word}-${i}`}>
              <span
                className={`story-word ${highlightColor ? "font-semibold" : ""}`}
                style={
                  highlightColor
                    ? ({ "--i": i, color: highlightColor } as CSSProperties)
                    : ({ "--i": i } as CSSProperties)
                }
              >
                {word}
              </span>
              {!isLastWord || hasTrailingSpace ? " " : null}
            </span>
          );
        })}
      </>
    );
  };

  return (
    <div className="story-prose">
      <p
        className={className}
        style={{ "--n": Math.max(1, totalWords) } as CSSProperties}
      >
        {segments.map((seg, sIdx) => {
          if (seg.kind === "highlight") {
            const color = seg.color ?? "#E59C68";
            if (seg.href) {
              return (
                <a
                  key={`link-${sIdx}`}
                  href={seg.href}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="OPEN LINK"
                  style={{ color }}
                  className="pointer-events-auto font-semibold no-underline underline-offset-4 transition-opacity hover:underline hover:opacity-85"
                >
                  {renderWords(seg.text, color)}
                </a>
              );
            }
            return (
              <span key={`hl-${sIdx}`} style={{ color }} className="font-semibold">
                {renderWords(seg.text, color)}
              </span>
            );
          }
          return <span key={`txt-${sIdx}`}>{renderWords(seg.text)}</span>;
        })}
      </p>
    </div>
  );
}
