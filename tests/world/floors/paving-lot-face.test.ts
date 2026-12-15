// A LOT OF THE PAVING LAYS THE WHOLE RIM OF EVERY SLAB IT HOLDS (row O2869 of work/OWED.md; the lead's fb76 of
// Dec 12, 2026, 11:38 AM MT, (3): "C, the joints with FACE, is the one to carry on with: mend it by what the blind
// reader named and have it read blind once more before the failing test and the cure").
//
// WHAT WAS HELD BEFORE: paving-cut-end.test.ts and paving-cut-end-pack.test.ts (no piece ends straighter than its
// group) and paving-lot-end.test.ts (no lot ends straighter than its group, none lays a px deeper than it). None
// of them asks WHOSE a px of dark paint between two slabs is.
//
// WHAT IS HELD HERE: a slab is painted as a pale top with a dark face under it (the paving is seen from above and
// from the front). The knife of assets-src/floor-la1/pieces.py (part_group) gives every px of paint to the piece
// of the NEAREST pale top, so the lower half of a slab's face goes to the slab that lies below it. A lot that
// holds the upper slab and not the lower one is then laid with that slab's rim cut through; the blind readers of
// the lots named it a rim broken and a slab without its dark foot. So this is asked of every lot of pieces as the
// floor lays it (src/world/floors/frames.json, `lots.row`, a lot's `parts`, each at its place, paint over paint,
// of the files cleaned as the packer cleans them: pipeline/art/lib/image.mjs, cleanAlpha):
//   every px of a SHORT FACE that lies under a pale top of a piece the lot holds and over a pale top of a piece
//   the lot leaves out is laid at half or more of full paint.
//
// THE WORDS OF THIS FILE (the test's own, none a number of the game; the knife's own figures are read from
// frames.json, `lots.pick`, which assets-src/floor-la1/make.py writes from pieces.py's PICK):
//   A PALE TOP: as the knife reads it (pieces.py, part_group): px of paint lighter than `lum` and redder than
//     green by more than `warm`, worn by one px and grown again (so a thread of pale px is none), joined by their
//     sides, `slab` px or more of them.
//   WHOSE A TOP IS is read from the pictures alone, not from the knife: the one piece whose own picture lays
//     every px of that top as the group lays it. The first test holds that this tells every top to one piece.
//   A DENT: a px of paint that is no pale top, with pale top of one same piece to its left and to its right, or
//     above and below it. It counts as that piece's top for the measure of a face alone (a dark speck in a top is
//     not the slab's edge).
//   A FACE: the px of paint that are no top, straight down one column from a pale top to the next pale top.
//   A SHORT FACE: a face no longer than the middle one of its group's faces (the group is the measure: a longer
//     run of dark paint is ground between slabs that lie apart, and no slab's own face).
// No bed is laid and no view is read here: it is the paint of the files at their own px.
//
// THE VERDICT (row O4000 of work/OWED.md): the second test counted the px it found bare and never the px it looked
// at, so a measure that met no short face under a held slab and over a slab left out asked nothing of any lot and
// was green. `verdict` gives that as a fault of its own. THE CONTROL, a test of no ride, holds `verdict` by made
// counts: the ride's own data gives px to look at, so the ride alone cannot show that the fault is said.
//
// RED FIRST (the lead's rule 24) on the pieces of 441c20ced816628a7e769cdab433e19704c8f0e3; the figures of that
// ride are in the commit that carries this file and in work/reports/floors_builder.md.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cleanAlpha } from '../../../pipeline/art/lib/image.mjs';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import meta from '../../../src/world/floors/frames.json';
import { READ_MS, SUMS_MS } from './limits';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const SRC = join(ROOT, 'assets-src', meta.part);
/** The most a byte of alpha says. */
const FULL = 0xff;
/** A px counts as laid at half or more of full paint. */
const LAID = FULL / 2;
/** The bytes of one px of a decoded picture (red, green, blue, alpha). */
const BYTES = 4;
/** Where green, blue and alpha lie among them (red lies first). */
const GREEN = 1;
const BLUE = 2;
const ALPHA = BYTES - 1;
/** How much of a px's light its red, green and blue give: the knife's own reading (pieces.py, LUM), no number of the game. */
const LIGHT = [0.299, 0.587, 0.114] as const;
/** A piece lies on a whole px of its lot when its corner is no farther from one than this share of a px. */
const WHOLE = 1 / 100;
/** The middle of an even count is the mean of its two middle ones. */
const PAIR = 2;

