// THE TOP OF WHAT STANDS, BY COLUMN, and the word that tells a picture lying flat from one that stands (the
// lead's ruling of Dec 4, 2026, 3:53 PM MT: "(i) the top of what stands, by column, baked by your make scripts
// into part.json for each frame of a standing solid of the level (every picture a body can stand behind:
// pillar, standing stone, stones, long wall, crate, barrel); (ii) one word in the same place that tells a
// picture lying flat (a painted shadow, a foot) from one that stands"; the form of the scene's builder, 3:55 PM
// MT: "`top`: K numbers for K equal strips across the frame's own width, left to right, in the frame's own
// upright ... Each number: where the paint that HIDES begins in that strip, counted down from the frame's top
// row as a share of the frame's height (0 = it begins at the top row; 1 = the strip holds none). Where the
// columns of one strip differ: the LOWEST of their tops ... a strip no wider than 8 px of the frame is fine
// enough ... `lies`: 'flat' ... 'stands'"; FLOORS' points of 3:59 PM and 4:04 PM MT, which the lead's mail of
// 4:00 PM MT lets stand: the shares are of the frame AS PACKED, and a column's top is the top of its longest
// run of hiding px).
//
// The make scripts bake it (assets-src/floor-la1/stand.py, called by the three parts' make.py); THIS FILE
// MEASURES IT A SECOND TIME, by its own sums, ON THE PACKER'S OWN PX (pipeline/art/pack.mjs, buildPart: the
// frame cleaned, trimmed and scaled as it goes into the sheet), and holds the baked lists to that. No size of
// the game is typed here; the numbers of the rule are read from each part.json's "stand".
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import { FALLEN_BLOCK } from '../../../src/world/floors/look';
import { SOLIDS } from '../../../src/world/floors/solids';
import { FOOT_FRAMES, RAIL_FRAMES, WALLS_PART, WALL_FRAMES } from '../../../src/world/floors/walls';
import { THINGS } from '../../../src/world/floors/things';
import { READ_MS } from './limits';

/** The scene's mail of Dec 4, 2026, 3:55 PM MT: "a strip no wider than 8 px of the frame is fine enough". */
const STRIP_PX_MOST = 8;
/** On a frame the packer scaled, a baked top may lie this many px of the packed frame past what is measured on it (the packer's resize moves an edge by under a px; the rounding up adds under one). */
const SCALED_SLACK_PX = 2;

/** Two scales nearer than this, as a share, are one: the packer rounds a frame's sides to whole px, so such a frame is its file's box, px for px. */
const SAME = 1e-6;

interface Stand { hides: number; strip_px: number; gap_px: number; places: number; by: string }
interface Frame { name: string; file: string; lies?: string; top?: number[] }
interface Part { part: string; alpha?: string; stand?: Stand; frames: Frame[] }
interface Packed { key: string; img: { width: number; height: number; data: Uint8Array } }

const partOf = (name: string): Part => JSON.parse(readFileSync(join(ROOT, 'assets-src', name, 'part.json'), 'utf8')) as Part;
const FLOOR = 'floor-la1', PROPS = 'props-la1';
const parts = { [FLOOR]: partOf(FLOOR), [PROPS]: partOf(PROPS), [WALLS_PART]: partOf(WALLS_PART) } as Record<string, Part>;

/** The frames as the packer makes them of a part, by name, and whether it scaled them. */
function packed(name: string): { frames: Map<string, Packed['img']>; scaled: boolean } {
  const read = readPart(join(ROOT, 'assets-src', name)) as { part: { px: number; sizeL: number }; faults: string[] };
  if (read.faults.length) throw new Error(read.faults.join('; '));
  const built = buildPart(read.part, sharpest().pxPerL) as { frames: Packed[]; pxPerL: number };
  return { frames: new Map(built.frames.map((f) => [f.key.slice(name.length + 1), f.img])), scaled: built.pxPerL / (read.part.px / read.part.sizeL) < 1 - SAME };
}

/** The packer's cleaning of an alpha (pipeline/art/lib/image.mjs, cleanAlpha: its `lo` and `hi`), for the alpha at which a px hides once it is packed. */
function hidesPacked(part: Part): number {
  const hides = part.stand!.hides;
  if (part.alpha === 'asis') return hides;
  const lo = 12, hi = 236;
  return Math.floor(((hides - lo) / (hi - lo)) * 255 + 0.5);
}

/** Whether a px of a column hides or lies in a gap of `gap` px or less between two px of the column that do. */
function bridged(img: Packed['img'], x: number, hides: number, gap: number): boolean[] {
  const out = new Array<boolean>(img.height).fill(false);
  let last = -1;
  for (let y = 0; y < img.height; y++) {
    if (img.data[(y * img.width + x) * 4 + 3]! < hides) continue;
    if (last >= 0 && y - last - 1 <= gap) for (let r = last + 1; r < y; r++) out[r] = true;
    out[y] = true;
    last = y;
  }
  return out;
}

