"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { StudioTheme } from "@/components/studio/StudioThemeProvider";
import { useStudioCursor } from "@/components/studio/StudioCursor";
import type { StudioInspectTarget } from "./StudioObjectModal";
import { HironoFigurine3D } from "./HironoFigurine3D";

interface FlowerSpec {
  pos: [number, number, number];
  rot: [number, number, number];
  stemBottom: [number, number, number];
  scale: number;
}

const SUNFLOWERS: FlowerSpec[] = [
  { pos: [-0.014, 0.255, 0.018], rot: [0.34, 0.22, 0.14], stemBottom: [-0.004, 0.105, 0.0], scale: 1.04 },
  { pos: [0.036, 0.228, 0.028], rot: [0.44, -0.35, -0.22], stemBottom: [0.008, 0.105, 0.004], scale: 0.94 },
  { pos: [-0.046, 0.212, 0.005], rot: [0.28, 0.48, 0.28], stemBottom: [-0.01, 0.105, -0.004], scale: 0.88 },
];

const DAISIES: FlowerSpec[] = [
  { pos: [0.016, 0.258, -0.018], rot: [0.24, -0.18, -0.08], stemBottom: [0.004, 0.105, -0.005], scale: 1.0 },
  { pos: [-0.034, 0.236, 0.036], rot: [0.48, 0.36, 0.18], stemBottom: [-0.008, 0.105, 0.006], scale: 0.92 },
  { pos: [0.052, 0.194, -0.004], rot: [0.32, -0.52, -0.32], stemBottom: [0.012, 0.105, -0.002], scale: 0.9 },
  { pos: [-0.002, 0.195, 0.046], rot: [0.58, 0.1, 0.04], stemBottom: [0.0, 0.105, 0.008], scale: 0.86 },
  { pos: [-0.058, 0.184, 0.026], rot: [0.42, 0.56, 0.34], stemBottom: [-0.014, 0.105, 0.004], scale: 0.84 },
];

const GREEN_FILLERS: Array<{ pos: [number, number, number]; rot: [number, number, number]; color: string; s: [number, number, number] }> = [
  { pos: [-0.042, 0.205, -0.024], rot: [-0.35, 0.4, 0.45], color: "#466B49", s: [1.3, 0.35, 2.2] },
  { pos: [0.045, 0.215, -0.028], rot: [-0.4, -0.5, -0.4], color: "#5D865C", s: [1.25, 0.35, 2.1] },
  { pos: [0.0, 0.24, -0.035], rot: [-0.45, 0.1, 0.12], color: "#3E6242", s: [1.35, 0.35, 2.4] },
  { pos: [-0.068, 0.168, 0.006], rot: [0.22, 0.72, 0.55], color: "#557D56", s: [1.2, 0.32, 2.0] },
  { pos: [0.066, 0.172, 0.016], rot: [0.28, -0.68, -0.52], color: "#486E4B", s: [1.2, 0.32, 2.0] },
  { pos: [0.015, 0.175, 0.044], rot: [0.65, -0.18, 0.1], color: "#618B60", s: [1.15, 0.3, 1.9] },
  { pos: [-0.025, 0.172, 0.042], rot: [0.62, 0.28, 0.22], color: "#446847", s: [1.15, 0.3, 1.85] },
  { pos: [0.026, 0.242, 0.008], rot: [0.15, -0.35, -0.25], color: "#5A835A", s: [1.1, 0.3, 1.9] },
  { pos: [-0.026, 0.246, 0.006], rot: [0.18, 0.32, 0.28], color: "#3A5A3E", s: [1.1, 0.3, 1.9] },
  { pos: [-0.052, 0.154, -0.018], rot: [-0.25, 0.55, 0.6], color: "#4D744F", s: [1.2, 0.32, 1.95] },
  { pos: [0.056, 0.156, -0.015], rot: [-0.28, -0.58, -0.55], color: "#5D865C", s: [1.2, 0.32, 1.95] },
];

function FlowerStem({ from, to }: { from: [number, number, number]; to: [number, number, number] }) {
  const { mid, len, quat } = useMemo(() => {
    const start = new THREE.Vector3(...from);
    const end = new THREE.Vector3(...to);
    const dir = new THREE.Vector3().subVectors(end, start);
    const l = dir.length();
    const m = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize()
    );
    return { mid: m, len: l, quat: q };
  }, [from, to]);

  return (
    <mesh position={[mid.x, mid.y, mid.z]} quaternion={quat} castShadow>
      <cylinderGeometry args={[0.0022, 0.0026, len, 8]} />
      <meshStandardMaterial color="#426745" roughness={0.78} />
    </mesh>
  );
}

