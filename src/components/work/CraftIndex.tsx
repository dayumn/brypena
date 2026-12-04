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
            <div
              key={item.id}
              className="-mx-3 rounded-lg px-3 py-4 transition-colors hover:bg-[var(--ink-primary)]/[0.028]"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-2 text-left transition-opacity hover:opacity-80"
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
                <div className="mt-3 flex flex-col gap-2 pl-1 text-sm text-[var(--ink-secondary)]">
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
