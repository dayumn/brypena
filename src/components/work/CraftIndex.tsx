"use client";

import { useState } from "react";
import { craftIndexItems } from "@/data/craft-index";

export function CraftIndex() {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="mx-auto mt-16 max-w-5xl">
      <p className="font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
        Engineering &amp; Craft Index
      </p>
      <div className="mt-4 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
        {craftIndexItems.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id} className="py-3.5">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex w-full flex-wrap items-center justify-between gap-2 text-left"
              >
                <div>
                  <span className="font-medium text-[var(--ink-primary)]">{item.title}</span>
                  <span className="ml-3 font-mono-archival text-xs text-[var(--ink-secondary)]">
                    {item.role}
                  </span>
                </div>
                <span className="font-mono-archival text-[11px] text-[var(--accent-ink)]">
                  {item.tags.join(" · ")} {isOpen ? "−" : "+"}
                </span>
              </button>
              {isOpen && (
                <div className="mt-3 flex flex-col gap-3 pl-1 text-sm text-[var(--ink-secondary)]">
                  <p>{item.summary}</p>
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