/**
 * The tops of `k` equal strips of a packed frame, in px from its top row: for each strip the top of the longest
 * run of rows (of two as long, the lower) that hide, their small gaps bridged, in EVERY column that touches the
 * strip; the frame's height where its columns share no such row. `wider`: the strip taken so many px wider at
 * each side (narrower where it is under 0, never to nothing).
 */
function topsOf(img: Packed['img'], k: number, hides: number, gap: number, wider = 0): number[] {
  const cols = Array.from({ length: img.width }, (_, x) => bridged(img, x, hides, gap));
  return Array.from({ length: k }, (_, i) => {
    let lo = Math.floor((i * img.width) / k) - wider, hi = Math.ceil(((i + 1) * img.width) / k) + wider;
    if (hi <= lo) { lo = Math.floor(((i + 0.5) * img.width) / k); hi = lo + 1; }
    const mine = cols.slice(Math.max(0, lo), Math.min(img.width, hi));
    let best = -1, bestTop = img.height, top = -1;
    for (let y = 0; y <= img.height; y++) {
      const on = y < img.height && mine.every((c) => c[y]);
      if (on && top < 0) top = y;
      if (!on && top >= 0) {
        if (y - top >= best) { best = y - top; bestTop = top; }
        top = -1;
      }
    }
    return bestTop;
  });
}

/** Who stands and who lies flat, by the painters' own lists. */
const wallRuns = [...Object.values(WALL_FRAMES.run), ...Object.values(RAIL_FRAMES.run)];
const standing: Record<string, (f: Frame) => boolean> = {
  // every picture the solids' painter lays (solids.json), and the classes that wait for their rules beside them
  [FLOOR]: (f) => f.name.startsWith('solid_'),
  // a prop of the rules stands in a body's way while it is whole: its still picture
  [PROPS]: (f) => THINGS.some((t) => t.kind === 'prop' && t.frame === `${PROPS}/${f.name}`),
  // a wall's and a rail's piece, a corner's tower, and the gargoyle's fallen block whole and cracked (raised.ts: it stands among the bodies)
  [WALLS_PART]: (f) => !f.name.endsWith(FOOT_FRAMES.foot) && (wallRuns.some((r) => f.name.startsWith(`${r}_`)) || (Object.values(WALL_FRAMES.corner).flat() as string[]).includes(f.name) || f.name === FALLEN_BLOCK.whole || f.name === FALLEN_BLOCK.cracked),
};
const flat: Record<string, (f: Frame) => boolean> = {
  [FLOOR]: () => false,
  [PROPS]: () => false,
  // a wall's foot, and a heap of the fallen block shattered
  [WALLS_PART]: (f) => f.name.endsWith(FOOT_FRAMES.foot) || (FALLEN_BLOCK.heaps as readonly string[]).includes(f.name),
};

