import type { FlagshipProject } from "@/data/types";

export function ProjectAppEmblem({
  slug,
  size = "lg",
}: {
  slug: FlagshipProject["slug"];
  size?: "lg" | "sm";
}) {
  const isSmall = size === "sm";
  const boxCls = isSmall
    ? "h-16 w-16 shrink-0 rounded-2xl p-3"
    : "h-24 w-24 shrink-0 rounded-[22px] p-4 sm:h-28 sm:w-28 sm:rounded-[26px] sm:p-5";

  const surfaceBySlug: Record<FlagshipProject["slug"], { bg: string; glow: string }> = {
    kubo: {
      bg: "linear-gradient(145deg, #27221E 0%, #151210 100%)",
      glow: "rgba(217, 136, 82, 0.25)",
    },
    tara: {
      bg: "linear-gradient(145deg, #2B211A 0%, #17120F 100%)",
      glow: "rgba(233, 185, 73, 0.25)",
    },
    binhi: {
      bg: "linear-gradient(145deg, #1E2820 0%, #111713 100%)",
      glow: "rgba(116, 178, 126, 0.25)",
    },
    justifui: {
      bg: "linear-gradient(145deg, #1C222B 0%, #11151B 100%)",
      glow: "rgba(122, 162, 224, 0.28)",
    },
    "agap-ckd": {
      bg: "linear-gradient(145deg, #2A1D1B 0%, #17100F 100%)",
      glow: "rgba(217, 108, 82, 0.25)",
    },
  };

  const palette = surfaceBySlug[slug];

  return (
    <div
      className={`relative flex items-center justify-center border border-white/15 shadow-[0_18px_36px_-10px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] ${boxCls}`}
      style={{
        background: palette.bg,
        boxShadow: `0 18px 36px -10px rgba(0,0,0,0.45), 0 0 36px -8px ${palette.glow}, inset 0 1px 0 rgba(255,255,255,0.22)`,
      }}
    >
      {slug === "kubo" && (
        <svg viewBox="0 0 64 64" className="h-full w-full" fill="none">
          <path
            d="M12 30L32 14L52 30V50C52 51.1 51.1 52 50 52H14C12.9 52 12 51.1 12 50V30Z"
            stroke="#E59C68"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <rect x="26" y="34" width="12" height="18" rx="2" fill="#F2ECE2" />
          <circle cx="32" cy="24" r="3" fill="#E59C68" />
        </svg>
      )}
      {slug === "tara" && (
        <svg viewBox="0 0 64 64" className="h-full w-full" fill="none">
          <path
            d="M14 34H50C50 45 42 52 32 52C22 52 14 45 14 34Z"
            fill="#E9B949"
            fillOpacity="0.18"
            stroke="#E9B949"
            strokeWidth="3.2"
          />
          <path d="M24 22C24 18 26 16 26 13" stroke="#F2ECE2" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M32 20C32 16 34 14 34 11" stroke="#E9B949" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M40 22C40 18 42 16 42 13" stroke="#F2ECE2" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      )}
      {slug === "binhi" && (
        <svg viewBox="0 0 64 64" className="h-full w-full" fill="none">
          <path d="M32 52V28" stroke="#9BD0A3" strokeWidth="3.2" strokeLinecap="round" />
          <path
            d="M32 30C32 20 40 14 50 14C50 24 42 30 32 30Z"
            fill="#9BD0A3"
            fillOpacity="0.22"
            stroke="#9BD0A3"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M32 36C32 27 24 21 15 21C15 30 22 36 32 36Z"
            stroke="#F2ECE2"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {slug === "justifui" && (
        <svg viewBox="0 0 64 64" className="h-full w-full" fill="none">
          <rect x="13" y="15" width="38" height="34" rx="6" stroke="#8AB4F8" strokeWidth="3" />
          <path d="M22 28H42M22 36H34" stroke="#F2ECE2" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="43" cy="39" r="8" fill="#11151B" stroke="#8AB4F8" strokeWidth="2.8" />
          <path d="M39.5 39L42 41.5L47 36.5" stroke="#8AB4F8" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {slug === "agap-ckd" && (
        <svg viewBox="0 0 64 64" className="h-full w-full" fill="none">
          <polygon
            points="32,11 49,21 49,43 32,53 15,43 15,21"
            fill="#E2846E"
            fillOpacity="0.16"
            stroke="#E2846E"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M21 33H27L30 25L35 40L38 33H43"
            stroke="#F2ECE2"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );
}

function StackGlyph({ label }: { label: string }) {
  const key = label.toLowerCase();
  if (key.includes("figma")) {
    return (
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.4">
        <rect x="4.5" y="1.5" width="3.5" height="4" rx="1.7" />
        <rect x="8" y="1.5" width="3.5" height="4" rx="1.7" />
        <rect x="4.5" y="5.5" width="3.5" height="4" rx="1.7" />
        <circle cx="9.75" cy="7.5" r="1.75" />
        <path d="M6.25 9.5H8V12A1.75 1.75 0 1 1 6.25 10.25V9.5Z" />
      </svg>
    );
  }
  if (key.includes("playwright") || key.includes("telemetry") || key.includes("wcag")) {
    return (
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.4">
        <circle cx="8" cy="8" r="5.5" />
        <path d="M5.5 8.2L7.2 9.9L10.8 6.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (key.includes("svelte") || key.includes("typescript") || key.includes("tailwind") || key.includes("python")) {
    return (
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M5.5 4.5L2 8L5.5 11.5M10.5 4.5L14 8L10.5 11.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.4">
      <polygon points="8,2 13,5 13,11 8,14 3,11 3,5" strokeLinejoin="round" />
    </svg>
  );
}

export function StackLogoStrip({
  tools,
  align = "start",
}: {
  tools: string[];
  align?: "start" | "center";
}) {
  const justifyCls = align === "center" ? "justify-center" : "justify-start";

  return (
    <div className={`flex flex-wrap gap-1.5 ${justifyCls}`}>
      {tools.slice(0, 5).map((tool) => (
        <span
          key={tool}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-popover)] px-2.5 py-1 font-mono-archival text-[10px] leading-tight text-[var(--ink-secondary)]"
        >
          <span className="text-[var(--accent-ink)]">
            <StackGlyph label={tool} />
          </span>
          {tool}
        </span>
      ))}
    </div>
  );
}
