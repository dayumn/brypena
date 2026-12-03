"use client";

export type ActId = "studio" | "work" | "wall" | "desk" | "story";

const stops: { id: ActId; label: string }[] = [
  { id: "studio", label: "Studio" },
  { id: "work", label: "Work" },
  { id: "wall", label: "Wall" },
  { id: "desk", label: "Desk" },
  { id: "story", label: "Story" },
];

export function RoomNav({
  activeAct,
  onSelectAct,
}: {
  activeAct: ActId;
  onSelectAct: (id: ActId) => void;
}) {
  return (
    <nav
      aria-label="Studio room navigation"
      className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-popover)] px-2 py-1.5 shadow-[var(--shadow-resting)] backdrop-blur-md"
    >
      <ul className="flex items-center gap-1">
        {stops.map((stop) => {
          const active = activeAct === stop.id;
          return (
            <li key={stop.id}>
              <button
                type="button"
                onClick={() => onSelectAct(stop.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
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
    </nav>
  );
}
