"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

const STUDIO_HITBOXES: HitRect[] = [
  { id: "open-work", x: 148, y: 966, w: 376, h: 104 },
  { id: "printed-resume", x: 568, y: 978, w: 372, h: 82 },
  { id: "look-wall", x: 1542, y: 978, w: 358, h: 82 },
];

const STORY_HITBOXES: HitRect[] = [
  { id: "copy-email", x: 410, y: 748, w: 422, h: 102 },
  { id: "resume-pdf", x: 864, y: 748, w: 326, h: 102 },
  { id: "github", x: 1222, y: 748, w: 204, h: 102 },
  { id: "linkedin", x: 1460, y: 748, w: 212, h: 102 },
  { id: "back-studio", x: 148, y: 1002, w: 358, h: 76 },
  { id: "open-work", x: 1558, y: 1002, w: 342, h: 76 },
];

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const safeR = Math.max(0, Math.min(r, w / 2 - 1, h / 2 - 1));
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

  // Match Studio Room background surface 1:1 for seamless zoom-in handoff
  ctx.fillStyle = isDark ? "#131210" : "#F5F1EA";
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  const glow = ctx.createRadialGradient(SCREEN_W * 0.25, 0, 30, SCREEN_W * 0.25, 0, 1100);
  glow.addColorStop(0, isDark ? "rgba(217, 136, 82, 0.08)" : "rgba(255, 255, 255, 0.52)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  const inkPrimary = isDark ? "#F2ECE2" : "#171614";
  const inkSecondary = isDark ? "#BFB7AA" : "#4A453E";
  const inkMuted = isDark ? "#8D857A" : "#6B645B";
  const hairline = isDark ? "rgba(242, 236, 226, 0.14)" : "rgba(23, 22, 20, 0.12)";
  const accentFill = isDark ? "#D98852" : "#9E5225";
  const accentText = isDark ? "#171614" : "#FAF8F4";

  const sansFont = '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
  const monoFont = '"IBM Plex Mono", ui-monospace, monospace';

  if (isStory) {
    ctx.font = `500 32px ${monoFont}`;
    ctx.fillStyle = inkMuted;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText("JLPENA1@UP.EDU.PH", 148, 170);
    ctx.textAlign = "right";
    ctx.fillText("LOS BAÑOS · PH", SCREEN_W - 148, 170);

    ctx.textAlign = "center";
    ctx.fillStyle = inkPrimary;
    ctx.font = `400 112px ${sansFont}`;
    ctx.fillText("Let's build a story, together", SCREEN_W / 2, 550);

    const copyBox = STORY_HITBOXES[0];
    drawRoundedRect(ctx, copyBox.x, copyBox.y, copyBox.w, copyBox.h, 50);
    ctx.fillStyle = accentFill;
    ctx.globalAlpha = hoveredId === "copy-email" ? 0.88 : 1;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.font = `600 35px ${sansFont}`;
    ctx.fillStyle = accentText;
    ctx.fillText(
      copied ? "Copied email!" : "Copy Email",
      copyBox.x + copyBox.w / 2,
      copyBox.y + copyBox.h / 2 + 1
    );

    const storySecondary: { box: HitRect; label: string }[] = [
      { box: STORY_HITBOXES[1], label: "Resume PDF" },
      { box: STORY_HITBOXES[2], label: "GitHub" },
      { box: STORY_HITBOXES[3], label: "LinkedIn" },
    ];
    for (const item of storySecondary) {
      drawRoundedRect(ctx, item.box.x, item.box.y, item.box.w, item.box.h, 50);
      ctx.strokeStyle = hoveredId === item.box.id ? accentFill : hairline;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.font = `500 34px ${sansFont}`;
      ctx.fillStyle = inkPrimary;
      ctx.fillText(
        item.label,
        item.box.x + item.box.w / 2,
        item.box.y + item.box.h / 2 + 1
      );
    }

    ctx.strokeStyle = hairline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(148, 940);
    ctx.lineTo(SCREEN_W - 148, 940);
    ctx.stroke();

    ctx.font = `500 34px ${monoFont}`;
    ctx.textAlign = "left";
    ctx.fillStyle = hoveredId === "back-studio" ? inkPrimary : inkMuted;
    ctx.fillText("← Back to Studio", 148, 1040);

    ctx.textAlign = "right";
    ctx.fillStyle = hoveredId === "open-work" ? accentFill : inkMuted;
    ctx.fillText("Reopen Work →", SCREEN_W - 148, 1040);
    return;
  }

  // STUDIO DEFAULT VIEW (Crisp 2048px Retina Layout Matching In-Desktop Hero 1:1)
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.font = `500 32px ${monoFont}`;
  ctx.fillStyle = inkMuted;
  ctx.fillText("LOS BAÑOS · BS COMPUTER SCIENCE '27", 148, 174);

  ctx.textAlign = "right";
  ctx.fillStyle = inkSecondary;
  ctx.fillText("BRYANT PEÑA", SCREEN_W - 148, 174);
  const nameWidth = ctx.measureText("BRYANT PEÑA").width;
  ctx.fillStyle = "#D98852";
  ctx.beginPath();
  ctx.arc(SCREEN_W - 148 - nameWidth - 30, 172, 9, 0, Math.PI * 2);
  ctx.fill();

  // Headline (weight 400 for clean high-legibility crispness)
  ctx.textAlign = "left";
  ctx.fillStyle = inkPrimary;
  ctx.font = `400 144px ${sansFont}`;
  ctx.fillText("Engineer, Designer & AI", 148, 496);

  ctx.fillStyle = inkSecondary;
  ctx.font = `400 46px ${sansFont}`;
  ctx.fillText("Software, interfaces, and human-centered AI built from", 148, 658);
  ctx.fillText("real constraints.", 148, 724);

  ctx.strokeStyle = hairline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(148, 908);
  ctx.lineTo(SCREEN_W - 148, 908);
  ctx.stroke();

  const openWorkBox = STUDIO_HITBOXES[0];
  drawRoundedRect(ctx, openWorkBox.x, openWorkBox.y, openWorkBox.w, openWorkBox.h, 51);
  ctx.fillStyle = accentFill;
  ctx.globalAlpha = hoveredId === "open-work" ? 0.88 : 1;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.textAlign = "center";
  ctx.font = `600 38px ${sansFont}`;
  ctx.fillStyle = accentText;
  ctx.fillText(
    "Open Work ↓",
    openWorkBox.x + openWorkBox.w / 2,
    openWorkBox.y + openWorkBox.h / 2 + 2
  );

  ctx.textAlign = "left";
  ctx.font = `500 38px ${sansFont}`;
  ctx.fillStyle = hoveredId === "printed-resume" ? accentFill : inkPrimary;
  ctx.fillText("Printed Resume", 582, 1018);
  ctx.strokeStyle = hoveredId === "printed-resume" ? accentFill : hairline;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(582, 1050);
  ctx.lineTo(876, 1050);
  ctx.stroke();

  ctx.textAlign = "right";
  ctx.font = `500 33px ${monoFont}`;
  ctx.fillStyle = hoveredId === "look-wall" ? inkPrimary : inkMuted;
  ctx.fillText("Look Up at Wall ↑", SCREEN_W - 148, 1018);
}

