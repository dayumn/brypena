import * as THREE from "three";

export interface PBRTextureSet {
  map?: THREE.CanvasTexture;
  bumpMap?: THREE.CanvasTexture;
  roughnessMap?: THREE.CanvasTexture;
}

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  {
    colorSpace = THREE.NoColorSpace,
    repeatX = 1,
    repeatY = 1,
    anisotropy = 8,
  }: { colorSpace?: THREE.ColorSpace; repeatX?: number; repeatY?: number; anisotropy?: number } = {}
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = colorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

const pbrCache = new Map<string, PBRTextureSet>();

/**
 * Generates warm architectural oak (daylight) or walnut (darkroom) PBR maps.
 */
export function createWoodPBR(
  mode: "daylight" | "darkroom",
  size = 512
): PBRTextureSet {
  const key = `wood-${mode}-${size}`;
  const cached = pbrCache.get(key);
  if (cached) return cached;

  const scale = size / 512;
  const rng = mulberry32(mode === "daylight" ? 4109 : 8821);

  const [albedoCanvas, albedoCtx] = makeCanvas(size, size);
  const [bumpCanvas, bumpCtx] = makeCanvas(size, size);
  const [roughCanvas, roughCtx] = makeCanvas(size, size);

  const baseColor = mode === "daylight" ? [196, 160, 120] : [82, 58, 42];
  const grainDark = mode === "daylight" ? [154, 114, 76] : [52, 36, 25];
  const plankCount = 5;
  const plankH = size / plankCount;

  albedoCtx.fillStyle = `rgb(${baseColor[0]}, ${baseColor[1]}, ${baseColor[2]})`;
  albedoCtx.fillRect(0, 0, size, size);
  bumpCtx.fillStyle = "rgb(140, 140, 140)";
  bumpCtx.fillRect(0, 0, size, size);
  roughCtx.fillStyle = "rgb(165, 165, 165)";
  roughCtx.fillRect(0, 0, size, size);

  const grainCount = Math.round(90 * scale);
  const poreCount = Math.round(220 * scale);

  for (let p = 0; p < plankCount; p++) {
    const y0 = p * plankH;
    const toneShift = (rng() - 0.5) * 14;
    const r = Math.min(255, Math.max(0, Math.round(baseColor[0] + toneShift)));
    const g = Math.min(255, Math.max(0, Math.round(baseColor[1] + toneShift * 0.8)));
    const b = Math.min(255, Math.max(0, Math.round(baseColor[2] + toneShift * 0.6)));
    albedoCtx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    albedoCtx.fillRect(0, y0, size, plankH);

    // Cathedral grain fibers
    for (let i = 0; i < grainCount; i++) {
      const fy = y0 + rng() * plankH;
      const amp = (2 + rng() * 6) * scale;
      const freq = (0.005 + rng() * 0.012) / Math.max(0.5, scale);
      const phase = rng() * Math.PI * 2;
      const alpha = 0.06 + rng() * 0.14;

      albedoCtx.strokeStyle = `rgba(${grainDark[0]}, ${grainDark[1]}, ${grainDark[2]}, ${alpha})`;
      albedoCtx.lineWidth = (0.8 + rng() * 1.4) * scale;
      albedoCtx.beginPath();

      bumpCtx.strokeStyle = `rgba(90, 90, 90, ${alpha * 1.1})`;
      bumpCtx.lineWidth = albedoCtx.lineWidth;
      bumpCtx.beginPath();

      roughCtx.strokeStyle = `rgba(210, 210, 210, ${alpha * 0.9})`;
      roughCtx.lineWidth = albedoCtx.lineWidth;
      roughCtx.beginPath();

      for (let x = 0; x <= size; x += 16) {
        const dy = Math.sin(x * freq + phase) * amp;
        if (x === 0) {
          albedoCtx.moveTo(x, fy + dy);
          bumpCtx.moveTo(x, fy + dy);
          roughCtx.moveTo(x, fy + dy);
        } else {
          albedoCtx.lineTo(x, fy + dy);
          bumpCtx.lineTo(x, fy + dy);
          roughCtx.lineTo(x, fy + dy);
        }
      }
      albedoCtx.stroke();
      bumpCtx.stroke();
      roughCtx.stroke();
    }

    // Fine wood pores
    for (let k = 0; k < poreCount; k++) {
      const px = rng() * size;
      const py = y0 + rng() * plankH;
      const len = (6 + rng() * 20) * scale;
      albedoCtx.fillStyle = `rgba(${grainDark[0] - 15}, ${grainDark[1] - 12}, ${grainDark[2] - 10}, 0.12)`;
      albedoCtx.fillRect(px, py, len, 1);
      bumpCtx.fillStyle = "rgba(70, 70, 70, 0.25)";
      bumpCtx.fillRect(px, py, len, 1);
    }

    // Subtle plank seam
    albedoCtx.fillStyle = "rgba(32, 22, 14, 0.18)";
    albedoCtx.fillRect(0, y0, size, 1.5);
    bumpCtx.fillStyle = "rgb(45, 45, 45)";
    bumpCtx.fillRect(0, y0, size, 2);
  }

  const out: PBRTextureSet = {
    map: configureTexture(albedoCanvas, { colorSpace: THREE.SRGBColorSpace, repeatX: 1, repeatY: 1, anisotropy: 4 }),
    bumpMap: configureTexture(bumpCanvas, { repeatX: 1, repeatY: 1, anisotropy: 4 }),
    roughnessMap: configureTexture(roughCanvas, { repeatX: 1, repeatY: 1, anisotropy: 4 }),
  };
  pbrCache.set(key, out);
  return out;
}

