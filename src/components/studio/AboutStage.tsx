"use client";

import Image from "next/image";
import { ArrowDown, ArrowUpRight, Check, FileDown, Mail } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { publicResume } from "@/data/resume";
import { useStudioAudio } from "./AudioProvider";

const manilaFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Manila",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

function readManilaTime(): string {
  return `${manilaFormatter.format(new Date())} PHT`;
}

let cachedManilaTime = "--:--:-- PHT";
const clockListeners = new Set<() => void>();
let clockIntervalId: number | null = null;

function subscribeManilaClock(listener: () => void): () => void {
  clockListeners.add(listener);
  if (typeof window !== "undefined") {
    cachedManilaTime = readManilaTime();
    if (clockIntervalId === null) {
      clockIntervalId = window.setInterval(() => {
        cachedManilaTime = readManilaTime();
        clockListeners.forEach((cb) => cb());
      }, 1000);
    }
  }
  return () => {
    clockListeners.delete(listener);
    if (clockListeners.size === 0 && clockIntervalId !== null) {
      window.clearInterval(clockIntervalId);
      clockIntervalId = null;
    }
  };
}

function getManilaClockSnapshot(): string {
  return cachedManilaTime;
}

function getManilaClockServerSnapshot(): string {
  return "--:--:-- PHT";
}

const MATRIX_PALETTE = [
  "bg-[var(--ink-muted)]/15",
  "bg-[var(--ink-muted)]/32",
  "bg-[#D98852]/75",
  "bg-[#C26D3A]",
] as const;

