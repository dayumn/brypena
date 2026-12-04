import Image from "next/image";
import type { FlagshipProject } from "@/data/types";

export function ProjectAppEmblem({
  slug,
  size = "lg",
}: {
  slug: FlagshipProject["slug"];
  size?: "xs" | "sm" | "lg";
}) {
  const boxCls =
    size === "xs"
      ? "h-6 w-6 shrink-0 rounded-md p-1"
      : size === "sm"
        ? "h-16 w-16 shrink-0 rounded-2xl p-2.5"
        : "h-24 w-24 shrink-0 rounded-[22px] p-3.5 sm:h-28 sm:w-28 sm:rounded-[26px] sm:p-4";

  const surfaceBySlug: Record<FlagshipProject["slug"], { bg: string; glow: string }> = {
    kubo: {
      bg: "#8F2B07",
      glow: "rgba(217, 136, 82, 0.25)",
    },
    tara: {
      bg: "linear-gradient(145deg, #27221E 0%, #151210 100%)",
      glow: "rgba(224, 122, 111, 0.25)",
    },
    binhi: {
      bg: "linear-gradient(145deg, #202B22 0%, #111713 100%)",
      glow: "rgba(116, 178, 126, 0.25)",
    },
    justifui: {
      bg: "#7BD3FA",
      glow: "rgba(123, 211, 250, 0.28)",
    },
    "agap-ckd": {
      bg: "linear-gradient(145deg, #2A1D1B 0%, #17100F 100%)",
      glow: "rgba(217, 108, 82, 0.25)",
    },
  };

  const logoBySlug: Partial<Record<FlagshipProject["slug"], { src: string; alt: string }>> = {
    kubo: { src: "/images/logo-kubo.jpg", alt: "Kubo Community logo" },
    tara: { src: "/images/logo-tara.png", alt: "tarâ! logo" },
    binhi: { src: "/images/logo-binhi.png", alt: "Binhi logo" },
    justifui: { src: "/images/logo-justifui.png", alt: "JustifUI logo" },
  };

  const palette = surfaceBySlug[slug];
  const logo = logoBySlug[slug];

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden border border-white/15 shadow-[0_18px_36px_-10px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] ${boxCls}`}
      style={{
        background: palette.bg,
        boxShadow: `0 18px 36px -10px rgba(0,0,0,0.45), 0 0 36px -8px ${palette.glow}, inset 0 1px 0 rgba(255,255,255,0.22)`,
      }}
    >
      {logo ? (
        <Image
          src={logo.src}
          alt={logo.alt}
          width={160}
          height={160}
          unoptimized
          className={`h-full w-full ${slug === "kubo" ? "scale-110 object-cover rounded-[14px]" : "object-contain"}`}
        />
      ) : (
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
