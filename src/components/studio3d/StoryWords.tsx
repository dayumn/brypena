"use client";

import type { CSSProperties } from "react";

/**
 * Word-by-word prose whose entrance is scrubbed by the `--enter` CSS variable
 * and exit by `--exit` (both set on an ancestor by the scroll story driver).
 */
export function StoryWords({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const words = text.split(" ");
  return (
    <div className="story-prose">
      <p
        className={className}
        style={{ "--n": words.length } as CSSProperties}
      >
        {words.map((word, i) => (
          <span key={`${word}-${i}`}>
            <span className="story-word" style={{ "--i": i } as CSSProperties}>
              {word}
            </span>{" "}
          </span>
        ))}
      </p>
    </div>
  );
}
