import Image from "next/image";
import type { ReactNode } from "react";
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
      ? "h-6 w-6 shrink-0"
      : size === "sm"
        ? "h-14 w-14 shrink-0"
        : "h-24 w-24 shrink-0 sm:h-28 sm:w-28";

  const logoBySlug: Partial<Record<FlagshipProject["slug"], { src: string; alt: string }>> = {
    kubo: { src: "/images/logo-kubo.jpg", alt: "Kubo Community logo" },
    tara: { src: "/images/logo-tara.png", alt: "tarâ! logo" },
    binhi: { src: "/images/logo-binhi.png", alt: "Binhi logo" },
    justifui: { src: "/images/logo-justifui.png", alt: "JustifUI logo" },
  };

  const logo = logoBySlug[slug];

  return (
    <div className={`relative flex items-center justify-center ${boxCls}`}>
      {logo ? (
        <Image
          src={logo.src}
          alt={logo.alt}
          width={160}
          height={160}
          unoptimized
          className={`h-full w-full drop-shadow-[0_10px_22px_rgba(0,0,0,0.22)] ${
            slug === "kubo"
              ? "rounded-[22%] object-cover"
              : slug === "justifui"
                ? "rounded-xl object-contain"
                : "object-contain"
          }`}
        />
      ) : (
        <svg viewBox="0 0 64 64" className="h-full w-full drop-shadow-[0_10px_22px_rgba(0,0,0,0.22)]" fill="none">
          <polygon
            points="32,8 52,19 52,45 32,56 12,45 12,19"
            fill="#201715"
            fillOpacity="0.92"
            stroke="#E2846E"
            strokeWidth="3.2"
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

function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className="h-3.5 w-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function stackGlyphKind(label: string): string {
  const key = label.toLowerCase();
  if (/(figma|svelte|typescript|tailwind|playwright|python|react|next|node|postgres|git)/.test(key)) return "tool";
  if (/(accessibility|privacy|ethic)/.test(key)) return "accessibility";
  if (/(human-ai|ai evaluation|\bai\b|machine)/.test(key)) return "ai";
  if (/(performance|web vitals)/.test(key)) return "performance";
  if (/(analytics|metrics|behavioral|data)/.test(key)) return "analytics";
  if (/(statistic|experimental|survey)/.test(key)) return "stats";
  if (/(usability|testing|interview|inquiry|field|discovery|research)/.test(key)) return "research";
  if (/(architecture|geospatial|information|persona|affinity|thematic)/.test(key)) return "architecture";
  if (/(leadership|collaboration|mentor|facilitation|storytelling|presentation)/.test(key)) return "leadership";
  if (/(writing|documentation)/.test(key)) return "writing";
  if (/(strategy|product|prioriti|roadmap)/.test(key)) return "strategy";
  return "default";
}

function StackGlyph({ label }: { label: string }) {
  switch (stackGlyphKind(label)) {
    case "tool":
      return (
        <Glyph>
          <path d="M5.5 4.5L2 8L5.5 11.5M10.5 4.5L14 8L10.5 11.5" strokeLinecap="round" strokeLinejoin="round" />
        </Glyph>
      );
    case "research":
      return (
        <Glyph>
          <circle cx="7" cy="7" r="4.2" />
          <path d="M10.2 10.2L14 14" strokeLinecap="round" />
        </Glyph>
      );
    case "analytics":
      return (
        <Glyph>
          <path d="M3 13V9M8 13V4M13 13V7" strokeLinecap="round" />
        </Glyph>
      );
    case "performance":
      return (
        <Glyph>
          <path d="M3 11a5 5 0 0 1 10 0" strokeLinecap="round" />
          <path d="M8 11l2.5-2.5" strokeLinecap="round" />
        </Glyph>
      );
    case "strategy":
      return (
        <Glyph>
          <circle cx="8" cy="8" r="5.5" />
          <circle cx="8" cy="8" r="2.5" />
          <circle cx="8" cy="8" r="0.6" fill="currentColor" />
        </Glyph>
      );
    case "accessibility":
      return (
        <Glyph>
          <path d="M8 2l5 2v4c0 3-2.2 5-5 6-2.8-1-5-3-5-6V4l5-2Z" strokeLinejoin="round" />
          <path d="M5.8 8l1.5 1.5L10.4 6.5" strokeLinecap="round" strokeLinejoin="round" />
        </Glyph>
      );
    case "ai":
      return (
        <Glyph>
          <path d="M8 2.5l1.2 3.3L12.5 7l-3.3 1.2L8 11.5 6.8 8.2 3.5 7l3.3-1.2L8 2.5Z" strokeLinejoin="round" />
        </Glyph>
      );
    case "stats":
      return (
        <Glyph>
          <path d="M6 2.5h4M7 2.5v4l-3 5a1.5 1.5 0 0 0 1.3 2.2h5.4A1.5 1.5 0 0 0 12 11.5l-3-5v-4" strokeLinejoin="round" />
        </Glyph>
      );
    case "architecture":
      return (
        <Glyph>
          <path d="M8 2.5L13.5 5.5 8 8.5 2.5 5.5 8 2.5Z" strokeLinejoin="round" />
          <path d="M2.5 8L8 11l5.5-3M2.5 10.5L8 13.5l5.5-3" strokeLinejoin="round" />
        </Glyph>
      );
    case "leadership":
      return (
        <Glyph>
          <circle cx="6" cy="6" r="2.2" />
          <path d="M2.5 13c0-2 1.6-3.5 3.5-3.5s3.5 1.5 3.5 3.5" strokeLinecap="round" />
          <circle cx="11.5" cy="6.5" r="1.7" />
          <path d="M10.5 9.7c1.9-.2 3.3 1.2 3.3 3.3" strokeLinecap="round" />
        </Glyph>
      );
    case "writing":
      return (
        <Glyph>
          <path d="M4 2.5h5l3 3v8H4v-11Z" strokeLinejoin="round" />
          <path d="M9 2.5v3h3M6 8h4M6 10.5h4" strokeLinecap="round" />
        </Glyph>
      );
    default:
      return (
        <Glyph>
          <polygon points="8,2 13,5 13,11 8,14 3,11 3,5" strokeLinejoin="round" />
        </Glyph>
      );
  }
}

export function StackLogoStrip({
  tools,
  align = "start",
  limit = 5,
}: {
  tools: string[];
  align?: "start" | "center";
  limit?: number;
}) {
  const justifyCls = align === "center" ? "justify-center" : "justify-start";

  return (
    <div className={`flex flex-wrap gap-1.5 ${justifyCls}`}>
      {tools.slice(0, limit).map((tool) => (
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
