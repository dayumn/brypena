let lockCount = 0;
let prevHtmlOverflow: string | null = null;

/**
 * Ref-counted root scroll lock so overlapping modals/overlays never clobber
 * each other's cleanup, and never set `overflow: hidden` on `<body>` (which
 * breaks CSS `position: sticky` descendants).
 */
export function acquireScrollLock(): () => void {
  if (typeof document === "undefined") {
    return () => {};
  }

  if (lockCount === 0) {
    prevHtmlOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "clip";
  }
  lockCount += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    lockCount = Math.max(0, lockCount - 1);
    if (lockCount === 0 && typeof document !== "undefined") {
      document.documentElement.style.overflow = prevHtmlOverflow ?? "";
      prevHtmlOverflow = null;
    }
  };
}

export function getScrollLockCount(): number {
  return lockCount;
}
