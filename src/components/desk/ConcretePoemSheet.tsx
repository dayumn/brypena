"use client";

import { useEffect, useRef, useState } from "react";
import { deskPoems } from "@/data/poetry";

interface PhraseMetric {
  el: HTMLElement;
  cx: number;
  cy: number;
  dx: number;
  dy: number;
  vx: number;
  vy: number;
}

export function ConcretePoemSheet() {
  const [activeIndex, setActiveIndex] = useState(0);
  const sheetRef = useRef<HTMLDivElement>(null);
  const metricsRef = useRef<PhraseMetric[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const rafRef = useRef<number | null>(null);
  const poem = deskPoems[activeIndex];

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;

    const measureAll = () => {
      const nodes = Array.from(sheet.querySelectorAll<HTMLElement>("[data-phrase]"));
      metricsRef.current = nodes.map((el) => {
        el.style.transform = "";
        const r = el.getBoundingClientRect();
        return {
          el,
          cx: r.left + window.scrollX + r.width / 2,
          cy: r.top + window.scrollY + r.height / 2,
          dx: 0,
          dy: 0,
          vx: 0,
          vy: 0,
        };
      });
    };

    measureAll();
    window.addEventListener("resize", measureAll);
    return () => {
      window.removeEventListener("resize", measureAll);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [activeIndex]);

  const scheduleStep = () => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    if (rafRef.current !== null) return;

    const step = () => {
      let moving = false;
      const { x, y, active } = pointerRef.current;
      for (const item of metricsRef.current) {
        const dist = active ? Math.hypot(x - item.cx, y - item.cy) : 9999;
        const influence = active && dist < 160 ? 1 - dist / 160 : 0;
        const tx = influence * ((item.cx - x) / Math.max(dist, 24)) * 6;
        const ty = influence * ((item.cy - y) / Math.max(dist, 24)) * 6;

        item.vx = (item.vx + (tx - item.dx) * 0.14) * 0.78;
        item.vy = (item.vy + (ty - item.dy) * 0.14) * 0.78;
        item.dx += item.vx;
        item.dy += item.vy;
        item.el.style.transform = `translate3d(${item.dx.toFixed(2)}px, ${item.dy.toFixed(2)}px, 0)`;
        item.el.style.fontVariationSettings = `"wght" ${Math.round(200 + influence * 45)}`;
        if (
          Math.abs(item.dx) > 0.05 ||
          Math.abs(item.dy) > 0.05 ||
          Math.abs(item.vx) > 0.05 ||
          Math.abs(item.vy) > 0.05
        ) {
          moving = true;
        }
      }
      if (moving || pointerRef.current.active) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(step);
  };

  return (
    <div
      ref={sheetRef}
      data-testid="concrete-poem-sheet"
      onPointerMove={(e) => {
        pointerRef.current = {
          x: e.clientX + window.scrollX,
          y: e.clientY + window.scrollY,
          active: true,
        };
        scheduleStep();
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
        scheduleStep();
      }}
      className="material-poetry relative w-full max-w-md -rotate-[0.6deg] p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#171614]/10 pb-3">
        <span className="font-mono-archival text-[10px] tracking-[0.12em] text-[#5E5A54]">
          {poem.folio}
        </span>
        <div className="flex gap-1">
          {deskPoems.map((p, i) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={i === activeIndex}
              title={p.title}
              onClick={() => setActiveIndex(i)}
              className={`rounded px-2 py-0.5 font-mono-archival text-[10px] transition ${
                i === activeIndex
                  ? "bg-[#9E5225]/15 font-semibold text-[#7D3E19]"
                  : "text-[#5E5A54] hover:text-[#171614]"
              }`}
            >
              0{i + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-1.5 font-handwritten text-base leading-relaxed text-[var(--ink-poetry)]">
        {poem.lines.map((line, idx) => (
          <p
            key={`${poem.id}-${idx}`}
            data-phrase
            className={`will-change-transform ${line.italic ? "italic" : ""}`}
            style={{
              paddingLeft: line.indentCh ? `${Math.min(line.indentCh, 24) * 0.45}rem` : undefined,
            }}
          >
            {line.text}
          </p>
        ))}
      </div>
      <p className="font-mono-archival mt-5 text-[10px] text-[#5E5A54]">{poem.note}</p>
    </div>
  );
}
