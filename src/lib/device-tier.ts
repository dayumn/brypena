"use client";

export type GraphicsTier = "mobile" | "desktop";

export interface TierBudget {
  dprMax: number;
  shadowMapSize: number;
  pbrSize: number;
  engravedW: number;
  engravedH: number;
  monitorW: number;
  monitorH: number;
  envRes: number;
  contactRes: number;
  beamMotes: number;
  ambientMotes: number;
  orbitalScreenW: number;
  orbitalScreenH: number;
  orbitalEmblemSize: number;
  anisotropy: number;
  planeSegX: number;
  planeSegY: number;
}

export const TIER_BUDGETS: Record<GraphicsTier, TierBudget> = {
  desktop: {
    dprMax: 2.5,
    shadowMapSize: 1024,
    pbrSize: 512,
    engravedW: 1024,
    engravedH: 512,
    monitorW: 3072,
    monitorH: 1860,
    envRes: 256,
    contactRes: 512,
    beamMotes: 100,
    ambientMotes: 55,
    orbitalScreenW: 1024,
    orbitalScreenH: 640,
    orbitalEmblemSize: 448,
    anisotropy: 16,
    planeSegX: 34,
    planeSegY: 22,
  },
  mobile: {
    dprMax: 2.5,
    shadowMapSize: 512,
    pbrSize: 256,
    engravedW: 768,
    engravedH: 384,
    monitorW: 2560,
    monitorH: 1550,
    envRes: 128,
    contactRes: 256,
    beamMotes: 45,
    ambientMotes: 25,
    orbitalScreenW: 768,
    orbitalScreenH: 480,
    orbitalEmblemSize: 384,
    anisotropy: 16,
    planeSegX: 20,
    planeSegY: 14,
  },
};

let cachedWebGLSupport: boolean | null = null;

/**
 * Checks once per session whether WebGL2 or WebGL1 is available.
 * Safe under SSR / jsdom where canvases have no GL context.
 */
export function hasWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    cachedWebGLSupport = Boolean(gl);
  } catch {
    cachedWebGLSupport = false;
  }
  return cachedWebGLSupport;
}

export function isCoarseTouchDevice(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(pointer: coarse)").matches &&
    !window.matchMedia("(pointer: fine)").matches
  );
}

export function isMobileViewport(): boolean {
  if (typeof window === "undefined") return false;
  return window.innerWidth < 768;
}

export function getGraphicsTier(): GraphicsTier {
  if (typeof window === "undefined") return "desktop";
  if (window.innerWidth < 768 || isCoarseTouchDevice()) return "mobile";
  const cores = typeof navigator !== "undefined" ? navigator.hardwareConcurrency : 8;
  const mem =
    typeof navigator !== "undefined"
      ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory
      : undefined;
  if ((cores && cores <= 4) || (mem && mem <= 4)) return "mobile";
  return "desktop";
}
