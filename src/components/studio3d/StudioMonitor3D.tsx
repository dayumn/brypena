"use client";

import { type MutableRefObject, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { type ThreeEvent, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { StudioTheme } from "@/components/studio/StudioThemeProvider";
import { useStudioCursor } from "@/components/studio/StudioCursor";
import type { StudioViewId } from "@/lib/studio-camera";
import { type GraphicsTier, TIER_BUDGETS } from "@/lib/device-tier";
import { publicResume } from "@/data/resume";
import { createBrushedAluminumPBR, disposeTextureSet } from "@/lib/studio-textures";

const SCREEN_W = 2048;
const SCREEN_H = 1240;

type HitRegionId =
  | "open-work"
  | "open-contact"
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

const FINALE_HITBOXES: HitRect[] = [
  { id: "open-contact", x: 458, y: 746, w: 552, h: 124 },
  { id: "resume-pdf", x: 1038, y: 746, w: 552, h: 124 },
  { id: "copy-email", x: 780, y: 910, w: 488, h: 72 },
];

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function paintMonitorScreen(
  canvas: HTMLCanvasElement,
  {
    screenVariant,
    isDark,
    hoveredRegion,
  }: {
    screenVariant: "hero" | "beyond-intro" | "beyond" | "finale";
    isDark: boolean;
    hoveredRegion: HitRegionId | null;
  }
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.save();
  ctx.scale(canvas.width / SCREEN_W, canvas.height / SCREEN_H);

  // Daylight: Dark CRT screen (#0E0D0C); Darkroom: Night Shift warm amber-parchment (#CFC1A7)
  ctx.fillStyle = isDark ? "#CFC1A7" : "#0E0D0C";
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // Subtle horizontal scanlines / raster grain
  ctx.fillStyle = isDark ? "rgba(29, 25, 21, 0.028)" : "rgba(255, 255, 255, 0.025)";
  for (let y = 0; y < SCREEN_H; y += 8) {
    ctx.fillRect(0, y, SCREEN_W, 2);
  }

  const monoFont = '"IBM Plex Mono", ui-monospace, monospace';
  const sansFont = '"Plus Jakarta Sans", ui-sans-serif, sans-serif';
  const primaryText = isDark ? "#1D1915" : "#F2ECE2";
  const accentText = isDark ? "#93471E" : "#E59C68";
  const mutedText = isDark ? "#5A5043" : "#ABA397";
  const primaryGlow = "transparent";
  const accentGlow = "transparent";

  ctx.textBaseline = "middle";
  ctx.textAlign = "center";

  if (screenVariant === "beyond-intro") {
    ctx.fillStyle = primaryText;
    ctx.font = `600 86px ${monoFont}`;
    ctx.shadowBlur = 0;
    ctx.fillText("LIFE BEYOND", SCREEN_W / 2, 540);

    ctx.fillStyle = accentText;
    ctx.shadowBlur = 0;
    ctx.fillText("THE SCREEN.", SCREEN_W / 2, 650);

    ctx.fillStyle = mutedText;
    ctx.font = `500 28px ${monoFont}`;
    ctx.fillText("KEEP SCROLLING TO EXPLORE THE STUDIO ↓", SCREEN_W / 2, 795);
    ctx.restore();
    return;
  }

  if (screenVariant === "finale" || screenVariant === "beyond") {
    const contactHovered = hoveredRegion === "open-contact";
    const resumeHovered = hoveredRegion === "resume-pdf";
    const emailHovered = hoveredRegion === "copy-email";

    ctx.fillStyle = accentText;
    ctx.font = `500 30px ${monoFont}`;
    ctx.fillText("ONLY A FEW MAKE IT THIS FAR.", SCREEN_W / 2, 330);

    ctx.fillStyle = primaryText;
    ctx.font = `600 88px ${sansFont}`;
    ctx.shadowColor = primaryGlow;
    ctx.shadowBlur = 0;
    ctx.fillText("You stayed for the story.", SCREEN_W / 2, 450);
    ctx.fillText("Let's build yours next.", SCREEN_W / 2, 552);

    ctx.fillStyle = mutedText;
    ctx.font = `400 31px ${sansFont}`;
    ctx.fillText("Product engineering, interfaces, or a quiet coffee—my desk is open.", SCREEN_W / 2, 656);

    // Primary Left Button: Start a conversation
    const btnY = 746;
    const btnW = 532;
    const btnH = 104;
    const contactX = 468;
    drawRoundedRectPath(ctx, contactX, btnY, btnW, btnH, 16);
    ctx.fillStyle = contactHovered
      ? isDark
        ? "#B86432"
        : "#D98852"
      : isDark
        ? "#9E5225"
        : "#C26D3A";
    ctx.fill();

    ctx.fillStyle = "#FAF8F4";
    ctx.font = `500 30px ${monoFont}`;
    ctx.fillText("Start a conversation  ↗", contactX + btnW / 2, btnY + btnH / 2 + 2);

    // Secondary Right Button: Download resume
    const resumeX = 1048;
    drawRoundedRectPath(ctx, resumeX, btnY, btnW, btnH, 16);
    ctx.fillStyle = resumeHovered
      ? isDark
        ? "rgba(23, 22, 20, 0.08)"
        : "rgba(242, 236, 226, 0.1)"
      : "transparent";
    ctx.fill();
    ctx.strokeStyle = resumeHovered
      ? accentText
      : isDark
        ? "rgba(23, 22, 20, 0.28)"
        : "rgba(242, 236, 226, 0.28)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = primaryText;
    ctx.font = `500 30px ${monoFont}`;
    ctx.fillText("Download resume  ↓", resumeX + btnW / 2, btnY + btnH / 2 + 2);

    // Quiet clickable bottom signature
    ctx.fillStyle = emailHovered ? accentText : mutedText;
    ctx.font = `400 26px ${monoFont}`;
    ctx.fillText(publicResume.email, SCREEN_W / 2, 948);
    ctx.restore();
    return;
  }

  // STUDIO DEFAULT VIEW (Razor-sharp text matching PixelToAboutReveal)
  ctx.fillStyle = primaryText;
  ctx.font = `600 86px ${monoFont}`;
  ctx.shadowColor = primaryGlow;
  ctx.shadowBlur = 0;
  ctx.fillText("GOOD DESIGN SOLVES PROBLEMS.", SCREEN_W / 2, 510);
  ctx.fillText("GREAT DESIGN MOVES HEARTS.", SCREEN_W / 2, 620);

  ctx.fillStyle = accentText;
  ctx.shadowColor = accentGlow;
  ctx.shadowBlur = 0;
  ctx.fillText("I DO BOTH.", SCREEN_W / 2, 730);
  ctx.restore();
}

function cursorLabelForHit(hit: HitRegionId | null): string {
  switch (hit) {
    case "open-contact":
      return "SAY HELLO";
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
  tier = "desktop",
  activeView,
  screenVariant = "hero",
  exitProgressRef: _exitProgressRef,
  onEnterWork,
  onOpenContact,
  onSelectView,
}: {
  theme: StudioTheme;
  tier?: GraphicsTier;
  activeView: StudioViewId;
  screenVariant?: "hero" | "beyond-intro" | "beyond" | "finale";
  allowWheelReenter?: boolean;
  exitProgressRef?: MutableRefObject<number>;
  onEnterWork: () => void;
  onOpenContact?: () => void;
  onSelectView: (view: StudioViewId) => void;
}) {
  void _exitProgressRef;
  const isDark = theme === "darkroom";
  const resolvedVariant: "hero" | "beyond-intro" | "beyond" | "finale" =
    screenVariant === "beyond-intro" ||
    screenVariant === "finale" ||
    screenVariant === "beyond"
      ? screenVariant
      : activeView === "story"
        ? "finale"
        : "hero";
  const aluminumTextures = useMemo(() => createBrushedAluminumPBR(), []);
  const { setCursorLabel } = useStudioCursor();

  const [hoveredRegion, setHoveredRegion] = useState<HitRegionId | null>(null);
  const [screenHovered, setScreenHovered] = useState(false);

  const screenMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const screenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const screenTextureRef = useRef<THREE.CanvasTexture | null>(null);

  const budget = TIER_BUDGETS[tier];
  const gl = useThree((s) => s.gl);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = budget.monitorW;
    canvas.height = budget.monitorH;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.anisotropy = Math.min(16, gl.capabilities.getMaxAnisotropy());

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
  }, [aluminumTextures, budget.anisotropy, budget.monitorH, budget.monitorW, gl]);

  useEffect(() => {
    const draw = () => {
      const canvas = screenCanvasRef.current;
      const texture = screenTextureRef.current;
      if (!canvas || !texture) return;
      paintMonitorScreen(canvas, {
        screenVariant: resolvedVariant,
        isDark,
        hoveredRegion,
      });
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
  }, [hoveredRegion, isDark, resolvedVariant]);

  useEffect(() => {
    document.body.style.cursor = screenHovered ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [screenHovered]);

  const hitTestUV = useCallback(
    (uv?: THREE.Vector2): HitRegionId | null => {
      if (!uv) return null;
      if (resolvedVariant !== "finale" && resolvedVariant !== "beyond") return null;
      const cx = uv.x * SCREEN_W;
      const cy = (1 - uv.y) * SCREEN_H;
      for (const box of FINALE_HITBOXES) {
        if (cx >= box.x && cx <= box.x + box.w && cy >= box.y && cy <= box.y + box.h) {
          return box.id;
        }
      }
      return null;
    },
    [resolvedVariant]
  );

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
    if (hit === "open-contact") {
      if (onOpenContact) onOpenContact();
      else onEnterWork();
      return;
    }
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
    if (hit === "copy-email") {
      navigator.clipboard?.writeText(publicResume.email).catch(() => undefined);
      setCursorLabel("COPIED EMAIL");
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

      {/* Natural monitor screen spill light (Night Shift warm amber in dark mode) */}
      <pointLight
        position={[0, 0.24, 0.34]}
        color={isDark ? "#ECCB9E" : "#FFFFFF"}
        intensity={isDark ? 0.78 : 0.05}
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
