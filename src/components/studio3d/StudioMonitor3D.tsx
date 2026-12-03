"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { type ThreeEvent } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { StudioTheme } from "@/components/studio/StudioThemeProvider";
import type { StudioViewId } from "@/lib/studio-camera";
import { publicResume } from "@/data/resume";
import { createBrushedAluminumPBR, disposeTextureSet } from "@/lib/studio-textures";

const SCREEN_W = 1280;
const SCREEN_H = 776;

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

const STUDIO_HITBOXES: HitRect[] = [
  { id: "open-work", x: 92, y: 604, w: 236, h: 66 },
  { id: "printed-resume", x: 356, y: 612, w: 232, h: 52 },
  { id: "look-wall", x: 964, y: 612, w: 224, h: 52 },
];

const STORY_HITBOXES: HitRect[] = [
  { id: "copy-email", x: 256, y: 468, w: 264, h: 64 },
  { id: "resume-pdf", x: 540, y: 468, w: 204, h: 64 },
  { id: "github", x: 764, y: 468, w: 128, h: 64 },
  { id: "linkedin", x: 912, y: 468, w: 132, h: 64 },
  { id: "back-studio", x: 92, y: 626, w: 224, h: 48 },
  { id: "open-work", x: 974, y: 626, w: 214, h: 48 },
];

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const safeR = Math.max(0, Math.min(r, w / 2 - 0.5, h / 2 - 0.5));
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, safeR);
  ctx.closePath();
}