type Picture = { width: number; height: number; data: Uint8Array };
type Part = { frame: string; wL: number; hL: number; xL: number; yL: number };
type Lot = { group: string; pieces: number[]; parts: Part[] };
type Spot = { x: number; y: number };
/** A group's paint and its pale tops: for every px 1 where it holds paint, and the number of its pale top (from 1) or 0. */
type Tops = { width: number; height: number; paint: Uint8Array; top: Int32Array; count: number };
/** A face: its column, its first row, its length, and the pieces (from 1) of the top above it and of the top below it. */
type Face = { x: number; y: number; n: number; above: number; below: number };

const pick = meta.lots.pick;
const groups = meta.lots.groups as Record<string, { pieces: { frame: string }[] }>;

const pictures = new Map<string, Picture>();
/** A frame's file as the packer cleans it. */
const picture = (frame: string): Picture => {
  let p = pictures.get(frame);
  if (!p) pictures.set(frame, (p = cleanAlpha(decodePng(readFileSync(join(SRC, `${frame}.png`)), frame)) as Picture));
  return p;
};

/** Where a part's corner lies from its lot's middle, in px of the file. */
const corner = (p: Part): Spot => ({ x: (p.xL - p.wL / 2) * meta.pxPerL, y: (p.yL - p.hL / 2) * meta.pxPerL });

/** A lot as the floor lays it: each part at its place, paint over paint (of two paints the bare share left is the product of the two bare shares). */
function laid(lot: Lot): { width: number; height: number; alpha: Float64Array; at: { frame: string; x: number; y: number }[]; off: number } {
  const corners = lot.parts.map(corner);
  const x0 = Math.min(...corners.map((c) => c.x));
  const y0 = Math.min(...corners.map((c) => c.y));
  let off = 0;
  const at = lot.parts.map((p, i) => {
    const x = Math.round(corners[i]!.x - x0);
    const y = Math.round(corners[i]!.y - y0);
    off = Math.max(off, Math.abs(corners[i]!.x - x0 - x), Math.abs(corners[i]!.y - y0 - y));
    return { frame: p.frame, x, y };
  });
  const width = Math.max(...at.map((a) => a.x + picture(a.frame).width));
  const height = Math.max(...at.map((a) => a.y + picture(a.frame).height));
  const alpha = new Float64Array(width * height);
  for (const a of at) {
    const img = picture(a.frame);
    for (let y = 0; y < img.height; y++) {
      for (let x = 0; x < img.width; x++) {
        const i = (a.y + y) * width + a.x + x;
        alpha[i] = FULL * (1 - (1 - alpha[i]! / FULL) * (1 - img.data[(y * img.width + x) * BYTES + ALPHA]! / FULL));
      }
    }
  }
  return { width, height, alpha, at, off };
}

const places = new Map<string, Spot[]>();
/**
 * Where a piece lies in its group's file: every place where each px the piece lays whole is the group's own px, whole
 * and of the same colour. (frames.json tells a piece's place from its lot's middle, not from its group's corner.)
 */
function placesIn(group: string, frame: string): Spot[] {
  let found = places.get(frame);
  if (found) return found;
  found = [];
  const g = picture(group);
  const p = picture(frame);
  const whole: number[] = [];
  for (let i = 0; i < p.width * p.height; i++) if (p.data[i * BYTES + ALPHA] === FULL) whole.push(i);
  for (let oy = 0; oy + p.height <= g.height; oy++) {
    place: for (let ox = 0; ox + p.width <= g.width; ox++) {
      for (const i of whole) {
        const gi = ((oy + Math.floor(i / p.width)) * g.width + ox + (i % p.width)) * BYTES;
        for (let b = 0; b < BYTES; b++) if (g.data[gi + b] !== p.data[i * BYTES + b]) continue place;
      }
      found.push({ x: ox, y: oy });
    }
  }
  places.set(frame, found);
  return found;
}
/** The one place of a piece in its group's file. */
function placeOf(group: string, frame: string): Spot {
  const found = placesIn(group, frame);
  expect(found.length, `the places of ${frame} in ${group}`).toBe(1);
  return found[0]!;
}

