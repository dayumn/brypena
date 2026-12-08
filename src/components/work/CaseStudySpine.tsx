import Link from "next/link";
import type { FlagshipProject } from "@/data/types";
import { CaseStudyReaderBody } from "./CaseStudyReaderBody";

export function CaseStudySpine({
  project,
  prevProject,
  nextProject,
}: {
  project: FlagshipProject;
  prevProject?: FlagshipProject;
  nextProject: FlagshipProject;
}) {
  return (
    <main className="min-h-dvh bg-[var(--bg-wall)] pb-[calc(3rem+env(safe-area-inset-bottom))] pl-[calc(1.5rem+env(safe-area-inset-left))] pr-[calc(1.5rem+env(safe-area-inset-right))] pt-[calc(3rem+env(safe-area-inset-top))] text-[var(--ink-primary)]">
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

        <CaseStudyReaderBody project={project} />

        <footer className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-[var(--border-hairline)] pt-6 text-xs font-medium">
          {prevProject ? (
            <Link
              href={`/work/${prevProject.slug}`}
              className="text-[var(--ink-secondary)] underline underline-offset-4 hover:text-[var(--ink-primary)]"
            >
              ← Previous: {prevProject.title}
            </Link>
          ) : (
            <span />
          )}
          <Link
            href={`/work/${nextProject.slug}`}
            className="text-[var(--accent-ink)] underline underline-offset-4"
          >
            Next: {nextProject.title} →
          </Link>
        </footer>
      </article>
    </main>
  );
}
