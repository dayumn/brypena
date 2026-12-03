import Image from "next/image";
import Link from "next/link";
import { flagshipProjects } from "@/data/projects";

export function FlagshipGrid() {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
        <div>
          <p className="font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            Act 01 · Inside the Monitor
          </p>
          <h2
            className="mt-2 font-semibold tracking-[-0.025em]"
            style={{ fontSize: "var(--type-h1)" }}
          >
            Selected Systems &amp; UX Case Studies
          </h2>
        </div>
        <p className="font-mono-archival text-xs text-[var(--ink-secondary)]">
          Honest maturity tags · Deployed vs. Empirical vs. PoC
        </p>
      </div>

      <div className="space-y-8">
        {flagshipProjects.map((project) => (
          <article
            key={project.slug}
            className="grid gap-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-popover)] p-6 transition hover:border-[var(--accent-brand)] md:grid-cols-[1.2fr_0.9fr]"
          >
            <div className="flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono-archival text-xs text-[var(--ink-muted)]">
                    {project.index}
                  </span>
                  <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono-archival text-[10px] tracking-[0.06em] text-[var(--accent-ink)]">
                    {project.status}
                  </span>
                </div>
                <h3 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
                  {project.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {project.humanTension}
                </p>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
                <p className="font-mono-archival text-[11px] text-[var(--ink-secondary)]">
                  {project.role}
                </p>
                <Link
                  href={`/work/${project.slug}`}
                  className="text-xs font-medium text-[var(--accent-ink)] underline underline-offset-4"
                >
                  Open Case Study →
                </Link>
              </div>
            </div>

            {project.images[0] && (
              <div className="overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-desk-recess)]">
                <Image
                  src={project.images[0].src}
                  alt={project.images[0].alt}
                  width={960}
                  height={640}
                  unoptimized
                  className="h-56 w-full object-cover object-top"
                  loading="lazy"
                />
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