function SunflowerMesh({ spec }: { spec: FlowerSpec }) {
  const petals = useMemo(() => Array.from({ length: 14 }, (_, i) => (i / 14) * Math.PI * 2), []);
  return (
    <group>
      <FlowerStem from={spec.stemBottom} to={spec.pos} />
      <group position={spec.pos} rotation={spec.rot} scale={spec.scale}>
        {/* Espresso-brown seed disk */}
        <mesh castShadow>
          <cylinderGeometry args={[0.019, 0.016, 0.008, 18]} />
          <meshStandardMaterial color="#3B2516" roughness={0.9} />
        </mesh>
        {/* Warm amber pollen ring */}
        <mesh position={[0, 0.0042, 0]}>
          <cylinderGeometry args={[0.013, 0.013, 0.002, 16]} />
          <meshStandardMaterial color="#754A22" roughness={0.85} />
        </mesh>
        {/* Layered golden-yellow petals */}
        {petals.map((ang, i) => (
          <mesh
            key={i}
            position={[Math.cos(ang) * 0.025, i % 2 === 0 ? 0.001 : -0.0015, Math.sin(ang) * 0.025]}
            rotation={[0.08 * (i % 2 === 0 ? 1 : -1), -ang, 0]}
            scale={[1.55, 0.24, 0.58]}
            castShadow
          >
            <sphereGeometry args={[0.011, 8, 8]} />
            <meshStandardMaterial color={i % 2 === 0 ? "#F2B824" : "#E59D18"} roughness={0.55} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function DaisyMesh({ spec }: { spec: FlowerSpec }) {
  const petals = useMemo(() => Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2), []);
  return (
    <group>
      <FlowerStem from={spec.stemBottom} to={spec.pos} />
      <group position={spec.pos} rotation={spec.rot} scale={spec.scale}>
        {/* Sunny yellow button center */}
        <mesh position={[0, 0.002, 0]} castShadow>
          <sphereGeometry args={[0.0072, 12, 10]} />
          <meshStandardMaterial color="#F6C637" roughness={0.62} />
        </mesh>
        {/* Crisp white-ivory petals */}
        {petals.map((ang, i) => (
          <mesh
            key={i}
            position={[Math.cos(ang) * 0.0145, 0, Math.sin(ang) * 0.0145]}
            rotation={[0.05, -ang, 0]}
            scale={[1.45, 0.22, 0.52]}
            castShadow
          >
            <sphereGeometry args={[0.0072, 8, 8]} />
            <meshStandardMaterial color="#FAF8F4" roughness={0.48} />
          </mesh>
        ))}
      </group>
    </group>
  );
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
  const resumeMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const ceramicVaseGeom = useMemo(() => {
    const profile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.036, 0.0),
      new THREE.Vector2(0.046, 0.032),
      new THREE.Vector2(0.048, 0.068),
      new THREE.Vector2(0.035, 0.105),
      new THREE.Vector2(0.025, 0.128),
      new THREE.Vector2(0.029, 0.138),
      new THREE.Vector2(0.023, 0.138),
      new THREE.Vector2(0.02, 0.105),
      new THREE.Vector2(0.0, 0.02),
    ];
    return new THREE.LatheGeometry(profile, 28);
  }, []);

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
    let cancelled = false;
    let loadedTex: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();
    loader.load("/images/resume-sheet-render.png", (tex) => {
      if (cancelled) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 16;
      tex.needsUpdate = true;
      loadedTex = tex;
      if (resumeMatRef.current) {
        resumeMatRef.current.map = tex;
        resumeMatRef.current.needsUpdate = true;
      }
    });

    return () => {
      cancelled = true;
      loadedTex?.dispose();
      ceramicVaseGeom.dispose();
      paperclipGeom.dispose();
    };
  }, [ceramicVaseGeom, paperclipGeom]);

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
      {/* 1. Artisan Ceramic Vase + Bouquet of Sunflowers, Daisies & Green Fillers */}
      <group position={[-0.77, 0, -0.22]}>
        <mesh geometry={ceramicVaseGeom} castShadow receiveShadow>
          <meshStandardMaterial color={isDark ? "#DCD4C6" : "#EFE8DB"} roughness={0.56} metalness={0.04} />
        </mesh>
        {/* Subtle terracotta rim glaze */}
        <mesh position={[0, 0.136, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.026, 0.0022, 8, 24]} />
          <meshStandardMaterial color="#C26D3A" roughness={0.42} />
        </mesh>
        {/* Sunflowers, Daisies & Eucalyptus Fillers */}
        {SUNFLOWERS.map((spec, idx) => (
          <SunflowerMesh key={`sf-${idx}`} spec={spec} />
        ))}
        {DAISIES.map((spec, idx) => (
          <DaisyMesh key={`da-${idx}`} spec={spec} />
        ))}
        {GREEN_FILLERS.map((leaf, idx) => (
          <mesh
            key={`gr-${idx}`}
            position={leaf.pos}
            rotation={leaf.rot}
            scale={leaf.s}
            castShadow
          >
            <sphereGeometry args={[0.011, 8, 8]} />
            <meshStandardMaterial color={leaf.color} roughness={0.68} />
          </mesh>
        ))}
      </group>

      {/* 1b. Collectible Hirono Figurine beside the flower vase */}
      <HironoFigurine3D position={[-0.6, 0, -0.19]} rotationY={0.28} />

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
          <meshStandardMaterial ref={resumeMatRef} color="#FFFFFF" roughness={0.86} />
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
