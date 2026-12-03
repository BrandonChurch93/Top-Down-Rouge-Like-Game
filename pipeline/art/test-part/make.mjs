// The test part: plain test pictures made by code (no generated take), for the pack's tests and its proof.
//   node pipeline/art/test-part/make.mjs      writes the PNGs beside the two part.json; the same bytes on every run
// Drawn at four times the wide window's pixels for 1 L (the mapper's pick D7, work/SAMPLE-MAP.md): the pack
// scales them down as it will a painted source. Every length comes from src/data and config/showcase.json.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodePng } from '../lib/png.mjs';
import { ROOT, sharpest } from '../pack.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const body = JSON.parse(readFileSync(join(HERE, 'test-body', 'part.json'), 'utf8'));
const floor = JSON.parse(readFileSync(join(HERE, 'test-floor', 'part.json'), 'utf8'));
const settings = JSON.parse(readFileSync(join(ROOT, 'src/data/settings.json'), 'utf8'));
const SOURCE_TIMES = 4;
const pxPerL = sharpest().windows.wide * SOURCE_TIMES;
const radiusL = settings[body.size.setting].value;
// the manifest's own word: `size.px` source pixels stand for `times` radii
const R = body.size.px / body.size.times;
if (Math.abs(R - radiusL * pxPerL) > 0.5) throw new Error(`test-body/part.json: size.px must be ${Math.round(radiusL * pxPerL * body.size.times)} (the radius at ${pxPerL} px a L)`);

const SS = 4; // samples a side in a pixel: the edge is smooth, and the same on every run
function draw(w, h, at) {
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) {
      const c = at(x + (i + 0.5) / SS, y + (j + 0.5) / SS);
      if (!c) continue;
      const al = c[3] ?? 1;
      r += c[0] * al; g += c[1] * al; b += c[2] * al; a += al;
    }
    const o = (y * w + x) * 4;
    if (a > 0) { data[o] = Math.round(r / a); data[o + 1] = Math.round(g / a); data[o + 2] = Math.round(b / a); data[o + 3] = Math.round((a / (SS * SS)) * 255); }
  }
  return { width: w, height: h, data };
}
const INK = [24, 22, 28], BONE = [236, 228, 208], RUST = [176, 84, 52], MOSS = [92, 128, 84], SLATE = [84, 104, 132], STRAW = [208, 172, 88];

// A disc of the body's own radius: four quarters, a dark rim, a line a source pixel wide every fourth
// pixel in one quarter (what the scaling does to fine paint), and the middle marked.
function disc(cx, cy, spoke = null, r = R) {
  return (x, y) => {
    const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
    if (d > r) return null;
    if (d > r - 3) return INK;
    if (d < 3) return INK;
    if (spoke !== null) {
      const along = dx * Math.cos(spoke) + dy * Math.sin(spoke), across = -dx * Math.sin(spoke) + dy * Math.cos(spoke);
      if (along > 0 && Math.abs(across) < r / 10) return BONE;
    }
    if (dx >= 0 && dy < 0) return Math.floor(x) % 4 === 0 ? INK : STRAW;
    if (dx < 0 && dy < 0) return RUST;
    if (dx < 0) return MOSS;
    return SLATE;
  };
}
// A standing thing, three radii tall on a foot a radius wide: its anchor is its feet, off the picture's middle.
function post(cx, top) {
  return (x, y) => {
    const dx = Math.abs(x - cx), yy = y - top;
    if (yy < 0 || yy > 3 * R) return null;
    const half = yy > 2.7 * R ? R / 2 : yy < R ? Math.sqrt(Math.max(0, (R / 2) ** 2 - (yy - R / 2) ** 2)) + (yy > R / 2 ? R / 6 : 0) : R / 6;
    if (dx > half) return null;
    if (dx > half - 3 || yy > 3 * R - 3) return INK;
    return yy > 2.7 * R ? RUST : yy < R ? BONE : STRAW;
  };
}
// A soft round: alpha falling to nothing, as a painted shadow's edge does.
function soft(cx, cy, r) {
  return (x, y) => { const d = Math.hypot(x - cx, (y - cy) * 2) / r; return d >= 1 ? null : [...INK, (1 - d) ** 2 * 0.7]; };
}

const cell = Math.ceil(R * 2.6);
const out = (dir, name, img) => { const bytes = encodePng(img); writeFileSync(join(HERE, dir, name), bytes); console.log(`test part: ${dir}/${name} ${img.width}x${img.height} ${bytes.length} bytes`); };
out('test-body', 'disc.png', draw(cell, cell, disc(cell / 2, cell / 2)));
out('test-body', 'post.png', draw(cell, Math.ceil(R * 3.6), post(cell / 2, R * 0.3)));
out('test-body', 'soft.png', draw(cell * 2, cell, soft(cell, cell / 2, cell * 0.9)));
// a strip of eight, cut by alpha: the spoke turns an eighth a frame, the disc is drawn off the cell's middle on purpose
const turn = (i) => (i * Math.PI) / 4;
out('test-body', 'turn.png', draw(cell * 4, cell * 2, (x, y) => {
  const col = Math.min(3, Math.floor(x / cell)), row = Math.min(1, Math.floor(y / cell)), i = row * 4 + col;
  return disc(col * cell + cell / 2 + (i % 2 ? 6 : -6), row * cell + cell / 2, turn(i), R * 0.8)(x, y);
}));
// The floor: an opaque tile that repeats, its lines a source pixel and more wide, its four borders different
// so a seam or a turned tile shows.
const T = floor.size.px;
out('test-floor', 'tile.png', draw(T, T, (x, y) => {
  const u = x / T, v = y / T;
  const line = (p, n) => Math.abs(((p * n) % 1) - 0.5) > 0.5 - (n * 1.5) / T;
  if (line(u, 4) || line(v, 4)) return [58, 62, 54];
  const k = (Math.floor(u * 4) + Math.floor(v * 4)) % 2;
  const fine = Math.floor(x) % 8 === 0 && u > 0.5 && v < 0.5;
  return fine ? [70, 76, 64] : k ? [104, 112, 92] : [96, 104, 86];
}));
