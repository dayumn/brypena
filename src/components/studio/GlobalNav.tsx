"use client";

import {
  ChevronRight,
  Feather,
  Layers,
  LayoutGrid,
  Mail,
  Menu,
  Monitor,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

export type GlobalNavTarget =
  | "studio"
  | "about"
  | "work"
  | "contact"
  | "organizations"
  | "writing";

const SECTION_META: Record<
  GlobalNavTarget,
  { label: string; Icon: typeof Monitor }
> = {
  studio: { label: "Studio", Icon: Monitor },
  about: { label: "About", Icon: LayoutGrid },
  work: { label: "Work", Icon: Layers },
  contact: { label: "Contact", Icon: Mail },
  organizations: { label: "Organizations", Icon: Users },
  writing: { label: "Writing", Icon: Feather },
};

/**
 * Minimalist frameless global navigation:
 * - Desktop: clean top-left burger icon paired with the quiet Esc signifier.
 * - Mobile: frameless bottom-right burger opening a full-viewport translucent
 *   overlay with clear active-section color/dot indicators and zero clutter.
 */
export function GlobalNav({
  activeSection,
  tone = "auto",
  escHint,
  onEscAction,
  onSelect,
}: {
  activeSection: GlobalNavTarget;
  tone?: "auto" | "dark-surface" | "light-surface";
  escHint?: string | null;
  onEscAction?: () => void;
  onSelect: (target: GlobalNavTarget) => void;
}) {
  const [open, setOpen] = useState(false);
  const [personalOpen, setPersonalOpen] = useState(true);
  const desktopWrapRef = useRef<HTMLDivElement>(null);
  const desktopMenuRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      const inTrigger = desktopWrapRef.current?.contains(target) ?? false;
      const inMenu = desktopMenuRef.current?.contains(target) ?? false;
      if (!inTrigger && !inMenu) {
        // Mobile full-screen overlay handles its own backdrop clicks cleanly
        if (window.matchMedia("(min-width: 768px)").matches) {
          setOpen(false);
        }
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        e.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open]);

  const iconToneClass =
    tone === "dark-surface"
      ? "text-[#F2ECE2]"
      : tone === "light-surface"
        ? "text-[#171614]"
        : "text-[var(--ink-primary)]";

  const escToneClass =
    tone === "dark-surface"
      ? "text-[#F2ECE2]/80 hover:text-[#F2ECE2]"
      : tone === "light-surface"
        ? "text-[#171614]/80 hover:text-[#171614]"
        : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]";

  const kbdToneClass =
    tone === "dark-surface"
      ? "border-white/25 text-[#F2ECE2]"
      : tone === "light-surface"
        ? "border-[#171614]/25 text-[#171614]"
        : "border-[var(--ink-muted)]/35 text-[var(--ink-primary)]";

  const dropdownSurfaceClass =
    tone === "dark-surface"
      ? "bg-[#171614]/84 text-[#F2ECE2] border-white/14 shadow-[0_18px_42px_-12px_rgba(0,0,0,0.58)]"
      : tone === "light-surface"
        ? "bg-[#F7F3EC]/90 text-[#171614] border-[#171614]/12 shadow-[0_18px_42px_-12px_rgba(23,20,16,0.18)]"
        : "bg-[var(--surface-chrome)] text-[var(--ink-primary)] border-[var(--border-hairline)] shadow-[0_18px_42px_-12px_rgba(23,20,16,0.2)]";

  const hoverItemClass =
    tone === "dark-surface"
      ? "hover:bg-white/10 text-[#E6DFD3]"
      : tone === "light-surface"
        ? "hover:bg-black/[0.06] text-[#2B2824]"
        : "hover:bg-[var(--hover-wash)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]";

  const activeTextClass =
    tone === "dark-surface"
      ? "text-[#E59C68] font-medium"
      : tone === "light-surface"
        ? "text-[#9E5225] font-medium"
        : "text-[var(--accent-ink)] font-medium";

  const activeDotClass =
    tone === "dark-surface" ? "bg-[#E59C68]" : "bg-[var(--accent-brand)]";

  const mutedTextClass =
    tone === "dark-surface"
      ? "text-[#ABA397]"
      : tone === "light-surface"
        ? "text-[#6D675F]"
        : "text-[var(--ink-muted)]";

  const handleChoose = (target: GlobalNavTarget) => {
    setOpen(false);
    onSelect(target);
  };

  return (
    <>
      {/* Desktop Top-Left: Dynamic Per-Pixel Contrast Burger + Quiet Esc Signifier */}
      <div
        ref={desktopWrapRef}
        className={`fixed left-6 top-[calc(1.25rem+env(safe-area-inset-top))] z-[46] hidden select-none items-center gap-3 md:flex ${
          open || tone !== "auto" ? "" : "mix-blend-difference text-white"
        }`}
      >
        <button
          type="button"
          data-testid="global-nav-trigger"
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label="Toggle global navigation menu"
          onClick={() => setOpen((prev) => !prev)}
          className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-md bg-transparent transition-opacity hover:opacity-75 ${
            open || tone !== "auto" ? iconToneClass : "text-white"
          }`}
        >
          {open ? (
            <X className="h-[18px] w-[18px]" aria-hidden="true" />
          ) : (
            <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
          )}
        </button>

        {escHint && onEscAction && (
          <button
            type="button"
            onClick={onEscAction}
            data-testid="desktop-esc-signifier"
            className={`inline-flex cursor-pointer items-center gap-2 font-mono-archival text-[11px] tracking-[0.04em] transition-opacity ${
              open || tone !== "auto" ? escToneClass : "text-white/75 hover:text-white"
            }`}
          >
            <kbd
              className={`inline-flex h-5 items-center rounded-[4px] border px-1.5 font-mono-archival text-[10px] ${
                open || tone !== "auto" ? kbdToneClass : "border-white/35 text-white"
              }`}
            >
              Esc
            </kbd>
            <span>{escHint}</span>
          </button>
        )}
      </div>

      {/* Desktop Dropdown Menu (sibling outside mix-blend-difference so frosted surface stays legible) */}
      <AnimatePresence>
        {open && (
          <motion.nav
            ref={desktopMenuRef}
            role="menu"
            data-testid="global-nav-menu"
            aria-label="Global portfolio navigation"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed left-6 top-[calc(4rem+env(safe-area-inset-top))] z-[46] hidden w-[212px] select-none rounded-2xl border p-1.5 backdrop-blur-2xl md:block ${dropdownSurfaceClass}`}
          >
            {(["studio", "about", "work", "contact"] as const).map((id) => {
              const { label, Icon } = SECTION_META[id];
              const isActive = activeSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="menuitem"
                  data-global-nav={id}
                  onClick={() => handleChoose(id)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-[10px] px-2.5 py-2 text-left text-xs transition-colors ${
                    isActive ? activeTextClass : hoverItemClass
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{label}</span>
                  </span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${activeDotClass}`}
                    />
                  )}
                </button>
              );
            })}

            <div
              className={`my-1 h-px ${
                tone === "dark-surface" ? "bg-white/10" : "bg-[var(--border-hairline)]"
              }`}
            />

            {/* Collapsible Personal Sub-Navigation */}
            <button
              type="button"
              data-global-nav-group="personal"
              aria-expanded={personalOpen}
              onClick={() => setPersonalOpen((prev) => !prev)}
              className={`flex w-full cursor-pointer items-center justify-between rounded-[10px] px-2.5 py-1.5 text-left font-mono-archival text-[10.5px] uppercase tracking-[0.08em] transition-colors ${mutedTextClass} hover:opacity-100`}
            >
              <span>Personal</span>
              <ChevronRight
                className={`h-3 w-3 transition-transform duration-200 ${
                  personalOpen ? "rotate-90" : "rotate-0"
                }`}
                aria-hidden="true"
              />
            </button>

            {personalOpen && (
              <div className="mt-0.5 space-y-0.5 pl-2">
                {(["organizations", "writing"] as const).map((id) => {
                  const { label, Icon } = SECTION_META[id];
                  const isActive = activeSection === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="menuitem"
                      data-global-nav={id}
                      onClick={() => handleChoose(id)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-[10px] px-2.5 py-1.5 text-left text-xs transition-colors ${
                        isActive ? activeTextClass : hoverItemClass
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{label}</span>
                      </span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${activeDotClass}`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </motion.nav>
        )}
      </AnimatePresence>

      {/* Mobile Bottom-Right: Frameless Dynamic-Contrast Burger */}
      <button
        type="button"
        data-testid="global-nav-mobile-trigger"
        aria-expanded={open}
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        onClick={() => setOpen((prev) => !prev)}
        className={`fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-[calc(1.25rem+env(safe-area-inset-right))] z-[54] flex h-11 w-11 cursor-pointer items-center justify-center bg-transparent transition-opacity active:opacity-70 md:hidden ${
          open || tone !== "auto"
            ? tone === "dark-surface"
              ? "text-[#F2ECE2]"
              : tone === "light-surface"
                ? "text-[#171614]"
                : "text-[var(--ink-primary)]"
            : "mix-blend-difference text-white"
        }`}
      >
        {open ? (
          <X className="h-6 w-6" aria-hidden="true" />
        ) : (
          <Menu className="h-6 w-6" aria-hidden="true" />
        )}
      </button>

      {/* Mobile Full-Viewport Translucent Navigation Overlay */}
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            data-testid="global-nav-mobile-overlay"
            aria-label="Mobile portfolio navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => setOpen(false)}
            className={`fixed inset-0 z-[50] flex min-h-lvh flex-col justify-center px-9 backdrop-blur-2xl md:hidden ${
              tone === "dark-surface"
                ? "bg-[#0E0D0C]/86 text-[#F2ECE2]"
                : "bg-[var(--bg-wall)]/88 text-[var(--ink-primary)]"
            }`}
          >
            <motion.nav
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto w-full max-w-xs space-y-2"
              onClick={(e) => e.stopPropagation()}
            >
            {(["studio", "about", "work", "contact"] as const).map((id) => {
              const { label, Icon } = SECTION_META[id];
              const isActive = activeSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  data-global-nav={id}
                  onClick={() => handleChoose(id)}
                  className={`flex w-full cursor-pointer items-center justify-between py-2.5 text-left text-2xl font-light tracking-[-0.02em] transition-opacity ${
                    isActive
                      ? activeTextClass
                      : tone === "dark-surface"
                        ? "text-[#F2ECE2]/80 hover:text-[#F2ECE2]"
                        : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  <span className="flex items-center gap-3.5">
                    <Icon
                      className={`h-[18px] w-[18px] shrink-0 ${
                        isActive ? "opacity-100" : "opacity-65"
                      }`}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rounded-full ${activeDotClass}`}
                    />
                  )}
                </button>
              );
            })}

            <div
              className={`my-5 h-px ${
                tone === "dark-surface" ? "bg-white/12" : "bg-[var(--border-hairline)]"
              }`}
            />

            <p
              className={`pb-1 font-mono-archival text-[10px] uppercase tracking-[0.14em] ${mutedTextClass}`}
            >
              Personal
            </p>

            {(["organizations", "writing"] as const).map((id) => {
              const { label, Icon } = SECTION_META[id];
              const isActive = activeSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  data-global-nav={id}
                  onClick={() => handleChoose(id)}
                  className={`flex w-full cursor-pointer items-center justify-between py-2 text-left text-xl font-light tracking-[-0.02em] transition-opacity ${
                    isActive
                      ? activeTextClass
                      : tone === "dark-surface"
                        ? "text-[#F2ECE2]/78 hover:text-[#F2ECE2]"
                        : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  <span className="flex items-center gap-3.5">
                    <Icon
                      className={`h-[17px] w-[17px] shrink-0 ${
                        isActive ? "opacity-100" : "opacity-65"
                      }`}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rounded-full ${activeDotClass}`}
                    />
                  )}
                </button>
              );
            })}
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
