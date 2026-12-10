// HOLY STAGE 3 ON THE DESTRIER (game-plan/GAME-PLAN-systems.md l.334, l.347): THE RAISED NEAR WING, THE FAR WING AND
// THE RAYED RING, ONE PICTURE EACH, LAID BY THE RIG. The lead's rulings of Dec 7, 2026: 6:01 AM MT, `the far wing and
// the rayed ring one picture each with its white shape (your pick YES); the rear turned as the halt (your pick YES)`;
// 6:44 AM MT, `QUESTION 1: YES, ONE PICTURE of the raised near wing, as your third cell: the spread piece alone at
// the raised size, no shade on it, turned by the rig about the same root, never drawn larger than the pack holds it,
// with its white shape ... no other new picture ... QUESTION 2: YES, cell 7 whole: at the halt the ring over the
// lance, the far wing darker AND further back, eight broad rays as tall as they came ... No taller than cell 7, and
// no ray drawn over his helm or over the steel of the lance ... THE TURN BETWEEN THE GAITS by the rig: YES as the
// strip shows it. The cape over the rising wing in the middle of the stop is the right order`.
// What the cut holds (assets-src/mount-destrier/holycut.py by assets-src/rider/build-rig.py) and what the painter
// lays of it. The beat of a sweep at this stage is NOT in this file: not built (asked of the lead).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { FLAG } from '../../../src/world/index';
import { hitPulseRgb } from '../../../src/world/bodies/plan';
import { HOLY, MOUNT, WING, poseAt, riderPainter, riderPlan } from '../../../src/world/rider/index';
import type { FrameBook, Proof } from '../../../src/world/rider/index';
import rig from '../../../src/world/rider/rig.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file's tests read carried files and ride no loop.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const read = (rel: string): string => readFileSync(join(ROOT, rel), 'utf8');
type Place = [number, number, number];
type Raised = { fromStage: number; near: string; far: string; ring: string; at: Record<string, Record<string, Place>>; stop: Record<string, Place> };
const wing = (rig as unknown as { wing: { fromStage: number; rest: string; raised: Raised } }).wing;
const raised = wing.raised;
const NAMES = [raised.far, raised.near, raised.ring];
const LOOK = `${HOLY}${raised.fromStage}`;
const KEYS = [...rig.gallop, ...rig.halt, ...rig.rear];

const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'rider', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 1, flags: 0, ...over });
type Laid = { by: 'picture' | 'shapeOf'; frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number };
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
const paint = (over: Partial<WorldItem>, now: number, proof: Proof = {}, frames: FrameBook = every): Laid[] => {
  const laid: Laid[] = [];
  const sink: WorldSink = { now, add: () => { throw new Error('the painted rider lays no stand-in shape'); }, picture: (frame, x, y, sx, sy, rot, tint, alpha) => { laid.push({ by: 'picture', frame, x, y, sx, sy, rot, tint, alpha }); }, shapeOf: (frame, x, y, sx, sy, rot, tint, alpha) => { laid.push({ by: 'shapeOf', frame, x, y, sx, sy, rot, tint, alpha }); } };
  riderPainter(frames, undefined, undefined, undefined, proof)(item(over), sink);
  return laid;
};
const of = (laid: Laid[], name: string): Laid[] => laid.filter((l) => l.by === 'picture' && l.frame === `${MOUNT}/${name}`);
const mine = (l: Laid): boolean => NAMES.some((n) => l.frame === `${MOUNT}/${n}`);
const RIDE = riderPlan().rideSpeed;

