"use client";
import { useEffect, useRef } from "react";
import { Draggable, gsap } from "@/lib/gsap";
import { useStudioTheme } from "./StudioThemeProvider";
import { useStudioAudio } from "./AudioProvider";

export function StudioLamp({ compact }: { compact: boolean }) {
  const { theme, toggleTheme } = useStudioTheme();
  const { playFoley } = useStudioAudio();
  const beadRef = useRef<HTMLButtonElement>(null);
  const cordRef = useRef<SVGPathElement>(null);

  const handleToggle = () => {
    playFoley("lamp");
    toggleTheme();
  };

  useEffect(() => {
    if (compact || !beadRef.current || !cordRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const bead = beadRef.current;
    const cord = cordRef.current;
    const instances = Draggable.create(bead, {
      type: "y",
      bounds: { minY: 0, maxY: 56 },
      onDrag() {
        const y = 74 + this.y;
        cord.setAttribute("d", `M24,18 Q24,${18 + y * 0.45} 24,${y}`);
      },
      onRelease() {
        if (this.y > 26) {
          playFoley("lamp");
          toggleTheme();
        }
        gsap.to(bead, {
          y: 0,
          duration: 0.65,
          ease: "elastic.out(1.4, 0.35)",
          onUpdate: () => {
            const currentY = Number(gsap.getProperty(bead, "y")) || 0;
            const y = 74 + currentY;
            cord.setAttribute("d", `M24,18 Q24,${18 + y * 0.45} 24,${y}`);
          },
        });
      },
    });
    return () => {
      instances.forEach((d) => d.kill());
    };
  }, [compact, playFoley, toggleTheme]);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 transition-opacity duration-500"
        style={{ backgroundImage: "var(--light-cone)", mixBlendMode: theme === "darkroom" ? "screen" : "normal" }}
      />
      {compact ? (
        <button
          type="button"
          onClick={handleToggle}
          aria-label={`Toggle studio lamp (${theme === "daylight" ? "switch to darkroom" : "switch to daylight"})`}
          className="fixed right-5 top-4 z-40 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-popover)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] backdrop-blur-md transition hover:border-[var(--accent-brand)]"
        >
          Lamp: {theme === "daylight" ? "Day" : "Warm"} · L
        </button>
      ) : (
        <div className="fixed right-6 top-0 z-40 flex flex-col items-center">
          <svg width="48" height="92" viewBox="0 0 48 92" className="pointer-events-none overflow-visible">
            <path d="M10,0 H38 L44,18 H4 Z" fill="var(--ink-primary)" opacity="0.88" />
            <circle
              cx="24"
              cy="19"
              r="5"
              fill={theme === "darkroom" ? "var(--accent-brand)" : "var(--ink-muted)"}
            />
            <path ref={cordRef} d="M24,18 Q24,46 24,74" stroke="var(--ink-secondary)" strokeWidth="1.5" fill="none" />
          </svg>
          <button
            ref={beadRef}
            type="button"
            onClick={handleToggle}
            aria-label={`Pull studio lamp cord (${theme === "daylight" ? "Daylight" : "Darkroom"} mode, shortcut L)`}
            className="-mt-4 flex h-7 w-7 cursor-grab items-center justify-center rounded-full border border-[var(--border-paper-edge)] bg-[var(--accent-brand)] text-[10px] font-mono-archival text-[var(--surface-photo-matte)] shadow-[var(--shadow-contact)] active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]"
            title="Pull or click lamp (L)"
          >
            L
          </button>
        </div>
      )}
    </>
  );
}
