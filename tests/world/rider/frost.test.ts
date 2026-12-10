// THE FROST ON THE DESTRIER'S NOSE (MU6; the lead's ruling of Dec 4, 2026, 1:01 PM MT: `one edge round horse and
// frost ... the rig's white rim is never broken by a layer`; `the frost's middle at the nostril's place on every
// key; one rim`): what the cut holds (assets-src/mount-destrier/frostcut.py by assets-src/rider/build-rig.py) and
// what the painter lays of it.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { FLAG } from '../../../src/world/index';
import { hitPulseRgb } from '../../../src/world/bodies/plan';
import { FROST, MOUNT, frostRank, poseAt, riderPainter } from '../../../src/world/rider/index';
import type { FrameBook } from '../../../src/world/rider/index';
import rig from '../../../src/world/rider/rig.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file's tests read carried files and ride no loop.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const read = (rel: string): string => readFileSync(join(ROOT, rel), 'utf8');
const KEYS = [...rig.gallop, ...rig.halt, ...rig.rear];
// the ranks that are cut today (frost-marks.json, `cut.ranks`): the tests hold each of them, and none by a typed count
const marks = JSON.parse(read('assets-src/mount-destrier/frost-marks.json')) as {
  takes: Record<string, { file: string; apart?: { name: string }[] }>;
  cut: { ranks: Record<string, { take: string }>; holeWithinPx: number; seamLevels: number; seamShareOfAWidePixel: number; apartWithinPx: number; apartSizeShare: number };
};
const RANKS = Object.keys(marks.cut.ranks).map(Number).sort((a, b) => a - b);
const LEAST = RANKS[0]!;

const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'rider', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 1, flags: 0, speed: 5, ...over });
type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number };
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
// THE WHITE SHAPE OF A WHOLE KEY IS MADE AT THE DRAW (the sink's `shapeOf`, src/contracts/world.ts; no pack holds its
// `flash-` frame since the lead's ruling of Dec 4, 2026, 11:03 PM MT): this file's sink has the word and reads a shape
// under the name `<part>/flash-<key>`, the name its stored frame had, so every expect stands as written.
const paint = (over: Partial<WorldItem>, now: number, frames: FrameBook = every): Laid[] => {
  const laid: Laid[] = [];
  const sink: WorldSink = { now, add: () => { throw new Error('the painted rider lays no stand-in shape'); }, picture: (frame, x, y, sx, sy, rot, tint, alpha) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha }); }, shapeOf: (frame, x, y, sx, sy, rot, tint, alpha) => { laid.push({ frame: frame.replace('/', '/flash-'), x, y, sx, sy, rot, tint, alpha }); } };
  riderPainter(frames)(item(over), sink);
  return laid;
};

describe('the frost rank the rider\'s item tells', () => {
  it('is 0 for an item that names none, and the number after the word of the frost line among the words of its look', () => {
    expect(frostRank(item())).toBe(0);
    expect(frostRank(item({ look: `${FROST}${LEAST}` }))).toBe(LEAST);
    expect(frostRank(item({ look: `fire${LEAST}` }))).toBe(0);
    expect(frostRank(item({ look: `fire${LEAST} ${FROST}${LEAST + 1}` }))).toBe(LEAST + 1);
    expect(frostRank(item({ look: FROST }))).toBe(0);
    expect(frostRank(item({ look: `${FROST}x` }))).toBe(0);
  });
});

