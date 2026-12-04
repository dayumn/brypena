"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { StudioTheme } from "@/components/studio/StudioThemeProvider";
import { useStudioCursor } from "@/components/studio/StudioCursor";
import { communityClusters } from "@/data/wall";
import type { StudioStoryBeatId } from "@/lib/studio-camera";
import { createCorkPBR, disposeTextureSet } from "@/lib/studio-textures";
import type { StudioInspectTarget } from "./StudioObjectModal";
import { StudioWindow3D } from "./StudioWindow3D";

function paintStickyTexture(
  bg: string,
  textColor: string,
  lines: string[]
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle paper fiber highlight at top crease
    ctx.fillStyle = "rgba(0,0,0,0.04)";
    ctx.fillRect(0, 0, 256, 18);

    ctx.fillStyle = textColor;
    ctx.font = '500 22px "Playwrite DE Grund", "Plus Jakarta Sans", cursive, sans-serif';
    ctx.textBaseline = "top";
    lines.forEach((line, i) => {
      ctx.fillText(line, 22, 46 + i * 38);
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function paintUpIdCard(canvas: HTMLCanvasElement, sealImg?: HTMLImageElement | null, portraitImg?: HTMLImageElement | null) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  // Crisp PVC ID card surface
  ctx.fillStyle = "#FAF8F4";
  ctx.fillRect(0, 0, w, h);

  // Authentic UP Maroon & Forest Green header band
  ctx.fillStyle = "#7B1113";
  ctx.fillRect(0, 0, w, 132);
  ctx.fillStyle = "#014421";
  ctx.fillRect(0, 132, w, 16);

  // UP seal top-left
  if (sealImg && sealImg.complete && sealImg.naturalWidth > 0) {
    ctx.drawImage(sealImg, 22, 22, 86, 86);
  } else {
    ctx.fillStyle = "#E5B94B";
    ctx.beginPath();
    ctx.arc(65, 65, 38, 0, Math.PI * 2);
    ctx.fill();
  }

  // Header Typography
  ctx.fillStyle = "#FAF8F4";
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText("UNIVERSITY OF THE", 122, 34);
  ctx.fillText("PHILIPPINES", 122, 58);
  ctx.fillStyle = "#F5D98B";
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.fillText("LOS BAÑOS", 122, 88);

  // Portrait frame centered
  const pW = 196;
  const pH = 228;
  const pX = (w - pW) / 2;
  const pY = 176;
  ctx.fillStyle = "#E6DFD3";
  ctx.fillRect(pX, pY, pW, pH);

  if (portraitImg && portraitImg.complete && portraitImg.naturalWidth > 0) {
    const scale = Math.max(pW / portraitImg.naturalWidth, pH / portraitImg.naturalHeight);
    const sw = pW / scale;
    const sh = pH / scale;
    const sx = (portraitImg.naturalWidth - sw) / 2;
    const sy = Math.max(0, (portraitImg.naturalHeight - sh) * 0.28);
    ctx.drawImage(portraitImg, sx, sy, sw, sh, pX, pY, pW, pH);
  }

  ctx.strokeStyle = "#7B1113";
  ctx.lineWidth = 4;
  ctx.strokeRect(pX, pY, pW, pH);

  // Student Details (No private student ID numbers exposed)
  ctx.textAlign = "center";
  ctx.fillStyle = "#1A1816";
  ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText("PEÑA, JUSTIN DAYNE", w / 2, 434);
  ctx.fillText("BRYANT L.", w / 2, 466);

  ctx.fillStyle = "#7B1113";
  ctx.font = '600 19px "IBM Plex Mono", monospace';
  ctx.fillText("BS COMPUTER SCIENCE", w / 2, 518);

  ctx.fillStyle = "#014421";
  ctx.font = '600 17px "IBM Plex Mono", monospace';
  ctx.fillText("CAS · UPLB", w / 2, 550);

  // Subtle decorative barcode bars at bottom
  ctx.fillStyle = "#2A2622";
  const barWidths = [4, 2, 6, 3, 2, 5, 4, 2, 3, 6, 2, 4, 3, 5, 2, 4, 6, 2, 3, 4, 2, 5, 3, 2, 4, 5, 2, 3];
  let bx = 78;
  for (const bw of barWidths) {
    ctx.fillRect(bx, 610, bw, 46);
    bx += bw + 4;
  }

  ctx.fillStyle = "#6B645B";
  ctx.font = '500 14px "IBM Plex Mono", monospace';
  ctx.fillText("STUDENT CREDENTIAL", w / 2, 672);
}

function createUpIdTexture(): {
  texture: THREE.CanvasTexture;
  loadAssets: (cancelledRef: { current: boolean }) => void;
} {
  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 560;
  paintUpIdCard(canvas, null, null);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;

  const loadAssets = (cancelledRef: { current: boolean }) => {
    let seal: HTMLImageElement | null = null;
    let portrait: HTMLImageElement | null = null;

    const sealImg = new window.Image();
    sealImg.onload = () => {
      if (cancelledRef.current) return;
      seal = sealImg;
      paintUpIdCard(canvas, seal, portrait);
      texture.needsUpdate = true;
    };
    sealImg.src = "/images/stickers/uplb.png";

    const portImg = new window.Image();
    portImg.onload = () => {
      if (cancelledRef.current) return;
      portrait = portImg;
      paintUpIdCard(canvas, seal, portrait);
      texture.needsUpdate = true;
    };
    portImg.src = "/images/bry-portrait.jpg";
  };

  return { texture, loadAssets };
}

function createMiniSketchTexture(variant: "curves" | "grid"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 200;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#F4EFE6";
    ctx.fillRect(0, 0, 256, 200);
    ctx.strokeStyle = "#2E2A26";
    ctx.lineWidth = 2.5;
    if (variant === "curves") {
      ctx.strokeRect(20, 18, 216, 164);
      ctx.beginPath();
      ctx.arc(105, 102, 42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#9E5225";
      ctx.beginPath();
      ctx.moveTo(64, 150);
      ctx.bezierCurveTo(110, 50, 150, 150, 198, 56);
      ctx.stroke();
    } else {
      for (let x = 32; x <= 224; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 24);
        ctx.lineTo(x, 176);
        ctx.stroke();
      }
      ctx.fillStyle = "#1E1C1A";
      ctx.fillRect(96, 68, 64, 54);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function PushPin({
  position,
  color = "#C26D3A",
}: {
  position: [number, number, number];
  color?: string;
}) {
  return (
    <group position={position} rotation={[Math.PI / 2, 0, 0]}>
      <mesh>
        <cylinderGeometry args={[0.0022, 0.0018, 0.006, 12]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.0038, 0]} castShadow>
        <sphereGeometry args={[0.0046, 14, 14]} />
        <meshStandardMaterial color={color} roughness={0.32} metalness={0.08} />
      </mesh>
    </group>
  );
}

function PhotoboothStripMesh({
  clusterId,
  label,
  photoUrls,
  position,
  rotationZ,
  pinColor,
  isStoryActive = false,
  onInspect,
}: {
  clusterId: string;
  label: string;
  photoUrls: string[];
  position: [number, number, number];
  rotationZ: number;
  pinColor: string;
  isStoryActive?: boolean;
  onInspect: (target: StudioInspectTarget) => void;
}) {
  const { setCursorLabel } = useStudioCursor();
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);

  useEffect(() => {
    const slots = Math.min(4, Math.max(2, photoUrls.length));
    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = slots >= 4 ? 1120 : 960;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;

    const paintStrip = (loadedImgs: Array<HTMLImageElement | null>) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#FAF7F1";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const padX = 28;
      const topY = 34;
      const boxW = canvas.width - padX * 2;
      const boxH = slots >= 4 ? 226 : 248;
      const gap = slots >= 4 ? 18 : 22;

      for (let i = 0; i < slots; i++) {
        const y = topY + i * (boxH + gap);
        ctx.fillStyle = "#24211E";
        ctx.fillRect(padX, y, boxW, boxH);

        const img = loadedImgs[i];
        if (img && img.complete && img.naturalWidth > 0) {
          const scale = Math.max(boxW / img.naturalWidth, boxH / img.naturalHeight);
          const sw = boxW / scale;
          const sh = boxH / scale;
          const sx = (img.naturalWidth - sw) / 2;
          const sy = (img.naturalHeight - sh) / 2;
          ctx.drawImage(img, sx, sy, sw, sh, padX, y, boxW, boxH);
        } else {
          ctx.fillStyle = "#3A3631";
          ctx.fillRect(padX + 8, y + 8, boxW - 16, boxH - 16);
        }
      }

      ctx.fillStyle = "#2E2A26";
      ctx.font = '600 22px "IBM Plex Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText(label, 200, canvas.height - 54);
      texture.needsUpdate = true;
    };

    paintStrip([]);

    if (matRef.current) {
      matRef.current.map = texture;
      matRef.current.needsUpdate = true;
    }

    let cancelled = false;
    const images: Array<HTMLImageElement | null> = new Array(photoUrls.length).fill(null);

    photoUrls.slice(0, 4).forEach((url, idx) => {
      const img = new window.Image();
      img.onload = () => {
        if (cancelled) return;
        images[idx] = img;
        paintStrip(images);
      };
      img.src = url;
    });

    return () => {
      cancelled = true;
      texture.dispose();
    };
  }, [label, photoUrls]);

  const focusRef = useRef(0);
  const shadowMatRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const k = 1 - Math.exp(-7 * delta);
    focusRef.current = THREE.MathUtils.lerp(focusRef.current, isStoryActive ? 1 : 0, k);
    const f = focusRef.current;
    const hoverLift = hovered ? 0.009 : 0;
    g.position.z = THREE.MathUtils.lerp(g.position.z, position[2] + f * 0.026 + hoverLift, 1 - Math.exp(-10 * delta));
    g.rotation.z = rotationZ * (1 - f * 0.85);
    g.scale.setScalar(1 + f * 0.05);
    if (shadowMatRef.current) shadowMatRef.current.opacity = f * 0.38;
  });

  const isFourUp = photoUrls.length >= 4;
  const cardHeight = isFourUp ? 0.315 : 0.285;
  const frontHeight = isFourUp ? 0.312 : 0.282;

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={[0, 0, rotationZ]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        setCursorLabel(`${label} · PHOTOBOOTH`);
      }}
      onPointerOut={() => {
        setHovered(false);
        setCursorLabel(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onInspect({ kind: "cluster", clusterId });
      }}
    >
      {/* Soft contact shadow cast on cork when this card is picked up */}
      <mesh position={[0.006, -0.008, -0.022]}>
        <planeGeometry args={[0.13, cardHeight + 0.012]} />
        <meshBasicMaterial ref={shadowMatRef} color="#000000" transparent opacity={0} depthWrite={false} />
      </mesh>
      {/* Cardstock photobooth frame */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.118, cardHeight, 0.0025]} />
        <meshStandardMaterial color="#FAF7F1" roughness={0.78} />
      </mesh>
      {/* Front photo strip surface */}
      <mesh position={[0, 0, 0.0016]}>
        <planeGeometry args={[0.116, frontHeight]} />
        <meshStandardMaterial ref={matRef} roughness={0.58} metalness={0.02} />
      </mesh>
      <PushPin position={[0, cardHeight / 2 - 0.014, 0.003]} color={pinColor} />
    </group>
  );
}