describe('the top of what stands, by column, and the word flat or stands, in each frame\'s record of part.json', () => {
  it('says "stands" with a list on every picture a body can stand behind, "flat" on a wall\'s foot, and nothing on the rest', { timeout: READ_MS }, () => {
    expect(SOLIDS.length, 'the list of the solids, counted').toBeGreaterThan(0); // the loop below asks nothing of an empty list
    for (const s of SOLIDS) expect(parts[FLOOR]!.frames.find((f) => `${FLOOR}/${f.name}` === s.frame)?.lies, s.frame).toBe('stands');
    const props = parts[PROPS]!.frames.filter(standing[PROPS]!).map((f) => f.name).sort();
    expect(props).toEqual(['crate', 'food_barrel']);
    for (const [name, part] of Object.entries(parts)) {
      let stands = 0;
      for (const f of part.frames) {
        const at = `${name}/${f.name}`;
        if (standing[name]!(f)) {
          stands++;
          expect(f.lies, at).toBe('stands');
          expect(Array.isArray(f.top), at).toBe(true);
        } else if (flat[name]!(f)) {
          expect(f.lies, at).toBe('flat');
          expect(f.top, at).toBeUndefined();
        } else {
          expect(f.lies, at).toBeUndefined();
          expect(f.top, at).toBeUndefined();
        }
      }
      expect(stands, name).toBeGreaterThan(0);
    }
    // each wall's piece that stands has its foot, which lies flat (the cut of Dec 4, 2026, 1:25 PM MT)
    const walls = parts[WALLS_PART]!.frames;
    const feet = walls.filter((f) => f.lies === 'flat' && !(FALLEN_BLOCK.heaps as readonly string[]).includes(f.name));     // a heap of the fallen block lies flat and is no foot
    expect(feet.length).toBeGreaterThan(0);
    for (const f of feet) expect(walls.find((w) => w.name === f.name.slice(0, -FOOT_FRAMES.foot.length))?.lies, f.name).toBe('stands');
  });

  it('names its rule in the part (the alpha that hides, a strip\'s width, the gap bridged) and writes shares of 0 to 1, a strip no wider than 8 px of the packed frame', { timeout: READ_MS }, () => {
    for (const [name, part] of Object.entries(parts)) {
      const rule = part.stand!;
      expect(rule, name).toBeDefined();
      expect(rule.by, name).toBe('assets-src/floor-la1/stand.py');
      expect(rule.hides, name).toBeGreaterThan(255 / 2);
      expect(rule.hides, name).toBeLessThanOrEqual(255);
      expect(rule.strip_px, name).toBeLessThanOrEqual(STRIP_PX_MOST);
      const { frames } = packed(name);
      for (const f of part.frames.filter(standing[name]!)) {
        const at = `${name}/${f.name}`;
        const img = frames.get(f.name)!;
        expect(img, at).toBeDefined();
        const top = f.top!;
        expect(img.width / top.length, at).toBeLessThanOrEqual(STRIP_PX_MOST);
        for (const t of top) {
          expect(t, at).toBeGreaterThanOrEqual(0);
          expect(t, at).toBeLessThanOrEqual(1);
          expect(Number(t.toFixed(rule.places)), at).toBe(t);
        }
        // something of it stands
        expect(Math.min(...top), at).toBeLessThan(1);
      }
    }
  });

  it('is what this file measures on the packer\'s own px: to the px on a frame packed at its own size; on a frame the packer scaled, between the rule read a px narrower and a px wider, within two px', { timeout: READ_MS }, () => {
    let whole = 0, scaledFrames = 0;
    for (const [name, part] of Object.entries(parts)) {
      const rule = part.stand!;
      const { frames, scaled } = packed(name);
      const hides = hidesPacked(part);
      for (const f of part.frames.filter(standing[name]!)) {
        const at = `${name}/${f.name}`;
        const img = frames.get(f.name)!;
        const top = f.top!;
        if (!scaled) {
          // the frame is its file's box, px for px: the same rule gives the same rows, rounded up to the part's places
          expect(top.length, at).toBe(Math.ceil(img.width / rule.strip_px));
          const mine = topsOf(img, top.length, hides, rule.gap_px).map((r) => Math.ceil((r / img.height) * 10 ** rule.places) / 10 ** rule.places);
          expect(top, at).toEqual(mine);
          whole++;
        } else {
          // the packer's resize blends the px: the rule on the packed px, its gap scaled with the frame
          const k = img.width / (top.length * rule.strip_px);
          expect(k, at).toBeLessThanOrEqual(1);
          // The packer's resize blends a px with its neighbours, and on a steep outline one column is many rows:
          // so the baked top is held between the rule read on the strip a px narrower at each side, at half the
          // way to whole, and the rule read on it a px wider, at the alpha that hides.
          const gap = Math.max(1, Math.round(rule.gap_px * k));
          const least = topsOf(img, top.length, Math.ceil(255 / 2), gap, -1);
          const most = topsOf(img, top.length, hides, gap, 1);
          top.forEach((t, i) => {
            const say = `${at} strip ${i} of ${top.length}: baked ${t}, on the packed px between row ${least[i]} and row ${most[i]} of ${img.height}`;
            // never more standing than the packed px hold
            expect(t * img.height, say).toBeGreaterThanOrEqual(least[i]! - SCALED_SLACK_PX);
            // and no less, but in the strip at each side of the frame: the file's outermost column is the body's
            // soft rim, under the alpha that hides, so the baker says "none" there, and the packer blends that
            // column with its neighbour
            if (i > 0 && i < top.length - 1) expect(t * img.height, say).toBeLessThanOrEqual(most[i]! + SCALED_SLACK_PX);
          });
          scaledFrames++;
        }
      }
    }
    expect(whole).toBeGreaterThan(0);
    expect(scaledFrames).toBeGreaterThan(0);
  });

  it('calls no air standing: on a frame packed at its own size every strip\'s top row hides, or lies in a bridged crack, in every column that touches the strip', { timeout: READ_MS }, () => {
    let strips = 0;
    for (const [name, part] of Object.entries(parts)) {
      const rule = part.stand!;
      const { frames, scaled } = packed(name);
      if (scaled) continue;
      const hides = hidesPacked(part);
      for (const f of part.frames.filter(standing[name]!)) {
        const img = frames.get(f.name)!;
        const top = f.top!;
        const alpha = (x: number, y: number): number => (y < 0 || y >= img.height ? 0 : img.data[(y * img.width + x) * 4 + 3]!);
        top.forEach((t, i) => {
          if (t >= 1) return;
          // the share was rounded up by less than a px of a frame under a thousand px high
          expect(img.height, f.name).toBeLessThan(10 ** rule.places);
          const row = Math.floor(t * img.height + SAME);
          for (let x = Math.floor((i * img.width) / top.length); x < Math.ceil(((i + 1) * img.width) / top.length); x++) {
            const over = Array.from({ length: rule.gap_px + 1 }, (_, d) => alpha(x, row - d)).some((a) => a >= hides);
            const under = Array.from({ length: rule.gap_px + 1 }, (_, d) => alpha(x, row + d)).some((a) => a >= hides);
            expect(over && under, `${name}/${f.name} strip ${i}, column ${x}, row ${row}`).toBe(true);
          }
          strips++;
        });
      }
    }
    expect(strips).toBeGreaterThan(0);
  });
});