function cursorLabelForHit(hit: HitRegionId | null, isStory: boolean): string {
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
      return isStory ? "REOPEN WORK" : "ENTER MONITOR";
    default:
      return isStory ? "CONTACT" : "ENTER MONITOR";
  }
}

export function StudioMonitor3D({
  theme,
  activeView,
  onEnterWork,
  onSelectView,
}: {
  theme: StudioTheme;
  activeView: StudioViewId;
  onEnterWork: () => void;
  onSelectView: (view: StudioViewId) => void;
}) {
  const isDark = theme === "darkroom";
  const isStory = activeView === "story";
  const aluminumTextures = useMemo(() => createBrushedAluminumPBR(), []);
  const { setCursorLabel } = useStudioCursor();

  const [hoveredRegion, setHoveredRegion] = useState<HitRegionId | null>(null);
  const [screenHovered, setScreenHovered] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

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
    document.body.style.cursor = screenHovered ? "pointer" : "";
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

      {/* Soft screen bounce light positioned low/forward over keyboard */}
      <pointLight
        position={[0, 0.16, 0.22]}
        color={isDark ? "#F5DEC0" : "#FFFFFF"}
        intensity={isDark ? 0.28 : 0.04}
        distance={0.95}
        decay={2}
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
            setCursorLabel(cursorLabelForHit(hit, isStory));
          }}
          onPointerMove={(e) => {
            e.stopPropagation();
            const hit = hitTestUV(e.uv);
            if (hit !== hoveredRegion) {
              setHoveredRegion(hit);
              setCursorLabel(cursorLabelForHit(hit, isStory));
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
