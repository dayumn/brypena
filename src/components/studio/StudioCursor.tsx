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

  const pillRef = useRef<HTMLDivElement>(null);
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
      syncLabel();
    },
    [syncLabel]
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const tick = () => {
      const el = pillRef.current;
      if (el && hasPointerRef.current) {
        const ease = mqReduced.matches ? 1 : 0.24;
        currentRef.current.x += (targetRef.current.x - currentRef.current.x) * ease;
        currentRef.current.y += (targetRef.current.y - currentRef.current.y) * ease;
        el.style.transform = `translate3d(${(currentRef.current.x + 16).toFixed(1)}px, ${(
          currentRef.current.y + 18
        ).toFixed(1)}px, 0)`;
      }
      if (
        Math.abs(targetRef.current.x - currentRef.current.x) > 0.2 ||
        Math.abs(targetRef.current.y - currentRef.current.y) > 0.2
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

    const onPointerLeaveWindow = () => {
      domLabelRef.current = null;
      threeLabelRef.current = null;
      setLabel(null);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeaveWindow);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeaveWindow);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [syncLabel]);

  return (
    <StudioCursorContext.Provider value={{ setCursorLabel }}>
      {children}
      {finePointer && (
        <div
          ref={pillRef}
          aria-hidden="true"
          className={`pointer-events-none fixed left-0 top-0 z-50 transition-opacity duration-150 ${
            label ? "opacity-100" : "opacity-0"
          }`}
          style={{ willChange: "transform" }}
        >
          <div className="relative inline-flex items-center rounded-full bg-[#E9B949] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.09em] text-[#171614] shadow-[0_8px_22px_rgba(17,16,15,0.22)]">
            <span>{label}</span>
            <span className="absolute -bottom-1 -right-1 h-2.5 w-2.5 rounded-full bg-[#D95338] ring-2 ring-[#FAF8F4]/70" />
          </div>
        </div>
      )}
    </StudioCursorContext.Provider>
  );
}