const topsOf = new Map<string, Tops>();
/** A group's pale tops as the knife reads them (A PALE TOP, above). */
function tops(group: string): Tops {
  let t = topsOf.get(group);
  if (t) return t;
  const g = picture(group);
  const { width, height } = g;
  const paint = new Uint8Array(width * height);
  const pale = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) {
    const red = g.data[i * BYTES]!;
    const green = g.data[i * BYTES + GREEN]!;
    const blue = g.data[i * BYTES + BLUE]!;
    paint[i] = g.data[i * BYTES + ALPHA]! > 0 ? 1 : 0;
    pale[i] = paint[i] === 1 && LIGHT[0] * red + LIGHT[1] * green + LIGHT[2] * blue > pick.lum && red > green + pick.warm ? 1 : 0;
  }
  const at = (m: Uint8Array, x: number, y: number): number => (x < 0 || y < 0 || x >= width || y >= height ? 0 : m[y * width + x]!);
  /** 1 where the px and its four neighbours by the side are all set (`all`), or where any of the five is (`any`). */
  const cross = (m: Uint8Array, all: boolean): Uint8Array => {
    const out = new Uint8Array(width * height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const five = [at(m, x, y), at(m, x - 1, y), at(m, x + 1, y), at(m, x, y - 1), at(m, x, y + 1)];
        out[y * width + x] = (all ? five.every((v) => v === 1) : five.some((v) => v === 1)) ? 1 : 0;
      }
    }
    return out;
  };
  const open = cross(cross(pale, true), false); // worn by one px, then grown again
  const top = new Int32Array(width * height);
  const seen = new Uint8Array(width * height);
  let count = 0;
  for (let start = 0; start < width * height; start++) {
    if (open[start] !== 1 || seen[start] === 1) continue;
    const joined = [start];
    seen[start] = 1;
    for (let k = 0; k < joined.length; k++) {
      const i = joined[k]!;
      const x = i % width;
      const y = Math.floor(i / width);
      for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]] as const) {
        if (at(open, nx, ny) !== 1 || seen[ny * width + nx] === 1) continue;
        seen[ny * width + nx] = 1;
        joined.push(ny * width + nx);
      }
    }
    if (joined.length < pick.slab) continue;
    count++;
    for (const i of joined) top[i] = count;
  }
  topsOf.set(group, (t = { width, height, paint, top, count }));
  return t;
}

/** For every pale top of a group, the pieces (from 0, as in `lots.groups`) whose own picture lays every px of it as the group lays it. */
function owners(group: string): number[][] {
  const t = tops(group);
  const g = picture(group);
  const lays: number[][] = Array.from({ length: t.count }, () => []);
  for (const [j, p] of groups[group]!.pieces.entries()) {
    const img = picture(p.frame);
    const at = placeOf(group, p.frame);
    const whole = new Uint8Array(t.count).fill(1);
    for (let i = 0; i < t.width * t.height; i++) {
      if (t.top[i] === 0) continue;
      const x = (i % t.width) - at.x;
      const y = Math.floor(i / t.width) - at.y;
      const own = x < 0 || y < 0 || x >= img.width || y >= img.height ? 0 : img.data[(y * img.width + x) * BYTES + ALPHA]!;
      if (own !== g.data[i * BYTES + ALPHA]) whole[t.top[i]! - 1] = 0;
    }
    for (let c = 0; c < t.count; c++) if (whole[c] === 1) lays[c]!.push(j);
  }
  return lays;
}

const facesOf = new Map<string, { faces: Face[]; middle: number }>();
/** A group's faces between two pale tops, and the length of the middle one (A DENT, A FACE, A SHORT FACE, above). */
function faces(group: string): { faces: Face[]; middle: number } {
  let f = facesOf.get(group);
  if (f) return f;
  const t = tops(group);
  const { width, height } = t;
  const whose = owners(group);
  const own = new Int32Array(width * height);
  for (let i = 0; i < width * height; i++) if (t.top[i] !== 0) own[i] = whose[t.top[i]! - 1]![0]! + 1;
  const closed = own.slice();
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      if (t.paint[i] !== 1 || own[i] !== 0) continue;
      const left = x > 0 ? own[i - 1]! : 0;
      const right = x < width - 1 ? own[i + 1]! : 0;
      const above = y > 0 ? own[i - width]! : 0;
      const below = y < height - 1 ? own[i + width]! : 0;
      if (left > 0 && left === right) closed[i] = left;
      else if (above > 0 && above === below) closed[i] = above;
    }
  }
  const dark = (x: number, y: number): boolean => t.paint[y * width + x] === 1 && closed[y * width + x] === 0;
  const found: Face[] = [];
  for (let x = 0; x < width; x++) {
    let y = 0;
    while (y < height - 1) {
      const above = closed[y * width + x]!;
      if (above === 0 || !dark(x, y + 1)) {
        y++;
        continue;
      }
      let end = y + 1;
      while (end < height && dark(x, end)) end++;
      if (end < height && closed[end * width + x]! > 0) found.push({ x, y: y + 1, n: end - y - 1, above, below: closed[end * width + x]! });
      y = end;
    }
  }
  const lengths = found.map((r) => r.n).sort((a, b) => a - b);
  const mid = Math.floor(lengths.length / PAIR);
  const middle = lengths.length === 0 ? 0 : Math.floor(lengths.length % PAIR === 1 ? lengths[mid]! : (lengths[mid - 1]! + lengths[mid]!) / PAIR);
  facesOf.set(group, (f = { faces: found, middle }));
  return f;
}

