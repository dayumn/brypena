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

interface PersonalNote {
  id: string;
  tag: string;
  title: string;
  body: string;
  surfaceClass: string;
  openPositionClass: string;
  closedTransformClass: string;
  delayMs: number;
}

const PERSONAL_NOTES: PersonalNote[] = [
  {
    id: "row-is-a-person",
    tag: "NOTE 01",
    title: "A row is a person.",
    body: "Data is only a model of reality. Working across design files and live code taught me how fast a clean mockup still trips someone on their phone.",
    surfaceClass:
      "bg-[#FAF6EE] text-[#1D1B18] border-[#D9CFC0] [[data-theme='darkroom']_&]:bg-[#221F1C] [[data-theme='darkroom']_&]:text-[#F2ECE2] [[data-theme='darkroom']_&]:border-[#3C362E]",
    openPositionClass: "lg:-top-36 lg:left-[18%] lg:-rotate-[4.2deg] lg:w-[258px]",
    closedTransformClass: "lg:translate-x-28 lg:translate-y-24 lg:rotate-0",
    delayMs: 0,
  },
  {
    id: "poetry-lifeline",
    tag: "NOTE 02",
    title: "Poetry as lifeline.",
    body: "Whenever my head gets loud, I grab a pen first. I want anything I make to feel genuine, not just relatable — words and space shape how people see.",
    surfaceClass:
      "bg-[#F6F1E6] text-[#1D1B18] border-[#D6CBB8] [[data-theme='darkroom']_&]:bg-[#1F1C19] [[data-theme='darkroom']_&]:text-[#F2ECE2] [[data-theme='darkroom']_&]:border-[#39332C]",
    openPositionClass: "lg:-top-36 lg:right-[18%] lg:rotate-[3.8deg] lg:w-[258px]",
    closedTransformClass: "lg:-translate-x-28 lg:translate-y-24 lg:rotate-0",
    delayMs: 65,
  },
  {
    id: "responses-matter",
    tag: "NOTE 03",
    title: "Respond, then build.",
    body: "Computer Science at UP Los Baños and DOST-SEI scholar. Most hard things sit outside our control — what matters is how steadily we respond.",
    surfaceClass:
      "bg-[#EFE6D7] text-[#1D1B18] border-[#CFC1AC] [[data-theme='darkroom']_&]:bg-[#26221D] [[data-theme='darkroom']_&]:text-[#F2ECE2] [[data-theme='darkroom']_&]:border-[#423B32]",
    openPositionClass: "lg:-bottom-32 lg:left-[10%] lg:rotate-[2.8deg] lg:w-[262px]",
    closedTransformClass: "lg:translate-x-28 lg:-translate-y-24 lg:rotate-0",
    delayMs: 120,
  },
  {
    id: "rooms-for-craft",
    tag: "NOTE 04",
    title: "Rooms where craft grows.",
    body: "From co-founding UX Los Baños and HR at YSES to reaching 10,000+ kids in outreach — I care about building rooms where people learn openly.",
    surfaceClass:
      "bg-[#FBF8F2] text-[#1D1B18] border-[#DCD2C3] [[data-theme='darkroom']_&]:bg-[#201D1A] [[data-theme='darkroom']_&]:text-[#F2ECE2] [[data-theme='darkroom']_&]:border-[#3A342D]",
    openPositionClass: "lg:-bottom-32 lg:right-[10%] lg:-rotate-[3.2deg] lg:w-[262px]",
    closedTransformClass: "lg:-translate-x-28 lg:-translate-y-24 lg:rotate-0",
    delayMs: 175,
  },
];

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
      className="relative flex min-h-dvh w-full items-center justify-center overflow-x-clip px-6 pb-16 pt-24 sm:px-10"
    >
      <div className="relative z-10 flex w-full max-w-[1180px] flex-col items-center justify-center gap-6 lg:flex-row lg:items-center lg:gap-0">
        {/* Pop-out Tactile Personal Notes (Spring out from behind center postcard on lg+) */}
        {PERSONAL_NOTES.map((note) => (
          <aside
            key={note.id}
            aria-label={note.title}
            aria-hidden={!bioOpen}
            style={{
              transitionTimingFunction: "cubic-bezier(0.22, 1.28, 0.36, 1)",
              transitionDelay: bioOpen ? `${note.delayMs}ms` : "0ms",
            }}
            className={`hidden rounded-xl border p-4 shadow-[var(--shadow-lifted)] transition-[transform,opacity] duration-500 lg:absolute lg:block ${note.surfaceClass} ${note.openPositionClass} ${
              bioOpen
                ? "pointer-events-auto z-[25] opacity-100 scale-100"
                : `pointer-events-none z-[5] opacity-0 scale-[0.76] ${note.closedTransformClass}`
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-archival text-[9px] uppercase tracking-[0.14em] text-[#9E5225] [[data-theme='darkroom']_&]:text-[#E59C68]">
                {note.tag}
              </span>
              <span
                aria-hidden="true"
                className="h-1.5 w-6 rounded-full bg-current/15"
              />
            </div>
            <h3 className="mt-1.5 font-handwritten text-[15px] font-semibold leading-snug">
              {note.title}
            </h3>
            <p className="mt-1.5 text-[11.5px] leading-relaxed opacity-85">
              {note.body}
            </p>
            {note.id === "rooms-for-craft" && (
              <div className="mt-2.5 flex items-center justify-between border-t border-current/15 pt-2 font-mono-archival text-[9.5px] uppercase tracking-[0.1em]">
                <button
                  type="button"
                  tabIndex={bioOpen ? 0 : -1}
                  onClick={onScrollToWork}
                  className="inline-flex items-center gap-1 text-[#9E5225] transition hover:opacity-75 [[data-theme='darkroom']_&]:text-[#E59C68]"
                >
                  <span>Work</span>
                  <ArrowDown className="h-3 w-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  tabIndex={bioOpen ? 0 : -1}
                  onClick={onEnterBeyond}
                  className="inline-flex items-center gap-1 opacity-80 transition hover:opacity-100"
                >
                  <span>Studio</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            )}
          </aside>
        ))}

        {/* Left Raised & Tilted Time & Git Activity Card */}
        <aside
          aria-label="Local time and studio location"
          className={`relative z-10 order-2 hidden w-56 shrink-0 -rotate-[5.5deg] rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-popover)] py-4 pl-4 pr-5 font-mono-archival text-[10px] shadow-[var(--shadow-resting)] backdrop-blur-md transition-[transform,opacity] duration-500 md:block lg:order-1 lg:-mr-2 lg:-translate-y-12 ${
            bioOpen ? "lg:-translate-x-5 lg:opacity-80" : ""
          }`}
        >
          <div className="flex items-center justify-between text-[var(--ink-primary)]">
            <span>{localTime}</span>
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent-brand)] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent-brand)]" />
            </span>
          </div>

          <p className="mt-1 text-[var(--ink-secondary)]">Los Baños, PH</p>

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

        {/* Center Tactile Postcard */}
        <div className="relative z-20 order-1 w-full max-w-xl shrink-0 -rotate-[0.8deg] lg:order-2">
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

          <article className="relative rounded-2xl border border-[var(--border-paper-edge)] bg-[var(--surface-popover)] p-6 shadow-[var(--shadow-lifted)] backdrop-blur-md sm:p-7">
            <div className="grid items-stretch gap-6 sm:grid-cols-[0.88fr_1.12fr]">
              {/* Left: Perforated Postage Stamp Frame with Real Studio Portrait */}
              <div className="relative mx-auto w-full max-w-[260px] sm:max-w-none">
                <div className="relative rounded-sm border-2 border-dashed border-[var(--border-paper-edge)] bg-[var(--surface-photo-matte)] p-2.5 shadow-[var(--shadow-contact)]">
                  <div className="relative h-[268px] w-full overflow-hidden rounded-[2px] bg-[#1A1816] text-[#F2ECE2]">
                    <Image
                      src="/images/bry-portrait.jpg"
                      alt="Portrait of Bryant Peña seated under warm studio lamp light"
                      fill
                      sizes="(max-width: 640px) 260px, 240px"
                      unoptimized
                      loading="eager"
                      className="object-cover object-[56%_32%]"
                    />

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#12100E]/95 via-[#12100E]/45 to-transparent"
                    />

                    <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-2 px-3.5 pb-3 pt-6">
                      <h1 className="text-base font-semibold tracking-[-0.02em] text-[#F2ECE2]">
                        Bryant Peña
                      </h1>
                      <Image
                        src="/images/signature-pena.webp"
                        alt="Handwritten signature of Bryant Peña"
                        width={1000}
                        height={364}
                        unoptimized
                        loading="eager"
                        className="h-7 w-auto shrink-0 invert opacity-90"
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

              {/* Right: Top Stamp + Compressed Bottom Action Cluster */}
              <div className="flex h-full flex-col justify-between gap-4">
                <div className="flex justify-end opacity-55">
                  <div className="flex h-12 w-12 rotate-6 flex-col items-center justify-center rounded-full border border-[var(--ink-muted)]/60 font-mono-archival text-[6.5px] uppercase leading-tight tracking-[0.06em] text-[var(--ink-secondary)]">
                    <span>LOS BAÑOS</span>
                    <span>PH</span>
                  </div>
                </div>

                <div className="mt-auto flex flex-col gap-3">
                  <p className="text-[13.5px] leading-snug text-[var(--ink-primary)]">
                    Software, interfaces, and human-centered AI — built in Los Baños.
                  </p>

                  {/* Compact Icon & Action Row */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <a
                      href={githubLink.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Open GitHub profile"
                      data-cursor="OPEN LINK"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-wall)]/65 text-[var(--ink-primary)] transition hover:border-[var(--accent-brand)] hover:text-[var(--accent-ink)]"
                    >
                      <GitHubIcon className="h-4 w-4" />
                    </a>

                    <a
                      href={linkedinLink.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Open LinkedIn profile"
                      data-cursor="OPEN LINK"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-wall)]/65 text-[var(--ink-primary)] transition hover:border-[var(--accent-brand)] hover:text-[var(--accent-ink)]"
                    >
                      <LinkedInIcon className="h-4 w-4" />
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label={`Copy email ${publicResume.email}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-wall)]/65 px-2.5 font-mono-archival text-[10px] uppercase tracking-[0.1em] text-[var(--ink-primary)] transition hover:border-[var(--accent-brand)] hover:text-[var(--accent-ink)]"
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
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-wall)]/65 px-2.5 font-mono-archival text-[10px] uppercase tracking-[0.1em] text-[var(--ink-primary)] transition hover:border-[var(--accent-brand)] hover:text-[var(--accent-ink)]"
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      <span>CV</span>
                    </a>
                  </div>

                  {/* About me + Pop-Out Trigger */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
                    <button
                      type="button"
                      onClick={handleToggleBio}
                      aria-expanded={bioOpen}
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
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* Responsive Small-Viewport Fallback for Personal Notes (< lg) */}
          {bioOpen && (
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:hidden">
              {PERSONAL_NOTES.map((note, idx) => (
                <aside
                  key={`mobile-${note.id}`}
                  aria-label={note.title}
                  className={`rounded-xl border p-4 shadow-[var(--shadow-resting)] ${note.surfaceClass} ${
                    idx % 2 === 0 ? "-rotate-[1deg]" : "rotate-[1deg]"
                  }`}
                >
                  <span className="font-mono-archival text-[9px] uppercase tracking-[0.14em] text-[#9E5225] [[data-theme='darkroom']_&]:text-[#E59C68]">
                    {note.tag}
                  </span>
                  <h3 className="mt-1 font-handwritten text-sm font-semibold">{note.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed opacity-85">{note.body}</p>
                </aside>
              ))}
            </div>
          )}
        </div>

        {/* Right Raised & Tilted Studio Deck Card */}
        <aside
          aria-label="Studio sound deck"
          className={`relative z-10 order-3 hidden w-60 shrink-0 rotate-[5.2deg] rounded-xl border border-[var(--border-hairline)] bg-[#191715] py-4 pl-5 pr-4 text-[#F2ECE2] shadow-[var(--shadow-lifted)] transition-[transform,opacity] duration-500 md:block lg:order-3 lg:-ml-2 lg:-translate-y-10 ${
            bioOpen ? "lg:translate-x-5 lg:opacity-80" : ""
          }`}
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
              <p className="truncate text-[#F2ECE2]">Studio Tape</p>
              <p className="truncate text-[#ABA397]">{deckActive ? "Playing" : "Paused"}</p>
            </div>
          </div>

          <div className="mt-3 border-t border-white/10 pt-2.5">
            <button
              type="button"
              onClick={onEnterBeyond}
              className="inline-flex w-full items-center justify-between font-mono-archival text-[10px] uppercase tracking-[0.12em] text-[#F2ECE2]/85 transition hover:text-[#E59C68]"
            >
              <span>Life Beyond the Screen ↗</span>
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}