function paintMonitorScreen(
  canvas: HTMLCanvasElement,
  {
    isDark,
    isStory,
    hoveredId,
    copied,
  }: {
    isDark: boolean;
    isStory: boolean;
    hoveredId: HitRegionId | null;
    copied: boolean;
  }
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Screen surface background gradient (warm architectural stone / obsidian)
  const bgGrad = ctx.createLinearGradient(0, 0, SCREEN_W, SCREEN_H);
  if (isDark) {
    bgGrad.addColorStop(0, "#1B1916");
    bgGrad.addColorStop(1, "#12100E");
  } else {
    bgGrad.addColorStop(0, "#FCF9F4");
    bgGrad.addColorStop(1, "#F1EAE0");
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // Subtle top studio ambient glow
  const glow = ctx.createRadialGradient(SCREEN_W * 0.22, 0, 20, SCREEN_W * 0.22, 0, 720);
  glow.addColorStop(0, isDark ? "rgba(217, 136, 82, 0.12)" : "rgba(255, 255, 255, 0.65)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  const inkPrimary = isDark ? "#F2ECE2" : "#171614";
  const inkSecondary = isDark ? "#B7AFA2" : "#4E4942";
  const inkMuted = isDark ? "#8A8277" : "#6D665D";
  const hairline = isDark ? "rgba(242, 236, 226, 0.12)" : "rgba(23, 22, 20, 0.11)";
  const accentFill = isDark ? "#D98852" : "#9E5225";
  const accentText = isDark ? "#171614" : "#FAF8F4";

  const sansFont = '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
  const monoFont = '"IBM Plex Mono", ui-monospace, monospace';

  if (isStory) {
    // Top bar
    ctx.font = `500 20px ${monoFont}`;
    ctx.fillStyle = inkMuted;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText("JLPENA1@UP.EDU.PH", 92, 106);
    ctx.textAlign = "right";
    ctx.fillText("LOS BAÑOS · PH", SCREEN_W - 92, 106);

    // Headline
    ctx.textAlign = "center";
    ctx.fillStyle = inkPrimary;
    ctx.font = `300 72px ${sansFont}`;
    ctx.fillText("Let's build a story, together", SCREEN_W / 2, 344);

    // Primary Copy Email pill
    const copyBox = STORY_HITBOXES[0];
    drawRoundedRect(ctx, copyBox.x, copyBox.y, copyBox.w, copyBox.h, 32);
    ctx.fillStyle = accentFill;
    ctx.globalAlpha = hoveredId === "copy-email" ? 0.88 : 1;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.font = `600 22px ${sansFont}`;
    ctx.fillStyle = accentText;
    ctx.fillText(copied ? "Copied email!" : "Copy Email", copyBox.x + copyBox.w / 2, copyBox.y + copyBox.h / 2 + 1);

    // Secondary Story pills
    const storySecondary: { box: HitRect; label: string }[] = [
      { box: STORY_HITBOXES[1], label: "Resume PDF" },
      { box: STORY_HITBOXES[2], label: "GitHub" },
      { box: STORY_HITBOXES[3], label: "LinkedIn" },
    ];
    for (const item of storySecondary) {
      drawRoundedRect(ctx, item.box.x, item.box.y, item.box.w, item.box.h, 32);
      ctx.strokeStyle = hoveredId === item.box.id ? accentFill : hairline;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = `500 21px ${sansFont}`;
      ctx.fillStyle = inkPrimary;
      ctx.fillText(item.label, item.box.x + item.box.w / 2, item.box.y + item.box.h / 2 + 1);
    }

    // Bottom navigation links
    ctx.strokeStyle = hairline;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(92, 588);
    ctx.lineTo(SCREEN_W - 92, 588);
    ctx.stroke();

    ctx.font = `500 21px ${monoFont}`;
    ctx.textAlign = "left";
    ctx.fillStyle = hoveredId === "back-studio" ? inkPrimary : inkMuted;
    ctx.fillText("← Back to Studio", 92, 650);

    ctx.textAlign = "right";
    ctx.fillStyle = hoveredId === "open-work" ? accentFill : inkMuted;
    ctx.fillText("Reopen Work →", SCREEN_W - 92, 650);
    return;
  }

  // STUDIO DEFAULT VIEW
  // Top archival bar
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.font = `500 20px ${monoFont}`;
  ctx.fillStyle = inkMuted;
  ctx.fillText("LOS BAÑOS · BS COMPUTER SCIENCE '27", 92, 108);

  // Right name + indicator dot
  ctx.textAlign = "right";
  ctx.fillStyle = inkSecondary;
  ctx.fillText("BRYANT PEÑA", SCREEN_W - 92, 108);
  const nameWidth = ctx.measureText("BRYANT PEÑA").width;
  ctx.fillStyle = "#D98852";
  ctx.beginPath();
  ctx.arc(SCREEN_W - 92 - nameWidth - 20, 107, 6, 0, Math.PI * 2);
  ctx.fill();

  // Hero Headline
  ctx.textAlign = "left";
  ctx.fillStyle = inkPrimary;
  ctx.font = `300 92px ${sansFont}`;
  ctx.fillText("Engineer, Designer & AI", 92, 312);

  // Direct human 1-sentence positioning
  ctx.fillStyle = inkSecondary;
  ctx.font = `400 29px ${sansFont}`;
  ctx.fillText("Software, interfaces, and human-centered AI built from", 92, 412);
  ctx.fillText("real constraints.", 92, 454);

  // Bottom divider
  ctx.strokeStyle = hairline;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(92, 568);
  ctx.lineTo(SCREEN_W - 92, 568);
  ctx.stroke();

  // Primary CTA pill: Open Work
  const openWorkBox = STUDIO_HITBOXES[0];
  drawRoundedRect(ctx, openWorkBox.x, openWorkBox.y, openWorkBox.w, openWorkBox.h, 33);
  ctx.fillStyle = accentFill;
  ctx.globalAlpha = hoveredId === "open-work" ? 0.88 : 1;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.textAlign = "center";
  ctx.font = `600 24px ${sansFont}`;
  ctx.fillStyle = accentText;
  ctx.fillText("Open Work ↓", openWorkBox.x + openWorkBox.w / 2, openWorkBox.y + openWorkBox.h / 2 + 1);

  // Secondary link: Printed Resume
  ctx.textAlign = "left";
  ctx.font = `500 24px ${sansFont}`;
  ctx.fillStyle = hoveredId === "printed-resume" ? accentFill : inkPrimary;
  ctx.fillText("Printed Resume", 364, 638);
  ctx.strokeStyle = hoveredId === "printed-resume" ? accentFill : hairline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(364, 657);
  ctx.lineTo(548, 657);
  ctx.stroke();

  // Right link: Look Up at Wall
  ctx.textAlign = "right";
  ctx.font = `500 21px ${monoFont}`;
  ctx.fillStyle = hoveredId === "look-wall" ? inkPrimary : inkMuted;
  ctx.fillText("Look Up at Wall ↑", SCREEN_W - 92, 638);
}

export function StudioMonitor3D({
  theme,
  activeView,
  workPortalOpen,
  onEnterWork,
  onSelectView,
}: {
  theme: StudioTheme;
  activeView: StudioViewId;
  workPortalOpen: boolean;
  onEnterWork: () => void;
  onSelectView: (view: StudioViewId) => void;
}) {
  const isDark = theme === "darkroom";
  const isStory = activeView === "story";
  const aluminumTextures = useMemo(() => createBrushedAluminumPBR(), []);

  const [hoveredRegion, setHoveredRegion] = useState<HitRegionId | null>(null);
  const [screenHovered, setScreenHovered] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const screenMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const screenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const screenTextureRef = useRef<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = SCREEN_W;
    canvas.height = SCREEN_H;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 16;

    screenCanvasRef.current = canvas;
    screenTextureRef.current = texture;

    if (screenMatRef.current) {
      screenMatRef.current.map = texture;
      screenMatRef.current.emissiveMap = texture;
      screenMatRef.current.needsUpdate = true;
    }

    return () => {
      texture.dispose();
      screenTextureRef.current = null;
      screenCanvasRef.current = null;
      disposeTextureSet(aluminumTextures);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, [aluminumTextures]);

  useEffect(() => {
    const draw = () => {
      const canvas = screenCanvasRef.current;
      const texture = screenTextureRef.current;
      if (!canvas || !texture) return;
      paintMonitorScreen(canvas, {
        isDark,
        isStory,
        hoveredId: hoveredRegion,
        copied,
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
  }, [isDark, isStory, hoveredRegion, copied]);

  useEffect(() => {
    if (screenHovered) {
      document.body.style.cursor = "pointer";
    } else {
      document.body.style.cursor = "";
    }
    return () => {
      document.body.style.cursor = "";
    };
  }, [screenHovered]);

  const hitTestUV = useCallback(
    (uv?: THREE.Vector2): HitRegionId | null => {
      if (!uv) return null;
      const cx = uv.x * SCREEN_W;
      const cy = (1 - uv.y) * SCREEN_H;
      const boxes = isStory ? STORY_HITBOXES : STUDIO_HITBOXES;
      for (const box of boxes) {
        if (cx >= box.x && cx <= box.x + box.w && cy >= box.y && cy <= box.y + box.h) {
          return box.id;
        }
      }
      return null;
    },
    [isStory]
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
    if (workPortalOpen) return;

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
    if (hit === "copy-email") {
      void navigator.clipboard?.writeText(publicResume.email).catch(() => undefined);
      setCopied(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        copyTimerRef.current = null;
        setCopied(false);
      }, 1800);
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

      {/* Soft screen bounce light positioned low/forward over keyboard (no center glass glare!) */}
      <pointLight
        position={[0, 0.16, 0.22]}
        color={isDark ? "#F5DEC0" : "#FFFFFF"}
        intensity={isDark ? 0.3 : 0.04}
        distance={0.95}
        decay={2}
      />

      {/* 27" Minimalist Display Head */}
      <group position={[0, 0.33, 0]} rotation={[-0.052, 0, 0]}>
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

        {/* Self-Illuminated 2.6x Supersampled Display Panel */}
        <mesh
          position={[0, 0, 0.0112]}
          onPointerOver={(e) => {
            e.stopPropagation();
            setScreenHovered(true);
            setHoveredRegion(hitTestUV(e.uv));
          }}
          onPointerMove={(e) => {
            e.stopPropagation();
            const hit = hitTestUV(e.uv);
            if (hit !== hoveredRegion) setHoveredRegion(hit);
          }}
          onPointerOut={() => {
            setScreenHovered(false);
            setHoveredRegion(null);
          }}
          onClick={handleScreenClick}
        >
          <planeGeometry args={[0.612, 0.371]} />
          <meshStandardMaterial
            ref={screenMatRef}
            color="#FFFFFF"
            emissive="#FFFFFF"
            emissiveIntensity={isDark ? 0.88 : 0.94}
            roughness={0.62}
            metalness={0.02}
          />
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