const TELEMETRY_MATRIX = Array.from({ length: 14 * 4 }, (_, idx) => {
  const col = idx % 14;
  const row = Math.floor(idx / 14);
  const weight = (col * 37 + row * 73 + col * row * 19) % 11;
  if (weight >= 9) return MATRIX_PALETTE[3];
  if (weight >= 6) return MATRIX_PALETTE[2];
  if (weight >= 3) return MATRIX_PALETTE[1];
  return MATRIX_PALETTE[0];
});

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65S8.93 17.38 9 18v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export function AboutStage({
  onScrollToWork,
  onEnterBeyond,
}: {
  onScrollToWork: () => void;
  onEnterBeyond: () => void;
}) {
  const { playFoley } = useStudioAudio();
  const [bioOpen, setBioOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [deckActive, setDeckActive] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const localTime = useSyncExternalStore(
    subscribeManilaClock,
    getManilaClockSnapshot,
    getManilaClockServerSnapshot
  );

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyEmail = useCallback(() => {
    playFoley("paper");
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(publicResume.email).catch(() => undefined);
    }
    setCopied(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      setCopied(false);
    }, 2000);
  }, [playFoley]);

  const handleToggleBio = useCallback(() => {
    playFoley("paper");
    setBioOpen((prev) => !prev);
  }, [playFoley]);

  const handleToggleDeck = useCallback(() => {
    playFoley("paper");
    setDeckActive((prev) => !prev);
  }, [playFoley]);

  const githubLink = publicResume.links[0];
  const linkedinLink = publicResume.links[1];

  return (
    <section
      aria-label="About Bryant Peña"
      className="studio-grid-bg relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-[var(--bg-wall)] px-6 pb-20 pt-28 sm:px-12"
    >
      {/* Center Tactile Postcard */}
      <div className="relative z-20 w-full max-w-2xl -rotate-[0.8deg]">
        {/* Metallic SVG Paperclip hooked over top-left edge */}
        <svg
          viewBox="0 0 36 72"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute -top-6 left-7 z-30 h-16 w-8 drop-shadow-[0_3px_4px_rgba(0,0,0,0.22)]"
        >
          <defs>
            <linearGradient id="paperclip-steel" x1="0" y1="0" x2="36" y2="72" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#D7D1C7" />
              <stop offset="48%" stopColor="#8E877D" />
              <stop offset="100%" stopColor="#C8C0B4" />
            </linearGradient>
          </defs>
          <path
            d="M11 50V17.5C11 10.6 16.6 5 23.5 5C30.4 5 33 10.6 33 17.5V54.5C33 62.5 26.5 68 18.5 68C10.5 68 5 62.5 5 54.5V23.5C5 18.8 8.8 15 13.5 15C18.2 15 22 18.8 22 23.5V48"
            stroke="url(#paperclip-steel)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>

        <article className="relative rounded-2xl border border-[var(--border-paper-edge)] bg-[var(--surface-popover)] p-6 shadow-[var(--shadow-lifted)] backdrop-blur-md sm:p-8">
          <div className="grid items-center gap-6 sm:grid-cols-[0.88fr_1.12fr]">
            {/* Left: Perforated Postage Stamp Frame */}
            <div className="relative mx-auto w-full max-w-[260px] sm:max-w-none">
              <div className="relative rounded-sm border-2 border-dashed border-[var(--border-paper-edge)] bg-[var(--surface-photo-matte)] p-2.5 shadow-[var(--shadow-contact)]">
                <div className="relative overflow-hidden rounded-[2px] bg-[#1A1816] px-5 py-6 text-[#F2ECE2]">
                  <div className="flex items-center justify-between font-mono-archival text-[9px] uppercase tracking-[0.16em] text-[#ABA397]">
                    <span>02 · STUDIO</span>
                    <span className="rounded border border-[#D98852]/40 px-1.5 py-0.5 text-[#E59C68]">
                      UPLB · PH
                    </span>
                  </div>

                  <div className="mt-6">
                    <p className="font-mono-archival text-[10px] uppercase tracking-[0.2em] text-[#ABA397]">
                      ENGINEER &amp; DESIGNER
                    </p>
                    <h1 className="mt-1 text-lg font-semibold tracking-[-0.02em] text-[#F2ECE2]">
                      BRYANT PEÑA
                    </h1>
                  </div>

                  <div className="mt-5 border-t border-white/10 pt-4">
                    <Image
                      src="/images/signature-pena.webp"
                      alt="Handwritten signature of Bryant Peña"
                      width={1000}
                      height={364}
                      unoptimized
                      className="h-11 w-auto invert opacity-90"
                    />
                  </div>
                </div>

                {/* Wavy postal cancellation marks */}
                <svg
                  viewBox="0 0 120 48"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-3 bottom-3 h-10 w-24 text-[var(--ink-muted)] opacity-45"
                >
                  <path
                    d="M4 12C16 6 28 18 40 12C52 6 64 18 76 12C88 6 100 18 112 12"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M4 22C16 16 28 28 40 22C52 16 64 28 76 22C88 16 100 28 112 22"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M4 32C16 26 28 38 40 32C52 26 64 38 76 32C88 26 100 38 112 32"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                </svg>
              </div>
            </div>

            {/* Right: Postal Stamps, Socials & Interactive "About me" Toggle */}
            <div className="flex h-full flex-col justify-between gap-5">
              {/* Top-right subtle faded circular postal ink stamps */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono-archival text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                    POSTCARD :: NO. 01
                  </p>
                  <p className="mt-1 text-sm font-medium tracking-[-0.01em] text-[var(--ink-primary)]">
                    {publicResume.headline}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5 opacity-55">
                  <div className="flex h-11 w-11 -rotate-6 flex-col items-center justify-center rounded-full border border-dashed border-[var(--ink-muted)] font-mono-archival text-[7px] uppercase leading-tight tracking-[0.08em] text-[var(--ink-secondary)]">
                    <span>LIPA</span>
                    <span>PH</span>
                  </div>
                  <div className="flex h-12 w-12 rotate-6 flex-col items-center justify-center rounded-full border border-[var(--ink-muted)]/60 font-mono-archival text-[6.5px] uppercase leading-tight tracking-[0.06em] text-[var(--ink-secondary)]">
                    <span>LOS BAÑOS</span>
                    <span>PH</span>
                  </div>
                </div>
              </div>

              {/* Icon buttons row */}
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={githubLink.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open GitHub profile"
                  data-cursor="OPEN LINK"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-wall)]/65 text-[var(--ink-primary)] transition hover:border-[var(--accent-brand)] hover:text-[var(--accent-ink)]"
                >
                  <GitHubIcon className="h-4 w-4" />
                </a>

                <a
                  href={linkedinLink.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open LinkedIn profile"
                  data-cursor="OPEN LINK"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-wall)]/65 text-[var(--ink-primary)] transition hover:border-[var(--accent-brand)] hover:text-[var(--accent-ink)]"
                >
                  <LinkedInIcon className="h-4 w-4" />
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label={`Copy email ${publicResume.email}`}
                  data-cursor="COPY EMAIL"
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-wall)]/65 px-3 font-mono-archival text-[10px] uppercase tracking-[0.1em] text-[var(--ink-primary)] transition hover:border-[var(--accent-brand)] hover:text-[var(--accent-ink)]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[var(--accent-ink)]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Mail className="h-3.5 w-3.5" />
                      <span>Email</span>
                    </>
                  )}
                </button>

                <a
                  href={publicResume.pdfPath}
                  download
                  aria-label="Download Resume PDF"
                  data-cursor="DOWNLOAD PDF"
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-wall)]/65 px-3 font-mono-archival text-[10px] uppercase tracking-[0.1em] text-[var(--ink-primary)] transition hover:border-[var(--accent-brand)] hover:text-[var(--accent-ink)]"
                >
                  <FileDown className="h-3.5 w-3.5" />
                  <span>CV</span>
                </a>
              </div>

              {/* Bottom row inside postcard */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
                <button
                  type="button"
                  onClick={handleToggleBio}
                  aria-expanded={bioOpen}
                  data-cursor="READ BIO"
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition ${
                    bioOpen
                      ? "bg-[var(--accent-brand)] text-[#FAF8F4]"
                      : "border border-[var(--border-paper-edge)] bg-[var(--bg-wall)] text-[var(--ink-primary)] hover:border-[var(--accent-brand)] hover:text-[var(--accent-ink)]"
                  }`}
                >
                  <span>About me</span>
                  <span aria-hidden="true" className="font-mono-archival text-[10px]">
                    {bioOpen ? "−" : "+"}
                  </span>
                </button>

                <span className="font-mono-archival text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  LIPA → LOS BAÑOS
                </span>
              </div>
            </div>
          </div>

          {/* Smoothly expanding editorial bio note */}
          <div
            aria-hidden={!bioOpen}
            className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-[var(--ease-tactile)] ${
              bioOpen ? "mt-6 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0 pointer-events-none"
            }`}
          >
            <div className="overflow-hidden">
              <div className="space-y-3 border-t border-[var(--border-hairline)] pt-5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                <p>
                  Computer Science student at UP Los Baños and DOST-SEI scholar, working at the seam between
                  engineering, product design, and human-centered AI.
                </p>
                <p>
                  Whether sitting three hours beside a ten-year-old testing a screen or inspecting live DOM trees and
                  Web Vitals telemetry, I try to start from what people actually endure before writing a line of code.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2 font-mono-archival text-[11px] uppercase tracking-[0.1em]">
                  <button
                    type="button"
                    tabIndex={bioOpen ? 0 : -1}
                    onClick={onScrollToWork}
                    data-cursor="SELECTED WORK"
                    className="inline-flex items-center gap-1.5 text-[var(--accent-ink)] transition hover:opacity-80"
                  >
                    <span>Explore Selected Work</span>
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    tabIndex={bioOpen ? 0 : -1}
                    onClick={onEnterBeyond}
                    data-cursor="STEP OUTSIDE"
                    className="inline-flex items-center gap-1.5 text-[var(--ink-primary)] transition hover:text-[var(--accent-ink)]"
                  >
                    <span>Step Outside — Life Beyond the Screen</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>

      {/* Bottom-Left Floating Telemetry Card */}
      <aside
        aria-label="Live studio telemetry"
        className="absolute bottom-8 left-8 z-10 hidden w-72 -rotate-[1.8deg] rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-popover)] p-4 font-mono-archival text-[10px] shadow-[var(--shadow-resting)] backdrop-blur-md md:block"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-2 text-[var(--ink-primary)]">
          <span className="tracking-[0.14em]">TELEMETRY :: LIVE</span>
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent-brand)] opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent-brand)]" />
          </span>
        </div>

        <dl className="mt-2.5 space-y-1 text-[var(--ink-secondary)]">
          <div className="flex justify-between gap-2">
            <dt className="text-[var(--ink-muted)]">LOCAL ::</dt>
            <dd className="text-[var(--ink-primary)]">{localTime}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[var(--ink-muted)]">POS ::</dt>
            <dd>N 14°09&apos;54&quot; / E 121°14&apos;30&quot;</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[var(--ink-muted)]">CRAFT ::</dt>
            <dd>SWE · PRODUCT · AI</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[var(--ink-muted)]">HONOR ::</dt>
            <dd>ICHEC 2026 · UXU TOP 5</dd>
          </div>
        </dl>

        <div
          aria-hidden="true"
          className="mt-3 grid gap-1 border-t border-[var(--border-hairline)] pt-2.5"
          style={{ gridTemplateColumns: "repeat(14, minmax(0, 1fr))" }}
        >
          {TELEMETRY_MATRIX.map((shade, idx) => (
            <span key={idx} className={`h-2 w-full rounded-[2px] ${shade}`} />
          ))}
        </div>
      </aside>

      {/* Bottom-Right Floating Studio Deck Card */}
      <aside
        aria-label="Studio sound deck"
        className="absolute bottom-8 right-8 z-10 hidden w-72 rotate-[1.8deg] rounded-xl border border-[var(--border-hairline)] bg-[#191715] p-4 text-[#F2ECE2] shadow-[var(--shadow-lifted)] md:block"
      >
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={handleToggleDeck}
            aria-pressed={deckActive}
            aria-label="Toggle studio deck platter"
            data-cursor={deckActive ? "PAUSE DECK" : "SPIN DECK"}
            className="group relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#0E0D0C] shadow-inner transition hover:border-[#D98852]/70"
          >
            <div
              className={`relative flex h-12 w-12 items-center justify-center rounded-full border border-white/10 ${
                deckActive ? "animate-[spin_6s_linear_infinite]" : ""
              }`}
              style={{
                background:
                  "repeating-radial-gradient(circle at center, #1E1C1A 0px, #1E1C1A 2px, #11100F 3px, #11100F 5px)",
              }}
            >
              <span className="h-4 w-4 rounded-full border border-[#D98852]/50 bg-[#C26D3A]" />
              <span className="absolute h-1.5 w-1.5 rounded-full bg-[#11100F]" />
              <span className="absolute right-1.5 top-1/2 h-1 w-1 -translate-y-1/2 rounded-full bg-[#F2ECE2]/60" />
            </div>
          </button>

          <div className="min-w-0 flex-1 font-mono-archival text-[10px] leading-relaxed">
            <p className="truncate tracking-[0.12em] text-[#E59C68]">STUDIO :: SOUND</p>
            <p className="truncate text-[#F2ECE2]">TAPE :: ACOUSTIC DRAFT</p>
            <p className="truncate text-[#ABA397]">STATUS :: READY</p>
          </div>
        </div>

        <div className="mt-3 border-t border-white/10 pt-2.5">
          <button
            type="button"
            onClick={onEnterBeyond}
            data-cursor="STEP OUTSIDE"
            className="inline-flex w-full items-center justify-between font-mono-archival text-[10px] uppercase tracking-[0.12em] text-[#F2ECE2]/85 transition hover:text-[#E59C68]"
          >
            <span>Life Beyond the Screen ↗</span>
          </button>
        </div>
      </aside>

      {/* Right-Edge Vertical File Tabs */}
      <div className="absolute right-0 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-2 lg:flex">
        <button
          type="button"
          onClick={onScrollToWork}
          data-cursor="WORK"
          className="rounded-l-lg border border-r-0 border-[var(--border-paper-edge)] bg-[var(--surface-popover)] px-2 py-4 font-mono-archival text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)] shadow-[var(--shadow-contact)] backdrop-blur-md transition hover:border-[var(--accent-brand)] hover:text-[var(--ink-primary)]"
          style={{ writingMode: "vertical-rl" }}
        >
          FILE :: WORK
        </button>

        <button
          type="button"
          onClick={onEnterBeyond}
          data-cursor="STEP OUTSIDE"
          className="rounded-l-lg border border-r-0 border-[var(--border-paper-edge)] bg-[var(--surface-popover)] px-2 py-4 font-mono-archival text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)] shadow-[var(--shadow-contact)] backdrop-blur-md transition hover:border-[var(--accent-brand)] hover:text-[var(--ink-primary)]"
          style={{ writingMode: "vertical-rl" }}
        >
          FILE :: BEYOND
        </button>
      </div>
    </section>
  );
}
