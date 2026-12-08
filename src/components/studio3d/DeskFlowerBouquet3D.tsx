"use client";

import { useEffect, useMemo, useRef } from "react";
import { type ThreeEvent, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { StudioTheme } from "@/components/studio/StudioThemeProvider";

type Vec3 = [number, number, number];

const UP = new THREE.Vector3(0, 1, 0);
const VASE_MOUTH_Y = 0.136;
const STEM_BASE_Y = 0.092;

/**
 * Sunflowers intentionally read larger than daisies. Kept as data so the
 * proportion is covered by a unit test instead of drifting during tuning.
 */
export const BOUQUET_DIMENSIONS = {
  daisyPetal: 0.013,
  daisyMaxScale: 0.84,
  sunflowerPetal: 0.021,
  sunflowerMinScale: 0.96,
} as const;

/** Small deterministic PRNG so the bouquet is identical on every mount. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A flat, tapered petal with its base at the origin and its tip on +Y. */
function createPetalGeometry(length: number, width: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(width, length * 0.26, width * 0.78, length * 0.84, 0, length);
  shape.bezierCurveTo(-width * 0.78, length * 0.84, -width, length * 0.26, 0, 0);
  return new THREE.ShapeGeometry(shape, 5);
}

function stemMatrix(from: Vec3, to: Vec3, radius: number): THREE.Matrix4 {
  const start = new THREE.Vector3(...from);
  const end = new THREE.Vector3(...to);
  const dir = end.clone().sub(start);
  const length = dir.length();
  const mid = start.clone().add(end).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize());
  return new THREE.Matrix4().compose(mid, quat, new THREE.Vector3(radius, length, radius));
}

function headMatrix(position: Vec3, quat: THREE.Quaternion): THREE.Matrix4 {
  return new THREE.Matrix4().compose(
    new THREE.Vector3(...position),
    quat,
    new THREE.Vector3(1, 1, 1)
  );
}

function cloneTransformed(
  geometry: THREE.BufferGeometry,
  matrix: THREE.Matrix4
): THREE.BufferGeometry {
  return geometry.clone().applyMatrix4(matrix);
}

function mergeAll(list: THREE.BufferGeometry[]): THREE.BufferGeometry {
  if (list.length === 0) return new THREE.BufferGeometry();
  const merged = mergeGeometries(list, false);
  for (const geometry of list) geometry.dispose();
  return merged ?? new THREE.BufferGeometry();
}

export interface BouquetGeometry {
  daisyPetals: THREE.BufferGeometry;
  daisyCenters: THREE.BufferGeometry;
  sunflowerPetals: THREE.BufferGeometry;
  sunflowerCenters: THREE.BufferGeometry;
  buds: THREE.BufferGeometry;
  stems: THREE.BufferGeometry;
  leavesLight: THREE.BufferGeometry;
  leavesDark: THREE.BufferGeometry;
  babyBreath: THREE.BufferGeometry;
}

/**
 * Builds a compact, flower-shop bouquet: daisies dominate, two small sunflowers
 * anchor the back, eucalyptus + baby's breath fill the gaps. Every static part is
 * merged by material so the whole arrangement costs a handful of draw calls.
 */
