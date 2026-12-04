import Link from "next/link";
import type { FlagshipProject } from "@/data/types";
import { CaseStudyReaderBody } from "./CaseStudyReaderBody";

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

        <CaseStudyReaderBody project={project} />

        <footer className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-6 text-xs font-medium">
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
        </footer>
      </article>
    </main>
  );
}
