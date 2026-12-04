"use client";

import type { StudioTheme } from "./StudioThemeProvider";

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
  const interactiveClass = visible ? "pointer-events-auto" : "pointer-events-none";
  const tabIndex = visible ? undefined : -1;

  return (
    <div aria-hidden={!visible}>
      {/* Main floating chrome row */}
      <header
        className={`fixed top-5 left-0 right-0 z-40 flex items-center justify-between px-5 sm:px-7 pointer-events-none transition-[opacity,transform] duration-200 ${
          visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-3"
        }`}
      >
        {/* Left: Framed [B][P] split monogram badge + Esc Studio signifier */}
        <div className={`${interactiveClass} flex items-center gap-2`}>
          <button
            type="button"
            onClick={onScrollTop}
            tabIndex={tabIndex}
            data-cursor="TOP"
            aria-label="Scroll to top"
            className="inline-flex items-center overflow-hidden rounded-lg border border-[var(--border-paper-edge)] bg-[var(--surface-popover)] font-mono-archival text-xs font-semibold text-[var(--ink-primary)] backdrop-blur-md shadow-[var(--shadow-contact)] transition hover:border-[var(--accent-brand)]"
          >
            <span className="px-2 py-1.5 sm:px-2.5">B</span>
            <span className="border-l border-[var(--border-paper-edge)] px-2 py-1.5 text-[var(--accent-ink)] sm:px-2.5">
              P
            </span>
          </button>

          <button
            type="button"
            onClick={onEnterBeyond}
            tabIndex={tabIndex}
            data-testid="nav-esc-studio"
            aria-label="Press Esc to go back to the studio"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-popover)] px-2.5 py-1.5 font-mono-archival text-[11px] text-[var(--ink-secondary)] shadow-[var(--shadow-contact)] backdrop-blur-md transition hover:border-[var(--accent-brand)] hover:text-[var(--ink-primary)]"
          >
            <kbd className="rounded border border-[var(--border-paper-edge)] bg-[var(--bg-wall)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--ink-primary)]">
              Esc
            </kbd>
            <span>Studio</span>
          </button>
        </div>

        {/* Center: Floating device dock */}
        <nav
          aria-label="Primary navigation"
          className={`${interactiveClass} flex items-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-popover)] p-1.5 shadow-[var(--shadow-resting)] backdrop-blur-md`}
        >
          <button
            type="button"
            onClick={() => onScrollToSection("about-stage")}
            tabIndex={tabIndex}
            className="whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--ink-primary)] sm:px-3.5 sm:text-[13px]"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => onScrollToSection("work-showcase")}
            tabIndex={tabIndex}
            className="whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--ink-primary)] sm:px-3.5 sm:text-[13px]"
          >
            Work
          </button>
          <button
            type="button"
            onClick={() => onScrollToSection("contact-stage")}
            tabIndex={tabIndex}
            className="whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--ink-primary)] sm:px-3.5 sm:text-[13px]"
          >
            Contact
          </button>
          <button
            type="button"
            onClick={onOpenPalette}
            tabIndex={tabIndex}
            aria-label="Open command palette"
            className="ml-1.5 border-l border-[var(--border-hairline)] py-1.5 pl-3 pr-2.5 font-mono-archival text-xs text-[var(--ink-secondary)] transition hover:text-[var(--ink-primary)]"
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
            className="inline-flex items-center gap-0.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-popover)] p-1.5 backdrop-blur-md shadow-[var(--shadow-contact)] transition hover:border-[var(--accent-brand)]"
          >
            <span
              aria-hidden="true"
              className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${
                theme === "daylight"
                  ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                  : "text-[var(--ink-muted)]"
              }`}
            >
              <svg
                width="14"
                height="14"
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
              className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${
                theme === "darkroom"
                  ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                  : "text-[var(--ink-muted)]"
              }`}
            >
              <svg
                width="14"
                height="14"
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
