"use client";

import { type MutableRefObject, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useStudioCursor } from "@/components/studio/StudioCursor";
import type { StudioTheme } from "@/components/studio/StudioThemeProvider";
import { type GraphicsTier, TIER_BUDGETS } from "@/lib/device-tier";
import { getCachedOrbitalImage, loadCachedOrbitalImage } from "@/lib/orbital-asset-cache";
import type { FlagshipProject } from "@/data/types";

const LEFT_VERT = /* glsl */ `
  #define PI 3.1415926538
  uniform vec2 uSize;
  uniform float uTube;
  uniform float uVel;
  uniform float uHover;
  uniform vec2 uCursor;
  uniform vec2 uPar;

  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vVp;
  varying vec3 vLp;

  vec3 sheetWarp(vec3 p, vec2 uv) {
    // Organic irregular CRT barrel pillow + corner taper
    float bx = sin(uv.y * PI);
    float by = sin(uv.x * PI);
    p.x += (uv.x - 0.5) * 2.0 * bx * uTube * 0.55;
    p.y += (uv.y - 0.5) * 2.0 * by * uTube * 0.85;
    p.z += bx * by * uTube * 1.45;

    // Velocity wave bend while wheel turns
    float clampedVel = clamp(uVel, -1.6, 1.6);
    float across = sin(uv.x * PI);
    p.y += across * clampedVel * 0.14;
    p.z -= bx * abs(clampedVel) * 0.08;

    // Localized magnetic glass swell under cursor on hover
    vec2 cd = uv - uCursor;
    float d2 = dot(cd, cd);
    p.z += exp(-d2 * 6.5) * uHover * 0.08;
    p.x += (uv.x - uCursor.x) * exp(-d2 * 5.0) * uHover * 0.025;
    p.y += (uv.y - uCursor.y) * exp(-d2 * 5.0) * uHover * 0.025;
    return p;
  }

  void main() {
    vUv = uv;
    vec3 p = sheetWarp(position, uv);

    vec2 e = vec2(0.022);
    vec3 xa = sheetWarp(position + vec3(e.x * uSize.x, 0.0, 0.0), uv + vec2(e.x, 0.0));
    vec3 xb = sheetWarp(position - vec3(e.x * uSize.x, 0.0, 0.0), uv - vec2(e.x, 0.0));
    vec3 ya = sheetWarp(position + vec3(0.0, e.y * uSize.y, 0.0), uv + vec2(0.0, e.y));
    vec3 yb = sheetWarp(position - vec3(0.0, e.y * uSize.y, 0.0), uv - vec2(0.0, e.y));
    vN = normalize(normalMatrix * normalize(cross(xa - xb, ya - yb)));

    vec4 vp = modelViewMatrix * vec4(p, 1.0);
    vVp = vp.xyz;
    vLp = (modelViewMatrix * vec4(uPar.x * 0.85 * uSize.x, uPar.y * 0.85 * uSize.y, 1.15 * uSize.y, 1.0)).xyz;
    gl_Position = projectionMatrix * vp;
  }
`;

