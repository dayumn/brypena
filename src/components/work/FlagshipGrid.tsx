import Image from "next/image";
import Link from "next/link";
import { flagshipProjects } from "@/data/projects";

const SHOWCASE_BACKDROPS: Record<string, string> = {
  kubo: "linear-gradient(135deg, rgba(194, 109, 58, 0.16) 0%, rgba(235, 224, 208, 0.45) 100%)",
  tara: "linear-gradient(135deg, rgba(217, 136, 82, 0.18) 0%, rgba(244, 232, 212, 0.52) 100%)",
  binhi: "linear-gradient(135deg, rgba(84, 132, 92, 0.16) 0%, rgba(228, 235, 220, 0.5) 100%)",
  justifui: "linear-gradient(135deg, rgba(92, 114, 146, 0.16) 0%, rgba(226, 231, 238, 0.48) 100%)",
  "agap-ckd": "linear-gradient(135deg, rgba(164, 96, 72, 0.16) 0%, rgba(238, 228, 222, 0.5) 100%)",
};

function getDisplayYear(timeline: string): string {
  const matches = timeline.match(/\b(20\d{2})\b/g);
  return matches?.[matches.length - 1] ?? "2026";
}

export function FlagshipGrid() {
  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8 flex items-baseline justify-between gap-4">
        <h2
          className="font-normal tracking-[-0.025em] text-[var(--ink-primary)]"
          style={{ fontSize: "var(--type-h1)" }}
        >
          Selected Work
        </h2>
        <span className="font-mono-archival text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
          05 Flagships
        </span>
      </div>

      <div className="grid grid-cols-1 border-l border-t border-[var(--border-hairline)] md:grid-cols-2">
        {flagshipProjects.map((project, idx) => {
          const isLead = idx === 0;
          const year = getDisplayYear(project.timeline);
          const backdrop = SHOWCASE_BACKDROPS[project.slug] ?? SHOWCASE_BACKDROPS.kubo;

          return (
            <Link
              key={project.slug}
              href={`/work/${project.slug}`}
              aria-label={`Open Case Study: ${project.title}`}
              data-cursor="READ CASE STUDY"
              className={`group flex flex-col justify-between border-b border-r border-[var(--border-hairline)] p-5 transition-colors hover:bg-[var(--surface-popover)]/65 sm:p-7 ${
                isLead ? "md:col-span-2" : ""
              }`}
            >
              <div
                className={`relative flex w-full items-center justify-center overflow-hidden rounded-sm border border-[var(--border-hairline)] p-4 sm:p-7 ${
                  isLead ? "aspect-[16/9] md:aspect-[21/9]" : "aspect-[16/10]"
                }`}
                style={{ background: backdrop }}
              >
                {project.images[0] && (
                  <div className="relative h-full w-full overflow-hidden rounded-md shadow-[var(--shadow-lifted)]">
                    <Image
                      src={project.images[0].src}
                      alt={project.images[0].alt}
                      fill
                      sizes={isLead ? "(max-width: 768px) 100vw, 1100px" : "(max-width: 768px) 100vw, 540px"}
                      unoptimized
                      className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.025]"
                      loading="lazy"
                    />
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--ink-primary)] sm:text-[13px]">
                  {project.title}
                </h3>
                <p className="font-mono-archival text-[10px] uppercase tracking-[0.08em] sm:text-[11px]">
                  <span className="text-[var(--accent-ink)]">{project.status}</span>
                  <span className="text-[var(--ink-muted)]"> — {year}</span>
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
