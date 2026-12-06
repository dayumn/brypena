#!/usr/bin/env node
/**
 * Build the Bryant Peña pixel wordmark SVGs.
 *
 *   node scripts/brand/make-wordmark.mjs            # build all presets
 *   node scripts/brand/make-wordmark.mjs --fetch-font
 *
 * Outputs self-contained SVG outlines to public/brand/. No font file is
 * embedded, so the mark works anywhere an <img> or inline SVG works.
 *
 * Glyph skeleton: Handjet by Rosetta / David Březina, SIL OFL 1.1.
 * The wordmark composition (case mixing, italic line, shadow, ransom
 * treatments) is original.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { grid, boundary, CELL, FONT_PATH } from "./pixel.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, "..", "..", "public", "brand");
const FONT_URL =
  "https://raw.githubusercontent.com/google/fonts/main/ofl/handjet/Handjet%5BELGR%2CELSH%2Cwght%5D.ttf";

// ---------- small helpers ----------
const round = (n) => Math.round(n * 100) / 100;
const apply = (p, m) => [m.a * p[0] + m.c * p[1] + m.e, m.b * p[0] + m.d * p[1] + m.f];

const T = (x, y) => ({ a: 1, b: 0, c: 0, d: 1, e: x, f: y });
const S = (s) => ({ a: s, b: 0, c: 0, d: s, e: 0, f: 0 });
const R = (deg) => {
  const r = (deg * Math.PI) / 180;
  return { a: Math.cos(r), b: Math.sin(r), c: -Math.sin(r), d: Math.cos(r), e: 0, f: 0 };
};
const K = (kx) => ({ a: 1, b: 0, c: kx, d: 1, e: 0, f: 0 });
function multiply(m1, m2) {
  return {
    a: m1.a * m2.a + m1.c * m2.b,
    b: m1.b * m2.a + m1.d * m2.b,
    c: m1.a * m2.c + m1.c * m2.d,
    d: m1.b * m2.c + m1.d * m2.d,
    e: m1.a * m2.e + m1.c * m2.f + m1.e,
    f: m1.b * m2.e + m1.d * m2.f + m1.f,
  };
}
const mul = (...ms) => ms.reduce((acc, m) => multiply(acc, m));
const fmt = (m) => `matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map(round).join(" ")})`;
const colorKey = (hex) => hex.replace("#", "");

function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- patterns for the cut-paper variant ----------
function defs(colors, types) {
  const out = [];
  const P = CELL;
  for (const { name, color } of colors) {
    if (types.has("diag")) {
      out.push(
        `<pattern id="${name}-diag" patternUnits="userSpaceOnUse" width="${P * 2}" height="${P * 2}" patternTransform="rotate(45)">` +
          `<rect width="${P * 2}" height="${P * 2}" fill="${color}"/>` +
          `<rect x="${P * 1.2}" width="${P * 0.55}" height="${P * 2}" fill="#ffffff"/>` +
          `</pattern>`
      );
    }
    if (types.has("h")) {
      out.push(
        `<pattern id="${name}-h" patternUnits="userSpaceOnUse" width="${P}" height="${P * 2}">` +
          `<rect width="${P}" height="${P}" fill="${color}"/>` +
          `</pattern>`
      );
    }
    if (types.has("dot")) {
      out.push(
        `<pattern id="${name}-dot" patternUnits="userSpaceOnUse" width="${P * 2}" height="${P * 2}">` +
          `<rect x="${P / 2}" y="${P / 2}" width="${P}" height="${P}" fill="${color}"/>` +
          `</pattern>`
      );
    }
    if (types.has("check")) {
      out.push(
        `<pattern id="${name}-check" patternUnits="userSpaceOnUse" width="${P * 2}" height="${P * 2}">` +
          `<rect width="${P * 2}" height="${P * 2}" fill="${color}"/>` +
          `<rect width="${P}" height="${P}" fill="#ffffff"/>` +
          `<rect x="${P}" y="${P}" width="${P}" height="${P}" fill="#ffffff"/>` +
          `</pattern>`
      );
    }
  }
  return out.length ? `<defs>${out.join("")}</defs>` : "";
}

function shadowFilter(opacity, dx, dy) {
  return (
    `<filter id="drop" x="-25%" y="-25%" width="150%" height="150%">` +
    `<feDropShadow dx="${dx}" dy="${dy}" stdDeviation="0" flood-color="#000" flood-opacity="${opacity}"/>` +
    `</filter>`
  );
}

// ---------- one line ----------
function buildLine(text, { color, seed, treatments, shear = 0, jitter = true, tracking = CELL * 0.7 }) {
  const rnd = mulberry32(seed);
  let pen = 0;
  const glyphs = [];
  const bbox = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };

  [...text].forEach((ch, i) => {
    if (ch === " ") {
      pen += 1440 + tracking;
      return;
    }
    const G = grid(ch);
    const loops = boundary(G);

    let m = T(pen + G.x0, 0);
    if (shear) m = mul(m, K(shear));
    m = mul(m, T(0, -G.topY));

    if (jitter) {
      const cx = (G.cols * CELL) / 2;
      const cy = (G.rows * CELL) / 2;
      const rot = (rnd() * 2 - 1) * 1.4;
      const sc = 0.99 + rnd() * 0.02;
      const dy = (rnd() * 2 - 1) * CELL * 0.07;
      const dx = (rnd() * 2 - 1) * CELL * 0.015;
      m = mul(m, T(cx, cy), R(rot), S(sc), T(-cx + dx, -cy + dy));
    }

    for (const l of loops) {
      for (const p of l) {
        const [px, py] = apply(p, m);
        bbox.minX = Math.min(bbox.minX, px);
        bbox.minY = Math.min(bbox.minY, py);
        bbox.maxX = Math.max(bbox.maxX, px);
        bbox.maxY = Math.max(bbox.maxY, py);
      }
    }

    const t = treatments[i % treatments.length];
    const d = loops
      .map((l) => "M" + l.map(([x, y]) => round(x) + " " + round(y)).join("L") + "Z")
      .join("");

    let paint;
    if (t === "outline") {
      paint = `fill="none" stroke="${color}" stroke-width="${CELL * 0.4}" stroke-linejoin="miter"`;
    } else if (t === "solid") {
      paint = `fill="${color}"`;
    } else {
      paint = `fill="url(#${colorKey(color)}-${t})"`;
    }

    glyphs.push(`<path transform="${fmt(m)}" d="${d}" ${paint} fill-rule="evenodd"/>`);
    pen += G.adv + tracking;
  });

  return { glyphs, width: pen, bbox };
}

// ---------- wordmark ----------
function makeWordmark(opts) {
  const {
    line1 = "BRYanT",
    line2 = "Peña",
    label = "Bryant Peña",
    color1 = "#2060df",
    color2 = "#33373a",
    seed = 7,
    gap = 0.2,
    t1 = ["solid"],
    t2 = ["solid"],
    align = "center",
    shadow = true,
    shadowOpacity = 0.2,
    shear = -0.2,
    tracking = CELL * 0.25,
    jitter = false,
  } = opts;

  const H = grid("B").topY;
  const baseline2 = H * (1 + gap);

  const L1 = buildLine(line1, { color: color1, seed, treatments: t1, tracking, jitter });
  const L2 = buildLine(line2, {
    color: color2,
    seed: seed + 101,
    treatments: t2,
    shear,
    tracking,
    jitter,
  });

  const w1 = L1.bbox.maxX - L1.bbox.minX;
  const w2 = L2.bbox.maxX - L2.bbox.minX;
  const W = Math.max(w1, w2);
  const dx1 = align === "center" ? (W - w1) / 2 - L1.bbox.minX : 0;
  const dx2 = align === "center" ? (W - w2) / 2 - L2.bbox.minX : 0;

  const pad = CELL * 2;
  const bb = {
    minX: Math.min(L1.bbox.minX + dx1, L2.bbox.minX + dx2),
    minY: Math.min(L1.bbox.minY, L2.bbox.minY + baseline2),
    maxX: Math.max(L1.bbox.maxX + dx1, L2.bbox.maxX + dx2),
    maxY: Math.max(L1.bbox.maxY, L2.bbox.maxY + baseline2),
  };
  const vbX = bb.minX - pad;
  const vbY = bb.minY - pad;
  const vbW = bb.maxX - bb.minX + pad * 2;
  const vbH = bb.maxY - bb.minY + pad * 2;

  const body =
    `<g transform="translate(${round(dx1)} 0)">${L1.glyphs.join("")}</g>` +
    `<g transform="translate(${round(dx2)} ${round(baseline2)})"${shadow ? ' filter="url(#drop)"' : ""}>` +
    `${L2.glyphs.join("")}</g>`;

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}" ` +
    `viewBox="${round(vbX)} ${round(vbY)} ${round(vbW)} ${round(vbH)}" ` +
    `width="1200" height="${round((1200 * vbH) / vbW)}">` +
    `<title>${label}</title>` +
    `<!-- Glyph skeleton: Handjet (SIL OFL 1.1) by Rosetta / David Brezina. Wordmark composition original. -->` +
    defs(
      [
        { name: colorKey(color1), color: color1 },
        { name: colorKey(color2), color: color2 },
      ],
      new Set([...t1, ...t2])
    ) +
    (shadow ? shadowFilter(shadowOpacity, CELL * 0.32, CELL * 0.42) : "") +
    body +
    `</svg>`
  );
}

// ---------- presets ----------
const FAITHFUL = {
  line1: "BRYanT",
  line2: "Peña",
  t1: ["solid"],
  t2: ["solid"],
  gap: 0.2,
  align: "center",
  shadow: true,
  shadowOpacity: 0.2,
  shear: -0.2,
  jitter: false,
  tracking: CELL * 0.25,
};

const PRESETS = {
  "bryant-pena-blue.svg": { ...FAITHFUL },
  "bryant-pena-warm.svg": { ...FAITHFUL, color1: "#C26D3A", color2: "#171614" },
  "bryant-pena-night.svg": {
    ...FAITHFUL,
    color1: "#D98852",
    color2: "#F2ECE2",
    shadow: false,
  },
  "bryant-pena-ransom.svg": {
    line1: "BryaNt",
    line2: "PeÑa",
    t1: ["solid", "outline", "diag", "solid", "solid", "outline"],
    t2: ["solid", "diag", "solid", "outline"],
    gap: 0.26,
    align: "left",
    shadow: false,
    shear: -0.14,
    jitter: true,
    tracking: CELL * 0.7,
  },
};

async function fetchFont() {
  fs.mkdirSync(path.dirname(FONT_PATH), { recursive: true });
  console.log("Downloading Handjet…");
  const res = await fetch(FONT_URL);
  if (!res.ok) throw new Error(`Font download failed: ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(FONT_PATH, buf);
  console.log(`Saved ${FONT_PATH} (${buf.length} bytes)`);
}

async function main() {
  const args = new Set(process.argv.slice(2));
  if (args.has("--fetch-font")) {
    await fetchFont();
    return;
  }
  if (!fs.existsSync(FONT_PATH)) {
    console.error(`Handjet.ttf not found at ${FONT_PATH}`);
    console.error("Run: node scripts/brand/make-wordmark.mjs --fetch-font");
    process.exit(1);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  for (const [file, opts] of Object.entries(PRESETS)) {
    const svg = makeWordmark(opts);
    fs.writeFileSync(path.join(OUT_DIR, file), svg);
    console.log(`wrote public/brand/${file} (${svg.length} bytes)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

export { makeWordmark, PRESETS };
