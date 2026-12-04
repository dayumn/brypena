"use client";

import { type MutableRefObject, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { type ThreeEvent } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { StudioTheme } from "@/components/studio/StudioThemeProvider";
import { useStudioCursor } from "@/components/studio/StudioCursor";
import type { StudioViewId } from "@/lib/studio-camera";
import { publicResume } from "@/data/resume";
import { createBrushedAluminumPBR, disposeTextureSet } from "@/lib/studio-textures";

const SCREEN_W = 2048;
const SCREEN_H = 1240;

type HitRegionId =
  | "open-work"
  | "printed-resume"
  | "look-wall"
  | "copy-email"
  | "resume-pdf"
  | "github"
  | "linkedin"
  | "back-studio";

interface HitRect {
  id: HitRegionId;
  x: number;
  y: number;
  w: number;
  h: number;
}

const STUDIO_HITBOXES: HitRect[] = [];

function paintMonitorScreen(
  canvas: HTMLCanvasElement,
  {
    screenVariant,
    isDark,
  }: {
    screenVariant: "hero" | "beyond";
    isDark: boolean;
  }
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Daylight: Dark CRT screen (#0E0D0C); Lit / Darkroom: Luminous warm-white screen (#F6F3EC)
  ctx.fillStyle = isDark ? "#F6F3EC" : "#0E0D0C";
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // Subtle horizontal scanlines / raster grain
  ctx.fillStyle = isDark ? "rgba(23, 22, 20, 0.025)" : "rgba(255, 255, 255, 0.025)";
  for (let y = 0; y < SCREEN_H; y += 8) {
    ctx.fillRect(0, y, SCREEN_W, 2);
  }

  const monoFont = '"IBM Plex Mono", ui-monospace, monospace';
  const primaryText = isDark ? "#171614" : "#F2ECE2";
  const accentText = isDark ? "#9E5225" : "#E59C68";
  const mutedText = isDark ? "#5E5A54" : "#ABA397";
  const primaryGlow = isDark ? "rgba(255, 255, 255, 0.55)" : "rgba(242, 236, 226, 0.18)";
  const accentGlow = isDark ? "rgba(158, 82, 37, 0.2)" : "rgba(229, 156, 104, 0.35)";

  ctx.textBaseline = "middle";
  ctx.textAlign = "center";

  if (screenVariant === "beyond") {
    ctx.fillStyle = primaryText;
    ctx.font = `500 94px ${monoFont}`;
    ctx.shadowColor = primaryGlow;
    ctx.shadowBlur = 18;
    ctx.fillText("LIFE BEYOND", SCREEN_W / 2, 515);

    ctx.fillStyle = accentText;
    ctx.shadowColor = accentGlow;
    ctx.shadowBlur = 24;
    ctx.fillText("THE SCREEN.", SCREEN_W / 2, 640);
    ctx.shadowBlur = 0;

    ctx.fillStyle = mutedText;
    ctx.font = `400 30px ${monoFont}`;
    ctx.fillText("SCROLL OR CLICK TO RE-ENTER", SCREEN_W / 2, 815);
    return;
  }

  // STUDIO DEFAULT VIEW (Matches PixelToAboutReveal Old-Screen 1:1)
  ctx.fillStyle = primaryText;
  ctx.font = `500 84px ${monoFont}`;
  ctx.shadowColor = primaryGlow;
  ctx.shadowBlur = 18;
  ctx.fillText("GOOD DESIGN SOLVES PROBLEMS.", SCREEN_W / 2, 510);
  ctx.fillText("GREAT DESIGN MOVES HEARTS.", SCREEN_W / 2, 620);

  ctx.fillStyle = accentText;
  ctx.shadowColor = accentGlow;
  ctx.shadowBlur = 24;
  ctx.fillText("I DO BOTH.", SCREEN_W / 2, 730);
  ctx.shadowBlur = 0;
}

function cursorLabelForHit(hit: HitRegionId | null): string {
  switch (hit) {
    case "printed-resume":
      return "PRINTED RESUME";
    case "look-wall":
      return "STUDIO WALL";
    case "copy-email":
      return "COPY EMAIL";
    case "resume-pdf":
      return "DOWNLOAD PDF";
    case "github":
      return "OPEN GITHUB";
    case "linkedin":
      return "OPEN LINKEDIN";
    case "back-studio":
      return "BACK TO STUDIO";
    case "open-work":
    default:
      return "ENTER MONITOR";
  }
}

export function StudioMonitor3D({
  theme,
  activeView,
  screenVariant = "hero",
  allowWheelReenter = false,
  exitProgressRef,
  onEnterWork,
  onSelectView,
}: {
  theme: StudioTheme;
  activeView: StudioViewId;
  screenVariant?: "hero" | "beyond";
  allowWheelReenter?: boolean;
  exitProgressRef?: MutableRefObject<number>;
  onEnterWork: () => void;
  onSelectView: (view: StudioViewId) => void;
}) {
  const isDark = theme === "darkroom";
  const resolvedVariant: "hero" | "beyond" =
    screenVariant === "beyond" || activeView === "story" ? "beyond" : "hero";
  const aluminumTextures = useMemo(() => createBrushedAluminumPBR(), []);
  const { setCursorLabel } = useStudioCursor();

  const [hoveredRegion, setHoveredRegion] = useState<HitRegionId | null>(null);
  const [screenHovered, setScreenHovered] = useState(false);
  const wheelTriggeredRef = useRef(false);

  const screenMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const screenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const screenTextureRef = useRef<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = SCREEN_W;
    canvas.height = SCREEN_H;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.generateMipmaps = false;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.anisotropy = 16;

    screenCanvasRef.current = canvas;
    screenTextureRef.current = texture;

    if (screenMatRef.current) {
      screenMatRef.current.map = texture;
      screenMatRef.current.needsUpdate = true;
    }

    return () => {
      texture.dispose();
      screenTextureRef.current = null;
      screenCanvasRef.current = null;
      disposeTextureSet(aluminumTextures);
    };
  }, [aluminumTextures]);

  useEffect(() => {
    const draw = () => {
      const canvas = screenCanvasRef.current;
      const texture = screenTextureRef.current;
      if (!canvas || !texture) return;
      paintMonitorScreen(canvas, { screenVariant: resolvedVariant, isDark });
      texture.needsUpdate = true;
    };

    draw();
    let cancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) draw();
      });
    }
    return () => {
      cancelled = true;
    };
  }, [isDark, resolvedVariant]);

  useEffect(() => {
    document.body.style.cursor = screenHovered ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [screenHovered]);

  // Allow wheel scrolling directly over the hovered 3D monitor (when zoomed out) to fly back inside
  useEffect(() => {
    if (!screenHovered || !allowWheelReenter) return;
    let cooldownId: number | null = null;
    const onWheel = (e: WheelEvent) => {
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      if (exitProgressRef && exitProgressRef.current < 0.22) return;
      const threshold = exitProgressRef ? e.deltaY > 8 : Math.abs(e.deltaY) > 10;
      if (!threshold) return;

      e.preventDefault();
      e.stopPropagation();

      if (wheelTriggeredRef.current) return;
      wheelTriggeredRef.current = true;
      onEnterWork();
      if (cooldownId !== null) window.clearTimeout(cooldownId);
      cooldownId = window.setTimeout(() => {
        cooldownId = null;
        wheelTriggeredRef.current = false;
      }, 900);
    };

    window.addEventListener("wheel", onWheel, { passive: false, capture: true });
    return () => {
      window.removeEventListener("wheel", onWheel, true);
      if (cooldownId !== null) window.clearTimeout(cooldownId);
    };
  }, [allowWheelReenter, exitProgressRef, onEnterWork, screenHovered]);

  const hitTestUV = useCallback((uv?: THREE.Vector2): HitRegionId | null => {
    if (!uv) return null;
    const cx = uv.x * SCREEN_W;
    const cy = (1 - uv.y) * SCREEN_H;
    for (const box of STUDIO_HITBOXES) {
      if (cx >= box.x && cx <= box.x + box.w && cy >= box.y && cy <= box.y + box.h) {
        return box.id;
      }
    }
    return null;
  }, []);

  const triggerResumeDownload = () => {
    const a = document.createElement("a");
    a.href = publicResume.pdfPath;
    a.download = "";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleScreenClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();

    const hit = hitTestUV(e.uv);
    if (hit === "printed-resume") {
      onSelectView("desk-left");
      return;
    }
    if (hit === "look-wall") {
      onSelectView("wall");
      return;
    }
    if (hit === "back-studio") {
      onSelectView("studio");
      return;
    }
    if (hit === "resume-pdf") {
      triggerResumeDownload();
      return;
    }
    if (hit === "github") {
      window.open(publicResume.links[0]?.href ?? "https://github.com/dayumn", "_blank", "noopener,noreferrer");
      return;
    }
    if (hit === "linkedin") {
      window.open(publicResume.links[1]?.href ?? "https://www.linkedin.com/in/bryant-pena", "_blank", "noopener,noreferrer");
      return;
    }

    onEnterWork();
  };

  return (
    <group position={[0, 0, -0.26]}>
      {/* Machined Brushed-Aluminum Baseplate (rests flush at Y = 0) */}
      <RoundedBox
        args={[0.22, 0.008, 0.17]}
        radius={0.003}
        smoothness={3}
        position={[0, 0.004, 0.01]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#C9C3B8"
          bumpMap={aluminumTextures.bumpMap}
          bumpScale={0.0008}
          roughnessMap={aluminumTextures.roughnessMap}
          roughness={0.28}
          metalness={0.86}
        />
      </RoundedBox>

      {/* Angled Brushed-Aluminum Neck */}
      <mesh position={[0, 0.175, -0.042]} rotation={[0.14, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.056, 0.34, 0.016]} />
        <meshStandardMaterial
          color="#B9B2A7"
          bumpMap={aluminumTextures.bumpMap}
          bumpScale={0.0008}
          roughnessMap={aluminumTextures.roughnessMap}
          roughness={0.3}
          metalness={0.86}
        />
      </mesh>

      {/* Rear Tilt Hinge Barrel */}
      <mesh position={[0, 0.33, -0.022]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.016, 0.016, 0.09, 20]} />
        <meshStandardMaterial color="#8A837A" roughness={0.34} metalness={0.82} />
      </mesh>

      {/* Natural monitor screen spill light (illuminates keyboard & setup when lamp is on + white screen glows) */}
      <pointLight
        position={[0, 0.24, 0.34]}
        color={isDark ? "#FAF4EA" : "#FFFFFF"}
        intensity={isDark ? 1.15 : 0.05}
        distance={1.65}
        decay={1.8}
      />
      {/* Soft architectural rear-wall glow halo behind the display in lit mode */}
      <pointLight
        position={[0, 0.33, -0.1]}
        color="#F5E6D0"
        intensity={isDark ? 0.34 : 0}
        distance={0.95}
        decay={1.8}
      />

      {/* 27" Minimalist Display Head */}
      <group position={[0, 0.33, 0]}>
        {/* Anodized Charcoal Aluminum Chassis & Thin Matte Bezel */}
        <RoundedBox
          args={[0.636, 0.396, 0.022]}
          radius={0.008}
          smoothness={4}
          position={[0, 0, -0.001]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#1F1D1B" roughness={0.36} metalness={0.62} />
        </RoundedBox>

        {/* Brushed Aluminum Rear Mount Spine */}
        <mesh position={[0, 0, -0.014]}>
          <boxGeometry args={[0.14, 0.11, 0.005]} />
          <meshStandardMaterial color="#B5AEA2" roughness={0.32} metalness={0.84} />
        </mesh>

        {/* Retina 2048x1240 Un-blurred Tone-Exact Screen Plane */}
        <mesh
          position={[0, 0, 0.0112]}
          onPointerOver={(e) => {
            e.stopPropagation();
            const hit = hitTestUV(e.uv);
            setScreenHovered(true);
            setHoveredRegion(hit);
            setCursorLabel(cursorLabelForHit(hit));
          }}
          onPointerMove={(e) => {
            e.stopPropagation();
            const hit = hitTestUV(e.uv);
            if (hit !== hoveredRegion) {
              setHoveredRegion(hit);
              setCursorLabel(cursorLabelForHit(hit));
            }
          }}
          onPointerOut={() => {
            setScreenHovered(false);
            setHoveredRegion(null);
            setCursorLabel(null);
          }}
          onClick={handleScreenClick}
        >
          <planeGeometry args={[0.612, 0.371]} />
          <meshBasicMaterial ref={screenMatRef} toneMapped={false} />
        </mesh>

        {/* Subtle Standby Status LED on Bottom-Right Chin */}
        <mesh position={[0.285, -0.189, 0.0114]}>
          <circleGeometry args={[0.0022, 12]} />
          <meshStandardMaterial
            color="#D98852"
            emissive="#D98852"
            emissiveIntensity={isDark ? 1.8 : 0.8}
          />
        </mesh>
      </group>
    </group>
  );
}
