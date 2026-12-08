"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ClusterFileItem, ClusterId, ClusterSpec } from "./types";

function FolderGlyph({
  accent,
  isOpen,
  isHovered = false,
  count,
}: {
  accent: string;
  isOpen: boolean;
  isHovered?: boolean;
  count: number;
}) {
  const flapTilt = isOpen ? -24 : isHovered ? -11 : 0;

  return (
    <div className="relative h-[44px] w-[56px] select-none transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]">
      <div
        className="absolute left-1/2 top-1/2 h-[56px] w-[72px] -translate-x-1/2 -translate-y-1/2"
        style={{ perspective: "420px" }}
      >
        <div
          className="absolute inset-x-0 bottom-0 top-[9px] rounded-[9px] shadow-[0_7px_16px_-6px_rgba(23,20,16,0.32)]"
          style={{
            background: `linear-gradient(180deg, ${accent} 0%, color-mix(in srgb, ${accent} 82%, #171614) 100%)`,
          }}
        />
        <div
          className="absolute left-0 top-0 h-[15px] w-[30px] rounded-tl-[7px] rounded-tr-[5px]"
          style={{ backgroundColor: accent }}
        />

        <div
          className={`absolute left-[8px] right-[8px] top-[10px] h-[18px] rounded-[3px] bg-[#FAF8F4] shadow-2xs transition-transform duration-300 ${
            isOpen ? "-translate-y-1.5 -rotate-2" : "-translate-y-0.5 -rotate-1 group-hover:-translate-y-1"
          }`}
        />
        <div
          className={`absolute left-[10px] right-[6px] top-[12px] h-[18px] rounded-[3px] bg-[#F4EFE4] shadow-2xs transition-transform duration-300 ${
            isOpen ? "-translate-y-0.5 rotate-2" : "rotate-1 group-hover:-translate-y-0.5"
          }`}
        />

        <div
          className="absolute inset-x-0 bottom-0 top-[15px] origin-bottom rounded-[9px] border-t border-white/30 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            background: `linear-gradient(165deg, color-mix(in srgb, ${accent} 90%, #ffffff 10%) 0%, ${accent} 56%, color-mix(in srgb, ${accent} 86%, #000000 14%) 100%)`,
            transform: `rotateX(${flapTilt}deg)`,
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.28), 0 6px 14px -4px rgba(18,14,10,0.35)",
          }}
        >
          <div className="flex h-full items-end justify-end p-1.5">
            {!isOpen && (
              <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-black/22 px-1.5 font-mono-archival text-[11px] font-medium text-white/95">
                {count}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StickerThumb({
  item,
  compact = false,
}: {
  item: ClusterFileItem;
  compact?: boolean;
}) {
  const diecutDim = compact ? "h-[36px] w-[36px]" : "h-[54px] w-[54px]";
  const badgeDim = compact ? "h-[34px] w-[34px]" : "h-[50px] w-[50px]";
  const pxSize = compact ? 38 : 56;

  if (item.visual === "diecut") {
    return (
      <div className={`sticker-diecut pointer-events-none relative flex items-center justify-center ${diecutDim}`}>
        <Image
          src={item.src}
          alt={item.alt}
          width={pxSize}
          height={pxSize}
          unoptimized
          draggable={false}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`sticker-badge pointer-events-none flex items-center justify-center ${badgeDim}`}
      style={{ backgroundColor: item.badgeBg ?? "#FAF8F4", padding: item.imgPad ?? "0" }}
    >
      <Image
        src={item.src}
        alt={item.alt}
        width={pxSize}
        height={pxSize}
        unoptimized
        draggable={false}
        className="h-full w-full object-cover"
      />
    </div>
  );
}

/**
 * Desktop exploding 3D macOS folder cluster with borderless floating desktop labels,
 * choreographed first-load spring entrance, and in-memory drag-to-rearrange for both
 * the folder group and individual stickers.
 */
export function FolderCluster({
  cluster,
  isOpen,
  entered = true,
  entranceDelay = 0,
  zIndex,
  onBringToFront,
  onToggle,
  onSelectItem,
  onFoley,
  className = "",
}: {
  cluster: ClusterSpec;
  isOpen: boolean;
  entered?: boolean;
  entranceDelay?: number;
  zIndex?: number;
  onBringToFront?: () => void;
  onToggle: (id: ClusterId) => void;
  onSelectItem: (item: ClusterFileItem) => void;
  onFoley: (kind: "paper" | "tick") => void;
  className?: string;
}) {
  const positionClass = className.includes("absolute") ? "" : "relative";
  const [burstSettled, setBurstSettled] = useState(false);
  const didDragFolderRef = useRef(false);
  const draggedStickerIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!entered || burstSettled) return;
    const timer = window.setTimeout(
      () => setBurstSettled(true),
      Math.round((entranceDelay + 0.85) * 1000)
    );
    return () => window.clearTimeout(timer);
  }, [burstSettled, entered, entranceDelay]);

  const effectiveOpen = entered && isOpen;

  return (
    <div
      data-cluster-id={cluster.id}
      style={{ zIndex }}
      className={`${positionClass} flex items-center justify-center select-none ${className}`.trim()}
    >
      <motion.div
        drag
        dragMomentum={false}
        dragElastic={0.05}
        whileDrag={{ scale: 1.03 }}
        onPointerDown={() => onBringToFront?.()}
        onDragStart={() => {
          didDragFolderRef.current = true;
        }}
        onDragEnd={() => {
          window.setTimeout(() => {
            didDragFolderRef.current = false;
          }, 90);
        }}
        className="relative flex cursor-grab items-center justify-center active:cursor-grabbing"
      >
        {cluster.items.map((item, idx) => (
          <motion.button
            key={item.id}
            type="button"
            drag={effectiveOpen}
            dragMomentum={false}
            dragElastic={0.06}
            whileDrag={{ scale: 1.08 }}
            onPointerDown={(e) => {
              e.stopPropagation();
              onBringToFront?.();
            }}
            onDragStart={() => {
              draggedStickerIdRef.current = item.id;
            }}
            onDragEnd={() => {
              window.setTimeout(() => {
                if (draggedStickerIdRef.current === item.id) {
                  draggedStickerIdRef.current = null;
                }
              }, 90);
            }}
            data-sticker-item={item.id}
            data-cluster={cluster.id}
            aria-label={`Open ${item.title} (${item.subtitle})`}
            aria-hidden={!effectiveOpen}
            tabIndex={effectiveOpen ? 0 : -1}
            initial={false}
            animate={
              effectiveOpen
                ? {
                    x: item.offset.x,
                    y: item.offset.y,
                    rotate: item.offset.rotate,
                    scale: 1,
                    opacity: 1,
                  }
                : {
                    x: 0,
                    y: -4,
                    rotate: 0,
                    scale: 0.34,
                    opacity: 0,
                  }
            }
            transition={{
              type: "spring",
              stiffness: 350,
              damping: 25,
              mass: 0.78,
              delay: effectiveOpen
                ? !burstSettled
                  ? entranceDelay + 0.16 + idx * 0.045
                  : idx * 0.035
                : 0,
            }}
            onClick={() => {
              if (draggedStickerIdRef.current === item.id || didDragFolderRef.current) return;
              onFoley("paper");
              onSelectItem(item);
            }}
            className={`group absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 flex cursor-grab flex-col items-center active:cursor-grabbing focus-visible:outline-none ${
              effectiveOpen ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            <StickerThumb item={item} />
            <span className="mt-1.5 whitespace-nowrap text-[12px] font-semibold tracking-[-0.015em] text-[var(--ink-primary)] [text-shadow:0_1px_6px_var(--bg-wall),0_0_2px_var(--bg-wall)] group-hover:text-[var(--accent-ink)]">
              {item.title}
            </span>
            <span className="mt-0.5 max-w-[126px] text-center text-[11px] font-normal leading-[1.22] text-[var(--ink-secondary)] [text-shadow:0_1px_6px_var(--bg-wall)]">
              {item.subtitle}
            </span>
          </motion.button>
        ))}

        <motion.button
          type="button"
          data-folder-trigger={cluster.id}
          aria-expanded={effectiveOpen}
          aria-label={`${effectiveOpen ? "Close" : "Open"} ${cluster.label} folder`}
          initial={false}
          animate={
            entered
              ? { opacity: 1, scale: 1, y: 0 }
              : { opacity: 0, scale: 0.78, y: 20 }
          }
          transition={{
            type: "spring",
            stiffness: 290,
            damping: 23,
            delay: entered && !burstSettled ? entranceDelay : 0,
          }}
          onClick={() => {
            if (didDragFolderRef.current) return;
            onFoley("tick");
            onToggle(cluster.id);
          }}
          className="group relative z-10 flex cursor-grab flex-col items-center gap-1.5 rounded-2xl p-1.5 active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
        >
          <FolderGlyph accent={cluster.accent} isOpen={effectiveOpen} count={cluster.items.length} />
          <span className="font-mono-archival text-[12px] font-medium tracking-[-0.01em] text-[var(--ink-primary)] [text-shadow:0_1px_8px_var(--bg-wall),0_0_2px_var(--bg-wall)]">
            {cluster.label}
          </span>
        </motion.button>
      </motion.div>
    </div>
  );
}

/**
 * Inline mobile per-row folder with contents popped out horizontally right beside it
 * by default — clicking the folder packs/collapses or expands its inline items without any modal.
 */
export function MobileFolderRow({
  cluster,
  isOpen,
  onToggle,
  onSelectItem,
  onFoley,
}: {
  cluster: ClusterSpec;
  isOpen: boolean;
  onToggle: (id: ClusterId) => void;
  onSelectItem: (item: ClusterFileItem) => void;
  onFoley: (kind: "paper" | "tick") => void;
}) {
  return (
    <div
      data-mobile-folder-row={cluster.id}
      className="flex min-h-[54px] w-full items-center gap-2 px-0.5 py-0.5"
    >
      {/* Left Clickable Folder Toggle */}
      <button
        type="button"
        data-mobile-folder={cluster.id}
        aria-expanded={isOpen}
        aria-label={`${isOpen ? "Collapse" : "Expand"} ${cluster.label} folder`}
        onClick={() => {
          onFoley("tick");
          onToggle(cluster.id);
        }}
        className="group flex w-[78px] shrink-0 cursor-pointer flex-col items-center gap-0.5 focus-visible:outline-none"
      >
        <div className="origin-center scale-[0.84] -my-1.5">
          <FolderGlyph accent={cluster.accent} isOpen={isOpen} count={cluster.items.length} />
        </div>
        <span className="line-clamp-2 max-w-full text-center font-mono-archival text-[11px] font-medium leading-tight text-[var(--ink-primary)] [text-shadow:0_1px_6px_var(--bg-wall)]">
          {cluster.label}
        </span>
      </button>

      {/* Right Inline Popped-Out Stickers */}
      <div className="min-w-0 flex-1 overflow-x-auto no-scrollbar">
        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              key="expanded"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-start gap-1.5 py-0.5"
            >
              {cluster.items.map((item, idx) => (
                <motion.button
                  key={item.id}
                  type="button"
                  data-mobile-sticker={item.id}
                  aria-label={`Inspect ${item.title}`}
                  initial={{ opacity: 0, x: -8, scale: 0.85 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 360,
                    damping: 26,
                    delay: idx * 0.03,
                  }}
                  onClick={() => {
                    onFoley("paper");
                    onSelectItem(item);
                  }}
                  className="group flex min-w-[68px] max-w-[92px] flex-1 shrink-0 cursor-pointer flex-col items-center text-center focus-visible:outline-none"
                >
                  <StickerThumb item={item} compact />
                  <span className="mt-1 line-clamp-2 text-[11px] font-semibold leading-[1.2] tracking-[-0.01em] text-[var(--ink-primary)] [text-shadow:0_1px_6px_var(--bg-wall)]">
                    {item.title}
                  </span>
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
