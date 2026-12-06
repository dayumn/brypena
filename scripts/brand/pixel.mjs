/**
 * Pixel glyph reconstruction for the Bryant Peña wordmark.
 *
 * Handjet is a variable pixel font. We sample its "element shape" grid into a
 * boolean cell map, then union the filled cells into clean polygon outlines.
 * That gives us compact, crisp geometry we can fill, stroke, or pattern without
 * shipping the font itself.
 *
 * Handjet: SIL Open Font License 1.1 — Rosetta / David Březina.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as fontkit from "fontkit";
import polygonClipping from "polygon-clipping";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FONT_PATH =
  process.env.HANDJET_TTF || path.join(__dirname, ".cache", "Handjet.ttf");
const CELL = 480; // native pixel cell in font units

let FONT = null;
function font() {
  if (!FONT) {
    if (!fs.existsSync(FONT_PATH)) {
      throw new Error(
        `Handjet.ttf not found at ${FONT_PATH}. Run: node make-wordmark.mjs --fetch-font`
      );
    }
    FONT = fontkit.openSync(FONT_PATH);
  }
  return FONT;
}

function subpaths(p) {
  const out = [];
  let cur = null;
  for (const c of p.commands) {
    if (c.command === "moveTo") {
      if (cur) out.push(cur);
      cur = [[c.args[0], c.args[1]]];
    } else if (c.command === "quadraticCurveTo") {
      cur.push([c.args[2], c.args[3]]);
    } else if (c.command === "lineTo") {
      cur.push([c.args[0], c.args[1]]);
    } else if (c.command === "closePath") {
      if (cur) {
        out.push(cur);
        cur = null;
      }
    }
  }
  if (cur) out.push(cur);
  return out;
}

function inside(polys, x, y) {
  let wind = 0;
  for (const poly of polys) {
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      if (a[1] <= y) {
        if (b[1] > y && (b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1]) > 0) wind++;
      } else if (b[1] <= y && (b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1]) < 0) {
        wind--;
      }
    }
  }
  return wind !== 0;
}

/** Sample one glyph into a pixel-cell grid. */
function grid(ch, { wght = 900, elsh = 2, elgr = 1 } = {}) {
  const v = font().getVariation({ wght, ELSH: elsh, ELGR: elgr });
  const g = v.layout(ch).glyphs[0];
  const sp = subpaths(g.path);
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of sp) {
    for (const [x, y] of p) {
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }
  const x0 = Math.floor(minX / CELL) * CELL;
  const y0 = Math.floor(minY / CELL) * CELL;
  const cols = Math.ceil((maxX - x0) / CELL);
  const rows = Math.ceil((maxY - y0) / CELL);
  const cells = new Set();
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = x0 + c * CELL + CELL / 2;
      const cy = y0 + r * CELL + CELL / 2;
      if (inside(sp, cx, cy)) cells.add(c + "," + r);
    }
  }
  return { ch, cols, rows, cells, x0, y0, adv: g.advanceWidth, topY: y0 + rows * CELL };
}

/** Union the filled cells into clean polygon rings (local y-down coords). */
function boundary(gridObj) {
  const { cols, rows, cells } = gridObj;
  const squares = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!cells.has(c + "," + r)) continue;
      const x = c * CELL;
      const y = (rows - 1 - r) * CELL;
      squares.push([[[x, y], [x + CELL, y], [x + CELL, y + CELL], [x, y + CELL]]]);
    }
  }
  if (!squares.length) return [];
  const merged = polygonClipping.union(squares);
  const loops = [];
  for (const poly of merged) for (const ring of poly) loops.push(ring);
  return loops;
}

export { grid, boundary, CELL, FONT_PATH };