const LEFT_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform float uRadius;
  uniform float uVel;
  uniform float uHover;
  uniform float uFocus;
  uniform float uOpacity;
  uniform float uTime;
  uniform float uSeed;
  uniform vec2 uPar;
  uniform float uDark;

  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vVp;
  varying vec3 vLp;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float sdRoundRect(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 pos = (vUv - 0.5) * uSize;
    float dist = sdRoundRect(pos, uSize * 0.5, uRadius);
    float aa = fwidth(dist);
    float shape = 1.0 - smoothstep(-aa, aa, dist);
    if (shape < 0.005) discard;

    // Subtle glass parallax under cursor without clipping outer margin
    vec2 uv = vUv;
    vec2 sh = uPar * 0.015 * uHover;
    uv = 0.5 + (uv - 0.5) * (1.0 - 2.0 * abs(sh)) + sh;

    // Gentle fisheye barrel lens on center focus & hover
    vec2 lensC = vec2(0.5) + uPar * 0.04 * uHover;
    vec2 cc = uv - lensC;
    float k = 0.08 * uFocus + 0.10 * uHover;
    uv = lensC + cc * (1.0 - k * dot(cc, cc));
    uv = clamp(uv, 0.002, 0.998);

    // Velocity-driven vertical RGB chromatic dispersion
    float streak = clamp(uVel * 0.024, -0.026, 0.026);
    float hoverSplit = uHover * 0.0022;
    vec2 rOff = vec2(hoverSplit * cc.x, streak + hoverSplit * cc.y);
    vec2 bOff = -rOff;

    vec3 col;
    col.r = texture2D(uMap, clamp(uv + rOff, 0.001, 0.999)).r;
    col.g = texture2D(uMap, uv).g;
    col.b = texture2D(uMap, clamp(uv + bOff, 0.001, 0.999)).b;

    // Screen scanlines + animated phosphor film grain
    float scan = sin(vUv.y * 280.0 + uTime * 2.0) * 0.016;
    float grain = (hash(vUv * 520.0 + fract(uTime * 11.3) + uSeed) - 0.5) * 0.075;
    col += vec3(grain - scan);

    // Dim off-center cards softly so active work commands hierarchy
    col *= mix(0.58, 1.0, uFocus);

    // Glass specular sheen pool following pointer + Fresnel rim highlight
    vec3 N = normalize(vN);
    vec3 V = normalize(-vVp);
    vec3 L = normalize(vLp - vVp);
    vec3 H = normalize(L + V);
    float ndh = max(dot(N, H), 0.0);
    float ndv = max(dot(N, V), 0.0);
    float pool = pow(ndh, 22.0) * 0.24 + pow(ndh, 96.0) * 0.16;
    float glaze = pow(1.0 - ndv, 4.0) * 0.28;
    float sheen = clamp((pool + glaze) * (0.28 + 0.72 * uHover), 0.0, 0.42);
    col = mix(col, vec3(1.0), sheen);

    // Hairline CRT border
    float edgeLine = (1.0 - smoothstep(0.0, aa * 2.8, -dist)) * (0.28 + 0.35 * uHover);
    vec3 borderCol = mix(vec3(0.45, 0.40, 0.35), vec3(0.92, 0.62, 0.38), uHover * 0.65 + uDark * 0.25);
    col = mix(col, borderCol, clamp(edgeLine, 0.0, 0.65));

    float alpha = shape * uOpacity;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`;

function drawContainFrameCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement | null,
  accentHex: string
) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = "#12100E";
  ctx.fillRect(0, 0, w, h);

  // Subtle ambient backlight gradient inside screen frame
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.5, w * 0.7);
  grad.addColorStop(0, "rgba(255, 250, 240, 0.06)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  if (img && img.complete && img.naturalWidth > 0) {
    const pad = 26;
    const availW = w - pad * 2;
    const availH = h - pad * 2;
    const scale = Math.min(availW / img.naturalWidth, availH / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    const dx = (w - dw) / 2;
    const dy = (h - dh) / 2;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(dx, dy, dw, dh, 14);
    ctx.clip();
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  } else {
    ctx.fillStyle = accentHex;
    ctx.fillRect(w * 0.42, h * 0.48, w * 0.16, 4);
  }
}

function stripExteriorWhiteBorder(img: HTMLImageElement): HTMLCanvasElement {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const tmp = document.createElement("canvas");
  tmp.width = w;
  tmp.height = h;
  const tctx = tmp.getContext("2d");
  if (!tctx) return tmp;

  tctx.drawImage(img, 0, 0);
  const imgData = tctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const isOuterWhite = (idx: number) => {
    const p = idx * 4;
    return d[p + 3] > 10 && d[p] > 238 && d[p + 1] > 238 && d[p + 2] > 238;
  };

  const enqueue = (x: number, y: number) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const idx = y * w + x;
    if (visited[idx] || !isOuterWhite(idx)) return;
    visited[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < w; x++) {
    enqueue(x, 0);
    enqueue(x, h - 1);
  }
  for (let y = 1; y < h - 1; y++) {
    enqueue(0, y);
    enqueue(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    d[idx * 4 + 3] = 0;
    const x = idx % w;
    const y = (idx - x) / w;
    enqueue(x + 1, y);
    enqueue(x - 1, y);
    enqueue(x, y + 1);
    enqueue(x, y - 1);
  }

  tctx.putImageData(imgData, 0, 0);
  return tmp;
}

function drawEmblemTileCanvas(
  canvas: HTMLCanvasElement,
  project: FlagshipProject,
  logoImg: HTMLImageElement | null
) {
  const s = canvas.width;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, s, s);

  if (logoImg && imgHasPixels(logoImg)) {
    const pad = project.slug === "justifui" ? 18 : 26;
    const avail = s - pad * 2;
    const source: CanvasImageSource =
      project.slug === "justifui" ? stripExteriorWhiteBorder(logoImg) : logoImg;
    const scale = Math.min(avail / logoImg.naturalWidth, avail / logoImg.naturalHeight);
    const dw = logoImg.naturalWidth * scale;
    const dh = logoImg.naturalHeight * scale;
    const dx = (s - dw) / 2;
    const dy = (s - dh) / 2;

    ctx.save();
    ctx.imageSmoothingEnabled = project.slug !== "binhi";
    if (project.slug === "kubo") {
      ctx.beginPath();
      ctx.roundRect(dx, dy, dw, dh, Math.min(dw, dh) * 0.22);
      ctx.clip();
    }
    ctx.drawImage(source, dx, dy, dw, dh);
    ctx.restore();
  } else if (project.slug === "agap-ckd") {
    // Crisp standalone hexagonal pulse emblem (transparent outside hexagon)
    const cx = s / 2;
    const cy = s / 2;
    const r = s * 0.36;
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const ang = (k / 6) * Math.PI * 2 - Math.PI / 2;
      const px = cx + Math.cos(ang) * r;
      const py = cy + Math.sin(ang) * r;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = "rgba(32, 23, 21, 0.88)";
    ctx.fill();
    ctx.strokeStyle = "#E2846E";
    ctx.lineWidth = 16;
    ctx.lineJoin = "round";
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - r * 0.56, cy);
    ctx.lineTo(cx - r * 0.22, cy);
    ctx.lineTo(cx - r * 0.08, cy - r * 0.36);
    ctx.lineTo(cx + r * 0.14, cy + r * 0.36);
    ctx.lineTo(cx + r * 0.28, cy);
    ctx.lineTo(cx + r * 0.56, cy);
    ctx.strokeStyle = "#F2ECE2";
    ctx.lineWidth = 16;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  }
}

function imgHasPixels(img: HTMLImageElement) {
  return img.complete && img.naturalWidth > 0 && img.naturalHeight > 0;
}

function wrappedDelta(index: number, activeFloat: number, count: number): number {
  const raw = index - activeFloat;
  return ((((raw + count / 2) % count) + count) % count) - count / 2;
}

function LeftOrbitalScreenMesh({
  project,
  index,
  count,
  activeIdx,
  smoothFloatRef,
  velocityRef,
  isDark,
  isPortrait,
  tier,
  onFocusIndex,
  onOpenCaseStudy,
}: {
  project: FlagshipProject;
  index: number;
  count: number;
  activeIdx: number;
  smoothFloatRef: MutableRefObject<number>;
  velocityRef: MutableRefObject<number>;
  isDark: boolean;
  isPortrait: boolean;
  tier: GraphicsTier;
  onFocusIndex: (idx: number) => void;
  onOpenCaseStudy: (slug: FlagshipProject["slug"]) => void;
}) {
  const budget = TIER_BUDGETS[tier];
  const { setCursorLabel } = useStudioCursor();
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const textureRef = useRef<THREE.CanvasTexture | null>(null);
  const hoveredRef = useRef(false);
  const hoverAmtRef = useRef(0);
  const cursorUvRef = useRef({ x: 0.5, y: 0.5 });

  const shaderConfig = useMemo(
    () => ({
      vertexShader: LEFT_VERT,
      fragmentShader: LEFT_FRAG,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uMap: { value: null as THREE.Texture | null },
        uSize: { value: new THREE.Vector2(1.88, 1.18) },
        uRadius: { value: 0.08 },
        uTube: { value: 0.035 },
        uVel: { value: 0 },
        uHover: { value: 0 },
        uFocus: { value: 1 },
        uOpacity: { value: 1 },
        uTime: { value: 0 },
        uSeed: { value: index * 1.73 + 0.5 },
        uCursor: { value: new THREE.Vector2(0.5, 0.5) },
        uPar: { value: new THREE.Vector2(0, 0) },
        uDark: { value: 0 },
      },
    }),
    [index]
  );

  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = budget.orbitalScreenW;
    canvas.height = budget.orbitalScreenH;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.anisotropy = budget.anisotropy;
    textureRef.current = texture;

    const src = project.images[0]?.src;
    const cached = getCachedOrbitalImage(src);
    drawContainFrameCanvas(canvas, cached, "#D98852");
    texture.needsUpdate = true;

    const mat = matRef.current;
    if (mat) {
      mat.uniforms.uMap.value = texture;
    }

    let cancelled = false;
    if (src && !cached) {
      void loadCachedOrbitalImage(src).then((img) => {
        if (cancelled || !img) return;
        drawContainFrameCanvas(canvas, img, "#D98852");
        texture.needsUpdate = true;
      });
    }

    return () => {
      cancelled = true;
      if (textureRef.current === texture) textureRef.current = null;
      texture.dispose();
    };
  }, [budget.anisotropy, budget.orbitalScreenH, budget.orbitalScreenW, project.images]);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    const mat = matRef.current;
    if (!mesh || !mat) return;

    const d = wrappedDelta(index, smoothFloatRef.current, count);
    const absD = Math.abs(d);
    const theta = d * 0.84;

    const x = isPortrait
      ? Math.sin(theta) * 2.45
      : -2.26 - (1 - Math.cos(theta)) * 0.72;
    const y = isPortrait
      ? 0.86 - (1 - Math.cos(theta)) * 0.24
      : Math.sin(theta) * 1.68;
    const z = isPortrait ? -absD * 0.55 : -absD * 0.42;
    const scale = isPortrait
      ? Math.max(0.56, 0.92 - absD * 0.24)
      : Math.max(0.58, 1 - absD * 0.26);
    const focus = Math.max(0, 1 - absD * 1.15);
    const opacity = Math.max(0, 1 - Math.max(0, absD - 0.85) * 1.35);

    mesh.position.set(x, y, z);
    mesh.rotation.set(
      0,
      hoveredRef.current ? (cursorUvRef.current.x - 0.5) * 0.08 : isPortrait ? 0 : 0.05,
      isPortrait ? -d * 0.12 : -d * 0.26
    );
    mesh.scale.setScalar(scale);
    mesh.visible = opacity > 0.02;

    const alphaDamp = 1 - Math.exp(-10 * Math.min(delta, 0.05));
    hoverAmtRef.current = THREE.MathUtils.lerp(
      hoverAmtRef.current,
      hoveredRef.current ? 1 : 0,
      alphaDamp
    );

    const u = mat.uniforms;
    if (!u.uMap.value && textureRef.current) {
      u.uMap.value = textureRef.current;
    }
    u.uHover.value = hoverAmtRef.current;
    u.uFocus.value = focus;
    u.uOpacity.value = opacity;
    u.uVel.value = velocityRef.current;
    u.uTube.value = 0.032 * focus + hoverAmtRef.current * 0.062;
    u.uTime.value = state.clock.elapsedTime;
    u.uDark.value = isDark ? 1 : 0;
    u.uCursor.value.set(cursorUvRef.current.x, cursorUvRef.current.y);
    u.uPar.value.set(
      (cursorUvRef.current.x - 0.5) * 2,
      (cursorUvRef.current.y - 0.5) * 2
    );
  });

  const isCentered = index === activeIdx;

  return (
    <mesh
      ref={meshRef}
      onPointerOver={(e) => {
        e.stopPropagation();
        hoveredRef.current = true;
        if (e.uv) cursorUvRef.current = { x: e.uv.x, y: e.uv.y };
        setCursorLabel(isCentered ? "READ CASE STUDY" : "FOCUS PROJECT");
      }}
      onPointerMove={(e) => {
        e.stopPropagation();
        if (e.uv) cursorUvRef.current = { x: e.uv.x, y: e.uv.y };
        setCursorLabel(isCentered ? "READ CASE STUDY" : "FOCUS PROJECT");
      }}
      onPointerOut={() => {
        hoveredRef.current = false;
        setCursorLabel(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (isCentered) onOpenCaseStudy(project.slug);
        else onFocusIndex(index);
      }}
    >
      <planeGeometry args={[1.88, 1.18, budget.planeSegX, budget.planeSegY]} />
      <shaderMaterial ref={matRef} args={[shaderConfig]} />
    </mesh>
  );
}

function RightOrbitalEmblemMesh({
  project,
  index,
  count,
  activeIdx,
  smoothFloatRef,
  isPortrait,
  tier,
  onFocusIndex,
  onOpenCaseStudy,
}: {
  project: FlagshipProject;
  index: number;
  count: number;
  activeIdx: number;
  smoothFloatRef: MutableRefObject<number>;
  isPortrait: boolean;
  tier: GraphicsTier;
  onFocusIndex: (idx: number) => void;
  onOpenCaseStudy: (slug: FlagshipProject["slug"]) => void;
}) {
  const budget = TIER_BUDGETS[tier];
  const { setCursorLabel } = useStudioCursor();
  const groupRef = useRef<THREE.Group>(null);
  const hoveredRef = useRef(false);
  const hoverPosRef = useRef({ x: 0, y: 0 });
  const frontMatRef = useRef<THREE.MeshBasicMaterial>(null);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = budget.orbitalEmblemSize;
    canvas.height = budget.orbitalEmblemSize;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = budget.anisotropy;

    const cached = getCachedOrbitalImage(project.logoSrc);
    drawEmblemTileCanvas(canvas, project, cached);
    texture.needsUpdate = true;

    if (frontMatRef.current) {
      frontMatRef.current.map = texture;
      frontMatRef.current.needsUpdate = true;
    }

    let cancelled = false;
    if (project.logoSrc && !cached) {
      void loadCachedOrbitalImage(project.logoSrc).then((img) => {
        if (cancelled || !img) return;
        drawEmblemTileCanvas(canvas, project, img);
        texture.needsUpdate = true;
      });
    }

    return () => {
      cancelled = true;
      texture.dispose();
    };
  }, [budget.anisotropy, budget.orbitalEmblemSize, project]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const d = wrappedDelta(index, smoothFloatRef.current, count);
    const absD = Math.abs(d);
    const theta = d * 0.84;

    const x = isPortrait
      ? 0.78 + Math.sin(theta) * 1.9
      : 1.62 + (1 - Math.cos(theta)) * 1.85;
    const y = isPortrait
      ? 0.52 - (1 - Math.cos(theta)) * 0.25
      : Math.sin(theta) * 1.64;
    const z = isPortrait ? -absD * 0.45 + 0.12 : -absD * 0.45;
    const scale = isPortrait
      ? 0.54 * Math.max(0.55, 1 - absD * 0.28)
      : Math.max(0.58, 1 - absD * 0.26);
    const opacity = isPortrait
      ? Math.max(0, 1 - absD * 1.45)
      : Math.max(0, 1 - Math.max(0, absD - 0.85) * 1.35);

    group.position.set(x, y, z);
    group.visible = opacity > 0.02;

    const targetRotX = hoveredRef.current ? -hoverPosRef.current.y * 0.22 : 0;
    const targetRotY = (isPortrait ? -0.06 : -0.14) + (hoveredRef.current ? hoverPosRef.current.x * 0.26 : 0);
    const a = 1 - Math.exp(-10 * Math.min(delta, 0.05));
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetRotX, a);
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotY, a);
    group.rotation.z = isPortrait ? -d * 0.2 : d * 0.42;

    const targetScale = scale * (hoveredRef.current ? 1.05 : 1.0);
    group.scale.setScalar(THREE.MathUtils.lerp(group.scale.x, targetScale, a));
  });

  const isCentered = index === activeIdx;

  return (
    <group
      ref={groupRef}
      onPointerOver={(e) => {
        e.stopPropagation();
        hoveredRef.current = true;
        if (e.uv) hoverPosRef.current = { x: e.uv.x - 0.5, y: e.uv.y - 0.5 };
        setCursorLabel(isCentered ? "READ CASE STUDY" : "FOCUS PROJECT");
      }}
      onPointerMove={(e) => {
        e.stopPropagation();
        if (e.uv) hoverPosRef.current = { x: e.uv.x - 0.5, y: e.uv.y - 0.5 };
      }}
      onPointerOut={() => {
        hoveredRef.current = false;
        setCursorLabel(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (isCentered) onOpenCaseStudy(project.slug);
        else onFocusIndex(index);
      }}
    >
      {/* Standalone Natural-Shape Project Emblem */}
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[0.72, 0.72]} />
        <meshBasicMaterial
          ref={frontMatRef}
          transparent
          alphaTest={0.02}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

export function OrbitalStage3D({
  projects,
  activeIdx,
  smoothFloatRef,
  velocityRef,
  theme,
  isPortrait = false,
  tier = "desktop",
  onFocusIndex,
  onOpenCaseStudy,
}: {
  projects: FlagshipProject[];
  activeIdx: number;
  smoothFloatRef: MutableRefObject<number>;
  velocityRef: MutableRefObject<number>;
  theme: StudioTheme;
  isPortrait?: boolean;
  tier?: GraphicsTier;
  onFocusIndex: (idx: number) => void;
  onOpenCaseStudy: (slug: FlagshipProject["slug"]) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [hasMountedCanvas, setHasMountedCanvas] = useState(false);
  const budget = TIER_BUDGETS[tier];

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const activeObs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView(entry.isIntersecting);
          if (entry.isIntersecting) setHasMountedCanvas(true);
        }
      },
      { rootMargin: "120px 0px" }
    );
    const mountObs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          setHasMountedCanvas(true);
          mountObs.disconnect();
        }
      },
      { rootMargin: isPortrait ? "480px 0px" : "960px 0px" }
    );

    activeObs.observe(el);
    mountObs.observe(el);

    const idleMount = window.setTimeout(() => setHasMountedCanvas(true), 1200);

    return () => {
      window.clearTimeout(idleMount);
      activeObs.disconnect();
      mountObs.disconnect();
    };
  }, [isPortrait]);

  const isDark = theme === "darkroom";
  const shouldMountCanvas = hasMountedCanvas || inView;

  return (
    <div ref={wrapRef} className="absolute inset-0 z-10">
      {shouldMountCanvas && (
        <Canvas
          frameloop={inView ? "always" : "demand"}
          dpr={[1, budget.dprMax]}
          camera={{
            position: [0, 0, isPortrait ? 6.85 : 7.0],
            fov: isPortrait ? 44 : 36,
            near: 0.1,
            far: 30,
          }}
          gl={{
            alpha: true,
            antialias: tier === "desktop",
            powerPreference: "high-performance",
          }}
        >
          <ambientLight intensity={isDark ? 1.15 : 1.45} />
          <directionalLight position={[2.2, 3.5, 4.5]} intensity={1.85} color="#FFF4E6" />
          <pointLight position={[-2.5, -1.5, 2.5]} intensity={0.85} color="#D98852" />

          {projects.map((project, idx) => (
            <LeftOrbitalScreenMesh
              key={`left-${project.slug}`}
              project={project}
              index={idx}
              count={projects.length}
              activeIdx={activeIdx}
              smoothFloatRef={smoothFloatRef}
              velocityRef={velocityRef}
              isDark={isDark}
              isPortrait={isPortrait}
              tier={tier}
              onFocusIndex={onFocusIndex}
              onOpenCaseStudy={onOpenCaseStudy}
            />
          ))}

          {!isPortrait &&
            projects.map((project, idx) => (
              <RightOrbitalEmblemMesh
                key={`right-${project.slug}`}
                project={project}
                index={idx}
                count={projects.length}
                activeIdx={activeIdx}
                smoothFloatRef={smoothFloatRef}
                isPortrait={isPortrait}
                tier={tier}
                onFocusIndex={onFocusIndex}
                onOpenCaseStudy={onOpenCaseStudy}
              />
            ))}
        </Canvas>
      )}
    </div>
  );
}
