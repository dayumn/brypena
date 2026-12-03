"use client";

import type { StudioTheme } from "./StudioThemeProvider";
import type { StudioViewId } from "@/lib/studio-camera";

export type ActId = "studio" | "work" | "wall" | "desk" | "story";

const stops: { id: ActId; label: string; view: StudioViewId }[] = [
  { id: "studio", label: "Studio", view: "studio" },
  { id: "work", label: "Work", view: "work" },
  { id: "wall", label: "Wall", view: "wall" },
  { id: "desk", label: "Desk", view: "desk-left" },
  { id: "story", label: "Story", view: "story" },
];

export function RoomNav({
  activeAct,
  activeView,
  onSelectAct,
  onSelectView,
  theme,
  onToggleLamp,
}: {
  activeAct?: ActId;
  activeView?: StudioViewId;
  onSelectAct?: (id: ActId) => void;
  onSelectView?: (view: StudioViewId) => void;
  theme?: StudioTheme;
  onToggleLamp?: () => void;
}) {
  const currentAct: ActId =
    activeAct ??
    (activeView === "desk-left" || activeView === "desk-right"
      ? "desk"
      : activeView ?? "studio");

  const isDesk = currentAct === "desk";

  return (
    <nav
      aria-label="Studio room navigation"
      className="pointer-events-auto fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-popover)] px-2 py-1.5 shadow-[var(--shadow-resting)] backdrop-blur-md"
    >
      <ul className="flex items-center gap-1">
        {stops.map((stop) => {
          const active = currentAct === stop.id;
          return (
            <li key={stop.id}>
              <button
                type="button"
                onClick={() => {
                  onSelectAct?.(stop.id);
                  onSelectView?.(stop.view);
                }}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition ${
                  active
                    ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {stop.label}
              </button>
            </li>
          );
        })}
      </ul>

      {isDesk && onSelectView && (
        <div className="flex items-center gap-0.5 border-l border-[var(--border-hairline)] pl-2 font-mono-archival text-[10px]">
          <button
            type="button"
            onClick={() => onSelectView("desk-left")}
            className={`cursor-pointer rounded-full px-2 py-1 transition ${
              activeView === "desk-left"
                ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            Left
          </button>
          <button
            type="button"
            onClick={() => onSelectView("desk-right")}
            className={`cursor-pointer rounded-full px-2 py-1 transition ${
              activeView === "desk-right"
                ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            Right
          </button>
        </div>
      )}

      {onToggleLamp && theme && (
        <button
          type="button"
          onClick={onToggleLamp}
          aria-label={`Toggle studio lamp (${theme === "daylight" ? "switch to darkroom" : "switch to daylight"})`}
          className="ml-1 cursor-pointer rounded-full border border-[var(--border-hairline)] px-2.5 py-1 font-mono-archival text-[10px] text-[var(--ink-secondary)] transition hover:border-[var(--accent-brand)] hover:text-[var(--ink-primary)]"
        >
          {theme === "daylight" ? "Day · L" : "Warm · L"}
        </button>
      )}
    </nav>
  );
}