/**
 * Generates matte limewash plaster PBR maps for the studio walls.
 */
export function createPlasterPBR(
  mode: "daylight" | "darkroom",
  size = 512
): PBRTextureSet {
  const key = `plaster-${mode}-${size}`;
  const cached = pbrCache.get(key);
  if (cached) return cached;

  const scale = size / 512;
  const rng = mulberry32(mode === "daylight" ? 1903 : 7411);

  const [albedoCanvas, albedoCtx] = makeCanvas(size, size);
  const [bumpCanvas, bumpCtx] = makeCanvas(size, size);
  const [roughCanvas, roughCtx] = makeCanvas(size, size);

  albedoCtx.fillStyle = mode === "daylight" ? "#EFEAE0" : "#1C1A18";
  albedoCtx.fillRect(0, 0, size, size);
  bumpCtx.fillStyle = "rgb(128, 128, 128)";
  bumpCtx.fillRect(0, 0, size, size);
  roughCtx.fillStyle = "rgb(232, 232, 232)";
  roughCtx.fillRect(0, 0, size, size);

  const cloudCount = Math.round(75 * scale);
  for (let i = 0; i < cloudCount; i++) {
    const cx = rng() * size;
    const cy = rng() * size;
    const r = (40 + rng() * 110) * scale;
    const grad = albedoCtx.createRadialGradient(cx, cy, 4, cx, cy, r);
    const bright = rng() > 0.5;
    const c =
      mode === "daylight"
        ? bright
          ? "rgba(250, 246, 238, 0.09)"
          : "rgba(218, 209, 194, 0.08)"
        : bright
          ? "rgba(44, 39, 35, 0.14)"
          : "rgba(18, 16, 14, 0.14)";
    grad.addColorStop(0, c);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    albedoCtx.fillStyle = grad;
    albedoCtx.fillRect(cx - r, cy - r, r * 2, r * 2);

    const bGrad = bumpCtx.createRadialGradient(cx, cy, 4, cx, cy, r * 0.7);
    bGrad.addColorStop(0, bright ? "rgba(155,155,155,0.08)" : "rgba(100,100,100,0.08)");
    bGrad.addColorStop(1, "rgba(0,0,0,0)");
    bumpCtx.fillStyle = bGrad;
    bumpCtx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  const speckCount = Math.round(1800 * scale);
  for (let i = 0; i < speckCount; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const w = 1 + rng() * 1.4;
    albedoCtx.fillStyle =
      mode === "daylight" ? "rgba(140, 128, 114, 0.06)" : "rgba(255, 240, 220, 0.025)";
    albedoCtx.fillRect(x, y, w, w);
    bumpCtx.fillStyle = rng() > 0.5 ? "rgba(175,175,175,0.22)" : "rgba(85,85,85,0.22)";
    bumpCtx.fillRect(x, y, w, w);
  }

  const out: PBRTextureSet = {
    map: configureTexture(albedoCanvas, { colorSpace: THREE.SRGBColorSpace, repeatX: 1, repeatY: 1, anisotropy: 4 }),
    bumpMap: configureTexture(bumpCanvas, { repeatX: 1, repeatY: 1, anisotropy: 4 }),
    roughnessMap: configureTexture(roughCanvas, { repeatX: 1, repeatY: 1, anisotropy: 4 }),
  };
  pbrCache.set(key, out);
  return out;
}

/**
 * Generates heathered wool felt desk mat PBR maps.
 */
export function createFeltPBR(): PBRTextureSet {
  const size = 512;
  const rng = mulberry32(3192);
  const [albedoCanvas, albedoCtx] = makeCanvas(size, size);
  const [bumpCanvas, bumpCtx] = makeCanvas(size, size);

  albedoCtx.fillStyle = "#3A3733";
  albedoCtx.fillRect(0, 0, size, size);
  bumpCtx.fillStyle = "rgb(128, 128, 128)";
  bumpCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 8000; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const angle = rng() * Math.PI;
    const len = 2 + rng() * 4;
    const shade = 44 + Math.floor(rng() * 34);
    albedoCtx.strokeStyle = `rgba(${shade + 4}, ${shade}, ${shade - 3}, 0.35)`;
    albedoCtx.lineWidth = 0.8;
    albedoCtx.beginPath();
    albedoCtx.moveTo(x, y);
    albedoCtx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    albedoCtx.stroke();

    const b = 95 + Math.floor(rng() * 65);
    bumpCtx.strokeStyle = `rgba(${b}, ${b}, ${b}, 0.4)`;
    bumpCtx.lineWidth = 0.9;
    bumpCtx.beginPath();
    bumpCtx.moveTo(x, y);
    bumpCtx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    bumpCtx.stroke();
  }

  return {
    map: configureTexture(albedoCanvas, { colorSpace: THREE.SRGBColorSpace, repeatX: 3, repeatY: 2 }),
    bumpMap: configureTexture(bumpCanvas, { repeatX: 3, repeatY: 2 }),
  };
}

