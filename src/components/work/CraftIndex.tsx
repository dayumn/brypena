"use client";

import Image from "next/image";
import { useState } from "react";
import { craftIndexItems } from "@/data/craft-index";

export function CraftIndex() {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-4">
        <p className="font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
          More Builds
        </p>
      </div>
      <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
        {craftIndexItems.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id} className="-mx-3 transition-colors">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId((prev) => (prev === item.id ? null : item.id))}
                className="flex w-full cursor-pointer select-none flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-4 text-left transition-colors hover:bg-[var(--ink-primary)]/[0.028] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-brand)]"
              >
                <span className="flex items-center gap-2.5 font-medium text-[var(--ink-primary)]">
                  {item.logoSrc && (
                    <Image
                      src={item.logoSrc}
                      alt=""
                      width={22}
                      height={22}
                      unoptimized
                      className="h-[22px] w-[22px] rounded-md border border-[var(--border-hairline)] bg-[var(--surface-popover)] object-contain p-0.5"
                    />
                  )}
                  {item.title}
                </span>
                <span className="font-mono-archival text-[11px] text-[var(--accent-ink)]">
                  {item.tags.join(" · ")} {isOpen ? "−" : "+"}
                </span>
              </button>
              {isOpen && (
                <div className="flex flex-col gap-2 px-3 pb-4 pl-4 text-sm text-[var(--ink-secondary)]">
                  <p className="font-mono-archival text-[11px] text-[var(--ink-muted)]">
                    {item.role}
                  </p>
                  <p className="max-w-3xl leading-relaxed">{item.summary}</p>
                  {item.link && (
                    <a
                      href={item.link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="w-fit text-xs font-medium text-[var(--accent-ink)] underline underline-offset-4"
                    >
                      {item.link.label}
                    </a>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