export function StudioWallProps3D({
  theme,
  activeStoryBeat,
  onInspect,
}: {
  theme: StudioTheme;
  activeStoryBeat?: StudioStoryBeatId | null;
  onInspect: (target: StudioInspectTarget) => void;
}) {
  const { setCursorLabel } = useStudioCursor();
  const [lanyardHover, setLanyardHover] = useState(false);
  const lanyardPivotRef = useRef<THREE.Group>(null);

  const corkTextures = useMemo(() => createCorkPBR(), []);
  const upIdAsset = useMemo(() => createUpIdTexture(), []);
  const upIdTex = upIdAsset.texture;
  const sketchCurvesTex = useMemo(() => createMiniSketchTexture("curves"), []);
  const sketchGridTex = useMemo(() => createMiniSketchTexture("grid"), []);

  const stickyTex1 = useMemo(
    () => paintStickyTexture("#F5E7B8", "#2B2620", ["sit with the", "user first.", "code second."]),
    []
  );
  const stickyTex2 = useMemo(
    () => paintStickyTexture("#D9E4D5", "#1F2A22", ["check WCAG", "24x24px", "hitboxes"]),
    []
  );
  const stickyTex3 = useMemo(
    () => paintStickyTexture("#F2D9C2", "#3A2316", ["alignment +", "UNDERSTAND", "zines"]),
    []
  );

  useEffect(() => {
    const cancelledRef = { current: false };
    upIdAsset.loadAssets(cancelledRef);

    return () => {
      cancelledRef.current = true;
      disposeTextureSet(corkTextures);
      upIdTex.dispose();
      sketchCurvesTex.dispose();
      sketchGridTex.dispose();
      stickyTex1.dispose();
      stickyTex2.dispose();
      stickyTex3.dispose();
    };
  }, [
    corkTextures,
    upIdAsset,
    upIdTex,
    sketchCurvesTex,
    sketchGridTex,
    stickyTex1,
    stickyTex2,
    stickyTex3,
  ]);

  useFrame((state) => {
    if (!lanyardPivotRef.current) return;
    const baseSway = Math.sin(state.clock.elapsedTime * 1.15) * 0.018;
    const hoverTilt = lanyardHover ? 0.06 : 0;
    lanyardPivotRef.current.rotation.z = THREE.MathUtils.lerp(
      lanyardPivotRef.current.rotation.z,
      baseSway + hoverTilt,
      0.08
    );
  });

  const stripConfigs = useMemo(() => {
    const configs: Array<{
      id: string;
      label: string;
      urls: string[];
      pos: [number, number, number];
      rotZ: number;
      pin: string;
    }> = [
      {
        id: "uxlb",
        label: "UXLB",
        urls: communityClusters[0]?.photos.map((p) => p.src) ?? [],
        pos: [-0.195, 0.025, 0.014],
        rotZ: 0.048,
        pin: "#C26D3A",
      },
      {
        id: "yses",
        label: "YSES",
        urls: communityClusters[1]?.photos.map((p) => p.src) ?? [],
        pos: [-0.058, -0.012, 0.015],
        rotZ: -0.035,
        pin: "#4E6E58",
      },
      {
        id: "los-banos",
        label: "LOS BAÑOS",
        urls: communityClusters[2]?.photos.map((p) => p.src) ?? [],
        pos: [0.08, 0.016, 0.014],
        rotZ: 0.028,
        pin: "#8F4A2B",
      },
    ];
    return configs;
  }, []);

  const isDark = theme === "darkroom";
  const frameColor = isDark ? "#2D231C" : "#423328";

  return (
    <group>
      {/* RIGHT WALL: Dark-Walnut Framed Corkboard (shifted right to breathe from monitor) */}
      <group position={[0.785, 0.37, -0.452]}>
        {/* Cork Backing Surface */}
        <mesh position={[0, 0, 0.005]} receiveShadow castShadow>
          <boxGeometry args={[0.6, 0.44, 0.01]} />
          <meshStandardMaterial
            map={corkTextures.map}
            bumpMap={corkTextures.bumpMap}
            bumpScale={0.003}
            roughnessMap={corkTextures.roughnessMap}
            roughness={0.92}
          />
        </mesh>

        {/* Mitered Walnut Frame Perimeter */}
        <mesh position={[0, 0.228, 0.009]} castShadow>
          <boxGeometry args={[0.632, 0.018, 0.02]} />
          <meshStandardMaterial color={frameColor} roughness={0.55} />
        </mesh>
        <mesh position={[0, -0.228, 0.009]} castShadow>
          <boxGeometry args={[0.632, 0.018, 0.02]} />
          <meshStandardMaterial color={frameColor} roughness={0.55} />
        </mesh>
        <mesh position={[-0.308, 0, 0.009]} castShadow>
          <boxGeometry args={[0.018, 0.44, 0.02]} />
          <meshStandardMaterial color={frameColor} roughness={0.55} />
        </mesh>
        <mesh position={[0.308, 0, 0.009]} castShadow>
          <boxGeometry args={[0.018, 0.44, 0.02]} />
          <meshStandardMaterial color={frameColor} roughness={0.55} />
        </mesh>

        {/* 3 Real-Photo Cardboard Photobooth Strips */}
        {stripConfigs.map((strip) => {
          const isStoryActive =
            (activeStoryBeat === "cork-uxlb" && strip.id === "uxlb") ||
            (activeStoryBeat === "cork-yses" && strip.id === "yses") ||
            (activeStoryBeat === "cork-outreach" && strip.id === "los-banos");
          return (
            <PhotoboothStripMesh
              key={strip.id}
              clusterId={strip.id}
              label={strip.label}
              photoUrls={strip.urls}
              position={strip.pos}
              rotationZ={strip.rotZ}
              pinColor={strip.pin}
              isStoryActive={isStoryActive}
              onInspect={onInspect}
            />
          );
        })}

        {/* 3 Handwritten Sticky Notes on Right Side of Corkboard */}
        {[
          { tex: stickyTex1, pos: [0.212, 0.125, 0.014] as [number, number, number], rotZ: -0.05, pin: "#C26D3A" },
          { tex: stickyTex2, pos: [0.218, 0.005, 0.014] as [number, number, number], rotZ: 0.06, pin: "#4E6E58" },
          { tex: stickyTex3, pos: [0.205, -0.118, 0.014] as [number, number, number], rotZ: -0.03, pin: "#D98852" },
        ].map((note, idx) => (
          <group key={idx} position={note.pos} rotation={[-0.04, 0, note.rotZ]}>
            <mesh castShadow>
              <planeGeometry args={[0.095, 0.095]} />
              <meshStandardMaterial map={note.tex} roughness={0.86} side={THREE.DoubleSide} />
            </mesh>
            <PushPin position={[0, 0.038, 0.002]} color={note.pin} />
          </group>
        ))}

        {/* Monochrome Studio Line-Art Prints Tucked Left/Lower Edge */}
        <group position={[-0.258, -0.155, 0.013]} rotation={[0, 0, 0.04]}>
          <mesh castShadow>
            <planeGeometry args={[0.072, 0.058]} />
            <meshStandardMaterial map={sketchCurvesTex} roughness={0.8} />
          </mesh>
          <PushPin position={[0, 0.022, 0.002]} color="#2E2A26" />
        </group>
        <group position={[0.075, -0.165, 0.013]} rotation={[0, 0, -0.05]}>
          <mesh castShadow>
            <planeGeometry args={[0.068, 0.054]} />
            <meshStandardMaterial map={sketchGridTex} roughness={0.8} />
          </mesh>
          <PushPin position={[0, 0.02, 0.002]} color="#9E5225" />
        </group>
      </group>

      {/* LEFT WALL: Window Overlooking Philippine Terrain + Seasonal Anik-Anik */}
      <StudioWindow3D theme={theme} />

      {/* University of the Philippines Los Baños Woven Lanyard & Student ID on Brass Peg */}
      <group position={[-0.44, 0.5, -0.448]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.0045, 0.0045, 0.018, 12]} />
          <meshStandardMaterial color="#C89B5B" roughness={0.28} metalness={0.84} />
        </mesh>
        <group
          ref={lanyardPivotRef}
          onPointerOver={(e) => {
            e.stopPropagation();
            setLanyardHover(true);
            setCursorLabel("UP LOS BAÑOS · STUDENT ID");
          }}
          onPointerOut={() => {
            setLanyardHover(false);
            setCursorLabel(null);
          }}
          onClick={(e) => {
            e.stopPropagation();
            onInspect({ kind: "up-id" });
          }}
        >
          {/* UP Maroon & Forest Green V-Straps */}
          <mesh position={[-0.012, -0.088, 0.004]} rotation={[0, 0, -0.13]} castShadow>
            <boxGeometry args={[0.01, 0.175, 0.002]} />
            <meshStandardMaterial color="#7B1113" roughness={0.84} />
          </mesh>
          <mesh position={[0.012, -0.088, 0.004]} rotation={[0, 0, 0.13]} castShadow>
            <boxGeometry args={[0.01, 0.175, 0.002]} />
            <meshStandardMaterial color="#014421" roughness={0.84} />
          </mesh>
          {/* Brass Clasp */}
          <mesh position={[0, -0.178, 0.005]}>
            <boxGeometry args={[0.012, 0.014, 0.005]} />
            <meshStandardMaterial color="#C89B5B" roughness={0.25} metalness={0.86} />
          </mesh>
          {/* UP Los Baños Student PVC Card */}
          <group position={[0, -0.228, 0.006]}>
            <RoundedBox args={[0.064, 0.089, 0.003]} radius={0.0015} smoothness={2} castShadow>
              <meshStandardMaterial color="#FAF8F4" roughness={0.48} />
            </RoundedBox>
            <mesh position={[0, 0, 0.002]}>
              <planeGeometry args={[0.06, 0.085]} />
              <meshStandardMaterial map={upIdTex} roughness={0.44} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