/**
 * Generates micro-brushed anodized aluminum bump & roughness maps.
 */
export function createBrushedAluminumPBR(): PBRTextureSet {
  const size = 512;
  const rng = mulberry32(6041);
  const [bumpCanvas, bumpCtx] = makeCanvas(size, size);
  const [roughCanvas, roughCtx] = makeCanvas(size, size);

  bumpCtx.fillStyle = "rgb(128, 128, 128)";
  bumpCtx.fillRect(0, 0, size, size);
  roughCtx.fillStyle = "rgb(90, 90, 90)";
  roughCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const v = 112 + Math.floor(rng() * 32);
    bumpCtx.fillStyle = `rgb(${v}, ${v}, ${v})`;
    bumpCtx.fillRect(0, y, size, 1);

    const r = 74 + Math.floor(rng() * 36);
    roughCtx.fillStyle = `rgb(${r}, ${r}, ${r})`;
    roughCtx.fillRect(0, y, size, 1);
  }

  return {
    bumpMap: configureTexture(bumpCanvas, { repeatX: 2, repeatY: 2 }),
    roughnessMap: configureTexture(roughCanvas, { repeatX: 2, repeatY: 2 }),
  };
}

/**
 * Generates warm natural granular corkboard PBR maps for the studio wall board.
 */
export function createCorkPBR(): PBRTextureSet {
  const size = 512;
  const rng = mulberry32(9473);
  const [albedoCanvas, albedoCtx] = makeCanvas(size, size);
  const [bumpCanvas, bumpCtx] = makeCanvas(size, size);
  const [roughCanvas, roughCtx] = makeCanvas(size, size);

  albedoCtx.fillStyle = "#B88F62";
  albedoCtx.fillRect(0, 0, size, size);
  bumpCtx.fillStyle = "rgb(128, 128, 128)";
  bumpCtx.fillRect(0, 0, size, size);
  roughCtx.fillStyle = "rgb(228, 228, 228)";
  roughCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 4200; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const w = 1.5 + rng() * 5.5;
    const h = 1.5 + rng() * 4.5;
    const angle = rng() * Math.PI;
    const tone = rng();

    albedoCtx.save();
    albedoCtx.translate(x, y);
    albedoCtx.rotate(angle);
    if (tone < 0.25) {
      albedoCtx.fillStyle = "rgba(132, 92, 54, 0.55)";
    } else if (tone < 0.6) {
      albedoCtx.fillStyle = "rgba(166, 124, 78, 0.52)";
    } else {
      albedoCtx.fillStyle = "rgba(212, 174, 128, 0.48)";
    }
    albedoCtx.fillRect(-w / 2, -h / 2, w, h);
    albedoCtx.restore();

    const b = Math.floor(88 + rng() * 88);
    bumpCtx.fillStyle = `rgba(${b}, ${b}, ${b}, 0.5)`;
    bumpCtx.fillRect(x, y, w * 0.85, h * 0.85);
  }

  return {
    map: configureTexture(albedoCanvas, { colorSpace: THREE.SRGBColorSpace, repeatX: 2, repeatY: 1.5 }),
    bumpMap: configureTexture(bumpCanvas, { repeatX: 2, repeatY: 1.5 }),
    roughnessMap: configureTexture(roughCanvas, { repeatX: 2, repeatY: 1.5 }),
  };
}

