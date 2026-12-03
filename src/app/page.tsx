"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Lenis from "lenis";
import { RoomNav } from "@/components/studio/RoomNav";
import { PixelHeroReveal } from "@/components/studio/PixelHeroReveal";
import { useStudioTheme } from "@/components/studio/StudioThemeProvider";
import { useStudioAudio } from "@/components/studio/AudioProvider";
import { useStudioCursor } from "@/components/studio/StudioCursor";
import { OrbitalWorkShowcase } from "@/components/work/OrbitalWorkShowcase";
import { CraftIndex } from "@/components/work/CraftIndex";
import { WallStage } from "@/components/wall/WallStage";
import { DeskStage } from "@/components/desk/DeskStage";
import { MonitorFinale } from "@/components/studio/MonitorFinale";
import { publicResume } from "@/data/resume";
import type { StudioViewId } from "@/lib/studio-camera";

const StudioCanvas = dynamic(
  () => import("@/components/studio3d/StudioCanvas").then((m) => m.StudioCanvas),
  {
    ssr: false,
    loading: () => <div className="fixed inset-0 bg-[var(--bg-wall)]" />,
  }
);

const emptySubscribe = () => () => {};

function subscribeViewport(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  const mqDesktop = window.matchMedia("(min-width: 768px)");
  const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  mqDesktop.addEventListener("change", cb);
  mqReduced.addEventListener("change", cb);
  return () => {
    mqDesktop.removeEventListener("change", cb);
    mqReduced.removeEventListener("change", cb);
  };
}

function getUse3DSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  const isDesktop = window.matchMedia("(min-width: 768px)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return isDesktop && !reduced;
}

