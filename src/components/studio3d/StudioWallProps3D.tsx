"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { StudioTheme } from "@/components/studio/StudioThemeProvider";
import { useStudioCursor } from "@/components/studio/StudioCursor";
import { communityClusters } from "@/data/wall";
import type { StudioStoryBeatId } from "@/lib/studio-camera";
import { createCorkPBR, createWoodPBR, disposeTextureSet } from "@/lib/studio-textures";
import type { StudioInspectTarget } from "./StudioObjectModal";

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

function createStudioPrintTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 680;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#FAF7F1";
    ctx.fillRect(0, 0, 512, 680);

    // Bauhaus geometric composition matching Warm Architectural Realism
    ctx.fillStyle = "#EAE2D4";
    ctx.fillRect(46, 52, 420, 576);

    ctx.fillStyle = "#C26D3A";
    ctx.beginPath();
    ctx.arc(256, 260, 118, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#1E1C1A";
    ctx.beginPath();
    ctx.arc(256, 420, 92, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = "#FAF7F1";
    ctx.beginPath();
    ctx.arc(256, 260, 38, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#1E1C1A";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(92, 492);
    ctx.lineTo(420, 492);
    ctx.stroke();

    ctx.fillStyle = "#5E5A54";
    ctx.font = '500 18px "IBM Plex Mono", monospace';
    ctx.textAlign = "center";
    ctx.fillText("DESIGN · FORM · CARE", 256, 545);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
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

function createBadgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 360;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#FAF8F4";
    ctx.fillRect(0, 0, 256, 360);
    ctx.fillStyle = "#1A1816";
    ctx.fillRect(0, 0, 256, 94);
    ctx.fillStyle = "#E59C68";
    ctx.font = '700 44px "Plus Jakarta Sans", sans-serif';
    ctx.fillText("UX+", 24, 64);

    ctx.fillStyle = "#1A1816";
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText("BRYANT PEÑA", 24, 158);
    ctx.fillStyle = "#6B645B";
    ctx.font = '500 16px "IBM Plex Mono", monospace';
    ctx.fillText("2025 · CERTIFIED", 24, 194);
    ctx.fillRect(24, 240, 208, 3);
    ctx.fillText("MANILA", 24, 286);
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
  const shelfWoodTextures = useMemo(() => createWoodPBR(theme), [theme]);
  const studioPrintTex = useMemo(() => createStudioPrintTexture(), []);
  const badgeTex = useMemo(() => createBadgeTexture(), []);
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
    return () => {
      disposeTextureSet(corkTextures);
      disposeTextureSet(shelfWoodTextures);
      studioPrintTex.dispose();
      badgeTex.dispose();
      sketchCurvesTex.dispose();
      sketchGridTex.dispose();
      stickyTex1.dispose();
      stickyTex2.dispose();
      stickyTex3.dispose();
    };
  }, [
    corkTextures,
    shelfWoodTextures,
    studioPrintTex,
    badgeTex,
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
        pos: [-0.21, 0.025, 0.014],
        rotZ: 0.048,
        pin: "#C26D3A",
      },
      {
        id: "yses",
        label: "YSES",
        urls: communityClusters[1]?.photos.map((p) => p.src) ?? [],
        pos: [-0.065, -0.012, 0.015],
        rotZ: -0.035,
        pin: "#4E6E58",
      },
      {
        id: "los-banos",
        label: "LOS BAÑOS",
        urls: communityClusters[2]?.photos.map((p) => p.src) ?? [],
        pos: [0.085, 0.016, 0.014],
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
      {/* RIGHT WALL: Dark-Walnut Framed Corkboard + 3 Photobooth Strips + Sticky Notes */}
      <group position={[0.69, 0.37, -0.452]}>
        {/* Cork Backing Surface */}
        <mesh position={[0, 0, 0.005]} receiveShadow castShadow>
          <boxGeometry args={[0.64, 0.44, 0.01]} />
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
          <boxGeometry args={[0.672, 0.018, 0.02]} />
          <meshStandardMaterial color={frameColor} roughness={0.55} />
        </mesh>
        <mesh position={[0, -0.228, 0.009]} castShadow>
          <boxGeometry args={[0.672, 0.018, 0.02]} />
          <meshStandardMaterial color={frameColor} roughness={0.55} />
        </mesh>
        <mesh position={[-0.328, 0, 0.009]} castShadow>
          <boxGeometry args={[0.018, 0.44, 0.02]} />
          <meshStandardMaterial color={frameColor} roughness={0.55} />
        </mesh>
        <mesh position={[0.328, 0, 0.009]} castShadow>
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
          { tex: stickyTex1, pos: [0.225, 0.125, 0.014] as [number, number, number], rotZ: -0.05, pin: "#C26D3A" },
          { tex: stickyTex2, pos: [0.232, 0.005, 0.014] as [number, number, number], rotZ: 0.06, pin: "#4E6E58" },
          { tex: stickyTex3, pos: [0.218, -0.118, 0.014] as [number, number, number], rotZ: -0.03, pin: "#D98852" },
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
        <group position={[-0.28, -0.155, 0.013]} rotation={[0, 0, 0.04]}>
          <mesh castShadow>
            <planeGeometry args={[0.072, 0.058]} />
            <meshStandardMaterial map={sketchCurvesTex} roughness={0.8} />
          </mesh>
          <PushPin position={[0, 0.022, 0.002]} color="#2E2A26" />
        </group>
        <group position={[0.08, -0.165, 0.013]} rotation={[0, 0, -0.05]}>
          <mesh castShadow>
            <planeGeometry args={[0.068, 0.054]} />
            <meshStandardMaterial map={sketchGridTex} roughness={0.8} />
          </mesh>
          <PushPin position={[0, 0.02, 0.002]} color="#9E5225" />
        </group>
      </group>

      {/* LEFT WALL: Framed Studio Print, Oak Wall Shelf, Trailing Pothos & UX+ Lanyard */}
      {/* Framed Bauhaus Studio Print */}
      <group position={[-0.72, 0.44, -0.452]}>
        <RoundedBox args={[0.27, 0.35, 0.018]} radius={0.003} smoothness={2} castShadow receiveShadow>
          <meshStandardMaterial color="#1E1C1A" roughness={0.48} />
        </RoundedBox>
        <mesh position={[0, 0, 0.01]}>
          <planeGeometry args={[0.244, 0.324]} />
          <meshStandardMaterial map={studioPrintTex} roughness={0.76} />
        </mesh>
      </group>

      {/* Floating Oak Wall Shelf + Pothos Plant + Stoneware Vase */}
      <group position={[-0.71, 0.21, -0.395]}>
        <RoundedBox args={[0.36, 0.018, 0.115]} radius={0.003} smoothness={2} castShadow receiveShadow>
          <meshStandardMaterial
            map={shelfWoodTextures.map}
            bumpMap={shelfWoodTextures.bumpMap}
            bumpScale={0.002}
            roughness={0.65}
          />
        </RoundedBox>

        {/* Potted Trailing Pothos */}
        <group position={[-0.1, 0.009, 0.005]}>
          <mesh position={[0, 0.036, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.036, 0.026, 0.072, 20]} />
            <meshStandardMaterial color="#B56743" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.068, 0]}>
            <cylinderGeometry args={[0.033, 0.033, 0.008, 16]} />
            <meshStandardMaterial color="#2C221A" roughness={0.95} />
          </mesh>
          {/* Rosette Leaves */}
          {[
            [0.015, 0.088, 0.01, 0.4, 0.2, 0.2],
            [-0.022, 0.094, -0.01, -0.3, 1.2, 0.3],
            [0.0, 0.105, -0.02, -0.5, 2.4, -0.2],
            [0.026, 0.082, -0.012, 0.35, -1.1, 0.2],
            [-0.014, 0.086, 0.024, 0.55, 0.5, -0.15],
            [0.008, 0.112, 0.005, 0.15, 0.8, 0.3],
            // Trailing vine leaves over shelf edge
            [0.024, 0.056, 0.044, 1.05, 0.3, 0.2],
            [0.038, 0.022, 0.058, 1.28, 0.1, 0.3],
            [0.045, -0.018, 0.064, 1.42, -0.15, 0.15],
          ].map(([x, y, z, rx, ry, rz], idx) => (
            <mesh key={idx} position={[x, y, z]} rotation={[rx, ry, rz]} scale={[1.2, 0.35, 1.8]} castShadow>
              <sphereGeometry args={[0.014, 10, 10]} />
              <meshStandardMaterial color={idx % 2 === 0 ? "#4D734F" : "#5D875E"} roughness={0.62} />
            </mesh>
          ))}
        </group>

        {/* Matte Cream Stoneware Vase */}
        <group position={[0.1, 0.009, -0.008]}>
          <mesh position={[0, 0.045, 0]} castShadow>
            <cylinderGeometry args={[0.018, 0.026, 0.09, 20]} />
            <meshStandardMaterial color="#E6DFD3" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.094, 0]} castShadow>
            <cylinderGeometry args={[0.012, 0.018, 0.014, 16]} />
            <meshStandardMaterial color="#E6DFD3" roughness={0.78} />
          </mesh>
        </group>
      </group>

      {/* UX+ Conference 2025 Woven Lanyard & Badge on Brass Peg */}
      <group position={[-0.45, 0.51, -0.448]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.0045, 0.0045, 0.018, 12]} />
          <meshStandardMaterial color="#C89B5B" roughness={0.28} metalness={0.84} />
        </mesh>
        <group
          ref={lanyardPivotRef}
          onPointerOver={(e) => {
            e.stopPropagation();
            setLanyardHover(true);
            setCursorLabel("UX+ 2025 · LANYARD");
          }}
          onPointerOut={() => {
            setLanyardHover(false);
            setCursorLabel(null);
          }}
          onClick={(e) => {
            e.stopPropagation();
            onInspect({ kind: "ux-plus" });
          }}
        >
          {/* Left & Right Woven V-Straps */}
          <mesh position={[-0.012, -0.088, 0.004]} rotation={[0, 0, -0.13]} castShadow>
            <boxGeometry args={[0.01, 0.175, 0.002]} />
            <meshStandardMaterial color="#A85732" roughness={0.85} />
          </mesh>
          <mesh position={[0.012, -0.088, 0.004]} rotation={[0, 0, 0.13]} castShadow>
            <boxGeometry args={[0.01, 0.175, 0.002]} />
            <meshStandardMaterial color="#A85732" roughness={0.85} />
          </mesh>
          {/* Brass Clasp */}
          <mesh position={[0, -0.178, 0.005]}>
            <boxGeometry args={[0.012, 0.014, 0.005]} />
            <meshStandardMaterial color="#C89B5B" roughness={0.25} metalness={0.86} />
          </mesh>
          {/* Accredited Credential Card */}
          <group position={[0, -0.228, 0.006]}>
            <RoundedBox args={[0.062, 0.086, 0.003]} radius={0.001} smoothness={2} castShadow>
              <meshStandardMaterial color="#FAF8F4" roughness={0.5} />
            </RoundedBox>
            <mesh position={[0, 0, 0.002]}>
              <planeGeometry args={[0.058, 0.082]} />
              <meshStandardMaterial map={badgeTex} roughness={0.45} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