/**
 * Generates physical carved / engraved wall lettering ("BRYANT PEÑA") paired with
 * a beveled bump map so overhead & screen light catches the recessed edges naturally.
 */
export function createWallEngravedPBR(
  mode: "daylight" | "darkroom",
  w = 1400,
  h = 260
): PBRTextureSet {
  const key = `engraved-${mode}-${w}x${h}`;
  const cached = pbrCache.get(key);
  if (cached) return cached;

  const scale = w / 2400;
  const [albedoCanvas, albedoCtx] = makeCanvas(w, h);
  const [bumpCanvas, bumpCtx] = makeCanvas(w, h);

  const fontSpec = `800 ${Math.round(228 * scale)}px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif`;
  const letterText = "BRYANT  PEÑA";
  const cx = w / 2;
  const cy = h / 2;

  // 1. Height / Bump map: neutral stone surface with beveled carved recess
  bumpCtx.fillStyle = "rgb(200, 200, 200)";
  bumpCtx.fillRect(0, 0, w, h);
  bumpCtx.save();
  bumpCtx.textAlign = "center";
  bumpCtx.textBaseline = "middle";
  bumpCtx.font = fontSpec;
  bumpCtx.filter = "blur(2px)";
  bumpCtx.fillStyle = "rgb(36, 36, 36)";
  bumpCtx.fillText(letterText, cx, cy);
  bumpCtx.restore();

  // 2. Albedo & micro-ambient-occlusion carved channel
  albedoCtx.clearRect(0, 0, w, h);
  albedoCtx.save();
  albedoCtx.textAlign = "center";
  albedoCtx.textBaseline = "middle";
  albedoCtx.font = fontSpec;

  albedoCtx.fillStyle =
    mode === "daylight" ? "rgba(255, 253, 248, 0.55)" : "rgba(255, 236, 210, 0.16)";
  albedoCtx.fillText(letterText, cx, cy + Math.max(2, Math.round(4 * scale)));

  albedoCtx.fillStyle =
    mode === "daylight" ? "rgba(38, 33, 27, 0.12)" : "rgba(0, 0, 0, 0.45)";
  albedoCtx.fillText(letterText, cx, cy - Math.max(2, Math.round(3 * scale)));

  albedoCtx.fillStyle =
    mode === "daylight" ? "rgba(182, 173, 159, 0.42)" : "rgba(14, 12, 10, 0.65)";
  albedoCtx.fillText(letterText, cx, cy);

  albedoCtx.globalCompositeOperation = "source-atop";
  albedoCtx.shadowColor =
    mode === "daylight" ? "rgba(42, 36, 30, 0.34)" : "rgba(0, 0, 0, 0.72)";
  albedoCtx.shadowBlur = Math.max(4, Math.round(9 * scale));
  albedoCtx.shadowOffsetX = 0;
  albedoCtx.shadowOffsetY = Math.max(3, Math.round(6 * scale));
  albedoCtx.fillStyle =
    mode === "daylight" ? "rgba(196, 187, 173, 0.32)" : "rgba(16, 14, 12, 0.55)";
  albedoCtx.fillText(letterText, cx, cy);
  albedoCtx.restore();

  const mapTex = new THREE.CanvasTexture(albedoCanvas);
  mapTex.colorSpace = THREE.SRGBColorSpace;
  mapTex.anisotropy = 4;
  mapTex.needsUpdate = true;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.anisotropy = 4;
  bumpTex.needsUpdate = true;

  const out: PBRTextureSet = { map: mapTex, bumpMap: bumpTex };
  pbrCache.set(key, out);
  return out;
}

export function createWallEmbossedTexture(mode: "daylight" | "darkroom"): THREE.CanvasTexture {
  return createWallEngravedPBR(mode).map!;
}

export function disposeTextureSet(set: PBRTextureSet | null | undefined) {
  if (!set) return;
  for (const cached of pbrCache.values()) {
    if (cached === set) return;
  }
  set.map?.dispose();
  set.bumpMap?.dispose();
  set.roughnessMap?.dispose();
}
