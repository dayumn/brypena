"use client";

/**
 * Animated concrete-poetry backdrop inspired by Mary Ellen Solt's "Forsythia" and "Mom's Weeds".
 * Uses Bryant's real verses from src/data/poetry.ts set along swaying SVG botanical stems.
 * Zero per-frame JS work: pure CSS transform animations that pause under prefers-reduced-motion.
 */
export function ConcretePoetryBg({ isDark = false }: { isDark?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-[2] overflow-hidden select-none text-[var(--ink-primary)] transition-opacity duration-500 ${
        isDark ? "opacity-[0.14]" : "opacity-[0.18]"
      }`}
    >
      <svg
        viewBox="0 0 1440 820"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          {/* Lower-left radiating sunflower / garden concrete-poetry stems */}
          <path
            id="concrete-stem-left-1"
            d="M 38 804 C 66 675, 118 548, 224 446 C 282 390, 344 358, 412 344"
          />
          <path
            id="concrete-stem-left-2"
            d="M 54 812 C 110 704, 178 602, 306 522 C 378 477, 448 456, 514 452"
          />
          <path
            id="concrete-stem-left-3"
            d="M 28 794 C 34 652, 58 518, 128 386 C 172 304, 218 248, 272 204"
          />

          {/* Upper-right drifting poetic shore & dawn arcs */}
          <path
            id="concrete-arc-right-1"
            d="M 976 184 C 1072 126, 1208 112, 1344 148 C 1388 160, 1424 176, 1456 196"
          />
          <path
            id="concrete-arc-right-2"
            d="M 1030 258 C 1138 202, 1264 198, 1392 246 C 1424 258, 1452 276, 1476 296"
          />
          <path
            id="concrete-arc-right-3"
            d="M 1094 568 C 1188 516, 1296 488, 1418 498"
          />
        </defs>

        {/* Bottom-left botanical concrete poem stems */}
        <g className="concrete-sway-a">
          <text
            fill="currentColor"
            className="font-mono-archival"
            fontSize="11.2"
            letterSpacing="2.4"
          >
            <textPath href="#concrete-stem-left-1" startOffset="4%">
              perhaps the sun will set · and you will see sunflowers bloom
            </textPath>
          </text>
          <text
            fill="currentColor"
            className="font-mono-archival"
            fontSize="10.4"
            letterSpacing="2.8"
          >
            <textPath href="#concrete-stem-left-3" startOffset="6%">
              s · u · n · f · l · o · w · e · r · s — kept alive in quiet light
            </textPath>
          </text>
        </g>

        <g className="concrete-sway-b">
          <text
            fill="currentColor"
            className="font-mono-archival"
            fontSize="10.6"
            letterSpacing="2.2"
          >
            <textPath href="#concrete-stem-left-2" startOffset="6%">
              from the love he kept alive · i tried to grow a garden for a soul
            </textPath>
          </text>
        </g>

        {/* Upper-right & right-edge drifting poetic phrases */}
        <g className="concrete-sway-b">
          <text
            fill="currentColor"
            className="font-mono-archival"
            fontSize="11"
            letterSpacing="2.3"
          >
            <textPath href="#concrete-arc-right-1" startOffset="2%">
              in the stillness of the shore · until you became the biggest ripple
            </textPath>
          </text>
          <text
            fill="currentColor"
            className="font-mono-archival"
            fontSize="10.4"
            letterSpacing="2.5"
          >
            <textPath href="#concrete-arc-right-2" startOffset="5%">
              a dawn that never fails to return · it is in waiting
            </textPath>
          </text>
        </g>

        <g className="concrete-sway-a">
          <text
            fill="currentColor"
            className="font-mono-archival"
            fontSize="10"
            letterSpacing="2.6"
          >
            <textPath href="#concrete-arc-right-3" startOffset="4%">
              crafted for stillness · written with a heart
            </textPath>
          </text>
        </g>
      </svg>
    </div>
  );
}
