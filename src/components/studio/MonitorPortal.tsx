"use client";
import { useEffect, useRef, useState } from "react";
import { GodRays } from "@paper-design/shaders-react";
import { gsap } from "@/lib/gsap";
import { useStudioTheme } from "./StudioThemeProvider";

export function MonitorPortal({ children }: { children: React.ReactNode }) {
  const { theme } = useStudioTheme();
  const heroRef = useRef<HTMLElement>(null);
  const workPortalRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const [shaderActive, setShaderActive] = useState(true);

  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      ([entry]) => setShaderActive(entry.isIntersecting),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const portal = workPortalRef.current;
      if (!portal || !sheenRef.current) return;

      // Interpolate clip-path via a plain proxy object so GSAP never injects a
      // CSS transform matrix onto the work portal container.
      const proxy = { progress: 0 };
      const applyClip = () => {
        const inv = 1 - proxy.progress;
        if (inv <= 0.001) {
          portal.style.clipPath = "inset(0% 0% 0% 0% round 0px)";
          return;
        }
        const tb = (4 * inv).toFixed(3);
        const lr = (6 * inv).toFixed(3);
        const r = (14 * inv).toFixed(2);
        portal.style.clipPath = `inset(${tb}% ${lr}% ${tb}% ${lr}% round ${r}px)`;
      };
      applyClip();

      gsap.to(proxy, {
        progress: 1,
        ease: "power2.out",
        onUpdate: applyClip,
        scrollTrigger: {
          trigger: "#act-work",
          start: "top 90%",
          end: "top 20%",
          scrub: 0.8,
        },
      });

      gsap.to(sheenRef.current, {
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: "#act-work",
          start: "top 75%",
          end: "top 25%",
          scrub: true,
        },
      });

      return () => {
        portal.style.clipPath = "";
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <>
      <section
        ref={heroRef}
        id="act-studio"
        className="material-wall relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-24"
      >
        {shaderActive && theme === "darkroom" && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-35">
            <GodRays
              style={{ width: "100%", height: "100%" }}
              colorBack="#11100F"
              colorBloom="#FFD699"
              colors={["#D98852", "#FFD699", "#F2ECE2"]}
              intensity={0.45}
              speed={0.4}
            />
          </div>
        )}

        {/* Rear Wall Z-Plane: Tonal Monumental Type */}
        <p
          aria-hidden="true"
          className="pointer-events-none select-none text-center text-[13vw] font-extrabold uppercase leading-[0.86] tracking-[-0.045em] text-[var(--ink-primary)] opacity-[0.06]"
        >
          BRYANT PEÑA
        </p>

        {/* Center Studio Monitor */}
        <div className="relative z-10 -mt-10 w-full max-w-3xl rounded-2xl border border-[var(--border-paper-edge)] bg-[var(--surface-popover)] p-8 shadow-[var(--shadow-lifted)] backdrop-blur-sm sm:p-12">
          <div
            ref={sheenRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl opacity-55"
            style={{
              backgroundImage:
                "linear-gradient(125deg, rgba(255,255,255,0.22) 0%, transparent 45%), repeating-linear-gradient(90deg, rgba(255,0,0,0.015) 0 1px, rgba(0,255,0,0.015) 1px 2px, rgba(0,0,255,0.015) 2px 3px)",
            }}
          />
          <p className="font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
            Los Baños · BS Computer Science &apos;27
          </p>
          <h1
            className="mt-4 font-light tracking-[-0.03em] text-[var(--ink-primary)]"
            style={{ fontSize: "var(--type-display)", lineHeight: 1.08 }}
          >
            Engineer, Designer &amp; AI
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--ink-secondary)]">
            Building software that notices what others walk past—from deployed housing platforms and empirical HCI studies to browser-grounded AI critique tools.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4 text-xs font-medium text-[var(--accent-ink)]">
            <a href="#act-work" className="underline underline-offset-4">
              Enter Monitor ↓
            </a>
            <span className="text-[var(--ink-muted)]">·</span>
            <a href="#act-desk" className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
              Jump to Printed Resume
            </a>
          </div>
        </div>
      </section>

      <section id="act-work" className="relative z-10 min-h-screen bg-[var(--bg-wall)]">
        <div
          ref={workPortalRef}
          data-testid="monitor-work-portal"
          data-render-mode="native-clip-path"
          className="mx-auto w-full px-5 py-20 sm:px-10 lg:px-16"
        >
          {children}
        </div>
      </section>
    </>
  );
}
