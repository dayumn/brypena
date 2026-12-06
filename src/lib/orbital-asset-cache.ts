"use client";

import type { FlagshipProject } from "@/data/types";

const decodedCache = new Map<string, HTMLImageElement>();
const pendingCache = new Map<string, Promise<HTMLImageElement | null>>();

export function getCachedOrbitalImage(src: string | undefined): HTMLImageElement | null {
  if (!src) return null;
  const hit = decodedCache.get(src);
  return hit && hit.complete && hit.naturalWidth > 0 ? hit : null;
}

export function loadCachedOrbitalImage(src: string): Promise<HTMLImageElement | null> {
  const cached = getCachedOrbitalImage(src);
  if (cached) return Promise.resolve(cached);

  const inFlight = pendingCache.get(src);
  if (inFlight) return inFlight;

  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    if (typeof window === "undefined") {
      resolve(null);
      return;
    }
    const img = new window.Image();
    img.decoding = "async";
    img.onload = async () => {
      try {
        if (typeof img.decode === "function") await img.decode();
      } catch {
        // Already loaded via onload
      }
      decodedCache.set(src, img);
      pendingCache.delete(src);
      resolve(img);
    };
    img.onerror = () => {
      pendingCache.delete(src);
      resolve(null);
    };
    img.src = src;
  });

  pendingCache.set(src, promise);
  return promise;
}

export function preloadOrbitalAssets(projects: FlagshipProject[]): void {
  if (typeof window === "undefined") return;
  for (const p of projects) {
    const screenSrc = p.images[0]?.src;
    if (screenSrc) void loadCachedOrbitalImage(screenSrc);
    if (p.logoSrc) void loadCachedOrbitalImage(p.logoSrc);
  }
}
