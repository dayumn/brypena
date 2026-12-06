"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

interface StudioCursorContextValue {
  setCursorLabel: (label: string | null) => void;
}

const StudioCursorContext = createContext<StudioCursorContextValue>({
  setCursorLabel: () => {},
});

export function useStudioCursor(): StudioCursorContextValue {
  return useContext(StudioCursorContext);
}

function subscribeFinePointer(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(pointer: fine)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getFinePointerSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: fine)").matches;
}

export function CursorProvider({ children }: { children: React.ReactNode }) {
  const [label, setLabel] = useState<string | null>(null);
  const finePointer = useSyncExternalStore(
    subscribeFinePointer,
    getFinePointerSnapshot,
    () => false
  );

  const cursorRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef({ x: -200, y: -200 });
  const currentRef = useRef({ x: -200, y: -200 });
  const hasPointerRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const domLabelRef = useRef<string | null>(null);
  const threeLabelRef = useRef<string | null>(null);

  const syncLabel = useCallback(() => {
    setLabel(threeLabelRef.current ?? domLabelRef.current);
  }, []);

  const setCursorLabel = useCallback(
    (next: string | null) => {
      threeLabelRef.current = next;
      if (next === null) domLabelRef.current = null;
      syncLabel();
    },
    [syncLabel]
  );

  useEffect(() => {
    if (!finePointer) {
      document.documentElement.classList.remove("has-custom-cursor");
      return;
    }
    document.documentElement.classList.add("has-custom-cursor");
    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, [finePointer]);

  useEffect(() => {
    if (!finePointer || typeof window === "undefined") return;
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const tick = () => {
      const el = cursorRef.current;
      if (el && hasPointerRef.current) {
        const ease = mqReduced.matches ? 1 : 0.42;
        currentRef.current.x += (targetRef.current.x - currentRef.current.x) * ease;
        currentRef.current.y += (targetRef.current.y - currentRef.current.y) * ease;
        el.style.transform = `translate3d(${currentRef.current.x.toFixed(1)}px, ${currentRef.current.y.toFixed(
          1
        )}px, 0) translate(-50%, -50%)`;
        el.style.opacity = "1";
      }
      if (
        Math.abs(targetRef.current.x - currentRef.current.x) > 0.15 ||
        Math.abs(targetRef.current.y - currentRef.current.y) > 0.15
      ) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    const scheduleTick = () => {
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      targetRef.current.x = e.clientX;
      targetRef.current.y = e.clientY;
      if (!hasPointerRef.current) {
        hasPointerRef.current = true;
        currentRef.current.x = e.clientX;
        currentRef.current.y = e.clientY;
      }
      scheduleTick();

      const targetEl = e.target as HTMLElement | null;
      const cursorEl = targetEl?.closest?.("[data-cursor]") as HTMLElement | null;
      const nextDom = cursorEl?.dataset.cursor ?? null;
      if (nextDom !== domLabelRef.current) {
        domLabelRef.current = nextDom;
        syncLabel();
      }
    };

    let scrollSyncTimer: number | null = null;
    const onScrollSyncLabel = () => {
      if (!hasPointerRef.current) return;
      if (scrollSyncTimer !== null) window.clearTimeout(scrollSyncTimer);
      scrollSyncTimer = window.setTimeout(() => {
        scrollSyncTimer = null;
        const elAtPoint = document.elementFromPoint(
          targetRef.current.x,
          targetRef.current.y
        ) as HTMLElement | null;
        const cursorEl = elAtPoint?.closest?.("[data-cursor]") as HTMLElement | null;
        const nextDom = cursorEl?.dataset.cursor ?? null;
        if (nextDom !== domLabelRef.current) {
          domLabelRef.current = nextDom;
          syncLabel();
        }
      }, 140);
    };

    const onPointerLeaveWindow = () => {
      hasPointerRef.current = false;
      domLabelRef.current = null;
      threeLabelRef.current = null;
      setLabel(null);
      if (cursorRef.current) cursorRef.current.style.opacity = "0";
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScrollSyncLabel, { passive: true });
    document.addEventListener("mouseleave", onPointerLeaveWindow);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScrollSyncLabel);
      document.removeEventListener("mouseleave", onPointerLeaveWindow);
      if (scrollSyncTimer !== null) window.clearTimeout(scrollSyncTimer);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [finePointer, syncLabel]);

  return (
    <StudioCursorContext.Provider value={{ setCursorLabel }}>
      {children}
      {finePointer && (
        <div
          ref={cursorRef}
          data-testid="studio-cursor"
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-[100] opacity-0"
          style={{ willChange: "transform" }}
        >
          {label ? (
            <div className="flex items-center rounded-full bg-[#171614] px-3.5 py-1.5 font-mono-archival text-[10px] font-medium uppercase tracking-[0.11em] text-[#FAF8F4] shadow-[0_6px_20px_rgba(0,0,0,0.22)] transition-all duration-150 [[data-theme='darkroom']_&]:bg-[#F2ECE2] [[data-theme='darkroom']_&]:text-[#171614]">
              {label}
            </div>
          ) : (
            <div className="h-2.5 w-2.5 rounded-full bg-[#171614] shadow-[0_0_0_1.5px_rgba(250,248,244,0.65)] transition-all duration-150 [[data-theme='darkroom']_&]:bg-[#F2ECE2] [[data-theme='darkroom']_&]:shadow-[0_0_0_1.5px_rgba(17,16,15,0.65)]" />
          )}
        </div>
      )}
    </StudioCursorContext.Provider>
  );
}