describe('the painter with the frost', () => {
  const look = `${FROST}${LEAST}`;

  it('lays nothing of the frost on a horse whose item names no rank', () => {
    for (const over of [{}, { speed: 0 }, { flags: FLAG.flash }] as Partial<WorldItem>[]) {
      expect(paint(over, 7).filter((l) => l.frame.includes(FROST))).toEqual([]);
    }
  });

  it('lays the rank\'s frame of the horse\'s key once, straight after the horse\'s edge and under the mane, at the horse\'s own place, size and turn; all else as without', () => {
    for (const over of [{}, { speed: 0 }, { facing: -1 as const }] as Partial<WorldItem>[]) {
      for (const now of [0, 7, 31]) {
        const plain = paint(over, now), cold = paint({ ...over, look }, now);
        const state = poseAt(item(over), now).state;
        const name = `${MOUNT}/${FROST}-${LEAST}-horse-${state}`;
        const at = cold.findIndex((l) => l.frame === name);
        expect(cold.filter((l) => l.frame.includes(FROST)).map((l) => l.frame)).toEqual([name]);
        expect(cold[at - 1]!.frame).toBe(`${MOUNT}/edge-horse-${state}`);
        expect(cold.filter((_, i) => i !== at)).toEqual(plain);
        const horse = cold.find((l) => l.frame === `${MOUNT}/horse-${state}`)!;
        expect({ ...cold[at]!, frame: '' }).toEqual({ ...horse, frame: '' });
      }
    }
  });

  it('lays the highest rank that is cut at or under the item\'s, and none where none is cut', () => {
    const only = (rank: number): FrameBook => (name) => (name.includes(FROST) && !name.includes(`${FROST}-${rank}-`) ? null : every(name));
    const state = poseAt(item(), 0).state;
    expect(paint({ look: `${FROST}${LEAST + 2}` }, 0, only(LEAST)).filter((l) => l.frame.includes(FROST)).map((l) => l.frame)).toEqual([`${MOUNT}/${FROST}-${LEAST}-horse-${state}`]);
    expect(paint({ look: `${FROST}${LEAST}` }, 0, only(LEAST + 1)).filter((l) => l.frame.includes(FROST))).toEqual([]);
  });

  it('whitens the frost with the horse in a hit: its white shape straight after the horse\'s, at the same share', () => {
    const cold = paint({ look, flags: FLAG.flash }, 3);
    const state = poseAt(item({ flags: FLAG.flash }), 3).state;
    const at = cold.map((l) => l.frame).lastIndexOf(`${MOUNT}/flash-${FROST}-${LEAST}-horse-${state}`);
    expect(at).toBeGreaterThan(0);
    expect(cold[at - 1]!.frame).toBe(`${MOUNT}/flash-horse-${state}`);
    expect(cold[at]!.alpha).toBe(cold[at - 1]!.alpha);
  });

  // THE COLOUR OF HIS FLASH (the mapper's row O1889, a working pick: src/world/rider/index.ts, riderPlan, `flashRgb`;
  // the knight's own shapes: painter.test.ts): the data's HitFlash_rgb, read by the bodies' one reader, typed nowhere.
  it('lays the frost\'s stored shape in a hit in the colour of the data\'s HitFlash_rgb, as the horse\'s own: at every rank that is cut, with Flashing on and reduced', () => {
    for (const rank of RANKS) for (const flags of [FLAG.flash, FLAG.hitTint]) {
      const cold = paint({ look: `${FROST}${rank}`, flags }, 3);
      const state = poseAt(item({ flags }), 3).state;
      const shapes = cold.filter((l) => l.frame === `${MOUNT}/flash-${FROST}-${rank}-horse-${state}` || l.frame === `${MOUNT}/flash-horse-${state}`);
      expect(shapes.length, `${rank}`).toBe(2);
      expect(shapes.map((l) => l.tint), `${rank}`).toEqual([hitPulseRgb(), hitPulseRgb()]);
    }
  });

  it('draws the hurt\'s outline round the horse with its frost: the frost\'s white shape laid as often and as far out as the horse\'s, in both lines', () => {
    const over = { hitAt: 300, angle: 2 };
    const now = 300 + 2;
    const state = poseAt(item(over), now).state;
    const cold = paint({ ...over, look }, now), plain = paint(over, now);
    const horse = cold.filter((l) => l.frame === `${MOUNT}/flash-horse-${state}`);
    const frost = cold.filter((l) => l.frame === `${MOUNT}/flash-${FROST}-${LEAST}-horse-${state}`);
    expect(horse.length).toBeGreaterThan(0);
    expect(horse.length).toBe(plain.filter((l) => l.frame === `${MOUNT}/flash-horse-${state}`).length);
    expect(frost.map((l) => ({ ...l, frame: '' }))).toEqual(horse.map((l) => ({ ...l, frame: '' })));
  });
});