export function buildBouquet(): BouquetGeometry {
  const rand = mulberry32(20261205);

  const petalTemplate = createPetalGeometry(BOUQUET_DIMENSIONS.daisyPetal, 0.0036);
  const sunflowerPetalTemplate = createPetalGeometry(BOUQUET_DIMENSIONS.sunflowerPetal, 0.0072);
  const stemTemplate = new THREE.CylinderGeometry(0.82, 1, 1, 6);
  const sphereTemplate = new THREE.SphereGeometry(1, 8, 5);
  const leafTemplate = new THREE.SphereGeometry(1, 7, 4);
  const centerTemplate = new THREE.CylinderGeometry(1, 1, 1, 12);

  const daisyPetals: THREE.BufferGeometry[] = [];
  const daisyCenters: THREE.BufferGeometry[] = [];
  const sunflowerPetals: THREE.BufferGeometry[] = [];
  const sunflowerCenters: THREE.BufferGeometry[] = [];
  const buds: THREE.BufferGeometry[] = [];
  const stems: THREE.BufferGeometry[] = [];
  const leavesLight: THREE.BufferGeometry[] = [];
  const leavesDark: THREE.BufferGeometry[] = [];
  const babyBreath: THREE.BufferGeometry[] = [];

  const addStem = (head: Vec3, radius = 0.0017) => {
    const base: Vec3 = [
      (rand() - 0.5) * 0.012,
      STEM_BASE_Y + rand() * 0.008,
      (rand() - 0.5) * 0.012,
    ];
    stems.push(cloneTransformed(stemTemplate, stemMatrix(base, head, radius)));
  };

  const addDaisy = (position: Vec3, quat: THREE.Quaternion, petalScale: number) => {
    addStem(position);
    const head = headMatrix(position, quat);
    const count = 11;
    const twist = rand() * Math.PI * 2;
    for (let i = 0; i < count; i++) {
      const angle = twist + (i / count) * Math.PI * 2;
      const matrix = head
        .clone()
        .multiply(new THREE.Matrix4().makeRotationZ(angle))
        .multiply(new THREE.Matrix4().makeTranslation(0, 0.0062, 0))
        .multiply(
          new THREE.Matrix4().makeScale(petalScale, petalScale * (0.92 + rand() * 0.16), 1)
        );
      daisyPetals.push(cloneTransformed(petalTemplate, matrix));
    }
    const center = head
      .clone()
      .multiply(new THREE.Matrix4().makeScale(0.0052, 0.0052, 0.0032));
    daisyCenters.push(cloneTransformed(sphereTemplate, center));
  };

  const addSunflower = (position: Vec3, quat: THREE.Quaternion, scale: number) => {
    addStem(position, 0.0026);
    const head = headMatrix(position, quat);

    // Two staggered petal rings give the sunflower a dense, double-bloom read.
    const rings: Array<{ count: number; radius: number; size: number; offset: number }> = [
      { count: 20, radius: 0.0115, size: 1, offset: 0 },
      { count: 14, radius: 0.0074, size: 0.62, offset: Math.PI / 14 },
    ];
    for (const ring of rings) {
      const twist = rand() * Math.PI * 2 + ring.offset;
      for (let i = 0; i < ring.count; i++) {
        const angle = twist + (i / ring.count) * Math.PI * 2;
        const petalScale = scale * ring.size;
        const matrix = head
          .clone()
          .multiply(new THREE.Matrix4().makeRotationZ(angle))
          .multiply(new THREE.Matrix4().makeTranslation(0, ring.radius, 0))
          .multiply(
            new THREE.Matrix4().makeScale(
              petalScale,
              petalScale * (0.9 + rand() * 0.22),
              1
            )
          );
        sunflowerPetals.push(cloneTransformed(sunflowerPetalTemplate, matrix));
      }
    }

    const center = head
      .clone()
      .multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2))
      .multiply(new THREE.Matrix4().makeScale(0.0158 * scale, 0.0088, 0.0158 * scale));
    sunflowerCenters.push(cloneTransformed(centerTemplate, center));
  };

  const addBud = (position: Vec3, quat: THREE.Quaternion, scale: number) => {
    addStem(position, 0.0014);
    const matrix = headMatrix(position, quat).multiply(
      new THREE.Matrix4().makeScale(0.0046 * scale, 0.0072 * scale, 0.0046 * scale)
    );
    buds.push(cloneTransformed(sphereTemplate, matrix));
  };

  const addLeaf = (list: THREE.BufferGeometry[], position: Vec3, quat: THREE.Quaternion, scale: number) => {
    const matrix = new THREE.Matrix4().compose(
      new THREE.Vector3(...position),
      quat,
      new THREE.Vector3(0.0031 * scale, 0.0011 * scale, 0.0092 * scale)
    );
    list.push(cloneTransformed(leafTemplate, matrix));
  };

  const addSprig = (angle: number, radius: number, height: number, leafCount: number) => {
    const top: Vec3 = [Math.cos(angle) * radius, height, Math.sin(angle) * radius];
    addStem(top, 0.0015);
    for (let i = 0; i < leafCount; i++) {
      const t = 0.32 + (i / Math.max(1, leafCount - 1)) * 0.66;
      const point: Vec3 = [
        Math.cos(angle) * radius * t,
        STEM_BASE_Y + (height - STEM_BASE_Y) * t,
        Math.sin(angle) * radius * t,
      ];
      const spread = 0.006 + rand() * 0.007;
      const leafAngle = angle + (i % 2 === 0 ? 0.7 : -0.7) + (rand() - 0.5) * 0.6;
      const quat = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(0.2 + rand() * 0.7, leafAngle, (i % 2 === 0 ? 1 : -1) * (0.5 + rand() * 0.5))
      );
      const position: Vec3 = [
        point[0] + Math.cos(leafAngle) * spread,
        point[1],
        point[2] + Math.sin(leafAngle) * spread,
      ];
      addLeaf(i % 2 === 0 ? leavesLight : leavesDark, position, quat, 0.85 + rand() * 0.4);
    }
  };

  const addBabysBreath = (angle: number, radius: number, height: number) => {
    const top: Vec3 = [Math.cos(angle) * radius, height, Math.sin(angle) * radius];
    addStem(top, 0.0011);
    const clusterCount = 6 + Math.floor(rand() * 4);
    for (let i = 0; i < clusterCount; i++) {
      const position: Vec3 = [
        top[0] + (rand() - 0.5) * 0.014,
        top[1] - 0.004 + rand() * 0.022,
        top[2] + (rand() - 0.5) * 0.014,
      ];
      const size = 0.0016 + rand() * 0.0013;
      const matrix = new THREE.Matrix4().compose(
        new THREE.Vector3(...position),
        new THREE.Quaternion(),
        new THREE.Vector3(size, size, size)
      );
      babyBreath.push(cloneTransformed(sphereTemplate, matrix));
    }
  };

  // Daisy cloud: a golden-angle spiral keeps heads evenly spaced without a grid.
  // Heads stay deliberately small so the sunflowers own the silhouette.
  const DAISY_COUNT = 10;
  for (let i = 0; i < DAISY_COUNT; i++) {
    const t = i / (DAISY_COUNT - 1);
    const angle = i * 2.399963 + (rand() - 0.5) * 0.30;
    const radius = 0.011 + Math.sqrt(t) * 0.033;
    const height = 0.196 - t * 0.036 + (rand() - 0.5) * 0.012;
    const position: Vec3 = [Math.cos(angle) * radius, height, Math.sin(angle) * radius];
    const yaw = Math.atan2(Math.cos(angle), Math.sin(angle));
    const quat = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(-(0.28 + rand() * 0.34), yaw, (rand() - 0.5) * 0.25, "YXZ")
    );
    addDaisy(position, quat, 0.68 + rand() * (BOUQUET_DIMENSIONS.daisyMaxScale - 0.68));
  }

  // Two large sunflowers anchor the bouquet behind the smaller daisies.
  addSunflower(
    [0.028, 0.214, -0.026],
    new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.5, 0.5, 0.12, "YXZ")),
    1.08
  );
  addSunflower(
    [-0.031, 0.2, -0.02],
    new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.42, -0.4, -0.1, "YXZ")),
    BOUQUET_DIMENSIONS.sunflowerMinScale
  );

  // Four closed buds fill the lower silhouette.
  for (let i = 0; i < 4; i++) {
    const angle = 1.2 + i * 1.45 + (rand() - 0.5) * 0.3;
    const radius = 0.034 + rand() * 0.012;
    const position: Vec3 = [
      Math.cos(angle) * radius,
      0.156 + rand() * 0.03,
      Math.sin(angle) * radius,
    ];
    const yaw = Math.atan2(Math.cos(angle), Math.sin(angle));
    const quat = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(-0.5, yaw, (rand() - 0.5) * 0.5, "YXZ")
    );
    addBud(position, quat, 0.9 + rand() * 0.3);
  }

  // Eucalyptus-style greenery: paired leaves along each stem.
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2 + (rand() - 0.5) * 0.34;
    addSprig(angle, 0.03 + rand() * 0.018, 0.155 + rand() * 0.06, 5);
  }

  // Baby's breath: airy stems with tiny white clusters.
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + 0.4 + (rand() - 0.5) * 0.4;
    addBabysBreath(angle, 0.024 + rand() * 0.022, 0.172 + rand() * 0.045);
  }

  // A ring of leaf sprays hides the stem bundle at the vase mouth.
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2;
    const position: Vec3 = [Math.cos(angle) * 0.03, VASE_MOUTH_Y - 0.006, Math.sin(angle) * 0.03];
    const quat = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(0.9 + rand() * 0.3, -angle, (rand() - 0.5) * 0.5, "YXZ")
    );
    addLeaf(i % 2 === 0 ? leavesDark : leavesLight, position, quat, 1.1 + rand() * 0.25);
  }

  petalTemplate.dispose();
  sunflowerPetalTemplate.dispose();
  stemTemplate.dispose();
  sphereTemplate.dispose();
  leafTemplate.dispose();
  centerTemplate.dispose();

  return {
    daisyPetals: mergeAll(daisyPetals),
    daisyCenters: mergeAll(daisyCenters),
    sunflowerPetals: mergeAll(sunflowerPetals),
    sunflowerCenters: mergeAll(sunflowerCenters),
    buds: mergeAll(buds),
    stems: mergeAll(stems),
    leavesLight: mergeAll(leavesLight),
    leavesDark: mergeAll(leavesDark),
    babyBreath: mergeAll(babyBreath),
  };
}

