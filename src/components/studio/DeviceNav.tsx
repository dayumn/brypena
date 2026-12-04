"use client";

import type { StudioTheme } from "./StudioThemeProvider";

export function DeviceNav({
  visible,
  theme,
  onScrollToSection,
  onEnterBeyond,
  onOpenPalette,
  onToggleLamp,
}: {
  visible: boolean;
  theme: StudioTheme;
  onScrollToSection: (sectionId: string) => void;
  onEnterBeyond: () => void;
  onOpenPalette: () => void;
  onToggleLamp: () => void;
}) {
  const interactiveClass = visible ? "pointer-events-auto" : "pointer-events-none";
  const tabIndex = visible ? undefined : -1;
  const isDark = theme === "darkroom";

  return (
    <div aria-hidden={!visible}>
      <header
        className={`pointer-events-none fixed inset-x-0 top-5 z-40 flex items-center justify-center px-5 transition-[opacity,transform] duration-200 sm:px-7 ${
          visible ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"
        }`}
      >
        {/* Left: Frameless Typographic Esc Studio Signifier (zero pill box / distinct from center nav) */}
        <div className={`${interactiveClass} absolute left-6 top-1/2 -translate-y-1/2`}>
          <button
            type="button"
            onClick={onEnterBeyond}
            tabIndex={tabIndex}
            data-testid="nav-esc-studio"
            aria-label="Press Esc to go back to the studio"
            className="group inline-flex cursor-pointer items-center gap-2 font-mono-archival text-[11px] tracking-[0.06em] text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
          >
            <kbd className="inline-flex h-6 items-center rounded-[5px] border border-[var(--ink-muted)]/35 px-1.5 font-mono-archival text-[10px] font-medium text-[var(--ink-secondary)] transition-colors group-hover:border-[var(--ink-primary)] group-hover:text-[var(--ink-primary)]">
              Esc
            </kbd>
            <span className="hidden sm:inline">Studio</span>
          </button>
        </div>

        {/* Center: Distinct High-Contrast Architectural Capsule Navbar */}
        <nav
          aria-label="Primary navigation"
          className={`${interactiveClass} flex items-center gap-0.5 rounded-full px-2 py-1.5 backdrop-blur-md transition-colors ${
            isDark
              ? "bg-[#EFEAE1]/92 text-[#171614]/75 ring-1 ring-white/15 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.5)]"
              : "bg-[#171614]/92 text-[#F2ECE2]/75 ring-1 ring-black/10 shadow-[0_12px_30px_-10px_rgba(23,22,20,0.34)]"
          }`}
        >
          <button
            type="button"
            onClick={() => onScrollToSection("about-stage")}
            tabIndex={tabIndex}
            className={`cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition sm:px-3.5 sm:text-[13px] ${
              isDark
                ? "hover:bg-black/8 hover:text-[#171614]"
                : "hover:bg-white/10 hover:text-[#F2ECE2]"
            }`}
          >
            About
          </button>
          <button
            type="button"
            onClick={() => onScrollToSection("work-showcase")}
            tabIndex={tabIndex}
            className={`cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition sm:px-3.5 sm:text-[13px] ${
              isDark
                ? "hover:bg-black/8 hover:text-[#171614]"
                : "hover:bg-white/10 hover:text-[#F2ECE2]"
            }`}
          >
            Work
          </button>
          <button
            type="button"
            onClick={() => onScrollToSection("contact-stage")}
            tabIndex={tabIndex}
            className={`cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition sm:px-3.5 sm:text-[13px] ${
              isDark
                ? "hover:bg-black/8 hover:text-[#171614]"
                : "hover:bg-white/10 hover:text-[#F2ECE2]"
            }`}
          >
            Contact
          </button>
          <span
            aria-hidden="true"
            className={`mx-1 h-3.5 w-px ${isDark ? "bg-black/15" : "bg-white/15"}`}
          />
          <button
            type="button"
            onClick={onOpenPalette}
            tabIndex={tabIndex}
            aria-label="Open command palette"
            className={`cursor-pointer rounded-full px-2.5 py-1.5 font-mono-archival text-xs transition ${
              isDark
                ? "text-[#171614]/65 hover:bg-black/8 hover:text-[#171614]"
                : "text-[#F2ECE2]/65 hover:bg-white/10 hover:text-[#F2ECE2]"
            }`}
          >
            ⌘K
          </button>
        </nav>

        {/* Right: Seamless Frameless Morphing Theme Toggle (no segmented pill container) */}
        <div className={`${interactiveClass} absolute right-6 top-1/2 -translate-y-1/2`}>
          <button
            type="button"
            onClick={onToggleLamp}
            tabIndex={tabIndex}
            data-cursor="LIGHT"
            aria-label={`Toggle studio lighting (${isDark ? "switch to daylight" : "switch to darkroom"})`}
            aria-pressed={isDark}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--ink-secondary)] transition-colors hover:bg-[var(--ink-primary)]/[0.07] hover:text-[var(--ink-primary)]"
          >
            <span className="relative h-[18px] w-[18px]" aria-hidden="true">
              {/* Sun */}
              <svg
                className={`absolute inset-0 transition-all duration-300 ease-out ${
                  isDark
                    ? "scale-50 -rotate-90 opacity-0"
                    : "scale-100 rotate-0 opacity-100"
                }`}
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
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
              {/* Moon */}
              <svg
                className={`absolute inset-0 transition-all duration-300 ease-out ${
                  isDark
                    ? "scale-100 rotate-0 opacity-100"
                    : "scale-50 rotate-90 opacity-0"
                }`}
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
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
