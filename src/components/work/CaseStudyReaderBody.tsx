import Image from "next/image";
import type { ReactNode } from "react";
import type { FlagshipProject } from "@/data/types";
import { StackLogoStrip } from "./ProjectBrandMarks";

function MetaLabel({ children }: { children: ReactNode }) {
  return (
    <p className="font-mono-archival text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
      {children}
    </p>
  );
}

export function CaseStudyReaderBody({ project }: { project: FlagshipProject }) {
  const proofStats = project.headlineProof
    .split("·")
    .map((stat) => stat.trim())
    .filter(Boolean);

  return (
    <div className="space-y-12">
      {/* Beat 1: hook, stakes, and the proof a skimmer needs */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 font-mono-archival text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
          <span>{project.index} / 05</span>
          <span aria-hidden="true">·</span>
          <span>{project.displayDate}</span>
        </div>
        <h1
          className="font-semibold tracking-[-0.03em] text-[var(--ink-primary)]"
          style={{ fontSize: "clamp(2rem, 4vw, 3.25rem)", lineHeight: 1.08 }}
        >
          {project.title}
        </h1>
        <p className="max-w-[65ch] text-sm text-[var(--ink-secondary)]">{project.subtitle}</p>
        <p className="max-w-[65ch] text-lg leading-relaxed text-[var(--ink-secondary)]">
          {project.humanTension}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-y border-[var(--border-hairline)] py-3">
          {proofStats.map((stat, idx) => (
            <span
              key={stat}
              className="flex items-center gap-3 font-mono-archival text-[11px] tracking-[0.04em] text-[var(--ink-secondary)]"
            >
              {idx > 0 && (
                <span aria-hidden="true" className="h-3 w-px bg-[var(--border-hairline)]" />
              )}
              {stat}
            </span>
          ))}
        </div>
      </header>

      {/* Beat 2: role, team, and the skills this project earns */}
      <section className="grid gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-popover)] p-5 sm:grid-cols-2">
        <div>
          <MetaLabel>I Owned</MetaLabel>
          <p className="mt-1 text-sm text-[var(--ink-primary)]">{project.owned}</p>
        </div>
        <div>
          <MetaLabel>Collaborators &amp; Timeline</MetaLabel>
          <p className="mt-1 text-sm text-[var(--ink-primary)]">
            {project.collaborators} · {project.timeline}
          </p>
        </div>
        <div className="sm:col-span-2">
          <MetaLabel>Methods &amp; Stack</MetaLabel>
          <div className="mt-2">
            <StackLogoStrip tools={project.methodsOrStack} limit={12} />
          </div>
        </div>
        {project.externalLinks && project.externalLinks.length > 0 && (
          <div className="flex flex-wrap gap-3 border-t border-[var(--border-hairline)] pt-3 sm:col-span-2">
            {project.externalLinks.map((ext) => (
              <a
                key={ext.href}
                href={ext.href}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-medium text-[var(--accent-ink)] underline underline-offset-4"
              >
                {ext.label} ↗
              </a>
            ))}
          </div>
        )}
      </section>

      {/* Beat 3: outcomes as scannable evidence, not a wall of bullets */}
      <section className="space-y-3">
        <h2
          className="font-semibold tracking-[-0.02em] text-[var(--ink-primary)]"
          style={{ fontSize: "var(--type-h1)" }}
        >
          {project.outcomeHeading}
        </h2>
        <ul className="space-y-2">
          {project.outcomes.map((outcome) => (
            <li
              key={outcome}
              className="flex gap-3 rounded-lg border border-[var(--border-hairline)] px-4 py-3 text-sm text-[var(--ink-secondary)]"
            >
              <span aria-hidden="true" className="mt-0.5 text-[var(--accent-ink)]">
                ↳
              </span>
              <span>{outcome}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Beat 5: the decision spine */}
      <section className="space-y-4">
        <h2
          className="font-semibold tracking-[-0.02em] text-[var(--ink-primary)]"
          style={{ fontSize: "var(--type-h1)" }}
        >
          Decisions
        </h2>
        <ol className="list-none space-y-4">
          {project.tradeoffs.map((tradeoff, idx) => (
            <li
              key={tradeoff.constraint}
              className="rounded-xl border border-[var(--border-hairline)] p-5"
            >
              <div className="flex gap-3">
                <span className="pt-0.5 font-mono-archival text-[10px] tracking-[0.1em] text-[var(--ink-muted)]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1 space-y-3">
                  <p className="font-medium text-[var(--ink-primary)]">{tradeoff.constraint}</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="rounded-lg border border-dashed border-[var(--border-hairline)] p-3">
                      <MetaLabel>Not taken</MetaLabel>
                      <p className="mt-1 text-sm text-[var(--ink-secondary)]">{tradeoff.roadNotTaken}</p>
                    </div>
                    <div className="rounded-lg bg-[var(--accent-soft)] p-3">
                      <p className="font-mono-archival text-[10px] uppercase tracking-[0.12em] text-[var(--accent-ink)]">
                        Chosen
                      </p>
                      <p className="mt-1 text-sm text-[var(--ink-primary)]">{tradeoff.chosenPath}</p>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Beat 6: evidence on demand */}
      <details className="group rounded-xl border border-[var(--border-hairline)]">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-t-xl px-5 py-4 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--ink-primary)]/[0.028] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-brand)] [&::-webkit-details-marker]:hidden">
          <span>Evidence &amp; artifacts</span>
          <span
            aria-hidden="true"
            className="font-mono-archival text-[11px] text-[var(--accent-ink)] transition-transform group-open:rotate-45"
          >
            +
          </span>
        </summary>
        <div className="space-y-5 border-t border-[var(--border-hairline)] px-5 py-5">
          <ul className="space-y-2 text-sm text-[var(--ink-secondary)]">
            {project.messyMiddleNotes.map((note) => (
              <li key={note} className="flex gap-3">
                <span aria-hidden="true" className="mt-0.5 text-[var(--ink-muted)]">
                  ·
                </span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
          <div className="grid gap-6 sm:grid-cols-2">
            {project.images.map((img) => (
              <figure key={img.src} className="space-y-2">
                <Image
                  src={img.src}
                  alt={img.alt}
                  width={960}
                  height={640}
                  unoptimized
                  className="h-auto w-full rounded-lg border border-[var(--border-hairline)]"
                />
                <figcaption className="font-mono-archival text-[11px] text-[var(--ink-muted)]">
                  {img.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </details>

      {/* Beat 7: reflection */}
      <section className="space-y-3 border-t border-[var(--border-hairline)] pt-6">
        <p className="text-sm text-[var(--ink-secondary)]">
          <span className="font-medium text-[var(--ink-primary)]">Hindsight:</span>{" "}
          {project.hindsightLine}
        </p>
        <p className="text-sm italic text-[var(--ink-muted)]">{project.poeticClosing}</p>
      </section>
    </div>
  );
}