export default function HomePage() {
  const isMounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const use3D = useSyncExternalStore(subscribeViewport, getUse3DSnapshot, () => false);

  const { theme, toggleTheme } = useStudioTheme();
  const { playFoley } = useStudioAudio();
  const { setCursorLabel } = useStudioCursor();

  const [mode, setMode] = useState<"screen" | "beyond">("screen");
  const [beyondView, setBeyondView] = useState<StudioViewId>("studio");
  const [enteringScreen, setEnteringScreen] = useState(false);
  const [copied, setCopied] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const enterTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (enterTimerRef.current !== null) window.clearTimeout(enterTimerRef.current);
    };
  }, []);

  // Wire smooth Lenis scrolling while inside the Screen portfolio
  useEffect(() => {
    if (!isMounted || mode !== "screen") return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = new Lenis({
      lerp: reduced ? 1 : 0.11,
      smoothWheel: !reduced,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (t: number) => {
      lenis.raf(t);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const hash = window.location.hash;
    if (hash === "#act-work" || hash === "#work-showcase") {
      const target = document.getElementById("work-showcase");
      if (target) target.scrollIntoView({ behavior: "auto" });
    }

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isMounted, mode]);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 0.9 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const enterBeyond = useCallback(
    (initialView: StudioViewId = "studio") => {
      setCursorLabel(null);
      setEnteringScreen(false);
      setBeyondView(initialView);
      setMode("beyond");
      window.scrollTo(0, 0);
    },
    [setCursorLabel]
  );

  const returnToScreen = useCallback(() => {
    setCursorLabel(null);
    if (!use3D) {
      setMode("screen");
      return;
    }
    setEnteringScreen(true);
    if (enterTimerRef.current !== null) window.clearTimeout(enterTimerRef.current);
    enterTimerRef.current = window.setTimeout(() => {
      enterTimerRef.current = null;
      setEnteringScreen(false);
      setMode("screen");
    }, 480);
  }, [setCursorLabel, use3D]);

  useEffect(() => {
    if (mode !== "beyond") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") returnToScreen();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mode, returnToScreen]);

  const handleToggleLamp = useCallback(() => {
    playFoley("lamp");
    toggleTheme();
  }, [playFoley, toggleTheme]);

  const handleCopyEmail = useCallback(async () => {
    await navigator.clipboard?.writeText(publicResume.email).catch(() => undefined);
    setCopied(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      copyTimerRef.current = null;
      setCopied(false);
    }, 1800);
  }, []);

  if (!isMounted) {
    return <div className="min-h-screen w-full bg-[var(--bg-wall)]" />;
  }

  // MODE: LIFE BEYOND THE SCREEN (Real 3D Studio Desk or Mobile Architectural Fallback)
  if (mode === "beyond") {
    if (!use3D) {
      return (
        <main className="min-h-screen bg-[var(--bg-wall)] text-[var(--ink-primary)]">
          <div className="sticky top-0 z-40 flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--surface-popover)] px-5 py-3 backdrop-blur-md">
            <button
              type="button"
              onClick={returnToScreen}
              className="font-mono-archival text-xs text-[var(--accent-ink)]"
            >
              ← Back Into Screen
            </button>
            <button
              type="button"
              onClick={handleToggleLamp}
              className="rounded-full border border-[var(--border-hairline)] px-3 py-1 font-mono-archival text-[10px]"
            >
              {theme === "daylight" ? "Day · L" : "Warm · L"}
            </button>
          </div>
          <WallStage />
          <DeskStage />
          <MonitorFinale onBackToTop={returnToScreen} />
        </main>
      );
    }

    return (
      <main
        className={`relative h-dvh w-screen overflow-hidden transition-opacity duration-300 ${
          enteringScreen ? "opacity-90" : "opacity-100"
        }`}
      >
        <StudioCanvas
          activeView={beyondView}
          enteringScreen={enteringScreen}
          startFromScreen={true}
          onEnterScreen={returnToScreen}
          onSelectView={setBeyondView}
          fallback={
            <div className="p-8">
              <WallStage />
              <DeskStage />
            </div>
          }
        />

        <div className="fixed left-5 top-4 z-40 flex items-center gap-2">
          <button
            type="button"
            onClick={returnToScreen}
            data-cursor="ENTER MONITOR"
            className="rounded-full border border-[var(--border-hairline)] bg-[var(--surface-popover)] px-4 py-1.5 font-mono-archival text-[11px] text-[var(--ink-primary)] shadow-[var(--shadow-resting)] backdrop-blur-md transition hover:border-[var(--accent-brand)]"
          >
            ← Back Into Screen (Esc)
          </button>
        </div>

        <RoomNav
          activeView={beyondView}
          onSelectView={(view) => {
            if (view === "work") {
              returnToScreen();
            } else {
              setBeyondView(view);
            }
          }}
          theme={theme}
          onToggleLamp={handleToggleLamp}
        />
      </main>
    );
  }

  // MODE: INSIDE THE COMPUTER SCREEN (Default Landing Portfolio)
  return (
    <main className="relative min-h-screen w-full overflow-x-clip bg-[var(--bg-wall)] text-[var(--ink-primary)]">
      {/* Minimalist Top Bar Inside the Screen */}
      <header className="fixed left-1/2 top-4 z-40 flex w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 items-center justify-between gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-popover)] px-3 py-1.5 shadow-[var(--shadow-resting)] backdrop-blur-md sm:px-4">
        <button
          type="button"
          onClick={() => {
            if (lenisRef.current) lenisRef.current.scrollTo(0, { duration: 0.8 });
            else window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          data-cursor="TOP"
          className="rounded-full px-2.5 py-1 font-mono-archival text-xs font-medium tracking-[0.08em] text-[var(--ink-primary)]"
        >
          BP
        </button>

        <nav aria-label="Portfolio navigation" className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => scrollToSection("work-showcase")}
            data-cursor="WORK"
            className="rounded-full px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] transition hover:text-[var(--ink-primary)]"
          >
            Work
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("craft-lab")}
            data-cursor="CRAFT"
            className="rounded-full px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] transition hover:text-[var(--ink-primary)]"
          >
            Craft
          </button>
          <Link
            href="/resume"
            data-cursor="RESUME"
            className="rounded-full px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] transition hover:text-[var(--ink-primary)]"
          >
            Resume
          </Link>
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => enterBeyond("studio")}
            data-cursor="STEP OUTSIDE"
            className="rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono-archival text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--accent-ink)] transition hover:opacity-85 sm:text-[11px]"
          >
            Life Beyond the Screen ↗
          </button>
          <button
            type="button"
            onClick={handleToggleLamp}
            data-cursor="LIGHT"
            aria-label={`Toggle studio lighting (${theme === "daylight" ? "switch to darkroom" : "switch to daylight"})`}
            className="hidden rounded-full border border-[var(--border-hairline)] px-2.5 py-1 font-mono-archival text-[10px] text-[var(--ink-secondary)] transition hover:border-[var(--accent-brand)] hover:text-[var(--ink-primary)] sm:inline-block"
          >
            {theme === "daylight" ? "Day · L" : "Warm · L"}
          </button>
        </div>
      </header>

      {/* 1. Digital Panda-Inspired Value Hero + Pixel-Wave Dissolve */}
      <PixelHeroReveal
        onScrollToWork={() => scrollToSection("work-showcase")}
        onEnterBeyond={() => enterBeyond("studio")}
      />

      {/* 2. Carter-Inspired 3-Zone Orbital Work Showcase */}
      <section id="work-showcase" aria-label="Selected Flagship Work">
        <OrbitalWorkShowcase />
      </section>

      {/* 3. Craft & Engineering Index */}
      <section id="craft-lab" className="px-6 py-20 sm:px-12">
        <CraftIndex />
      </section>

      {/* 4. Minimalist Closing Band + Life Beyond the Screen Invitation */}
      <footer className="studio-grid-bg border-t border-[var(--border-hairline)] px-6 py-24 sm:px-12">
        <div className="mx-auto max-w-4xl text-center">
          <p className="font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            Bryant Peña · Los Baños
          </p>
          <h2
            className="mt-4 font-light tracking-[-0.03em] text-[var(--ink-primary)]"
            style={{ fontSize: "clamp(2rem, 4.5vw, 3.6rem)", lineHeight: 1.08 }}
          >
            Let&apos;s build a story, together
          </h2>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs font-medium">
            <button
              type="button"
              onClick={handleCopyEmail}
              data-cursor="COPY EMAIL"
              className="rounded-full bg-[#9E5225] px-5 py-2.5 text-[#FAF8F4] transition hover:opacity-90 [[data-theme='darkroom']_&]:bg-[#D98852] [[data-theme='darkroom']_&]:text-[#171614]"
            >
              {copied ? "Copied jlpena1@up.edu.ph" : "Copy Email"}
            </button>
            <a
              href={publicResume.pdfPath}
              download
              data-cursor="DOWNLOAD PDF"
              className="rounded-full border border-[var(--border-hairline)] bg-[var(--surface-popover)] px-4 py-2.5 text-[var(--ink-primary)] hover:border-[var(--accent-brand)]"
            >
              Resume PDF
            </a>
            {publicResume.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                data-cursor="OPEN LINK"
                className="rounded-full border border-[var(--border-hairline)] bg-[var(--surface-popover)] px-4 py-2.5 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="mt-12 border-t border-[var(--border-hairline)] pt-10">
            <button
              type="button"
              onClick={() => enterBeyond("studio")}
              data-cursor="STEP OUTSIDE"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-paper-edge)] bg-[var(--surface-popover)] px-6 py-3 font-mono-archival text-xs uppercase tracking-[0.1em] text-[var(--ink-primary)] shadow-sm transition hover:border-[var(--accent-brand)] hover:text-[var(--accent-ink)]"
            >
              Step Outside — Life Beyond the Screen ↗
            </button>
          </div>
        </div>
      </footer>
    </main>
  );
}