/** What `verdict` says of a measure that looked at nothing. */
const LOOKED_AT_NOTHING = 'no px of a short face under a held slab and over a slab left out was looked at: nothing was asked of any lot';
/**
 * THE VERDICT of the measure of the short faces (row O4000): its faults, from the count of px it looked at and the
 * lots it found broken. A measure that looked at no px has asked nothing of any lot, and that is a fault of its own.
 */
function verdict(looked: number, broken: string[]): string[] {
  return looked > 0 ? broken : [LOOKED_AT_NOTHING, ...broken];
}

describe('a lot of the paving and the rims of the slabs it holds (row O2869: whose the dark paint between two slabs is)', () => {
  const row = meta.lots.row as Lot[];
  /** The lots that are laid of pieces: the whole group is its own picture, one part, and nothing of it is left out. */
  const ofPieces = row.filter((lot) => !(lot.parts.length === 1 && lot.parts[0]!.frame === lot.group));

  it('tells every pale top of a group to one piece by the pictures alone, and every piece has one', { timeout: READ_MS }, () => {
    const said: string[] = [];
    for (const [name, g] of Object.entries(groups)) {
      const whose = owners(name);
      expect(whose.length, `the pale tops of ${name}`).toBeGreaterThan(0);
      for (const [c, lays] of whose.entries()) expect(lays.length, `the pieces whose picture lays the whole of pale top ${c + 1} of ${name}`).toBe(1);
      expect(new Set(whose.map((lays) => lays[0])).size, `the pieces of ${name} that hold a pale top`).toBe(g.pieces.length);
      const f = faces(name);
      said.push(`${name} ${whose.length} tops, ${f.faces.length} faces, the middle one ${f.middle} px`);
    }
    console.log(`MEASURE paving-lot-face: ${said.join('; ')}`);
  });

  it('lays every px of a short face under a slab it holds, where the slab below is left out', { timeout: READ_MS }, () => {
    expect(ofPieces.length).toBeGreaterThan(0);
    const broken: string[] = [];
    let px = 0;
    let most = 0;
    let off = 0;
    let looked = 0;
    for (const [n, lot] of row.entries()) {
      if (!ofPieces.includes(lot)) continue;
      const f = faces(lot.group);
      const l = laid(lot);
      off = Math.max(off, l.off);
      // the lot's corner in the group's file, by its first piece
      const frame = groups[lot.group]!.pieces[lot.pieces[0]!]!.frame;
      const first = l.at.find((a) => a.frame === frame);
      expect(first, `the part ${frame} of lot ${n}`).toBeDefined();
      const at = placeOf(lot.group, frame);
      const gx = at.x - first!.x;
      const gy = at.y - first!.y;
      const held = new Set(lot.pieces.map((j) => j + 1));
      let bare = 0;
      for (const r of f.faces) {
        if (r.n > f.middle || !held.has(r.above) || held.has(r.below)) continue;
        for (let k = 0; k < r.n; k++) {
          const x = r.x - gx;
          const y = r.y + k - gy;
          const a = x < 0 || y < 0 || x >= l.width || y >= l.height ? 0 : l.alpha[y * l.width + x]!;
          looked++;
          if (a < LAID) bare++;
        }
      }
      if (bare > 0) broken.push(`lot ${n} (${lot.parts.map((p) => p.frame).join(', ')}): ${bare} px`);
      px += bare;
      most = Math.max(most, bare);
    }
    expect(off, 'the farthest a part lies from a whole px of its lot, in px').toBeLessThan(WHOLE);
    console.log(`MEASURE paving-lot-face: ${broken.length} of ${ofPieces.length} lots of pieces leave ${px} px of a held slab's short face bare or under half, the most in a lot ${most}; ${looked} px of short faces looked at`);
    expect(verdict(looked, broken), "the lots that do not lay the whole of a held slab's short face, or that nothing was looked at").toEqual([]);
  });

  it('THE CONTROL (row O4000), of no ride: a measure that looked at no px is a fault, whatever it broke; one that looked at some gives the lots it broke and no more', { timeout: SUMS_MS }, () => {
    const lots = ['a lot the control makes'];
    expect(verdict(0, [])).toEqual([LOOKED_AT_NOTHING]);
    expect(verdict(0, lots)).toEqual([LOOKED_AT_NOTHING, ...lots]);
    expect(verdict(lots.length, [])).toEqual([]);
    expect(verdict(lots.length, lots)).toEqual(lots);
  });
});
