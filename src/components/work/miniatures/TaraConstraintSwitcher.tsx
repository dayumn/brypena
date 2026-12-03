"use client";

import { useState } from "react";

export function TaraConstraintSwitcher() {
  const [mode, setMode] = useState<"labas" | "luto">("labas");

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-popover)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-archival text-[11px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
          ₱80/Day Constraint Switcher
        </span>
        <div className="flex gap-1.5">
          <button
            type="button"
            aria-pressed={mode === "labas"}
            onClick={() => setMode("labas")}
            className={`rounded-full px-3 py-1 text-xs transition ${
              mode === "labas"
                ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            Labas (Step Out)
          </button>
          <button
            type="button"
            aria-pressed={mode === "luto"}
            onClick={() => setMode("luto")}
            className={`rounded-full px-3 py-1 text-xs transition ${
              mode === "luto"
                ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            Luto (Dorm Pot)
          </button>
        </div>
      </div>
      <p className="mt-3 text-sm text-[var(--ink-primary)]">
        {mode === "labas"
          ? "Filters walking-distance carinderias under ₱65 with zero social-pressure guesswork — validated at 120.64s vs 257.89s baseline."
          : "Matches single-burner / rice-cooker recipes using pantry staples already on hand (N = 16, p < .001 cognitive load drop)."}
      </p>
    </div>
  );
}
