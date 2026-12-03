"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CameraRig } from "@/components/studio/CameraRig";
import { MonitorFinale } from "@/components/studio/MonitorFinale";
import { MonitorPortal } from "@/components/studio/MonitorPortal";
import { RoomNav, type ActId } from "@/components/studio/RoomNav";
import { StudioLamp } from "@/components/studio/StudioLamp";
import { useStudioTheme } from "@/components/studio/StudioThemeProvider";
import { useStudioAudio } from "@/components/studio/AudioProvider";
import { CraftIndex } from "@/components/work/CraftIndex";
import { FlagshipGrid } from "@/components/work/FlagshipGrid";
import { WallStage } from "@/components/wall/WallStage";
import { DeskStage } from "@/components/desk/DeskStage";
import { STUDIO_VIEW_SEQUENCE, type StudioViewId } from "@/lib/studio-camera";

const StudioCanvas = dynamic(
  () => import("@/components/studio3d/StudioCanvas").then((m) => m.StudioCanvas),
  {
    ssr: false,
    loading: () => <div className="fixed inset-0 bg-[var(--bg-wall)]" />,
  }
);

function subscribeViewport(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  const mqDesktop = window.matchMedia("(min-width: 768px)");
  const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  mqDesktop.addEventListener("change", cb);
  mqReduced.addEventListener("change", cb);
  return () => {
    mqDesktop.removeEventListener("change", cb);
    mqReduced.removeEventListener("change", cb);
  };
}

function getUse3DSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  const isDesktop = window.matchMedia("(min-width: 768px)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return isDesktop && !reduced;
}

function getInitialViewFromHash(): StudioViewId {
  if (typeof window === "undefined") return "studio";
  const h = window.location.hash;
  if (h === "#act-work") return "work";
  if (h === "#act-wall") return "wall";
  if (h === "#act-desk") return "desk-left";
  if (h === "#act-story") return "story";
  return "studio";
}

function Fallback2DRoom() {
  const [activeAct, setActiveAct] = useState<ActId>("studio");
  const [compactLamp, setCompactLamp] = useState(false);
  const scrollToRef = useRef<(id: ActId) => void>(() => {});

  return (
    <>
      <StudioLamp compact={compactLamp} />
      <CameraRig
        onActChange={setActiveAct}
        onCompactLampChange={setCompactLamp}
        scrollToRef={scrollToRef}
      >
        <MonitorPortal>
          <FlagshipGrid />
          <CraftIndex />
        </MonitorPortal>
        <WallStage />
        <DeskStage />
        <MonitorFinale onBackToTop={() => scrollToRef.current("studio")} />
      </CameraRig>
      <RoomNav activeAct={activeAct} onSelectAct={(id) => scrollToRef.current(id)} />
    </>
  );
}

const PHASE1_VIEW_BADGE: Partial<Record<StudioViewId, string>> = {
  wall: "Studio Wall · 3D Strips & Lanyard in Phase 2",
  "desk-left": "Desk Left (Clean) · 3D Resume & Paperclip in Phase 2",
  "desk-right": "Desk Right (Craft) · 3D Poetry, Books & Cassette in Phase 2",
};

export default function HomePage() {
  const use3D = useSyncExternalStore(subscribeViewport, getUse3DSnapshot, () => false);
  const [activeView, setActiveView] = useState<StudioViewId>(getInitialViewFromHash);
  const { theme, toggleTheme } = useStudioTheme();
  const { playFoley } = useStudioAudio();
  const lastWheelStepRef = useRef(0);

  const selectView = useCallback((view: StudioViewId) => {
    setActiveView(view);
  }, []);

  const handleToggleLamp = useCallback(() => {
    playFoley("lamp");
    toggleTheme();
  }, [playFoley, toggleTheme]);

  // Escape key closes full-viewport Work Portal and returns to 3D Studio
  useEffect(() => {
    if (!use3D || activeView !== "work") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveView("studio");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [use3D, activeView]);

  // Debounced wheel stepping through 3D Studio stops when outside native Work scroll
  useEffect(() => {
    if (!use3D || activeView === "work") return;

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 34) return;
      const now = performance.now();
      if (now - lastWheelStepRef.current < 680) return;
      lastWheelStepRef.current = now;

      setActiveView((prev) => {
        const idx = STUDIO_VIEW_SEQUENCE.indexOf(prev);
        if (idx === -1) return "studio";
        const nextIdx =
          e.deltaY > 0
            ? Math.min(STUDIO_VIEW_SEQUENCE.length - 1, idx + 1)
            : Math.max(0, idx - 1);
        return STUDIO_VIEW_SEQUENCE[nextIdx];
      });
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    return () => window.removeEventListener("wheel", onWheel);
  }, [use3D, activeView]);

  if (!use3D) {
    return <Fallback2DRoom />;
  }

  const workPortalOpen = activeView === "work";
  const viewBadge = PHASE1_VIEW_BADGE[activeView];

  return (
    <main className="relative h-dvh w-screen overflow-hidden">
      <StudioCanvas
        activeView={activeView}
        workPortalOpen={workPortalOpen}
        onEnterWork={() => selectView("work")}
        onSelectView={selectView}
        fallback={<Fallback2DRoom />}
      />

      {viewBadge && (
        <div className="pointer-events-none fixed left-5 top-4 z-20 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-popover)] px-3 py-1 font-mono-archival text-[10px] uppercase tracking-[0.12em] text-[var(--ink-secondary)] backdrop-blur-sm">
          {viewBadge}
        </div>
      )}

      {workPortalOpen && (
        <section
          aria-label="Work inside studio monitor"
          className="fixed inset-0 z-30 overflow-y-auto bg-[var(--bg-wall)] px-5 pb-28 pt-6 sm:px-10 lg:px-16"
        >
          <div className="mx-auto mb-8 flex max-w-5xl items-center justify-between border-b border-[var(--border-hairline)] pb-4">
            <button
              type="button"
              onClick={() => selectView("studio")}
              className="cursor-pointer font-mono-archival text-xs text-[var(--ink-secondary)] transition hover:text-[var(--ink-primary)]"
            >
              ← Step Back to Studio (Esc)
            </button>
            <button
              type="button"
              onClick={() => selectView("wall")}
              className="cursor-pointer font-mono-archival text-xs text-[var(--accent-ink)] transition hover:underline"
            >
              Look Up at Wall →
            </button>
          </div>
          <FlagshipGrid />
          <CraftIndex />
        </section>
      )}

      <RoomNav
        activeView={activeView}
        onSelectView={selectView}
        theme={theme}
        onToggleLamp={handleToggleLamp}
      />
    </main>
  );
}
