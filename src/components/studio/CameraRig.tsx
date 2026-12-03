"use client";
import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import type { ActId } from "./RoomNav";

export function CameraRig({
  children,
  onActChange,
  onCompactLampChange,
  scrollToRef,
}: {
  children: React.ReactNode;
  onActChange: (id: ActId) => void;
  onCompactLampChange: (compact: boolean) => void;
  scrollToRef: React.MutableRefObject<(id: ActId) => void>;
}) {
  const lenisRef = useRef<Lenis | null>(null);
  const onActChangeRef = useRef(onActChange);
  const onCompactLampChangeRef = useRef(onCompactLampChange);

  useEffect(() => {
    onActChangeRef.current = onActChange;
    onCompactLampChangeRef.current = onCompactLampChange;
  }, [onActChange, onCompactLampChange]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = new Lenis({
      lerp: reduced ? 1 : 0.1,
      smoothWheel: !reduced,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    scrollToRef.current = (id: ActId) => {
      const target = document.getElementById(`act-${id}`);
      if (!target) return;
      if (reduced) {
        target.scrollIntoView();
      } else {
        lenis.scrollTo(target, { duration: 0.85 });
      }
    };

    const actIds: ActId[] = ["studio", "work", "wall", "desk", "story"];
    const triggers = actIds.map((id) =>
      ScrollTrigger.create({
        trigger: `#act-${id}`,
        start: "top 45%",
        end: "bottom 45%",
        onEnter: () => {
          onActChangeRef.current(id);
          onCompactLampChangeRef.current(id === "work");
        },
        onEnterBack: () => {
          onActChangeRef.current(id);
          onCompactLampChangeRef.current(id === "work");
        },
      })
    );

    return () => {
      triggers.forEach((t) => t.kill());
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [scrollToRef]);

  return <div className="relative overflow-x-clip">{children}</div>;
}
