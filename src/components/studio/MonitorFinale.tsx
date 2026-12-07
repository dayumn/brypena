"use client";
import { useEffect, useRef, useState } from "react";
import { FileDown } from "lucide-react";
import { publicResume } from "@/data/resume";
import { useStudioTheme } from "./StudioThemeProvider";

export function MonitorFinale({ onBackToTop }: { onBackToTop: () => void }) {
  const [copied, setCopied] = useState(false);
  const copyTimeoutRef = useRef<number | null>(null);
  const { theme, toggleTheme } = useStudioTheme();

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const copyEmail = async () => {
    await navigator.clipboard?.writeText(publicResume.email).catch(() => undefined);
    setCopied(true);
    if (copyTimeoutRef.current !== null) {
      window.clearTimeout(copyTimeoutRef.current);
    }
    copyTimeoutRef.current = window.setTimeout(() => {
      copyTimeoutRef.current = null;
      setCopied(false);
    }, 1800);
  };

  return (
    <section
      id="act-story"
      className="material-wall relative flex min-h-[85vh] items-center justify-center border-t border-[var(--border-hairline)] px-6 py-24"
    >
      <div className="relative w-full max-w-3xl rounded-2xl border border-[var(--border-paper-edge)] bg-[var(--surface-popover)] p-10 text-center shadow-[var(--shadow-lifted)] sm:p-14">
        <h2
          className="font-light tracking-[-0.03em] text-[var(--ink-primary)]"
          style={{ fontSize: "var(--type-display)", lineHeight: 1.08 }}
        >
          Let&apos;s build a story, together
        </h2>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs font-medium">
          <button
            type="button"
            onClick={copyEmail}
            className="rounded-full bg-[#9E5225] px-4 py-2 text-[#FAF8F4] transition hover:opacity-90 [[data-theme='darkroom']_&]:bg-[#D98852] [[data-theme='darkroom']_&]:text-[#171614]"
          >
            {copied ? `Copied ${publicResume.email}` : "Copy Email"}
          </button>
          <a
            href={publicResume.pdfPath}
            download
            aria-label="Download resume (PDF)"
            title="Download resume (PDF)"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--ink-primary)] hover:border-[var(--accent-brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">Download resume (PDF)</span>
          </a>
          {publicResume.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-[var(--border-hairline)] px-4 py-2 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              {link.label}
            </a>
          ))}
        </div>
        <div className="mt-8 flex justify-center gap-4 font-mono-archival text-[11px] text-[var(--ink-muted)]">
          <button type="button" onClick={toggleTheme} className="hover:text-[var(--ink-primary)]">
            Switch to {theme === "daylight" ? "Darkroom" : "Daylight"} (L)
          </button>
          <span>·</span>
          <button type="button" onClick={onBackToTop} className="hover:text-[var(--ink-primary)]">
            Back to Studio ↑
          </button>
        </div>
      </div>
    </section>
  );
}