describe('the painter at the Holy stage after the wing\'s', () => {
  it('is told that stage by the rig as the stage after the stage of the folded wing', () => {
    expect(raised.fromStage).toBe(wing.fromStage + 1);
  });

  it('lays nothing of the three pictures under that stage, and no frame of the stage before at it', () => {
    for (const look of ['', `${HOLY}${raised.fromStage - 1}`]) expect(paint({ look }, 5).filter(mine), look).toEqual([]);
    for (const over of [{}, { speed: 0 }, { facing: -1 as const }] as Partial<WorldItem>[]) {
      expect(paint({ ...over, look: LOOK }, 5).filter((l) => l.frame.split('/')[1]!.includes(`${WING}-`))).toEqual([]);
    }
  });

  it('lays each of the three once: the far wing first of all, under the tail and the horse; the raised wing straight after the mane\'s edge and the ring straight after it, both under the cape and the knight; all else as without', () => {
    for (const over of [{}, { speed: 0 }, { facing: -1 as const }, { speed: RIDE / 2 }] as Partial<WorldItem>[]) {
      for (const now of [0, 7, 31]) {
        const plain = paint(over, now), holy = paint({ ...over, look: LOOK }, now);
        const pose = poseAt(item(over), now);
        const names = holy.map((l) => l.frame);
        for (const n of NAMES) expect(of(holy, n).length, n).toBe(1);
        expect(names.indexOf(`${MOUNT}/${raised.far}`)).toBeLessThan(names.indexOf(`${MOUNT}/${pose.tail}`));
        expect(names.indexOf(`${MOUNT}/${raised.far}`)).toBeLessThan(names.indexOf(`${MOUNT}/horse-${pose.state}`));
        const at = names.indexOf(`${MOUNT}/${raised.near}`);
        expect(names[at - 1]).toBe(`${MOUNT}/edge-${pose.mane}`);
        expect(names[at + 1]).toBe(`${MOUNT}/${raised.ring}`);
        expect(names[at + 2]!.startsWith('rider/')).toBe(true);
        expect(holy.filter((l) => !mine(l))).toEqual(plain);
      }
    }
  });

  it('draws no ray over his helm or over the steel of the lance: the ring is laid under every picture of the knight', () => {
    for (const over of [{}, { speed: 0 }, { facing: -1 as const }] as Partial<WorldItem>[]) {
      const names = paint({ ...over, look: LOOK }, 9).map((l) => l.frame);
      const ring = names.lastIndexOf(`${MOUNT}/${raised.ring}`);
      expect(ring).toBeGreaterThan(0);
      expect(names.findIndex((n) => n.startsWith('rider/'))).toBeGreaterThan(ring);
    }
  });

  it('lays each where the rig tells it for the key the horse is on, by its own size and turned by its own turn, mirrored whole where he faces left', () => {
    for (const facing of [1, -1] as const) {
      for (const over of [{ facing }, { facing, speed: 0 }] as Partial<WorldItem>[]) {
        for (const now of [0, 7, 31, 55]) {
          const it0 = item({ ...over, look: LOOK });
          const pose = poseAt(it0, now);
          const holy = paint({ ...over, look: LOOK }, now);
          const horse = of(holy, `horse-${pose.state}`)[0]!;
          for (const n of NAMES) {
            const [x, y, rot] = raised.at[pose.state]![n]!;
            const got = of(holy, n)[0]!;
            expect(got.x, n).toBeCloseTo(horse.x + x * facing, 9);
            expect(got.y, n).toBeCloseTo(horse.y + y, 9);
            expect(got.rot, n).toBeCloseTo(rot * facing, 9);
            expect(got.sx, n).toBeCloseTo(horse.sx, 9);
            expect(got.alpha).toBe(horse.alpha);
          }
        }
      }
    }
  });

  it('turns between the gaits with the speed he has lost, as the cape falls: nothing added at the whole riding speed, the whole of the rig\'s `stop` as he comes to a stand, and more with every share lost', () => {
    const now = 7;
    const key = poseAt(item({ speed: RIDE }), now).state;
    expect(rig.gallop).toContain(key);
    const laid = (speed: number): Record<string, Laid> => { const l = paint({ look: LOOK, speed }, now); const h = of(l, `horse-${key}`)[0]!; return Object.fromEntries(NAMES.map((n) => { const g = of(l, n)[0]!; return [n, { ...g, x: g.x - h.x, y: g.y - h.y }]; })); };
    for (const share of [1, 0.75, 0.5, 0.25, 0.01]) {
      const got = laid(RIDE * share);
      for (const n of NAMES) {
        const [x, y, rot] = raised.at[key]![n]!, [dx, dy, drot] = raised.stop[n]!;
        expect(got[n]!.x, `${n} ${share}`).toBeCloseTo(x + dx * (1 - share), 9);
        expect(got[n]!.y, `${n} ${share}`).toBeCloseTo(y + dy * (1 - share), 9);
        expect(got[n]!.rot, `${n} ${share}`).toBeCloseTo(rot + drot * (1 - share), 9);
      }
    }
    // the raised wing rises as he slows: its turn grows with every share of the speed lost
    expect(raised.stop[raised.near]![2]).toBeGreaterThan(0);
    // the same tick asked twice lays the same: no clock but the sink's
    expect(paint({ look: LOOK, speed: RIDE / 3 }, now)).toEqual(paint({ look: LOOK, speed: RIDE / 3 }, now));
  });

  it('wears the stage before where the raised wing is in no pack, and this stage at a higher one until that is cut', () => {
    const state = poseAt(item(), 0).state;
    const without: FrameBook = (n) => (n === `${MOUNT}/${raised.near}` ? null : every(n));
    const got = paint({ look: LOOK }, 0, {}, without);
    expect(got.filter(mine)).toEqual([]);
    expect(of(got, `${WING}-${wing.rest}-horse-${state}`).length).toBe(1);
    expect(paint({ look: `${HOLY}${raised.fromStage + 1}` }, 0).filter(mine).map((l) => l.frame).sort()).toEqual(NAMES.map((n) => `${MOUNT}/${n}`).sort());
    // the far wing or the ring in no pack: the others are laid all the same
    const noRing: FrameBook = (n) => (n === `${MOUNT}/${raised.ring}` ? null : every(n));
    expect(paint({ look: LOOK }, 0, {}, noRing).filter(mine).map((l) => l.frame)).toEqual([`${MOUNT}/${raised.far}`, `${MOUNT}/${raised.near}`]);
  });

  // THE COLOUR OF HIS FLASH (the mapper's row O1889, a working pick: src/world/rider/index.ts, riderPlan, `flashRgb`;
  // the knight's own shapes: painter.test.ts): the data's HitFlash_rgb, read by the bodies' one reader, typed nowhere.
  it('lays the shape of each of the three in a hit in the colour of the data\'s HitFlash_rgb: with Flashing on and reduced, standing and riding', () => {
    for (const over of [{}, { speed: 0 }] as Partial<WorldItem>[]) for (const flags of [FLAG.flash, FLAG.hitTint]) {
      const white = paint({ ...over, look: LOOK, flags }, 3).filter((l) => l.by === 'shapeOf');
      for (const n of NAMES) expect(white.filter((l) => l.frame === `${MOUNT}/${n}`).map((l) => l.tint), n).toEqual([hitPulseRgb()]);
      // and every other shape the sink makes of him in that hit
      expect(new Set(white.map((l) => l.tint))).toEqual(new Set([hitPulseRgb()]));
    }
  });

  it('whitens each of the three in a hit by the sink\'s word, under the picture\'s own name, where and as its picture lies, in the order of the pictures: no stored white shape of them is named', () => {
    for (const over of [{}, { speed: 0 }, { facing: -1 as const }] as Partial<WorldItem>[]) {
      const holy = paint({ ...over, look: LOOK, flags: FLAG.flash }, 3);
      const white = holy.filter((l) => l.by === 'shapeOf');
      expect(white.length).toBeGreaterThan(0);
      for (const n of NAMES) {
        const pic = of(holy, n)[0]!;
        const shapes = white.filter((l) => l.frame === `${MOUNT}/${n}`);
        expect(shapes.length, n).toBe(1);
        expect({ ...shapes[0]!, by: '', tint: 0, alpha: 0 }).toEqual({ ...pic, by: '', tint: 0, alpha: 0 });
        expect(holy.indexOf(shapes[0]!)).toBeGreaterThan(holy.indexOf(pic));
      }
      const order = white.map((l) => l.frame).filter((f) => NAMES.some((n) => f === `${MOUNT}/${n}`));
      expect(order).toEqual(NAMES.map((n) => `${MOUNT}/${n}`));
      expect(holy.filter((l) => NAMES.some((n) => l.frame === `${MOUNT}/flash-${n}`))).toEqual([]);
    }
  });

  it('draws the hurt\'s outline round the three with the horse: each one\'s shape laid as often as the horse\'s, in both lines', () => {
    const over = { hitAt: 300, angle: 2 };
    const now = 300 + 2;
    const state = poseAt(item(over), now).state;
    const holy = paint({ ...over, look: LOOK }, now).filter((l) => l.by === 'shapeOf');
    const horse = holy.filter((l) => l.frame === `${MOUNT}/horse-${state}`);
    expect(horse.length).toBeGreaterThan(0);
    for (const n of NAMES) {
      const shape = holy.filter((l) => l.frame === `${MOUNT}/${n}`);
      expect(shape.length, n).toBe(horse.length);
      expect(shape.map((l) => [l.tint, l.alpha])).toEqual(horse.map((l) => [l.tint, l.alpha]));
    }
  });
});

