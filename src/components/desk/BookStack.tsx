"use client";

import { useState } from "react";
import { deskBooks } from "@/data/books";
import type { DeskBook } from "@/data/types";
import { PubHtml5Modal } from "./PubHtml5Modal";

export function BookStack() {
  const [selectedBook, setSelectedBook] = useState<DeskBook | null>(null);

  return (
    <>
      <div className="space-y-2.5">
        <p className="font-mono-archival text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
          Books &amp; Anthologies
        </p>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {deskBooks.map((book) => (
            <button
              key={book.id}
              type="button"
              onClick={() => setSelectedBook(book)}
              style={{ borderLeftColor: book.spineColor }}
              className="rounded-lg border border-[var(--border-paper-edge)] border-l-8 bg-[var(--surface-photo-matte)] p-3.5 text-left text-[var(--ink-on-paper)] shadow-[var(--shadow-resting)] transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[#7D3E19]"
            >
              <p className="text-sm font-semibold text-[#171614]">{book.title}</p>
              <p className="font-mono-archival mt-0.5 text-[10px] text-[#5E5A54]">
                {book.subtitle}
              </p>
            </button>
          ))}
        </div>
      </div>
      <PubHtml5Modal book={selectedBook} onClose={() => setSelectedBook(null)} />
    </>
  );
}
