"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { flagshipProjects } from "@/data/projects";
import type { FlagshipProject } from "@/data/types";
import { publicResume } from "@/data/resume";

type CommandGroup = "Navigate" | "Work" | "Actions";

interface PaletteItem {
  id: string;
  group: CommandGroup;
  label: string;
  meta?: string;
  keywords: string;
  run: () => void;
}

const GROUP_ORDER: CommandGroup[] = ["Navigate", "Work", "Actions"];

function CommandPaletteDialog({
  onClose,
  onScrollToSection,
  onEnterBeyond,
  onToggleLamp,
  onOpenCaseStudy,
}: {
  onClose: () => void;
  onScrollToSection: (sectionId: string) => void;
  onEnterBeyond: () => void;
  onToggleLamp: () => void;
  onOpenCaseStudy?: (slug: FlagshipProject["slug"]) => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const items = useMemo<PaletteItem[]>(() => {
    const pages: PaletteItem[] = [
      {
        id: "section-about",
        group: "Navigate",
        label: "About",
        keywords: "about bio background los banos uplb",
        run: () => {
          onClose();
          onScrollToSection("about-stage");
        },
      },
      {
        id: "section-work",
        group: "Navigate",
        label: "Selected Work",
        keywords: "work projects flagship case studies orbital",
        run: () => {
          onClose();
          onScrollToSection("work-showcase");
        },
      },
      {
        id: "section-contact",
        group: "Navigate",
        label: "Contact",
        keywords: "contact email phone call copy story",
        run: () => {
          onClose();
          onScrollToSection("contact-stage");
        },
      },
      {
        id: "section-craft",
        group: "Navigate",
        label: "More Builds",
        keywords: "craft engineering experiments archive index",
        run: () => {
          onClose();
          onScrollToSection("craft-lab");
        },
      },
      {
        id: "page-resume",
        group: "Navigate",
        label: "Resume",
        meta: "/resume",
        keywords: "resume cv experience education skills honors",
        run: () => {
          onClose();
          router.push("/resume");
        },
      },
      {
        id: "mode-beyond",
        group: "Navigate",
        label: "Life Beyond the Screen",
        keywords: "beyond 3d studio desk wall monitor",
        run: () => {
          onClose();
          onEnterBeyond();
        },
      },
    ];

    const caseStudies: PaletteItem[] = flagshipProjects.map((project) => ({
      id: `work-${project.slug}`,
      group: "Work",
      label: project.title,
      meta: "Reader",
      keywords: `${project.title} ${project.tagline} ${project.status} ${project.methodsOrStack.join(" ")}`,
      run: () => {
        onClose();
        if (onOpenCaseStudy) onOpenCaseStudy(project.slug);
        else router.push(`/work/${project.slug}`);
      },
    }));

    const actions: PaletteItem[] = [
      {
        id: "action-lamp",
        group: "Actions",
        label: "Toggle Daylight / Darkroom",
        meta: "L",
        keywords: "theme lamp daylight darkroom light mode dark mode",
        run: () => {
          onToggleLamp();
          onClose();
        },
      },
      {
        id: "action-email",
        group: "Actions",
        label: `Copy Email (${publicResume.email})`,
        meta: "Copy",
        keywords: `email contact copy ${publicResume.email}`,
        run: () => {
          navigator.clipboard?.writeText(publicResume.email).catch(() => undefined);
          onClose();
        },
      },
      {
        id: "action-phone",
        group: "Actions",
        label: "Copy Phone (0927 279 4988)",
        meta: "Copy",
        keywords: "phone mobile number call sms copy 09272794988",
        run: () => {
          navigator.clipboard?.writeText("09272794988").catch(() => undefined);
          onClose();
        },
      },
      {
        id: "action-pdf",
        group: "Actions",
        label: "Download Resume PDF",
        meta: "PDF",
        keywords: "download resume pdf cv file",
        run: () => {
          const anchor = document.createElement("a");
          anchor.href = publicResume.pdfPath;
          anchor.download = "bryant-pena-resume.pdf";
          document.body.appendChild(anchor);
          anchor.click();
          anchor.remove();
          onClose();
        },
      },
    ];

    return [...pages, ...caseStudies, ...actions];
  }, [onClose, onEnterBeyond, onOpenCaseStudy, onScrollToSection, onToggleLamp, router]);

  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return items;
    return items.filter((item) => {
      const haystack = `${item.label} ${item.meta ?? ""} ${item.keywords} ${item.group}`.toLowerCase();
      return haystack.includes(normalized);
    });
  }, [items, query]);

  const safeActiveIndex =
    filteredItems.length > 0 ? Math.min(activeIndex, filteredItems.length - 1) : -1;

  const groupedItems = useMemo(() => {
    let runningIndex = 0;
    return GROUP_ORDER.map((group) => {
      const groupEntries = filteredItems
        .filter((item) => item.group === group)
        .map((item) => ({
          item,
          flatIndex: runningIndex++,
        }));
      return { group, entries: groupEntries };
    }).filter((section) => section.entries.length > 0);
  }, [filteredItems]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (filteredItems.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        const nextIndex = (safeActiveIndex + 1) % filteredItems.length;
        setActiveIndex(nextIndex);
        itemRefs.current[nextIndex]?.scrollIntoView({ block: "nearest" });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        const nextIndex =
          (safeActiveIndex - 1 + filteredItems.length) % filteredItems.length;
        setActiveIndex(nextIndex);
        itemRefs.current[nextIndex]?.scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter" && safeActiveIndex >= 0) {
        e.preventDefault();
        filteredItems[safeActiveIndex]?.run();
      }
    },
    [filteredItems, onClose, safeActiveIndex]
  );

  return (
    <div
      data-lenis-prevent
      onWheel={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={handleKeyDown}
      className="fixed inset-0 z-[80] flex items-start justify-center bg-[#0E0D0C]/55 px-4 pt-[14vh] backdrop-blur-sm"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="w-full max-w-lg overflow-hidden rounded-xl border border-[var(--border-paper-edge)] bg-[var(--surface-popover)] text-[var(--ink-primary)] shadow-[var(--shadow-lifted)] backdrop-blur-xl"
      >
        {/* Search Input */}
        <div className="flex items-center gap-2.5 border-b border-[var(--border-hairline)] px-4 py-3">
          <svg
            aria-hidden="true"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0 text-[var(--ink-muted)]"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Search anything..."
            aria-label="Search commands, pages, and case studies"
            className="w-full bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-[var(--border-hairline)] px-1.5 py-0.5 font-mono-archival text-[10px] uppercase text-[var(--ink-muted)] transition hover:text-[var(--ink-primary)]"
          >
            esc
          </button>
        </div>

        {/* Filterable Command Groups */}
        <div
          role="listbox"
          aria-label="Available commands"
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          className="max-h-[54vh] overflow-y-auto overscroll-contain p-2"
        >
          {groupedItems.length === 0 ? (
            <div className="px-3 py-8 text-center font-mono-archival text-xs text-[var(--ink-muted)]">
              No matching commands for &ldquo;{query}&rdquo;
            </div>
          ) : (
            groupedItems.map((section) => (
              <div key={section.group} className="mb-2 last:mb-0">
                <div className="px-2.5 pb-1 pt-1.5 font-mono-archival text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                  {section.group}
                </div>
                <div className="flex flex-col gap-0.5">
                  {section.entries.map(({ item, flatIndex }) => {
                    const isActive = flatIndex === safeActiveIndex;
                    return (
                      <button
                        key={item.id}
                        ref={(el) => {
                          itemRefs.current[flatIndex] = el;
                        }}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        onMouseEnter={() => setActiveIndex(flatIndex)}
                        onClick={item.run}
                        className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                          isActive
                            ? "bg-[var(--accent-soft)] text-[var(--ink-primary)]"
                            : "text-[var(--ink-secondary)] hover:bg-[var(--accent-soft)] hover:text-[var(--ink-primary)]"
                        }`}
                      >
                        <span className="truncate font-medium">{item.label}</span>
                        {item.meta && (
                          <span
                            className={`shrink-0 font-mono-archival text-[10px] ${
                              isActive ? "text-[var(--accent-ink)]" : "text-[var(--ink-muted)]"
                            }`}
                          >
                            {item.meta}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Bar */}
        <div className="flex items-center justify-between border-t border-[var(--border-hairline)] px-4 py-2 font-mono-archival text-[10px] text-[var(--ink-muted)]">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span aria-hidden="true">·</span>
            <span>↵ Select</span>
            <span aria-hidden="true">·</span>
            <span>esc Close</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CommandPalette({
  open,
  onClose,
  onScrollToSection,
  onEnterBeyond,
  onToggleLamp,
  onOpenCaseStudy,
}: {
  open: boolean;
  onClose: () => void;
  onScrollToSection: (sectionId: string) => void;
  onEnterBeyond: () => void;
  onToggleLamp: () => void;
  onOpenCaseStudy?: (slug: FlagshipProject["slug"]) => void;
}) {
  if (!open) return null;

  return (
    <CommandPaletteDialog
      onClose={onClose}
      onScrollToSection={onScrollToSection}
      onEnterBeyond={onEnterBeyond}
      onToggleLamp={onToggleLamp}
      onOpenCaseStudy={onOpenCaseStudy}
    />
  );
}
