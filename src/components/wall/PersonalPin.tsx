import Image from "next/image";
import type { PersonalPinItem } from "@/data/types";

export function PersonalPin({ item }: { item: PersonalPinItem }) {
  if (item.kind === "sticky-note") {
    return (
      <div
        style={{ transform: `rotate(${item.rotationDeg}deg)` }}
        className="material-poetry w-44 p-4"
      >
        <p className="font-mono-archival text-[9px] uppercase tracking-[0.12em] text-[#5E5A54]">
          {item.title}
        </p>
        <p className="font-handwritten mt-2 text-base text-[var(--ink-poetry)]">{item.note}</p>
      </div>
    );
  }

  return (
    <div
      style={{ transform: `rotate(${item.rotationDeg}deg)` }}
      className="material-photo w-44 p-2 pb-4 text-[var(--ink-on-paper)]"
    >
      {item.src ? (
        <Image
          src={item.src}
          alt={item.title}
          width={360}
          height={240}
          unoptimized
          className="h-28 w-full object-cover"
          loading="lazy"
        />
      ) : (
        <div className="flex h-28 items-center justify-center border border-dashed border-[#171614]/25 p-2 text-center font-mono-archival text-[10px] text-[#5E5A54]">
          {item.note}
        </div>
      )}
      <p className="mt-2 text-xs font-medium">{item.title}</p>
    </div>
  );
}
