#!/usr/bin/env node
// How high each big painted body is ever drawn above its ground point, and how far to a side: read from every
// frame of the body's part in assets-src/ (its keys, their outline pairs, their flash shapes and, for an elite,
// its rims), pixel by pixel. The scene lifts a health bar above that one number, the same for every pose, so
// that the bar lies on no raised cleaver, club or falchion and does not hop (the lead's order, Dec 3, 2026,
// 2:35 PM MT; game-plan/BALANCE-feel.md l.233 to l.242 give a class one drawn length, the body as it stands).
//   node src/world/bodies/big/tops.mjs           writes src/world/bodies/big/tops.json
//   node src/world/bodies/big/tops.mjs --check   exit 1 when the kept file differs from the parts
// A part's frames are whole canvases with the ground point at the part's anchor. A pixel counts where it is not
// fully clear. `topPx`: from the anchor's row up to the upper edge of the highest such pixel; `sidePx`: from the
// anchor's column out to the outer edge of the farthest. In L by the part's own size (`L` for `px` of part.json,
// which tests/world/bodies/big/keys.test.ts holds to the plan). The code's stretch and lean are not in the file:
// src/world/bodies/big/top.ts adds them by the plan's limits.
// `keys`: for each key of the part (an `edge-`, a `rim-` and a `flash-` frame are their key's), the corners of its
// frames, each `[up, out]` in L: how high a frame reaches and how far to a side, the highest first; a frame that
// another of its key reaches at least as far both up and out is left out (one corner a key, where the outline
// or the rim holds the rest). top.ts stretches and leans each corner by what the painter gives that key.
// `framesSha256` marks what was read: the part's anchor and size and every frame's name and bytes, in the part's
// order. tests/world/bodies/big/top.test.ts makes the mark again from the files (no picture is decoded for it)
// and goes red when a part changed and this file did not; the whole reading again is `--check`.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodePng } from '../../../../tools/lib/png.mjs';
import { PARTS } from './keys.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const OUT = 'src/world/bodies/big/tops.json';
/** The digits a length in L is written with: the pack's own (pipeline/art/pack.mjs writes a frame's L so). */
const DIGITS = 6;
const round = (n) => Number(n.toFixed(DIGITS));

/**
 * How far a picture's pixels reach from an anchor: up, and to the farther side, in pixels. Null where every
 * pixel is clear.
 * @param {{ width: number, height: number, data: Uint8Array }} picture four bytes a pixel, row by row from the top
 * @param {readonly [number, number]} anchor the ground point, in pixels from the picture's upper left corner
 */
export function reach(picture, anchor) {
  const { width, height, data } = picture;
  let top = -1, left = width, right = -1;
  for (let y = 0; y < height; y += 1) {
    const row = y * width * 4 + 3;
    let first = -1, last = -1;
    for (let x = 0; x < width; x += 1) if (data[row + x * 4] !== 0) { if (first < 0) first = x; last = x; }
    if (first < 0) continue;
    if (top < 0) top = y;
    if (first < left) left = first;
    if (last > right) right = last;
  }
  if (top < 0) return null;
  return { topPx: anchor[1] - top, sidePx: Math.max(anchor[0] - left, right + 1 - anchor[0]) };
}

/** The key a frame is a picture of: an outline, a rim and a flash shape are their key's. */
export function keyOf(frame) {
  return frame.replace(/^(?:edge|rim|flash)-/, '');
}

/**
 * Of pairs `[up, out]`, those that no other pair reaches at least as far both up and out: the highest first.
 * @param {readonly (readonly [number, number])[]} pairs
 */
export function corners(pairs) {
  const kept = [];
  for (const p of [...pairs].sort((a, b) => b[0] - a[0] || b[1] - a[1])) if (kept.length === 0 || p[1] > kept[kept.length - 1][1]) kept.push(p);
  return kept;
}

