"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { StudioTheme } from "./StudioThemeProvider";

const manilaFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Manila",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function formatManilaTime(): string {
  return manilaFormatter.format(new Date());
}

export function DeviceNav({
  visible,
  theme,
  onScrollTop,
  onScrollToSection,
  onEnterBeyond,
  onOpenPalette,
  onToggleLamp,
}: {
  visible: boolean;
  theme: StudioTheme;
  onScrollTop: () => void;
  onScrollToSection: (sectionId: string) => void;
  onEnterBeyond: () => void;
  onOpenPalette: () => void;
  onToggleLamp: () => void;
}) {
  const [manilaTime, setManilaTime] = useState<string>(() => formatManilaTime());

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setManilaTime(formatManilaTime());
    }, 30_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const interactiveClass = visible ? "pointer-events-auto" : "pointer-events-none";
  const tabIndex = visible ? undefined : -1;

  return (
    <div aria-hidden={!visible}>
      {/* Subtle top telemetry bar */}
      <div
        className={`fixed top-0 left-0 right-0 z-40 hidden md:flex items-center justify-between px-5 py-1.5 font-mono-archival text-[9px] uppercase tracking-[0.12em] text-[var(--ink-muted)] pointer-events-none transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="flex items-center gap-2">
          <span suppressHydrationWarning>PH :: {manilaTime} PHT</span>
          <span aria-hidden="true">·</span>
          <span>LOS BAÑOS</span>
          <span aria-hidden="true">·</span>
          <span>BS CS &apos;27</span>
        </div>
        <div>OPEN :: SWE &amp; PRODUCT DESIGN</div>
      </div>

      {/* Main floating chrome row */}
      <header
        className={`fixed top-6 left-0 right-0 z-40 flex items-center justify-between px-4 sm:px-6 pointer-events-none transition-all duration-300 ${
          visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-3"
        }`}
      >
        {/* Left: Framed [B][P] split monogram badge */}
        <div className={interactiveClass}>
          <button
            type="button"
            onClick={onScrollTop}
            tabIndex={tabIndex}
            data-cursor="TOP"
            aria-label="Scroll to top"
            className="inline-flex items-center overflow-hidden rounded-md border border-[var(--border-paper-edge)] bg-[var(--surface-popover)] font-mono-archival text-[11px] font-semibold text-[var(--ink-primary)] backdrop-blur-md shadow-[var(--shadow-contact)] transition hover:border-[var(--accent-brand)]"
          >
            <span className="px-1.5 py-1 sm:px-2">B</span>
            <span className="border-l border-[var(--border-paper-edge)] px-1.5 py-1 text-[var(--accent-ink)] sm:px-2">
              P
            </span>
          </button>
        </div>

        {/* Center: Floating device dock */}
        <nav
          aria-label="Primary navigation"
          className={`${interactiveClass} flex items-center gap-0.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-popover)] p-1 shadow-[var(--shadow-resting)] backdrop-blur-md`}
        >
          <button
            type="button"
            onClick={() => onScrollToSection("about-stage")}
            tabIndex={tabIndex}
            data-cursor="ABOUT"
            className="whitespace-nowrap rounded-md px-1.5 py-1 text-[11px] font-medium text-[var(--ink-secondary)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--ink-primary)] sm:px-2.5 sm:text-xs"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => onScrollToSection("work-showcase")}
            tabIndex={tabIndex}
            data-cursor="WORK"
            className="whitespace-nowrap rounded-md px-1.5 py-1 text-[11px] font-medium text-[var(--ink-secondary)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--ink-primary)] sm:px-2.5 sm:text-xs"
          >
            Work
          </button>
          <button
            type="button"
            onClick={() => onScrollToSection("craft-lab")}
            tabIndex={tabIndex}
            data-cursor="CRAFT"
            className="whitespace-nowrap rounded-md px-1.5 py-1 text-[11px] font-medium text-[var(--ink-secondary)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--ink-primary)] sm:px-2.5 sm:text-xs"
          >
            Craft
          </button>
          <Link
            href="/resume"
            tabIndex={tabIndex}
            data-cursor="RESUME"
            className="whitespace-nowrap rounded-md px-1.5 py-1 text-[11px] font-medium text-[var(--ink-secondary)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--ink-primary)] sm:px-2.5 sm:text-xs"
          >
            Resume
          </Link>
          <button
            type="button"
            onClick={onEnterBeyond}
            tabIndex={tabIndex}
            data-cursor="STEP OUTSIDE"
            className="whitespace-nowrap rounded-md px-1.5 py-1 text-[11px] font-medium text-[var(--accent-ink)] transition hover:bg-[var(--accent-soft)] sm:px-2.5 sm:text-xs"
          >
            Beyond ↗
          </button>
          <button
            type="button"
            onClick={onOpenPalette}
            tabIndex={tabIndex}
            data-cursor="COMMANDS"
            aria-label="Open command palette"
            className="ml-1 border-l border-[var(--border-hairline)] py-1 pl-2.5 pr-2 font-mono-archival text-[11px] text-[var(--ink-secondary)] transition hover:text-[var(--ink-primary)]"
          >
            ⌘K
          </button>
        </nav>

        {/* Right: Segmented sun/moon lamp toggle */}
        <div className={interactiveClass}>
          <button
            type="button"
            onClick={onToggleLamp}
            tabIndex={tabIndex}
            data-cursor="LIGHT"
            aria-label={`Toggle studio lighting (${theme === "daylight" ? "switch to darkroom" : "switch to daylight"})`}
            aria-pressed={theme === "darkroom"}
            className="inline-flex items-center gap-0.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-popover)] p-1 backdrop-blur-md shadow-[var(--shadow-contact)] transition hover:border-[var(--accent-brand)]"
          >
            <span
              aria-hidden="true"
              className={`flex h-6 w-6 items-center justify-center rounded-md transition ${
                theme === "daylight"
                  ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                  : "text-[var(--ink-muted)]"
              }`}
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2" />
                <path d="M12 20v2" />
                <path d="m4.93 4.93 1.41 1.41" />
                <path d="m17.66 17.66 1.41 1.41" />
                <path d="M2 12h2" />
                <path d="M20 12h2" />
                <path d="m6.34 17.66-1.41 1.41" />
                <path d="m19.07 4.93-1.41 1.41" />
              </svg>
            </span>
            <span
              aria-hidden="true"
              className={`flex h-6 w-6 items-center justify-center rounded-md transition ${
                theme === "darkroom"
                  ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                  : "text-[var(--ink-muted)]"
              }`}
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            </span>
          </button>
        </div>
      </header>
    </div>
  );
}
