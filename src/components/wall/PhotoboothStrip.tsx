"use client";

import Image from "next/image";
import { useState } from "react";
import type { WallCluster } from "@/data/types";

export function PhotoboothStrip({
  cluster,
  tiltDeg,
}: {
  cluster: WallCluster;
  tiltDeg: number;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="relative flex-none snap-center transition-transform duration-300"
      style={{ transform: `rotate(${expanded ? 0 : tiltDeg}deg)` }}
    >
      <div aria-hidden="true" className="material-washi mx-auto -mb-2 h-5 w-16" />
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
        className="material-photo group w-64 p-3 pb-5 text-left transition hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-[var(--accent-brand)]"
      >
        <div className="space-y-2">
          {cluster.photos.slice(0, 3).map((photo) => (
            <div key={photo.src} className="relative overflow-hidden bg-[#171614]/10">
              <Image
                src={photo.src}
                alt={photo.alt}
                width={480}
                height={320}
                unoptimized
                className="h-32 w-full object-cover"
                loading="lazy"
              />
              {photo.exifStamp && (
                <span className="absolute bottom-1 right-1.5 bg-[#171614]/75 px-1.5 py-0.5 font-mono-archival text-[9px] text-[#F2ECE2]">
                  {photo.exifStamp}
                </span>
              )}
            </div>
          ))}
        </div>
        <div className="mt-3 text-[var(--ink-on-paper)]">
          <p className="text-sm font-semibold">{cluster.org}</p>
          <p className="font-mono-archival text-[10px] text-[#5E5A54]">{cluster.role}</p>
          {expanded && (
            <div className="mt-2 space-y-1 border-t border-[var(--border-paper-edge)] pt-2 text-xs text-[#24211E]">
              <p className="font-medium text-[#9E5225]">{cluster.scaleMetric}</p>
              <p>{cluster.humanLesson}</p>
            </div>
          )}
        </div>
      </button>
    </div>
  );
}
