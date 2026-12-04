"use client";

import { useSyncExternalStore } from "react";
import type { StudioTheme } from "./StudioThemeProvider";

const subscribeShortcut = (cb: () => void) => {
  if (typeof window === "undefined") return () => {};
  const mqWidth = window.matchMedia("(max-width: 767px)");
  const mqCoarse = window.matchMedia("(pointer: coarse)");
  mqWidth.addEventListener("change", cb);
  mqCoarse.addEventListener("change", cb);
  return () => {
    mqWidth.removeEventListener("change", cb);
    mqCoarse.removeEventListener("change", cb);
  };
};

function getCommandShortcutSnapshot(): "⌘K" | "Ctrl+K" | null {
  if (typeof window === "undefined") return null;
  const isNarrowPhone = window.matchMedia("(max-width: 767px)").matches;
  const isTouchOnlyPhone =
    window.matchMedia("(pointer: coarse)").matches &&
    !window.matchMedia("(pointer: fine)").matches;
  const isMobileUa = /Android|iPhone|iPod|Mobile/i.test(navigator.userAgent);
  if (isNarrowPhone || isTouchOnlyPhone || isMobileUa) return null;

  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData
      ?.platform ??
    navigator.platform ??
    navigator.userAgent;
  return /Mac|iPad/i.test(platform) ? "⌘K" : "Ctrl+K";
}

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
  const shortcutLabel = useSyncExternalStore(
    subscribeShortcut,
    getCommandShortcutSnapshot,
    () => null
  );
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
        {/* Left: Frameless Typographic Esc Studio Signifier (desktop only) */}
        <div
          className={`${interactiveClass} absolute left-6 top-1/2 hidden -translate-y-1/2 md:block`}
        >
          <button
            type="button"
            onClick={onEnterBeyond}
            tabIndex={tabIndex}
            data-testid="nav-esc-studio"
            aria-label="Press Esc to go back to the studio"
            className="group inline-flex cursor-pointer items-center gap-2 font-mono-archival text-[11px] tracking-[0.06em] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            <kbd className="inline-flex h-6 items-center rounded-[5px] border border-[var(--border-paper-edge)] px-1.5 font-mono-archival text-[10px] font-medium text-[var(--ink-secondary)] group-hover:border-[var(--accent-brand)] group-hover:text-[var(--ink-primary)]">
              Esc
            </kbd>
            <span>Studio</span>
          </button>
        </div>

        {/* Center: Seamless Tonal Box Navbar (pure navigation links) */}
        <nav
          aria-label="Primary navigation"
          className={`${interactiveClass} flex items-center gap-0.5 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--surface-chrome)] px-1.5 py-1 text-[var(--ink-secondary)] backdrop-blur-md`}
        >
          <button
            type="button"
            onClick={() => onScrollToSection("about-stage")}
            tabIndex={tabIndex}
            className="cursor-pointer whitespace-nowrap rounded-[4px] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--hover-wash)] hover:text-[var(--ink-primary)] sm:px-3.5 sm:text-[13px]"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => onScrollToSection("work-showcase")}
            tabIndex={tabIndex}
            className="cursor-pointer whitespace-nowrap rounded-[4px] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--hover-wash)] hover:text-[var(--ink-primary)] sm:px-3.5 sm:text-[13px]"
          >
            Work
          </button>
          <button
            type="button"
            onClick={() => onScrollToSection("contact-stage")}
            tabIndex={tabIndex}
            className="cursor-pointer whitespace-nowrap rounded-[4px] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--hover-wash)] hover:text-[var(--ink-primary)] sm:px-3.5 sm:text-[13px]"
          >
            Contact
          </button>
        </nav>

        {/* Right: Dynamic Command Keycap (desktop only) + Frameless Theme Toggle */}
        <div
          className={`${interactiveClass} absolute right-6 top-1/2 flex -translate-y-1/2 items-center gap-2.5`}
        >
          {shortcutLabel && (
            <button
              type="button"
              onClick={onOpenPalette}
              tabIndex={tabIndex}
              data-testid="nav-cmd-shortcut"
              aria-label={`Open command palette (${shortcutLabel})`}
              className="group hidden cursor-pointer items-center md:inline-flex"
            >
              <kbd className="inline-flex h-6 items-center rounded-[5px] border border-[var(--border-paper-edge)] px-1.5 font-mono-archival text-[10px] font-medium text-[var(--ink-secondary)] group-hover:border-[var(--accent-brand)] group-hover:text-[var(--ink-primary)]">
                {shortcutLabel}
              </kbd>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleLamp}
            tabIndex={tabIndex}
            data-cursor="LIGHT"
            aria-label={`Toggle studio lighting (${isDark ? "switch to daylight" : "switch to darkroom"})`}
            aria-pressed={isDark}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[6px] text-[var(--ink-secondary)] hover:bg-[var(--hover-wash)] hover:text-[var(--ink-primary)]"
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
