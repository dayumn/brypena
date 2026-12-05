"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { StudioTheme } from "@/components/studio/StudioThemeProvider";
import { getActiveStudioSeason } from "@/lib/studio-season";
import { createWoodPBR, disposeTextureSet } from "@/lib/studio-textures";

const FAIRY_BULB_OFFSETS: Array<[number, number, number]> = [
  [-0.17, 0.165, 0.012],
  [-0.128, 0.142, 0.014],
  [-0.085, 0.132, 0.015],
  [-0.042, 0.145, 0.014],
  [0.0, 0.162, 0.012],
  [0.044, 0.142, 0.014],
  [0.088, 0.132, 0.015],
  [0.13, 0.144, 0.014],
  [0.17, 0.164, 0.012],
];

function paintPhilippineTerrainTexture(isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 896;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const w = canvas.width;
    const h = canvas.height;

    if (isDark) {
      // Deep twilight indigo sky over Laguna de Bay / Mt. Makiling silhouette
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
      sky.addColorStop(0, "#0F1629");
      sky.addColorStop(0.48, "#1A2540");
      sky.addColorStop(0.84, "#2B2D47");
      sky.addColorStop(1, "#44364A");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Soft warm horizon glow
      const horizonGlow = ctx.createRadialGradient(w * 0.35, h * 0.64, 18, w * 0.35, h * 0.64, w * 0.55);
      horizonGlow.addColorStop(0, "rgba(229, 156, 104, 0.22)");
      horizonGlow.addColorStop(1, "rgba(229, 156, 104, 0)");
      ctx.fillStyle = horizonGlow;
      ctx.fillRect(0, 0, w, h);

      // Stars
      for (let i = 0; i < 48; i++) {
        const sx = ((i * 197 + 43) % (w - 40)) + 20;
        const sy = ((i * 113 + 29) % Math.floor(h * 0.45)) + 18;
        const r = i % 5 === 0 ? 2.1 : 1.25;
        ctx.fillStyle = `rgba(255, 246, 224, ${0.35 + (i % 4) * 0.15})`;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crescent moon (upper left)
      ctx.save();
      ctx.fillStyle = "#FDF0D2";
      ctx.shadowColor = "rgba(253, 240, 210, 0.45)";
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(215, 165, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#162038";
      ctx.beginPath();
      ctx.arc(228, 156, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      // Warm Philippine morning / late-afternoon golden sky
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
      sky.addColorStop(0, "#7FAEC7");
      sky.addColorStop(0.45, "#B7D1DB");
      sky.addColorStop(0.8, "#E7DEC8");
      sky.addColorStop(1, "#F3D3AC");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Sunlit sky halo (top-left warm light matching studio key light)
      const sunHalo = ctx.createRadialGradient(w * 0.24, h * 0.22, 16, w * 0.24, h * 0.22, w * 0.56);
      sunHalo.addColorStop(0, "rgba(255, 248, 226, 0.72)");
      sunHalo.addColorStop(0.45, "rgba(255, 240, 206, 0.25)");
      sunHalo.addColorStop(1, "rgba(255, 240, 206, 0)");
      ctx.fillStyle = sunHalo;
      ctx.fillRect(0, 0, w, h);

      // Soft cumulus clouds
      const drawCloud = (cx: number, cy: number, scale: number, alpha: number) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(scale, scale);
        ctx.fillStyle = `rgba(255, 251, 244, ${alpha})`;
        const puffs = [
          [0, 0, 56],
          [-52, 14, 42],
          [56, 16, 40],
          [-22, -18, 44],
          [26, -12, 46],
        ];
        ctx.beginPath();
        for (const [px, py, pr] of puffs) {
          ctx.moveTo(px + pr, py);
          ctx.arc(px, py, pr, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.restore();
      };
      drawCloud(280, 210, 1.15, 0.65);
      drawCloud(720, 150, 0.92, 0.58);
      drawCloud(560, 265, 0.78, 0.42);
    }

    // Far misty ridge (Mt. Makiling profile — sleeping lady silhouette)
    ctx.fillStyle = isDark ? "#1C2434" : "#8FA9AE";
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.62);
    ctx.bezierCurveTo(w * 0.16, h * 0.55, w * 0.28, h * 0.45, w * 0.42, h * 0.48);
    ctx.bezierCurveTo(w * 0.54, h * 0.5, w * 0.66, h * 0.42, w * 0.82, h * 0.51);
    ctx.bezierCurveTo(w * 0.91, h * 0.56, w * 0.97, h * 0.58, w, h * 0.57);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Soft mist layer over far valley
    const mist = ctx.createLinearGradient(0, h * 0.5, 0, h * 0.7);
    mist.addColorStop(0, isDark ? "rgba(38, 46, 68, 0.08)" : "rgba(244, 236, 222, 0.34)");
    mist.addColorStop(1, "rgba(244, 236, 222, 0)");
    ctx.fillStyle = mist;
    ctx.fillRect(0, h * 0.5, w, h * 0.24);

    // Mid-ground rolling Laguna foothills
    ctx.fillStyle = isDark ? "#172128" : "#5D7D69";
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.69);
    ctx.bezierCurveTo(w * 0.22, h * 0.61, w * 0.45, h * 0.68, w * 0.66, h * 0.63);
    ctx.bezierCurveTo(w * 0.82, h * 0.59, w * 0.93, h * 0.66, w, h * 0.64);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Foreground terraced tropical slope & treeline
    ctx.fillStyle = isDark ? "#121A1B" : "#3E5D46";
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.78);
    ctx.bezierCurveTo(w * 0.26, h * 0.74, w * 0.52, h * 0.81, w * 0.78, h * 0.75);
    ctx.bezierCurveTo(w * 0.9, h * 0.72, w * 0.96, h * 0.76, w, h * 0.76);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Tropical canopy clusters + coconut palm silhouettes along the ridge
    const treeColor = isDark ? "#0D1314" : "#2F4B36";
    ctx.fillStyle = treeColor;
    for (let tx = 36; tx < w; tx += 62) {
      const ty = h * 0.785 + Math.sin(tx * 0.015) * 14;
      const tr = 24 + (tx % 17);
      ctx.beginPath();
      ctx.arc(tx, ty, tr, 0, Math.PI * 2);
      ctx.fill();
    }

    const drawPalm = (px: number, py: number, height: number, lean: number) => {
      ctx.strokeStyle = treeColor;
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.quadraticCurveTo(px + lean * 0.4, py - height * 0.55, px + lean, py - height);
      ctx.stroke();

      const topX = px + lean;
      const topY = py - height;
      ctx.lineWidth = 3;
      const frondAngles = [-2.6, -2.0, -1.2, -0.4, 0.3, 0.9];
      for (const ang of frondAngles) {
        ctx.beginPath();
        ctx.moveTo(topX, topY);
        const fx = topX + Math.cos(ang) * 34;
        const fy = topY + Math.sin(ang) * 20 + 10;
        ctx.quadraticCurveTo(
          topX + Math.cos(ang) * 18,
          topY + Math.sin(ang) * 8 - 6,
          fx,
          fy
        );
        ctx.stroke();
      }
    };
    drawPalm(145, h * 0.8, 92, 16);
    drawPalm(188, h * 0.81, 68, -12);
    drawPalm(840, h * 0.78, 86, -18);

    // Nighttime barrio/town amber lights scattered across foothills in darkroom
    if (isDark) {
      for (let i = 0; i < 36; i++) {
        const lx = ((i * 173 + 60) % (w - 80)) + 40;
        const ly = h * 0.68 + ((i * 47) % Math.floor(h * 0.16));
        ctx.fillStyle = i % 3 === 0 ? "rgba(255, 206, 128, 0.85)" : "rgba(246, 178, 98, 0.65)";
        ctx.beginPath();
        ctx.arc(lx, ly, i % 4 === 0 ? 2.4 : 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createStarShapeGeometry(outerR: number, innerR: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const points = 5;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = -Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.0015,
    bevelSize: 0.0015,
    bevelSegments: 2,
  });
  geom.center();
  return geom;
}

export function StudioWindow3D({ theme }: { theme: StudioTheme }) {
  const isDark = theme === "darkroom";
  const season = useMemo(() => getActiveStudioSeason(), []);

  const woodTextures = useMemo(() => createWoodPBR(theme), [theme]);
  const terrainTex = useMemo(() => paintPhilippineTerrainTexture(isDark), [isDark]);

  const garlandWireGeom = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      FAIRY_BULB_OFFSETS.map(([x, y, z]) => new THREE.Vector3(x, y + 0.006, z))
    );
    return new THREE.TubeGeometry(curve, 36, 0.0014, 6, false);
  }, []);

  const parolStarGeom = useMemo(() => createStarShapeGeometry(0.036, 0.015, 0.008), []);

  useEffect(() => {
    return () => {
      disposeTextureSet(woodTextures);
      terrainTex.dispose();
      garlandWireGeom.dispose();
      parolStarGeom.dispose();
    };
  }, [woodTextures, terrainTex, garlandWireGeom, parolStarGeom]);

  const parolRef = useRef<THREE.Group>(null);
  const bulbRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (parolRef.current) {
      parolRef.current.rotation.z = Math.sin(t * 0.85) * 0.045;
      parolRef.current.rotation.y = Math.sin(t * 0.55) * 0.08;
    }
    bulbRefs.current.forEach((mat, idx) => {
      if (!mat) return;
      const base = isDark ? 1.85 : 1.05;
      const pulse = 0.28 * Math.sin(t * 2.1 + idx * 0.9);
      mat.emissiveIntensity = base + pulse;
    });
  });

  const frameColor = isDark ? "#2D231C" : "#5B4330";
  const winW = 0.44;
  const winH = 0.38;
  const frameT = 0.022;

  return (
    <group position={[-0.78, 0.41, -0.455]}>
      {/* Recessed Outdoor Philippine Terrain Vista */}
      <mesh position={[0, 0, 0.004]}>
        <planeGeometry args={[winW - 0.018, winH - 0.018]} />
        <meshStandardMaterial
          map={terrainTex}
          emissiveMap={terrainTex}
          emissive="#FFFFFF"
          emissiveIntensity={isDark ? 0.52 : 0.62}
          roughness={0.85}
        />
      </mesh>

      {/* Subtle Translucent Glass Pane Sheen */}
      <mesh position={[0, 0, 0.013]}>
        <planeGeometry args={[winW - 0.02, winH - 0.02]} />
        <meshStandardMaterial
          color={isDark ? "#9FB4D4" : "#FFFDF8"}
          transparent
          opacity={isDark ? 0.08 : 0.11}
          roughness={0.08}
          metalness={0.18}
          depthWrite={false}
        />
      </mesh>

      {/* Architectural Recessed Window Casing (Top, Bottom, Left, Right) */}
      <mesh position={[0, winH / 2, 0.016]} castShadow receiveShadow>
        <boxGeometry args={[winW + frameT, frameT, 0.036]} />
        <meshStandardMaterial color={frameColor} roughness={0.58} />
      </mesh>
      <mesh position={[0, -winH / 2, 0.016]} castShadow receiveShadow>
        <boxGeometry args={[winW + frameT, frameT, 0.036]} />
        <meshStandardMaterial color={frameColor} roughness={0.58} />
      </mesh>
      <mesh position={[-winW / 2, 0, 0.016]} castShadow receiveShadow>
        <boxGeometry args={[frameT, winH, 0.036]} />
        <meshStandardMaterial color={frameColor} roughness={0.58} />
      </mesh>
      <mesh position={[winW / 2, 0, 0.016]} castShadow receiveShadow>
        <boxGeometry args={[frameT, winH, 0.036]} />
        <meshStandardMaterial color={frameColor} roughness={0.58} />
      </mesh>

      {/* Slender Center Mullion + Lower Horizontal Muntin.
          Sized so the grid casts a legible shadow across the desktop instead
          of vanishing into the shadow-map blur. */}
      <mesh position={[0, 0, 0.019]} castShadow>
        <boxGeometry args={[0.028, winH - 0.018, 0.03]} />
        <meshStandardMaterial color={frameColor} roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.055, 0.019]} castShadow>
        <boxGeometry args={[winW - 0.018, 0.026, 0.03]} />
        <meshStandardMaterial color={frameColor} roughness={0.6} />
      </mesh>

      {/* Projecting Warm Oak Windowsill */}
      <RoundedBox
        args={[winW + 0.068, 0.018, 0.088]}
        radius={0.003}
        smoothness={2}
        position={[0, -winH / 2 - 0.012, 0.046]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          map={woodTextures.map}
          bumpMap={woodTextures.bumpMap}
          bumpScale={0.002}
          roughness={0.64}
        />
      </RoundedBox>

      {/* Cozy Trailing Pothos on Left Corner of Windowsill */}
      <group position={[-0.145, -winH / 2 - 0.003, 0.052]}>
        <mesh position={[0, 0.028, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.028, 0.02, 0.056, 18]} />
          <meshStandardMaterial color="#B56743" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.053, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.006, 14]} />
          <meshStandardMaterial color="#2C221A" roughness={0.95} />
        </mesh>
        {[
          [0.01, 0.068, 0.008, 0.4, 0.2, 0.2],
          [-0.018, 0.074, -0.008, -0.3, 1.2, 0.3],
          [0.0, 0.082, -0.015, -0.5, 2.4, -0.2],
          [0.02, 0.064, -0.01, 0.35, -1.1, 0.2],
          [-0.01, 0.068, 0.018, 0.55, 0.5, -0.15],
          [0.018, 0.044, 0.032, 1.05, 0.3, 0.2],
          [0.026, 0.016, 0.042, 1.32, 0.1, 0.25],
        ].map(([x, y, z, rx, ry, rz], idx) => (
          <mesh key={idx} position={[x, y, z]} rotation={[rx, ry, rz]} scale={[1.1, 0.32, 1.65]} castShadow>
            <sphereGeometry args={[0.011, 8, 8]} />
            <meshStandardMaterial color={idx % 2 === 0 ? "#4D734F" : "#5D875E"} roughness={0.62} />
          </mesh>
        ))}
      </group>

      {/* SEASONAL ANIK-ANIK: Christmas ("Pasko") — Fairy Lights, Capiz Parol & Pine Berry Sprig */}
      {season === "christmas" && (
        <group>
          {/* Draped Fairy Lights Garland Across Upper Frame */}
          <mesh geometry={garlandWireGeom}>
            <meshStandardMaterial color="#24201C" roughness={0.8} />
          </mesh>
          {FAIRY_BULB_OFFSETS.map((pos, idx) => (
            <mesh key={idx} position={pos}>
              <sphereGeometry args={[0.0052, 10, 10]} />
              <meshStandardMaterial
                ref={(el) => {
                  bulbRefs.current[idx] = el;
                }}
                color="#FFF3D2"
                emissive="#F6B856"
                emissiveIntensity={isDark ? 1.85 : 1.05}
                roughness={0.25}
              />
            </mesh>
          ))}

          {/* Hanging Mini Filipino Capiz Parol in Upper-Right Pane */}
          <group position={[0.105, 0.175, 0.022]}>
            <group ref={parolRef}>
              {/* Suspension Thread */}
              <mesh position={[0, -0.034, 0]}>
                <cylinderGeometry args={[0.0008, 0.0008, 0.068, 6]} />
                <meshStandardMaterial color="#D4CEC4" roughness={0.6} />
              </mesh>
              {/* Star Lantern Body */}
              <group position={[0, -0.088, 0]}>
                <mesh geometry={parolStarGeom} castShadow>
                  <meshStandardMaterial
                    color="#FAF0DC"
                    emissive="#F4BE64"
                    emissiveIntensity={isDark ? 1.15 : 0.48}
                    roughness={0.35}
                  />
                </mesh>
                {/* Warm Crimson-Amber Core Medallion */}
                <mesh position={[0, 0, 0.0055]}>
                  <cylinderGeometry args={[0.01, 0.01, 0.002, 16]} />
                  <meshStandardMaterial color="#C84630" emissive="#D96B43" emissiveIntensity={0.45} roughness={0.4} />
                </mesh>
                {/* Delicate Capiz Tails */}
                <mesh position={[-0.01, -0.044, 0]} rotation={[0, 0, 0.06]}>
                  <boxGeometry args={[0.006, 0.034, 0.001]} />
                  <meshStandardMaterial color="#FAF0DC" emissive="#F4BE64" emissiveIntensity={0.35} roughness={0.5} />
                </mesh>
                <mesh position={[0.01, -0.044, 0]} rotation={[0, 0, -0.06]}>
                  <boxGeometry args={[0.006, 0.034, 0.001]} />
                  <meshStandardMaterial color="#FAF0DC" emissive="#F4BE64" emissiveIntensity={0.35} roughness={0.5} />
                </mesh>
              </group>
            </group>
          </group>

          {/* Festive Pine Sprig & Red Berries on Right Windowsill */}
          <group position={[0.145, -winH / 2 - 0.001, 0.056]} rotation={[0, -0.22, 0]}>
            {[
              [-0.018, 0.006, 0.004, 0.2, 0.4, 0.3],
              [0.0, 0.008, -0.003, -0.15, -0.2, 0.1],
              [0.02, 0.006, 0.005, 0.25, -0.5, -0.2],
            ].map(([x, y, z, rx, ry, rz], idx) => (
              <mesh key={idx} position={[x, y, z]} rotation={[rx, ry, rz]} scale={[1.6, 0.45, 0.7]} castShadow>
                <sphereGeometry args={[0.012, 8, 8]} />
                <meshStandardMaterial color="#2D5736" roughness={0.75} />
              </mesh>
            ))}
            {[
              [-0.008, 0.013, 0.006],
              [0.004, 0.015, 0.002],
              [0.012, 0.012, 0.008],
            ].map(([x, y, z], idx) => (
              <mesh key={`b-${idx}`} position={[x, y, z]} castShadow>
                <sphereGeometry args={[0.0046, 10, 10]} />
                <meshStandardMaterial color="#B82925" roughness={0.3} />
              </mesh>
            ))}
          </group>
        </group>
      )}
    </group>
  );
}
