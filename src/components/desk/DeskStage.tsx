"use client";

import { PrintedResumeSheet } from "./PrintedResumeSheet";
import { ConcretePoemSheet } from "./ConcretePoemSheet";
import { BookStack } from "./BookStack";
import { CassettePlayer } from "./CassettePlayer";

export function DeskStage() {
  return (
    <section id="act-desk" className="material-desk relative px-6 py-24 sm:px-12">
      <div className="mx-auto max-w-6xl space-y-12">
        <div className="max-w-xl">
          <p className="font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
            Act 03 · Two-Sided Desk · Clean Dossier → Messy Craft
          </p>
          <h2
            className="mt-2 font-semibold tracking-[-0.025em]"
            style={{ fontSize: "var(--type-h1)" }}
          >
            On the Surface
          </h2>
        </div>

        <div className="grid gap-12 lg:grid-cols-[1.15fr_0.95fr] lg:items-start">
          <PrintedResumeSheet />
          <div className="space-y-8">
            <ConcretePoemSheet />
            <BookStack />
            <CassettePlayer />
          </div>
        </div>
      </div>
    </section>
  );
}