/** The file's text: one line a key. */
export function textOf(tops) {
  return JSON.stringify(tops, null, 1).replace(/\[\n\s+(-?[\d.]+),\n\s+(-?[\d.]+)\n\s+\]/g, '[$1, $2]').replace(/\[\n\s+(\[[^\]\n]*\](?:,\n\s+\[[^\]\n]*\])*)\n\s+\]/g, (_, rows) => `[${rows.replace(/,\n\s+/g, ', ')}]`) + '\n';
}

/** The reach of one frame file of a part. */
export function reachOfFile(root, part, file, anchor) {
  return reach(decodePng(readFileSync(join(root, 'assets-src', part, file))), anchor);
}

/**
 * The mark of what a part's reading stands on: its anchor, its size and every frame, by name and by the sha256
 * of its file, in the part's order.
 * @param {{ anchor: readonly number[], size: { px: number, L: number } }} part
 * @param {readonly (readonly [string, string])[]} frames each frame's name and its file's sha256
 */
export function markOf(part, frames) {
  const hash = createHash('sha256');
  hash.update(`anchor ${part.anchor[0]} ${part.anchor[1]} size ${part.size.px} px ${part.size.L} L\n`);
  for (const [name, sha] of frames) hash.update(`${name} ${sha}\n`);
  return hash.digest('hex');
}

/** The mark of a part as its files are now (part.json and every frame file; nothing is decoded). */
export function mark(name, root = ROOT) {
  const part = JSON.parse(readFileSync(join(root, 'assets-src', name, 'part.json'), 'utf8'));
  return markOf(part, part.frames.map((f) => [f.name, createHash('sha256').update(readFileSync(join(root, 'assets-src', name, f.file))).digest('hex')]));
}

export function read(root = ROOT) {
  const parts = {};
  for (const name of PARTS) {
    const file = join(root, 'assets-src', name, 'part.json');
    if (!existsSync(file)) continue;
    const part = JSON.parse(readFileSync(file, 'utf8'));
    if (part.looks.length !== 1) throw new Error(`tops: ${name} holds ${part.looks.length} looks; one is read`);
    let topPx = 0, topFrame = '', sidePx = 0, sideFrame = '';
    const byKey = new Map();
    for (const f of part.frames) {
      const r = reachOfFile(root, name, f.file, part.anchor);
      if (r === null) throw new Error(`tops: ${name}: the frame ${f.name} is clear all over`);
      if (r.topPx > topPx) { topPx = r.topPx; topFrame = f.name; }
      if (r.sidePx > sidePx) { sidePx = r.sidePx; sideFrame = f.name; }
      const key = keyOf(f.name);
      if (!byKey.has(key)) byKey.set(key, []);
      byKey.get(key).push([r.topPx, r.sidePx]);
    }
    const perPx = part.size.L / part.size.px;
    const keys = {};
    for (const [key, pairs] of byKey) keys[key] = corners(pairs).map(([up, out]) => [round(up * perPx), round(out * perPx)]);
    parts[name] = { look: part.looks[0].look, form: part.looks[0].form, frames: part.frames.length, topPx, topFrame, sidePx, sideFrame, topL: round(topPx * perPx), sideL: round(sidePx * perPx), keys, framesSha256: mark(name, root) };
  }
  return { note: 'MADE BY src/world/bodies/big/tops.mjs from every frame of assets-src/<part>/. Never edit by hand. In L above the ground point and to a side of it, the frames as painted: src/world/bodies/big/top.ts adds the stretch and the lean of the code, key by key (`keys`: each key\'s corners, `[up, out]` in L).', parts };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const now = read();
  const made = textOf(now), count = Object.keys(now.parts).length;
  if (process.argv.includes('--check')) {
    const kept = readFileSync(join(ROOT, OUT), 'utf8');
    if (kept !== made) { console.error(`tops --check: ${OUT} is not what the parts hold now; run node src/world/bodies/big/tops.mjs`); process.exit(1); }
    console.log(`tops --check: ${OUT} is the parts' (${count} parts)`);
  } else { writeFileSync(join(ROOT, OUT), made); console.log(`tops: ${OUT} written (${count} parts)`); }
}
