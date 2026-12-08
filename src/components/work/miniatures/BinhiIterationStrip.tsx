"use client";

import { useState } from "react";

const steps = [
  {
    label: "Early Card Draft",
    detail: "Dense text labels stalled upper-primary readers after 2 taps.",
  },
  {
    label: "Lolo Bayani Loop",
    detail:
      "Story-led visual cues hit 100% quiz accuracy and full farm-task completion in moderated tests.",
  },
];

export function BinhiIterationStrip() {
  const [idx, setIdx] = useState(0);

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-popover)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-archival text-[11px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
          Usability Iteration Strip
        </span>
        <button
          type="button"
          onClick={() => setIdx((prev) => (prev === 0 ? 1 : 0))}
          className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs text-[var(--accent-ink)] transition hover:opacity-90"
        >
          Compare: {steps[idx].label}
        </button>
      </div>
      <p className="mt-3 text-sm text-[var(--ink-primary)]">{steps[idx].detail}</p>
    </div>
  );
}
