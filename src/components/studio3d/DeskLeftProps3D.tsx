"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { StudioTheme } from "@/components/studio/StudioThemeProvider";
import { useStudioCursor } from "@/components/studio/StudioCursor";
import type { StudioInspectTarget } from "./StudioObjectModal";

function createResumeSheetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 688;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#FBF9F4";
    ctx.fillRect(0, 0, 512, 688);

    ctx.fillStyle = "#171614";
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText("JUSTIN DAYNE BRYANT PEÑA", 38, 62);

    ctx.fillStyle = "#7D3E19";
    ctx.font = '500 13px "IBM Plex Mono", monospace';
    ctx.fillText("ENGINEER · DESIGNER · AI", 38, 88);

    ctx.fillStyle = "rgba(23, 22, 20, 0.16)";
    ctx.fillRect(38, 108, 436, 2);

    const sections = [
      { y: 140, heading: "EXPERIENCE", lines: [164, 182, 204, 222] },
      { y: 268, heading: "LEADERSHIP & FOUNDING", lines: [292, 310, 332, 350] },
      { y: 396, heading: "EDUCATION · UPLB BS CS", lines: [420, 438, 460] },
      { y: 508, heading: "STACK & HONORS", lines: [532, 550, 568, 586, 604] },
    ];

    for (const sec of sections) {
      ctx.fillStyle = "#7D3E19";
      ctx.font = '600 12px "IBM Plex Mono", monospace';
      ctx.fillText(sec.heading, 38, sec.y);

      ctx.fillStyle = "rgba(23, 22, 20, 0.72)";
      sec.lines.forEach((ly, idx) => {
        const w = idx % 2 === 0 ? 410 : 340;
        ctx.fillRect(38, ly, w, 6);
      });
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

const RUBIKS_PALETTE = [
  "#C26D3A",
  "#E6DFD3",
  "#4E6E58",
  "#D99B4E",
  "#385266",
  "#9E4333",
];

function createRubiksCube(): Array<{ pos: [number, number, number]; color: string; rot: [number, number, number] }> {
  const tiles: Array<{ pos: [number, number, number]; color: string; rot: [number, number, number] }> = [];
  const step = 0.0172;
  const half = 0.0272;
  let idx = 0;

  for (let a = -1; a <= 1; a++) {
    for (let b = -1; b <= 1; b++) {
      // Top (+Y)
      tiles.push({
        pos: [a * step, half, b * step],
        rot: [-Math.PI / 2, 0, 0],
        color: RUBIKS_PALETTE[(idx + 0) % RUBIKS_PALETTE.length],
      });
      // Front (+Z)
      tiles.push({
        pos: [a * step, b * step, half],
        rot: [0, 0, 0],
        color: RUBIKS_PALETTE[(idx + 2) % RUBIKS_PALETTE.length],
      });
      // Right (+X)
      tiles.push({
        pos: [half, b * step, a * step],
        rot: [0, Math.PI / 2, 0],
        color: RUBIKS_PALETTE[(idx + 4) % RUBIKS_PALETTE.length],
      });
      idx++;
    }
  }
  return tiles;
}

export function DeskLeftProps3D({
  theme,
  onInspect,
}: {
  theme: StudioTheme;
  onInspect: (target: StudioInspectTarget) => void;
}) {
  const { setCursorLabel } = useStudioCursor();
  const [resumeHovered, setResumeHovered] = useState(false);
  const resumeGroupRef = useRef<THREE.Group>(null);

  const resumeTex = useMemo(() => createResumeSheetTexture(), []);
  const paperclipGeom = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.0, 0.0),
      new THREE.Vector3(0.0, 0.0, 0.026),
      new THREE.Vector3(0.008, 0.0, 0.026),
      new THREE.Vector3(0.008, 0.0, -0.004),
      new THREE.Vector3(0.002, 0.0, -0.004),
      new THREE.Vector3(0.002, 0.0, 0.019),
    ]);
    return new THREE.TubeGeometry(curve, 36, 0.0009, 8, false);
  }, []);
  const rubiksTiles = useMemo(() => createRubiksCube(), []);

  useEffect(() => {
    return () => {
      resumeTex.dispose();
      paperclipGeom.dispose();
    };
  }, [resumeTex, paperclipGeom]);

  useFrame((_, delta) => {
    if (!resumeGroupRef.current) return;
    const targetY = resumeHovered ? 0.008 : 0.0015;
    resumeGroupRef.current.position.y = THREE.MathUtils.lerp(
      resumeGroupRef.current.position.y,
      targetY,
      1 - Math.exp(-10 * delta)
    );
  });

  const isDark = theme === "darkroom";

  return (
    <group>
      {/* 1. Matte Slate-Blue File / Magazine Organizer with 3 Dossier Folders */}
      <group position={[-0.78, 0, -0.22]} rotation={[0, 0.14, 0]}>
        {/* Base & Back & Side Panels */}
        <mesh position={[0, 0.004, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.105, 0.008, 0.2]} />
          <meshStandardMaterial color={isDark ? "#2F4252" : "#4E6A82"} roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.115, -0.096]} castShadow receiveShadow>
          <boxGeometry args={[0.105, 0.22, 0.008]} />
          <meshStandardMaterial color={isDark ? "#2F4252" : "#4E6A82"} roughness={0.65} />
        </mesh>
        <mesh position={[-0.049, 0.095, -0.005]} castShadow receiveShadow>
          <boxGeometry args={[0.007, 0.18, 0.19]} />
          <meshStandardMaterial color={isDark ? "#283947" : "#455E73"} roughness={0.65} />
        </mesh>
        <mesh position={[0.049, 0.095, -0.005]} castShadow receiveShadow>
          <boxGeometry args={[0.007, 0.18, 0.19]} />
          <meshStandardMaterial color={isDark ? "#283947" : "#455E73"} roughness={0.65} />
        </mesh>

        {/* Dossier Folders Standing Inside */}
        {[
          { x: -0.026, h: 0.24, color: "#C26D3A" },
          { x: 0.0, h: 0.255, color: "#FAF5EC" },
          { x: 0.026, h: 0.23, color: "#4E6E58" },
        ].map((folder, i) => (
          <mesh key={i} position={[folder.x, folder.h / 2 + 0.008, -0.012]} castShadow>
            <boxGeometry args={[0.018, folder.h, 0.165]} />
            <meshStandardMaterial color={folder.color} roughness={0.78} />
          </mesh>
        ))}
      </group>

      {/* 2. Printed A4 Resume Stack + Steel Wire Paperclip (Interactive) */}
      <group
        ref={resumeGroupRef}
        position={[-0.56, 0.0015, 0.05]}
        rotation={[0, 0.07, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setResumeHovered(true);
          setCursorLabel("PRINTED RESUME");
        }}
        onPointerOut={() => {
          setResumeHovered(false);
          setCursorLabel(null);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onInspect({ kind: "resume" });
        }}
      >
        {/* Bottom Under-Sheet */}
        <mesh position={[-0.008, 0.0008, 0.006]} rotation={[0, -0.06, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.198, 0.0015, 0.268]} />
          <meshStandardMaterial color="#EFE9DF" roughness={0.88} />
        </mesh>
        {/* Top Printed Resume Sheet */}
        <mesh position={[0, 0.0024, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.198, 0.0018, 0.268]} />
          <meshStandardMaterial color="#FBF9F4" roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.0035, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.196, 0.266]} />
          <meshStandardMaterial map={resumeTex} roughness={0.84} />
        </mesh>
        {/* Bent Steel Paperclip */}
        <mesh geometry={paperclipGeom} position={[-0.078, 0.0045, -0.12]} castShadow>
          <meshStandardMaterial color="#D4CEC4" roughness={0.22} metalness={0.92} />
        </mesh>
      </group>

      {/* 3. Studio-Palette 3x3 Rubik's Cube */}
      <group position={[-0.71, 0.027, 0.13]} rotation={[0, 0.36, 0]}>
        <RoundedBox args={[0.054, 0.054, 0.054]} radius={0.004} smoothness={2} castShadow receiveShadow>
          <meshStandardMaterial color="#1E1C1A" roughness={0.42} />
        </RoundedBox>
        {rubiksTiles.map((tile, idx) => (
          <mesh key={idx} position={tile.pos} rotation={tile.rot}>
            <planeGeometry args={[0.014, 0.014]} />
            <meshStandardMaterial color={tile.color} roughness={0.35} />
          </mesh>
        ))}
      </group>

      {/* 4. Mini Potted Succulent */}
      <group position={[-0.77, 0, 0.01]}>
        <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.032, 0.024, 0.06, 20]} />
          <meshStandardMaterial color="#C86F4B" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.056, 0]}>
          <cylinderGeometry args={[0.029, 0.029, 0.006, 16]} />
          <meshStandardMaterial color="#2D231B" roughness={0.95} />
        </mesh>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const angle = (i / 8) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(angle) * 0.016, 0.068, Math.sin(angle) * 0.016]}
              rotation={[0.45, -angle, 0]}
              scale={[0.85, 0.5, 1.5]}
              castShadow
            >
              <sphereGeometry args={[0.011, 10, 10]} />
              <meshStandardMaterial color="#58805A" roughness={0.62} />
            </mesh>
          );
        })}
      </group>

      {/* 5. Walnut Pen Tray + 2 Drafting Pens */}
      <group position={[-0.47, 0, -0.21]} rotation={[0, -0.08, 0]}>
        <RoundedBox args={[0.17, 0.012, 0.046]} radius={0.004} smoothness={3} position={[0, 0.006, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={isDark ? "#35261B" : "#7D5B3E"} roughness={0.58} />
        </RoundedBox>
        <mesh position={[0, 0.013, -0.008]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.0042, 0.0042, 0.135, 12]} />
          <meshStandardMaterial color="#1D1B19" roughness={0.35} />
        </mesh>
        <mesh position={[0.005, 0.013, 0.009]} rotation={[0, 0.04, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.0038, 0.0038, 0.128, 12]} />
          <meshStandardMaterial color="#C89B5B" roughness={0.28} metalness={0.85} />
        </mesh>
      </group>
    </group>
  );
}
