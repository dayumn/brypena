"use client";

import { useState } from "react";

export function AgapCkdBoundaryToggle() {
  const [mode, setMode] = useState<"plan" | "worklist">("plan");

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-popover)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-archival text-[11px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
          Clinical Safety Boundary
        </span>
        <div className="flex gap-1.5">
          <button
            type="button"
            aria-pressed={mode === "plan"}
            onClick={() => setMode("plan")}
            className={`rounded-full px-3 py-1 text-xs transition ${
              mode === "plan"
                ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            Editable Plan
          </button>
          <button
            type="button"
            aria-pressed={mode === "worklist"}
            onClick={() => setMode("worklist")}
            className={`rounded-full px-3 py-1 text-xs transition ${
              mode === "worklist"
                ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            Saved Worklist
          </button>
        </div>
      </div>
      <p className="mt-3 text-sm text-[var(--ink-primary)]">
        {mode === "plan"
          ? "Draft municipal awareness-gap simulations remain isolated — budget or cut-off edits never silently overwrite active barangay lists."
          : "Approved field-screening rounds stay locked until a coordinator explicitly commits an updated round."}
      </p>
    </div>
  );
}