describe('the three pictures of Holy stage 3 as they are cut', () => {
  type Pic = { take: string; takeSha256: string; file: string; sha256: string; px: number[]; anchor: number[]; paintL: number[]; paintPx: number; highWithRaysL?: number; rays?: string };
  const part = JSON.parse(read('assets-src/mount-destrier/part.json')) as { size: { px: number }; frames: { name: string; file: string; anchor: number[]; from: string }[] };
  const proof = JSON.parse(read('assets-src/mount-destrier/proof/holy-cut.json')) as { pxPerL: number; pictures: Record<string, Pic>; game: Raised };
  const sha = (rel: string): string => createHash('sha256').update(readFileSync(join(ROOT, rel))).digest('hex');
  const look = JSON.parse(read('assets-src/mount-destrier/proof/holy-three-rig.json')) as { rings: Record<string, { highWithRaysL: number; wideWithRaysL: number }> };
  const picks = JSON.parse(read('assets-src/mount-destrier/holy-three-rig-marks.json')) as { pick: number; halt: [string, string, string, string][] };

  it('are one frame each in the part and no white shape of them (a whole key\'s is made at the draw): three frames more and no other', () => {
    for (const n of NAMES) {
      const f = part.frames.filter((x) => x.name === n);
      expect(f.length, n).toBe(1);
      expect(f[0]!.from, n).toBe(proof.pictures[n]!.take);
      expect(f[0]!.anchor, n).toEqual(proof.pictures[n]!.anchor);
      expect(part.frames.filter((x) => x.name === `flash-${n}`), n).toEqual([]);
    }
    expect(part.frames.filter((x) => x.file.startsWith('holy/')).map((x) => x.name).sort()).toEqual([...NAMES].sort());
  });

  it('were measured on the files that stand and on the takes that stand, by their sha256', () => {
    for (const n of NAMES) {
      const p = proof.pictures[n]!;
      expect(sha(`assets-src/mount-destrier/${p.file}`), n).toBe(p.sha256);
      expect(sha(`assets-src/mount-destrier/${p.take}`), n).toBe(p.takeSha256);
    }
    expect(proof.pxPerL).toBe(part.size.px);
    expect(proof.game).toEqual(raised);
  });

  it('are never drawn larger than they are held: each is cut smaller than its take holds it', () => {
    for (const n of NAMES) expect((proof.pictures[n] as unknown as { takePxPerL: number }).takePxPerL, n).toBeGreaterThanOrEqual(part.size.px);
  });

  it('hold the rays of the ruled cell, no taller than that cell showed them', () => {
    const cell = picks.halt[picks.pick]!;
    const ring = proof.pictures[raised.ring]!;
    expect(ring.rays).toBe(cell[2]);
    expect(ring.highWithRaysL).toBe(look.rings[cell[2]]!.highWithRaysL);
    // the paint as cut stands no higher than the rays measured on the take (a pixel of the cut for the rounding)
    expect(ring.paintL[1]!).toBeLessThanOrEqual(look.rings[cell[2]]!.highWithRaysL + 1 / part.size.px);
  });

  it('are placed for every key of the horse, the rearing keys among them, and the gallop\'s keys alone are moved by the stop', () => {
    expect(Object.keys(raised.at).sort()).toEqual([...KEYS].sort());
    for (const key of KEYS) for (const n of NAMES) expect(raised.at[key]![n]!.every(Number.isFinite), `${key} ${n}`).toBe(true);
    expect(Object.keys(raised.stop).sort()).toEqual([...NAMES].sort());
    // at a stand on a key of the halt nothing of the stop is added
    const pose = poseAt(item({ speed: 0 }), 4);
    expect(rig.halt).toContain(pose.state);
    const l = paint({ look: LOOK, speed: 0 }, 4);
    const horse = of(l, `horse-${pose.state}`)[0]!;
    expect(of(l, raised.near)[0]!.rot).toBeCloseTo(raised.at[pose.state]![raised.near]![2], 9);
    expect(of(l, raised.near)[0]!.x - horse.x).toBeCloseTo(raised.at[pose.state]![raised.near]![0], 9);
  });

  it('raise the near wing higher at the halt than at the gallop, and set the far wing behind the near one\'s root on every key', () => {
    for (const h of rig.halt) for (const g of rig.gallop) expect(raised.at[h]![raised.near]![2], `${h} ${g}`).toBeGreaterThan(raised.at[g]![raised.near]![2]);
    for (const key of [...rig.gallop, ...rig.halt]) expect(raised.at[key]![raised.far]![0], key).toBeLessThan(raised.at[key]![raised.near]![0]);
  });
});
