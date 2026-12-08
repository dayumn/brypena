"use client";

import { useState } from "react";

export function JustifUiCitationContrast() {
  const [grounded, setGrounded] = useState(false);

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-popover)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-archival text-[11px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
          Evidence quality
        </span>
        <div className="flex gap-1.5">
          <button
            type="button"
            aria-pressed={!grounded}
            onClick={() => setGrounded(false)}
            className={`rounded-full px-3 py-1 text-xs transition ${
              !grounded
                ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            Generic Screenshot AI
          </button>
          <button
            type="button"
            aria-pressed={grounded}
            onClick={() => setGrounded(true)}
            className={`rounded-full px-3 py-1 text-xs transition ${
              grounded
                ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            DOM-Grounded Proof
          </button>
        </div>
      </div>
      <p className="mt-3 text-sm text-[var(--ink-primary)]">
        {grounded
          ? "Illustrative: button#cart-remove-btn is 18×18px (2px gap from #qty-plus) — violates WCAG 2.2 SC 2.5.8 (min 24×24px). Fix: add >=4px padding."
          : '"Your checkout card looks slightly cramped. Consider making the icons cleaner and improving contrast." (Unverifiable guess.)'}
      </p>
      <p className="mt-2 font-mono-archival text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
        Toggle to compare a screenshot-only guess with a finding tied to the real DOM node.
      </p>
    </div>
  );
}