describe('the frost as it is cut', () => {
  const part = JSON.parse(read('assets-src/mount-destrier/part.json')) as { size: { px: number; L: number }; frames: { name: string; file: string; anchor: number[]; from: string }[] };
  const level = JSON.parse(read('assets-src/rider/proof/level.json')) as { windows: { wide: { rider: { pxPerL: number } } } };
  type Key = { nostril: number[]; hole: number[]; holeFromNostrilPx: number; seamPixels: number; changedOutsideTheFrame: number; outsideWorstLevels: number; framePixels: number };
  type Apart = { name: string; middleApartPx: number; widthShare: number; heightShare: number };
  const proof = JSON.parse(read('assets-src/mount-destrier/proof/frost-cut.json')) as { holeWithinPx: number; seamLevels: number; madeFrom: { sha256: string }; ranks: Record<string, { take: string; apart?: Apart[]; keys: Record<string, Key> }> };

  it('holds, for each rank that is cut, one frame and one white shape for every key of the horse, each from its take', () => {
    for (const rank of RANKS) {
      for (const key of KEYS) {
        for (const name of [`${FROST}-${rank}-horse-${key}`, `flash-${FROST}-${rank}-horse-${key}`]) {
          const f = part.frames.filter((x) => x.name === name);
          expect(f.length, name).toBe(1);
          expect(f[0]!.from, name).toBe(proof.ranks[String(rank)]!.take);
        }
      }
    }
  });

  it('was measured on the frames that stand: the horse\'s keys, their edges and the frost frames, by their sha256', () => {
    const files: string[] = [];
    for (const dir of ['keys', 'edge', 'frost']) {
      for (const name of readdirSync(join(ROOT, 'assets-src', 'mount-destrier', dir))) {
        if (name.endsWith('.png') && (dir === 'frost' || name.startsWith('horse-'))) files.push(`assets-src/mount-destrier/${dir}/${name}`);
      }
    }
    const sha = (rel: string): string => createHash('sha256').update(readFileSync(join(ROOT, rel))).digest('hex');
    expect(createHash('sha256').update(files.sort().map((f) => `${f} ${sha(f)}`).join('\n')).digest('hex')).toBe(proof.madeFrom.sha256);
  });

  it('has the frost\'s hole at the nostril\'s place on every key', () => {
    expect(proof.holeWithinPx).toBe(marks.cut.holeWithinPx);
    for (const rank of RANKS) {
      const keys = proof.ranks[String(rank)]!.keys;
      expect(Object.keys(keys).sort()).toEqual([...KEYS].sort());
      for (const [key, k] of Object.entries(keys)) {
        expect(Math.hypot(k.hole[0]! - k.nostril[0]!, k.hole[1]! - k.nostril[1]!), `rank ${rank} ${key}`).toBeLessThanOrEqual(proof.holeWithinPx);
      }
    }
  });

  it('keeps one rim: the frame laid over the key and its edge is the horse with its frost under their one edge, and nothing of that picture lies outside the frame', () => {
    expect(proof.seamLevels).toBe(marks.cut.seamLevels);
    // A frame over a layer cannot hold a half-covered pixel of both edges exactly: the key's pixels that miss by
    // more than seamLevels are together under the marks' share of ONE pixel of the wide window
    const keyPxAWidePx = part.size.px / part.size.L / level.windows.wide.rider.pxPerL;
    const most = keyPxAWidePx * keyPxAWidePx * marks.cut.seamShareOfAWidePixel;
    expect(most).toBeGreaterThan(0);
    for (const rank of RANKS) {
      for (const [key, k] of Object.entries(proof.ranks[String(rank)]!.keys)) {
        expect(k.framePixels, `rank ${rank} ${key}`).toBeGreaterThan(0);
        expect(k.seamPixels, `rank ${rank} ${key}`).toBeLessThanOrEqual(most);
        // outside its frame a frame changes nothing: there the key under its own edge is the picture, to the same levels
        expect(k.outsideWorstLevels, `rank ${rank} ${key}`).toBeLessThanOrEqual(proof.seamLevels);
        expect(k.changedOutsideTheFrame, `rank ${rank} ${key}`).toBe(0);
      }
    }
  });

  // The tool's sheet does not keep, on its figure of the ice alone, the distance of a piece that stands apart from
  // the muzzle's frost (the horns of the second rank, the crown of the third): the build sets it where the take's own
  // head wears it (assets-src/mount-destrier/frostcut.py, `apart`; the marks' note says the measure on take 3)
  it('sets a piece of ice that stands apart from the muzzle where the take\'s own head wears it, at the head\'s size', () => {
    let pieces = 0;
    for (const rank of RANKS) {
      const named = (marks.takes[marks.cut.ranks[String(rank)]!.take]!.apart ?? []).map((a) => a.name);
      const got = proof.ranks[String(rank)]!.apart ?? [];
      expect(got.map((a) => a.name), `rank ${rank}`).toEqual(named);
      for (const a of got) {
        pieces++;
        expect(a.middleApartPx, `rank ${rank} ${a.name}`).toBeLessThanOrEqual(marks.cut.apartWithinPx);
        expect(Math.abs(a.widthShare - 1), `rank ${rank} ${a.name}`).toBeLessThanOrEqual(marks.cut.apartSizeShare);
        expect(Math.abs(a.heightShare - 1), `rank ${rank} ${a.name}`).toBeLessThanOrEqual(marks.cut.apartSizeShare);
      }
    }
    // every rank above the least wears such a piece (game-plan/GAME-PLAN-systems.md l.333: `Rime Horns: ice horns and icicle beard`, `Winter Crown: ice crown`)
    expect(pieces).toBe(RANKS.length - 1);
  });

  it('grows with its rank: on every key a rank\'s frame holds more paint than the frame of the rank under it', () => {
    expect(RANKS.length).toBeGreaterThan(1);
    for (let i = 1; i < RANKS.length; i++) {
      for (const key of KEYS) {
        const under = proof.ranks[String(RANKS[i - 1])]!.keys[key]!.framePixels;
        expect(proof.ranks[String(RANKS[i])]!.keys[key]!.framePixels, `rank ${RANKS[i]} ${key}`).toBeGreaterThan(under);
      }
    }
  });
});
