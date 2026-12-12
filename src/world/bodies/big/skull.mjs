#!/usr/bin/env node
// THE SKULL'S UNDER EDGE on the planted standard of the Skull-Banner Warchief: how high above the foot of the
// pole the ox skull ends, read from the planted keys of assets-src/body-la1-warchief-standard pixel by pixel.
// The card (game-plan/boss-cards/LA1-borderland-keep.md l.148): "the planted standard is a target with its own
// small bar under the skull". The place of the bar is the scene's; this file gives it the one length it asks
// (the scene builder's ask of Dec 12, 2026, 5:49 AM MT, row O121), and src/world/bodies/big/standard.ts says it
// in L (standardSkullUnderL).
//   node src/world/bodies/big/skull.mjs           writes src/world/bodies/big/skull.json
//   node src/world/bodies/big/skull.mjs --check   exit 1 when the kept file differs from the pictures
// HOW IT IS READ. The skull's lowest piece is its lower jaw, a bone painted inside a dark line of its own; under
// it hang the crossbar's wraps and the banner, whose pale stripe is the bone's own colour, so no colour tells
// the two apart and the dark line does. From a point inside the jaw (JAW, one a planted key) the jaw is every
// pixel that is not clear and is lighter than the line (DARK), reached from that point by steps up, down, left
// and right through such pixels. Its lowest row is the jaw's under edge. `underPx`: from the ground point's row
// up to the lower edge of that row, in the pixels of the part; `underL`: in L by the part's own size (`L` for
// `px` of part.json), as tops.mjs writes a top. `col`: the leftmost pixel of the jaw in that row.
// A form's own number (`plain`, `stronger`) is the LOWEST under edge of its keys: the jaw hangs open in some
// keys of the ripple and shut in others, and a mark laid under the lowest lies under the jaw in every key and
// does not hop with the cloth.
// IT STOPS rather than write a number it cannot stand on: where a jaw's point is clear or dark; where the jaw
// reaches the edge of its window (ROOM, the line about it is open and the reading ran out into the cloth);
// and where the lowest row moves by more than a pixel when the line is taken a step darker or lighter (STEP).
// `framesSha256` marks what was read: the part's anchor and size and each planted key's name and bytes, in the
// part's order (tops.mjs, markOf). tests/world/bodies/big/skull.test.ts makes the mark again from the files and
// goes red when a planted key changed and this file did not; the whole reading again is `--check`.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodePng } from '../../../../tools/lib/png.mjs';
import { entryOf, groundOf, markOf } from './tops.mjs';
import { wholePart } from './whole-part.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
export const OUT = 'src/world/bodies/big/skull.json';
export const PART = 'body-la1-warchief-standard';
/** The digits a length in L is written with: tops.mjs's and the pack's own. */
const DIGITS = 6;
const round = (n) => Number(n.toFixed(DIGITS));

/** The clips of the planted standard: the plain form's and the stronger form's (./standard.ts, STAND and STRONGER_STAND). */
export const PLAIN_CLIP = 'stand';
export const STRONGER_CLIP = 'dreadstand';
const clipOf = (frame) => frame.replace(/-\d+$/, '');

/**
 * A point inside the lower jaw of each planted key, in the pixels of the key's own picture from its upper left
 * corner. PICK (rule 24, my own piece; the painter's eye on each key enlarged, STATED, and held by the reading
 * itself: it stops where the point is not on a light pixel inside a closed line). A key cut anew moves its jaw:
 * the reading then stops or `--check` goes red, and the point is set again here. To undo: no file reads this
 * but skull.json.
 */
export const JAW = {
  'stand-1': [712, 345],
  'stand-2': [712, 345],
  'stand-3': [712, 343],
  'dreadstand-1': [712, 152],
  'dreadstand-2': [712, 152],
  'dreadstand-3': [712, 152],
};
/**
 * The line: a pixel is of the dark line where its lightness is at most this, of 255 (lightness: 299 parts red,
 * 587 green, 114 blue of 1000, whole numbers). PICK: the painted line about the jaw stands under it and the
 * jaw's own shaded bone over it on all six keys. STEP: the reading is made again a step darker and a step
 * lighter and must not move by more than a pixel.
 */
export const DARK = 60;
export const STEP = 10;
/** How far the jaw may reach from its point, in pixels, to any side: a jaw that reaches it has an open line. PICK: no jaw of the six reaches it (the reading stops where one does). */
export const ROOM = 64;
/** A pixel counts where it is at least half solid. */
const SOLID = 128;

/** The lightness of the pixel at `i` (its first byte), of 255. */
const lightness = (data, i) => Math.floor((data[i] * 299 + data[i + 1] * 587 + data[i + 2] * 114) / 1000);

/**
 * The jaw about a point: its lowest row, the leftmost column of that row and its count of pixels. Throws where
 * the point is not of a jaw or the jaw runs out of its room.
 * @param {{ width: number, height: number, data: Uint8Array }} picture four bytes a pixel, row by row from the top
 * @param {readonly [number, number]} point
 * @param {number} dark
 */