/** Radial seed pattern for the sunflower disc. */
function createSunflowerSeedTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#3A2414";
    ctx.fillRect(0, 0, 128, 128);

    for (let ring = 1; ring <= 6; ring++) {
      const radius = (ring / 6) * 56;
      const count = 6 + ring * 5;
      const phase = ring * 0.6;
      for (let i = 0; i < count; i++) {
        const angle = phase + (i / count) * Math.PI * 2;
        const x = 64 + Math.cos(angle) * radius;
        const y = 64 + Math.sin(angle) * radius;
        ctx.fillStyle = i % 3 === 0 ? "#6A472A" : "#26160B";
        ctx.beginPath();
        ctx.arc(x, y, 1.6 + (ring % 2) * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = "#241407";
    ctx.beginPath();
    ctx.arc(64, 64, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function buildVaseGeometry(): THREE.LatheGeometry {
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
}

export function DeskFlowerBouquet3D({
  theme,
  position = [0, 0, 0],
}: {
  theme: StudioTheme;
  position?: Vec3;
}) {
  const isDark = theme === "darkroom";
  const bouquet = useMemo(() => buildBouquet(), []);
  const vaseGeometry = useMemo(() => buildVaseGeometry(), []);
  const seedTexture = useMemo(() => createSunflowerSeedTexture(), []);

  const rootRef = useRef<THREE.Group>(null);
  const bouquetPivotRef = useRef<THREE.Group>(null);
  const sunflowerPivotRef = useRef<THREE.Group>(null);
  const springRef = useRef({
    targetX: 0,
    targetZ: 0,
    rotX: 0,
    rotZ: 0,
    velX: 0,
    velZ: 0,
    lastHitX: null as number | null,
    lastHitZ: null as number | null,
  });

  useEffect(() => {
    return () => {
      Object.values(bouquet).forEach((geometry) => geometry.dispose());
      vaseGeometry.dispose();
      seedTexture.dispose();
    };
  }, [bouquet, vaseGeometry, seedTexture]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(0.033, Math.max(0.002, rawDelta));
    const s = springRef.current;

    const stiffness = 115;
    const damping = 8.5;
    const ax = (s.targetX - s.rotX) * stiffness - s.velX * damping;
    const az = (s.targetZ - s.rotZ) * stiffness - s.velZ * damping;
    s.velX += ax * dt;
    s.velZ += az * dt;
    s.rotX += s.velX * dt;
    s.rotZ += s.velZ * dt;

    // Gentle decay when pointer rests inside the bouquet
    s.targetX *= Math.exp(-3.2 * dt);
    s.targetZ *= Math.exp(-3.2 * dt);

    const t = state.clock.elapsedTime;
    const breezeX = Math.cos(t * 1.15) * 0.005;
    const breezeZ = Math.sin(t * 0.9) * 0.007;

    if (bouquetPivotRef.current) {
      bouquetPivotRef.current.rotation.x = s.rotX + breezeX;
      bouquetPivotRef.current.rotation.z = s.rotZ + breezeZ;
    }
    if (sunflowerPivotRef.current) {
      sunflowerPivotRef.current.rotation.x = s.rotX * 0.36 + breezeX * 0.5;
      sunflowerPivotRef.current.rotation.z = s.rotZ * 0.36 + breezeZ * 0.5;
    }
  });

  const handleBouquetTouch = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const root = rootRef.current;
    if (!root) return;
    const localPt = root.worldToLocal(e.point.clone());
    const s = springRef.current;

    const dx = localPt.x;
    const dz = localPt.z;
    const sweepX = s.lastHitX !== null ? (dx - s.lastHitX) * 5.2 : 0;
    const sweepZ = s.lastHitZ !== null ? (dz - s.lastHitZ) * 5.2 : 0;
    s.lastHitX = dx;
    s.lastHitZ = dz;

    // Brushing from left pushes bouquet right (negative Z rotation); brushing front pushes back (negative X rotation)
    const rawZ = -dx * 1.65 + sweepX;
    const rawX = dz * 1.45 + sweepZ;
    s.targetZ = Math.max(-0.22, Math.min(0.22, rawZ));
    s.targetX = Math.max(-0.18, Math.min(0.18, rawX));
  };

  const handleBouquetLeave = () => {
    const s = springRef.current;
    s.targetX = 0;
    s.targetZ = 0;
    s.lastHitX = null;
    s.lastHitZ = null;
  };

  return (
    <group ref={rootRef} position={position}>
      <mesh geometry={vaseGeometry} castShadow receiveShadow>
        <meshStandardMaterial
          color={isDark ? "#DCD4C6" : "#EFE8DB"}
          roughness={0.56}
          metalness={0.04}
        />
      </mesh>
      <mesh position={[0, VASE_MOUTH_Y, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.026, 0.0022, 8, 24]} />
        <meshStandardMaterial color="#C26D3A" roughness={0.42} />
      </mesh>

      {/* Invisible interactive bouquet canopy hover sphere */}
      <mesh
        position={[0, 0.19, 0]}
        visible={false}
        onPointerOver={handleBouquetTouch}
        onPointerMove={handleBouquetTouch}
        onPointerOut={handleBouquetLeave}
      >
        <sphereGeometry args={[0.105, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Directional spring pivot anchored at the vase mouth */}
      <group ref={bouquetPivotRef} position={[0, VASE_MOUTH_Y, 0]}>
        <group position={[0, -VASE_MOUTH_Y, 0]}>
          <mesh geometry={bouquet.stems} castShadow receiveShadow>
            <meshStandardMaterial color="#4C6B45" roughness={0.8} />
          </mesh>
          <mesh geometry={bouquet.leavesLight} castShadow receiveShadow>
            <meshStandardMaterial color="#6D8A68" roughness={0.62} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={bouquet.leavesDark} castShadow receiveShadow>
            <meshStandardMaterial color="#4F7053" roughness={0.66} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={bouquet.daisyPetals} castShadow receiveShadow>
            <meshStandardMaterial color="#F8F4EB" roughness={0.54} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={bouquet.daisyCenters} castShadow receiveShadow>
            <meshStandardMaterial color="#F2C230" roughness={0.6} />
          </mesh>
          <group ref={sunflowerPivotRef}>
            <mesh geometry={bouquet.sunflowerPetals} castShadow receiveShadow>
              <meshStandardMaterial color="#EAA81C" roughness={0.52} side={THREE.DoubleSide} />
            </mesh>
            <mesh geometry={bouquet.sunflowerCenters} castShadow receiveShadow>
              <meshStandardMaterial map={seedTexture} color="#FFFFFF" roughness={0.92} />
            </mesh>
          </group>
          <mesh geometry={bouquet.buds} castShadow receiveShadow>
            <meshStandardMaterial color="#DCE3C8" roughness={0.6} />
          </mesh>
          <mesh geometry={bouquet.babyBreath} castShadow receiveShadow>
            <meshStandardMaterial color="#F5F1E6" roughness={0.58} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
