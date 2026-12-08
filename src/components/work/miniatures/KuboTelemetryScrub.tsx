"use client";

import { useState } from "react";

export function KuboTelemetryScrub() {
  const [phase, setPhase] = useState<"before" | "after">("before");

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-popover)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-archival text-[11px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
          Live Telemetry Miniature
        </span>
        <div className="flex gap-1.5">
          <button
            type="button"
            aria-pressed={phase === "before"}
            onClick={() => setPhase("before")}
            className={`rounded-full px-3 py-1 text-xs transition ${
              phase === "before"
                ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            Lab Assumption
          </button>
          <button
            type="button"
            aria-pressed={phase === "after"}
            onClick={() => setPhase("after")}
            className={`rounded-full px-3 py-1 text-xs transition ${
              phase === "after"
                ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            Telemetry Fix
          </button>
        </div>
      </div>
      <p className="mt-3 text-sm text-[var(--ink-primary)]">
        {phase === "before"
          ? "Desktop lab review showed 75.5 SUS, hiding LCP 4.07s, INP 360ms, and Android WebView FileReader stalls."
          : "Clarity-driven component triage across 1,943+ users and 2,844+ sessions surfaced LCP 4.07s, INP 360ms, and Android WebView FileReader stalls."}
      </p>
    </div>
  );
}
