"use client";

import { flagshipProjects } from "@/data/projects";
import { preloadOrbitalAssets } from "@/lib/orbital-asset-cache";

export const BOOT_CRITICAL_IMAGES: readonly string[] = [
  "/images/sunflower-bloom-bg.webp?v=2",
  "/images/bry-portrait.jpg",
  "/images/logo-kubo.jpg",
  "/images/ux-conference-badge.webp",
  "/images/stickers/txd.jpg",
  "/images/stickers/qe360.jpg",
  "/images/stickers/uxlb.jpg",
  "/images/stickers/yses.png",
  "/images/stickers/uplb.png",
  "/images/stickers/dlsl.png",
  "/images/stickers/dost.png",
  "/images/stickers/star.svg",
  "/images/icons/pdf.svg",
  "/images/icons/mail.svg",
  "/images/icons/linkedin.svg",
  "/images/icons/github.svg",
];

function decodeImage(src: string): Promise<void> {
  return new Promise<void>((resolve) => {
    if (typeof window === "undefined") {
      resolve();
      return;
    }
    const img = new window.Image();
    img.decoding = "async";
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };
    img.onload = async () => {
      try {
        if (typeof img.decode === "function") await img.decode();
      } catch {
        // Already loaded via onload
      }
      finish();
    };
    img.onerror = finish;
    img.src = src;
    if (img.complete) finish();
  });
}

function waitForFonts(): Promise<void> {
  if (typeof document === "undefined" || !("fonts" in document)) {
    return Promise.resolve();
  }
  const fontSet = document.fonts;
  if (!fontSet || !fontSet.ready) return Promise.resolve();
  return fontSet.ready.then(
    () => undefined,
    () => undefined
  );
}

/**
 * Preloads critical webfonts and above-the-fold / Desktop OS imagery while
 * kicking off non-blocking background warmup for orbital showcase previews.
 */
export function preloadBootAssets(
  onProgress?: (progress: number) => void,
  options?: { timeoutMs?: number }
): Promise<void> {
  if (typeof window === "undefined") {
    onProgress?.(1);
    return Promise.resolve();
  }

  // Warm work-showcase thumbnails silently in background without blocking initial boot.
  preloadOrbitalAssets(flagshipProjects);

  const timeoutMs = options?.timeoutMs ?? 2500;
  const total = BOOT_CRITICAL_IMAGES.length + 1;
  let completed = 0;

  const markUnitDone = () => {
    completed = Math.min(total, completed + 1);
    onProgress?.(completed / total);
  };

  onProgress?.(0);

  const tasks: Promise<void>[] = [
    waitForFonts().then(markUnitDone),
    ...BOOT_CRITICAL_IMAGES.map((src) => decodeImage(src).then(markUnitDone)),
  ];

  return new Promise<void>((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      onProgress?.(1);
      resolve();
    };

    const timer = window.setTimeout(done, timeoutMs);
    void Promise.all(tasks).then(done);
  });
}
