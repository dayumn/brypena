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

type CursorMode = "default" | "morph" | "pointer-subtle" | "grab" | "text";

interface MorphBox {
  w: number;
  h: number;
  radiusPx: number;
}

const TEXT_CURSOR_SELECTOR =
  'input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, [contenteditable="true"]';
const GRAB_CURSOR_SELECTOR = ".cursor-grab, .cursor-grabbing";
const INTERACTIVE_CURSOR_SELECTOR =
  'a[href], button:not(:disabled), [role="button"]:not([aria-disabled="true"]), summary, label[for], select:not(:disabled), .cursor-pointer';

const SCREEN_GRAIN_BG =
  'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'120\' height=\'120\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'2\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'120\' height=\'120\' filter=\'url(%23n)\' opacity=\'0.22\'/%3E%3C/svg%3E")';

function parseRadiusPx(el: HTMLElement, boxH: number): number {
  const raw = window.getComputedStyle(el).borderTopLeftRadius;
  const maxPill = Math.max(4, Math.ceil(boxH / 2));
  if (!raw || raw === "0px") return Math.min(10, maxPill);
  const parsed = Number.parseFloat(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return Math.min(10, maxPill);
  return Math.min(Math.round(parsed) + 2, maxPill);
}

function resolveHoverState(el: Element | null): {
  mode: CursorMode;
  morphEl: HTMLElement | null;
  morphBox: MorphBox | null;
} {
  if (!el) return { mode: "default", morphEl: null, morphBox: null };

  if (el.closest(TEXT_CURSOR_SELECTOR)) {
    return { mode: "text", morphEl: null, morphBox: null };
  }
  if (el.closest(GRAB_CURSOR_SELECTOR)) {
    return { mode: "grab", morphEl: null, morphBox: null };
  }

  const interactiveEl = el.closest(INTERACTIVE_CURSOR_SELECTOR);
  if (interactiveEl instanceof HTMLElement && typeof window !== "undefined") {
    const rect = interactiveEl.getBoundingClientRect();
    const isCompactButton =
      rect.width >= 16 &&
      rect.width <= 360 &&
      rect.height >= 16 &&
      rect.height <= 96;

    if (isCompactButton) {
      const w = Math.round(rect.width + 6);
      const h = Math.round(rect.height + 6);
      return {
        mode: "morph",
        morphEl: interactiveEl,
        morphBox: {
          w,
          h,
          radiusPx: parseRadiusPx(interactiveEl, h),
        },
      };
    }

    return { mode: "pointer-subtle", morphEl: null, morphBox: null };
  }

  return { mode: "default", morphEl: null, morphBox: null };
}

export function CursorProvider({ children }: { children: React.ReactNode }) {
  const [label, setLabel] = useState<string | null>(null);
  const finePointer = useSyncExternalStore(
    subscribeFinePointer,
    getFinePointerSnapshot,
    () => false
  );

  const cursorRef = useRef<HTMLDivElement>(null);
  const shapeRef = useRef<HTMLDivElement>(null);
  const textureRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef({ x: -200, y: -200 });
  const currentRef = useRef({ x: -200, y: -200 });
  const hasPointerRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const domLabelRef = useRef<string | null>(null);
  const threeLabelRef = useRef<string | null>(null);
  const cursorModeRef = useRef<CursorMode>("default");
  const morphTargetRef = useRef<HTMLElement | null>(null);
  const morphBoxRef = useRef<MorphBox | null>(null);
  const labelRef = useRef<string | null>(null);
  const pressedRef = useRef(false);

  const paintShape = useCallback(() => {
    const cursorEl = cursorRef.current;
    const shapeEl = shapeRef.current;
    const texEl = textureRef.current;
    if (!cursorEl || !shapeEl) return;

    const isDark = document.documentElement.dataset.theme === "darkroom";
    const activeLabel = labelRef.current;
    const mode = activeLabel ? "default" : cursorModeRef.current;
    const morphBox = morphBoxRef.current;
    const isPressed = pressedRef.current;

    cursorEl.dataset.cursorMode = activeLabel ? "label" : mode;
    shapeEl.style.opacity = activeLabel ? "0" : "1";

    if (mode === "morph" && morphBox) {
      shapeEl.style.width = `${morphBox.w}px`;
      shapeEl.style.height = `${morphBox.h}px`;
      shapeEl.style.borderRadius = `${morphBox.radiusPx}px`;
      shapeEl.style.backgroundColor = isDark
        ? "rgba(242, 236, 226, 0.085)"
        : "rgba(23, 22, 20, 0.055)";
      shapeEl.style.borderWidth = "1px";
      shapeEl.style.borderStyle = "solid";
      shapeEl.style.borderColor = isDark
        ? "rgba(242, 236, 226, 0.24)"
        : "rgba(23, 22, 20, 0.17)";
      shapeEl.style.boxShadow = isDark
        ? "inset 0 1px 0 rgba(255, 220, 175, 0.24), 0 4px 16px rgba(0, 0, 0, 0.28)"
        : "inset 0 1px 0 rgba(255, 255, 255, 0.52), 0 4px 14px rgba(23, 22, 20, 0.08)";
      shapeEl.style.backdropFilter = "contrast(1.04) saturate(1.06)";
      shapeEl.style.transform = isPressed ? "scale(0.955)" : "scale(1)";
      if (texEl) texEl.style.opacity = "1";
      return;
    }

    if (texEl) texEl.style.opacity = "0";
    shapeEl.style.backdropFilter = "none";

    if (mode === "pointer-subtle") {
      shapeEl.style.width = "6px";
      shapeEl.style.height = "6px";
      shapeEl.style.borderRadius = "3px";
      shapeEl.style.backgroundColor = isDark
        ? "rgba(242, 236, 226, 0.62)"
        : "rgba(23, 22, 20, 0.55)";
      shapeEl.style.borderWidth = "0px";
      shapeEl.style.borderColor = "transparent";
      shapeEl.style.boxShadow = "none";
      shapeEl.style.transform = isPressed ? "scale(0.75)" : "scale(1)";
      return;
    }

    if (mode === "grab") {
      shapeEl.style.width = "12px";
      shapeEl.style.height = "12px";
      shapeEl.style.borderRadius = "6px";
      shapeEl.style.backgroundColor = "transparent";
      shapeEl.style.borderWidth = "1.5px";
      shapeEl.style.borderStyle = "solid";
      shapeEl.style.borderColor = isDark
        ? "rgba(242, 236, 226, 0.85)"
        : "rgba(23, 22, 20, 0.78)";
      shapeEl.style.boxShadow = "none";
      shapeEl.style.transform = isPressed ? "scale(0.78)" : "scale(1)";
      return;
    }

    if (mode === "text") {
      shapeEl.style.width = "2px";
      shapeEl.style.height = "20px";
      shapeEl.style.borderRadius = "1px";
      shapeEl.style.backgroundColor = isDark ? "#F2ECE2" : "#171614";
      shapeEl.style.borderWidth = "0px";
      shapeEl.style.borderColor = "transparent";
      shapeEl.style.boxShadow = isDark
        ? "0 0 0 1px rgba(17, 16, 15, 0.65)"
        : "0 0 0 1px rgba(250, 248, 244, 0.65)";
      shapeEl.style.transform = "scale(1)";
      return;
    }

    // Default crisp resting dot (numeric 4px radius matches pill/button interpolation cleanly)
    shapeEl.style.width = "8px";
    shapeEl.style.height = "8px";
    shapeEl.style.borderRadius = "4px";
    shapeEl.style.backgroundColor = isDark ? "#F2ECE2" : "#171614";
    shapeEl.style.borderWidth = "0px";
    shapeEl.style.borderColor = "transparent";
    shapeEl.style.boxShadow = isDark
      ? "0 0 0 1.5px rgba(17, 16, 15, 0.6)"
      : "0 0 0 1.5px rgba(250, 248, 244, 0.6)";
    shapeEl.style.transform = isPressed ? "scale(0.8)" : "scale(1)";
  }, []);

  const syncLabel = useCallback(() => {
    const next = threeLabelRef.current ?? domLabelRef.current;
    labelRef.current = next;
    setLabel(next);
    paintShape();
  }, [paintShape]);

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

    paintShape();
    const themeObs = new MutationObserver(() => paintShape());
    themeObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const commitTransform = (x: number, y: number) => {
      const el = cursorRef.current;
      if (!el || !hasPointerRef.current) return;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      el.style.opacity = "1";
    };

    const applyElementState = (el: Element | null) => {
      const cursorEl = el?.closest?.("[data-cursor]") as HTMLElement | null;
      const nextDom = cursorEl?.dataset.cursor ?? null;
      if (nextDom !== domLabelRef.current) {
        domLabelRef.current = nextDom;
        syncLabel();
      }

      if (threeLabelRef.current || nextDom) {
        morphTargetRef.current = null;
        morphBoxRef.current = null;
        if (cursorModeRef.current !== "default") {
          cursorModeRef.current = "default";
          paintShape();
        }
        return;
      }

      const next = resolveHoverState(el);
      const boxChanged =
        next.morphBox?.w !== morphBoxRef.current?.w ||
        next.morphBox?.h !== morphBoxRef.current?.h ||
        next.morphBox?.radiusPx !== morphBoxRef.current?.radiusPx;
      const modeChanged = next.mode !== cursorModeRef.current;

      morphTargetRef.current = next.morphEl;
      morphBoxRef.current = next.morphBox;
      cursorModeRef.current = next.mode;

      if (modeChanged || boxChanged) {
        paintShape();
      }
    };

    const stopRaf = () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    const tick = () => {
      const morphEl = !labelRef.current ? morphTargetRef.current : null;
      if (!morphEl) {
        rafRef.current = null;
        return;
      }

      if (!morphEl.isConnected) {
        morphTargetRef.current = null;
        morphBoxRef.current = null;
        cursorModeRef.current = "default";
        paintShape();
        currentRef.current.x = targetRef.current.x;
        currentRef.current.y = targetRef.current.y;
        commitTransform(currentRef.current.x, currentRef.current.y);
        rafRef.current = null;
        return;
      }

      const rect = morphEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = Math.max(-3.5, Math.min(3.5, (targetRef.current.x - cx) * 0.08));
      const dy = Math.max(-3.5, Math.min(3.5, (targetRef.current.y - cy) * 0.1));
      const destX = cx + dx;
      const destY = cy + dy;

      const ease = mqReduced.matches ? 1 : 0.46;
      const errX = destX - currentRef.current.x;
      const errY = destY - currentRef.current.y;

      if (Math.abs(errX) < 0.35 && Math.abs(errY) < 0.35) {
        currentRef.current.x = destX;
        currentRef.current.y = destY;
        commitTransform(destX, destY);
        rafRef.current = null;
        return;
      }

      currentRef.current.x += errX * ease;
      currentRef.current.y += errY * ease;
      commitTransform(currentRef.current.x, currentRef.current.y);
      rafRef.current = requestAnimationFrame(tick);
    };

    const scheduleMorphTick = () => {
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      targetRef.current.x = e.clientX;
      targetRef.current.y = e.clientY;
      hasPointerRef.current = true;

      const targetEl = e.target instanceof Element ? e.target : null;
      applyElementState(targetEl);

      if (!labelRef.current && morphTargetRef.current) {
        scheduleMorphTick();
      } else {
        stopRaf();
        currentRef.current.x = e.clientX;
        currentRef.current.y = e.clientY;
        commitTransform(e.clientX, e.clientY);
      }
    };

    let scrollSyncTimer: number | null = null;
    const onViewportSync = () => {
      if (!hasPointerRef.current) return;
      if (morphTargetRef.current) {
        stopRaf();
        morphTargetRef.current = null;
        morphBoxRef.current = null;
        cursorModeRef.current = "default";
        paintShape();
        currentRef.current.x = targetRef.current.x;
        currentRef.current.y = targetRef.current.y;
        commitTransform(currentRef.current.x, currentRef.current.y);
      }
      if (scrollSyncTimer !== null) window.clearTimeout(scrollSyncTimer);
      scrollSyncTimer = window.setTimeout(() => {
        scrollSyncTimer = null;
        const elAtPoint = document.elementFromPoint(
          targetRef.current.x,
          targetRef.current.y
        );
        applyElementState(elAtPoint);
        if (!labelRef.current && morphTargetRef.current) {
          scheduleMorphTick();
        }
      }, 60);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      pressedRef.current = true;
      paintShape();
    };
    const onPointerUp = () => {
      if (!pressedRef.current) return;
      pressedRef.current = false;
      paintShape();
    };

    const onPointerLeaveWindow = () => {
      stopRaf();
      hasPointerRef.current = false;
      domLabelRef.current = null;
      threeLabelRef.current = null;
      labelRef.current = null;
      morphTargetRef.current = null;
      morphBoxRef.current = null;
      cursorModeRef.current = "default";
      pressedRef.current = false;
      setLabel(null);
      paintShape();
      if (cursorRef.current) cursorRef.current.style.opacity = "0";
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    window.addEventListener("scroll", onViewportSync, { passive: true });
    window.addEventListener("resize", onViewportSync, { passive: true });
    document.addEventListener("mouseleave", onPointerLeaveWindow);

    return () => {
      themeObs.disconnect();
      stopRaf();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("scroll", onViewportSync);
      window.removeEventListener("resize", onViewportSync);
      document.removeEventListener("mouseleave", onPointerLeaveWindow);
      if (scrollSyncTimer !== null) window.clearTimeout(scrollSyncTimer);
    };
  }, [finePointer, paintShape, syncLabel]);

  return (
    <StudioCursorContext.Provider value={{ setCursorLabel }}>
      {children}
      {finePointer && (
        <div
          ref={cursorRef}
          data-testid="studio-cursor"
          data-cursor-mode="default"
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-[100] opacity-0"
          style={{ willChange: "transform" }}
        >
          <div
            ref={shapeRef}
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "4px",
              transition:
                "width 150ms cubic-bezier(0.22, 1, 0.36, 1), height 150ms cubic-bezier(0.22, 1, 0.36, 1), border-radius 150ms cubic-bezier(0.22, 1, 0.36, 1), background-color 140ms ease, border-color 140ms ease, box-shadow 140ms ease, opacity 120ms ease, transform 75ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="relative overflow-hidden"
          >
            <div
              ref={textureRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-150"
              style={{
                backgroundImage: `repeating-linear-gradient(0deg, rgba(255,255,255,0.14) 0px, rgba(255,255,255,0.14) 1px, transparent 1px, transparent 3px), ${SCREEN_GRAIN_BG}`,
              }}
            />
          </div>

          {label && (
            <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center whitespace-nowrap rounded-full bg-[#171614] px-3.5 py-1.5 font-mono-archival text-[10px] font-medium uppercase tracking-[0.11em] text-[#FAF8F4] shadow-[0_6px_20px_rgba(0,0,0,0.22)] [[data-theme='darkroom']_&]:bg-[#F2ECE2] [[data-theme='darkroom']_&]:text-[#171614]">
              {label}
            </div>
          )}
        </div>
      )}
    </StudioCursorContext.Provider>
  );
}