export function jawOf(picture, point, dark) {
  const { width, height, data } = picture;
  const light = (x, y) => x >= 0 && y >= 0 && x < width && y < height && data[(y * width + x) * 4 + 3] >= SOLID && lightness(data, (y * width + x) * 4) > dark;
  const [px, py] = point;
  if (!light(px, py)) throw new Error(`the point ${px}, ${py} is clear or dark: it is not inside a jaw`);
  const seen = new Uint8Array(width * height);
  const line = [py * width + px];
  seen[line[0]] = 1;
  let row = py, col = px, count = 0;
  for (let at = 0; at < line.length; at += 1) {
    const x = line[at] % width, y = (line[at] - x) / width;
    count += 1;
    if (Math.abs(x - px) >= ROOM || Math.abs(y - py) >= ROOM) throw new Error(`the jaw about ${px}, ${py} reaches ${ROOM} px from its point at ${x}, ${y}: the dark line about it is open`);
    if (y > row || (y === row && x < col)) { row = y; col = x; }
    for (const [nx, ny] of [[x, y + 1], [x, y - 1], [x + 1, y], [x - 1, y]]) {
      if (!light(nx, ny) || seen[ny * width + nx]) continue;
      seen[ny * width + nx] = 1;
      line.push(ny * width + nx);
    }
  }
  return { row, col, count };
}

/** The mark of what the reading stands on: the part's anchor and size and each planted key, by name and bytes. */
export function markOfSkull(root = ROOT) {
  const part = wholePart(PART, root);
  const planted = part.frames.filter((f) => f.name in JAW);
  return markOf(part, planted.map((f) => entryOf(part, f, createHash('sha256').update(readFileSync(join(root, 'assets-src', PART, f.file))).digest('hex'))));
}

/** The reading: what skull.json holds. */
export function read(root = ROOT) {
  const part = wholePart(PART, root);
  const perPx = part.size.L / part.size.px;
  const keys = {};
  const forms = { [PLAIN_CLIP]: null, [STRONGER_CLIP]: null };
  for (const f of part.frames) {
    const clip = clipOf(f.name);
    if (!(clip in forms)) continue;
    const point = JAW[f.name];
    if (!point) throw new Error(`skull: the planted key ${f.name} of ${PART} has no point of its jaw (JAW)`);
    const picture = decodePng(readFileSync(join(root, 'assets-src', PART, f.file)));
    let jaw;
    try {
      jaw = jawOf(picture, point, DARK);
      for (const dark of [DARK - STEP, DARK + STEP]) {
        const other = jawOf(picture, point, dark);
        if (Math.abs(other.row - jaw.row) > 1) throw new Error(`its lowest row is ${jaw.row} with the line at ${DARK} and ${other.row} with it at ${dark}: the line is too faint to stand on`);
      }
    } catch (e) { throw new Error(`skull: ${PART}, ${f.name}: ${e.message}`); }
    const underPx = groundOf(part, f)[1] - (jaw.row + 1);
    keys[f.name] = { row: jaw.row, col: jaw.col, underPx, underL: round(underPx * perPx) };
    if (forms[clip] === null || underPx < forms[clip].underPx) forms[clip] = { key: f.name, underPx, underL: round(underPx * perPx) };
  }
  for (const name of Object.keys(JAW)) if (!(name in keys)) throw new Error(`skull: JAW names ${name}, which ${PART} does not hold`);
  if (forms[PLAIN_CLIP] === null) throw new Error(`skull: ${PART} holds no key of the clip ${PLAIN_CLIP}`);
  return {
    note: 'MADE BY src/world/bodies/big/skull.mjs from the planted keys of assets-src/body-la1-warchief-standard/. Never edit by hand. The under edge of the skull (its lower jaw) above the ground point: `row` and `col` in the pixels of the key\'s own picture, `underPx` from the ground point\'s row up to the lower edge of that row, `underL` in L by the part\'s size. `plain` and `stronger`: the lowest of a form\'s keys (`stronger` null where the part holds none). src/world/bodies/big/standard.ts, standardSkullUnderL, reads them.',
    part: PART,
    dark: DARK,
    keys,
    plain: forms[PLAIN_CLIP],
    stronger: forms[STRONGER_CLIP],
    framesSha256: markOfSkull(root),
  };
}

/** The file's text. */
export const textOf = (skull) => `${JSON.stringify(skull, null, 1)}\n`;

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const made = textOf(read());
  if (process.argv.includes('--check')) {
    const kept = existsSync(join(ROOT, OUT)) ? readFileSync(join(ROOT, OUT), 'utf8') : '';
    if (kept !== made) { console.error(`skull --check: ${OUT} is not what the planted keys hold now; run node src/world/bodies/big/skull.mjs`); process.exit(1); }
    console.log(`skull --check: ${OUT} is the planted keys' (${Object.keys(JSON.parse(made).keys).length} keys)`);
  } else { writeFileSync(join(ROOT, OUT), made); console.log(`skull: ${OUT} written (${Object.keys(JSON.parse(made).keys).length} keys)`); }
}
