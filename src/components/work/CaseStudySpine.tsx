import Image from "next/image";
import Link from "next/link";
import type { FlagshipProject } from "@/data/types";
import { MiniatureSwitch } from "./miniatures/MiniatureSwitch";

export function CaseStudySpine({
  project,
  nextProject,
}: {
  project: FlagshipProject;
  nextProject: FlagshipProject;
}) {
  return (
    <main className="min-h-screen bg-[var(--bg-wall)] px-6 py-12 text-[var(--ink-primary)]">
      <article className="mx-auto max-w-3xl space-y-12">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/#act-work"
            className="text-xs font-medium text-[var(--accent-ink)] underline underline-offset-4"
          >
            ← Back to Studio
          </Link>
          <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono-archival text-[10px] text-[var(--accent-ink)]">
            {project.status}
          </span>
        </div>

        {/* Beat 1: The Human Tension */}
        <header className="space-y-4">
          <h1
            className="font-semibold tracking-[-0.03em]"
            style={{ fontSize: "var(--type-display)", lineHeight: 1.08 }}
          >
            {project.title}
          </h1>
          <p className="text-lg leading-relaxed text-[var(--ink-secondary)]">
            {project.humanTension}
          </p>
        </header>

        {/* Beat 2: Frontmatter & Status Strip */}
        <section className="grid gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-popover)] p-5 sm:grid-cols-2">
          <div>
            <p className="font-mono-archival text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              I Owned
            </p>
            <p className="mt-1 text-sm text-[var(--ink-primary)]">{project.owned}</p>
          </div>
          <div>
            <p className="font-mono-archival text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              Collaborators &amp; Timeline
            </p>
            <p className="mt-1 text-sm text-[var(--ink-primary)]">
              {project.collaborators} · {project.timeline}
            </p>
          </div>
          <div className="sm:col-span-2">
            <p className="font-mono-archival text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              {project.outcomeHeading}
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[var(--ink-secondary)]">
              {project.outcomes.map((outcome) => (
                <li key={outcome}>{outcome}</li>
              ))}
            </ul>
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

        {/* Beat 3: The Live Miniature */}
        <section className="space-y-2">
          <MiniatureSwitch id={project.miniatureId} />
        </section>

        {/* Beat 4: Constraints & Roads Not Taken */}
        <section className="space-y-4">
          <h2
            className="font-semibold tracking-[-0.02em]"
            style={{ fontSize: "var(--type-h1)" }}
          >
            Constraints &amp; Roads Not Taken
          </h2>
          {project.tradeoffs.map((tradeoff) => (
            <div
              key={tradeoff.constraint}
              className="rounded-xl border border-[var(--border-hairline)] p-5 text-sm"
            >
              <p className="font-medium text-[var(--ink-primary)]">
                Constraint: {tradeoff.constraint}
              </p>
              <p className="mt-1 text-[var(--ink-secondary)]">
                Not taken: {tradeoff.roadNotTaken}
              </p>
              <p className="mt-1 text-[var(--accent-ink)]">
                Chosen path: {tradeoff.chosenPath}
              </p>
            </div>
          ))}
        </section>

        {/* Beat 5: Evidence, Craft & Messy Middle */}
        <section className="space-y-5">
          <h2
            className="font-semibold tracking-[-0.02em]"
            style={{ fontSize: "var(--type-h1)" }}
          >
            Evidence &amp; Messy Middle
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-[var(--ink-secondary)]">
            {project.messyMiddleNotes.map((note) => (
              <li key={note}>{note}</li>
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
        </section>

        {/* Beat 6: Hindsight & Closing Poetic Line */}
        <footer className="border-t border-[var(--border-hairline)] pt-8">
          <p className="text-sm text-[var(--ink-secondary)]">
            Hindsight: {project.hindsightLine}
          </p>
          <p className="mt-4 font-handwritten text-xl text-[var(--ink-primary)]">
            {project.poeticClosing}
          </p>
          <div className="mt-6 flex items-center justify-between text-xs font-medium">
            <Link
              href="/#act-work"
              className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              ← Back to Studio
            </Link>
            <Link
              href={`/work/${nextProject.slug}`}
              className="text-[var(--accent-ink)] underline underline-offset-4"
            >
              Next: {nextProject.title} →
            </Link>
          </div>
        </footer>
      </article>
    </main>
  );
}
