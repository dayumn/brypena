"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

const BOOT_KEY = "bry_studio_booted";
const emptySubscribe = () => () => {};

function getShouldBoot(): boolean {
  if (typeof window === "undefined") return false;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const alreadyBooted = sessionStorage.getItem(BOOT_KEY) === "1";
  const hasSectionHash = window.location.hash.startsWith("#act-");
  return !reduced && !alreadyBooted && !hasSectionHash;
}

export function BootSequence({ onComplete }: { onComplete?: () => void }) {
  const shouldBoot = useSyncExternalStore(emptySubscribe, getShouldBoot, () => false);
  const [dismissed, setDismissed] = useState(false);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const completeOnce = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    sessionStorage.setItem(BOOT_KEY, "1");
    setDismissed(true);
    onCompleteRef.current?.();
  }, []);

  useEffect(() => {
    if (!shouldBoot) {
      if (!completedRef.current) {
        completedRef.current = true;
        sessionStorage.setItem(BOOT_KEY, "1");
        onCompleteRef.current?.();
      }
      return;
    }

    const timer = window.setTimeout(completeOnce, 1050);
    window.addEventListener("keydown", completeOnce, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", completeOnce);
    };
  }, [shouldBoot, completeOnce]);

  if (!shouldBoot || dismissed) return null;

  return (
    <div
      data-testid="boot-overlay"
      onClick={completeOnce}
      role="status"
      aria-label="Opening studio monitor"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#141312] px-6 text-[#F2ECE2] cursor-pointer"
    >
      <p className="font-mono-archival text-[11px] uppercase tracking-[0.18em] text-[#ABA397]">
        Los Baños · Studio Monitor
      </p>
      <p className="mt-4 max-w-md text-center text-lg font-light tracking-[-0.02em]">
        Waking the desk.
      </p>
      <div className="mt-6 h-[1px] w-40 overflow-hidden bg-white/15">
        <div className="h-full w-full origin-left animate-pulse bg-[var(--accent-brand)]" />
      </div>
      <span className="mt-6 font-mono-archival text-[10px] uppercase tracking-[0.14em] text-[#736C63]">
        Click or press any key to skip
      </span>
    </div>
  );
}
