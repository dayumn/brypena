const SWIPE_HINT_KEY = "bry_swipe_hint_shown";

/**
 * Returns true at most once per browser session, so the swipe affordance
 * animates on the first swipeable surface a visitor opens rather than on every
 * case study, poem, or quick-look window.
 */
export function consumeSwipeHint(): boolean {
  if (typeof window === "undefined") return false;
  const coarsePointer =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(pointer: coarse)").matches;
  const canSwipe = coarsePointer || window.innerWidth < 768;
  if (!canSwipe) return false;
  try {
    if (sessionStorage.getItem(SWIPE_HINT_KEY) === "1") return false;
    sessionStorage.setItem(SWIPE_HINT_KEY, "1");
    return true;
  } catch {
    return false;
  }
}
