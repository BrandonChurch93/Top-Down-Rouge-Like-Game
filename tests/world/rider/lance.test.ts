// The lance's point of the knight, named in the rig and read by `lanceOf` and `lanceAt` (the lead's order of Dec 4,
// 2026, 8:40 PM MT: `then the lances point per facing`; work/OWED.md O1175, asked by the effects' painter: `no part
// of the tree says where the lance's point is in each facing`). The knight with his lance is one key, laid on his
// seat, lifted and leaned by the horse's key and mirrored for a rider looking left; the point is where the
// foremost paint of his lance is laid. It is the picture's alone: the rules root the lance's lane at his place on
// the ground and aim it by his facing (src/sim/weapons/knight_lance.ts), and nothing here is part of a hit.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { PictureBend, WorldItem, WorldSink } from '../../../src/contracts/world';
import { tipShare } from './seated-marks';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { FLAG } from '../../../src/world/index';
import { KNIGHT, SAFETY_RING, lanceAt, lanceOf, muzzleOf, poseAt, riderPainter, riderPlan } from '../../../src/world/rider/index';
import type { FrameBook } from '../../../src/world/rider/index';
import rig from '../../../src/world/rider/rig.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file's tests read carried files and ride no loop of the rules.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = resolve(__dirname, '..', '..', '..');
interface Pic { width: number; height: number; data: Uint8Array }
interface Part { size: { px: number }; frames: { name: string; file: string; anchor: number[] }[] }
interface Join { seat: number[]; rise: number; lean: number }
const part = JSON.parse(readFileSync(join(ROOT, 'assets-src', KNIGHT, 'part.json'), 'utf8')) as Part;
const RIDDEN = [...rig.gallop, ...rig.halt];
const states = rig.states as unknown as Record<string, Join>;
/** The point on the knight's own key: [L ahead of his seat, L down the picture from it], as the rig names it. */
const tip = (): number[] => (rig as unknown as { lance?: number[] }).lance!;

// The picture's own measures of this test, in pixels of the key (no number of the game): paint counts from half of
// a byte, as where the keys are cut; the point lies within NEAR of paint behind it, in the rows within ROWS of
// it; no paint of the key lies further ahead than ONE pixel.
const SOLID = 127;
const NEAR = 3;
const ONE = 1;
const ROWS = 6;

const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'rider', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 1, flags: 0, speed: 5, ...over });
// every frame one L wide: a layer's width is then the share of the whole it is laid at, signed by the side
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
interface Laid { x: number; y: number; w: number; rot: number; bend?: PictureBend }
/** Where the painter lays the knight's key on a tick: its place, its signed width and its turn; undefined where it lays none. */
function knight(it: WorldItem, now: number, sinceEnd?: number, flipTicks?: number): Laid | undefined {
  let got: Laid | undefined;
  const sink: WorldSink = {
    now, ...(sinceEnd === undefined ? {} : { sinceEnd }),
    add: () => { throw new Error('the painted rider lays no stand-in shape'); },
    picture: (frame, x, y, sx, _sy, rot, _t, _a, _ax, _ay, _add, _cut, bend) => {
      if (frame === `${KNIGHT}/knight`) got = { x, y, w: sx, rot, bend };
    },
  };
  riderPainter(every, undefined, undefined, undefined, flipTicks === undefined ? {} : { flipTicks })(it, sink);
  return got;
}
/** The point on a laid picture: the key's point scaled by the picture's signed width, then turned with it about its anchor. */
const onLaid = (laid: Laid): { x: number; y: number } => {
  const [tx, ty] = [tip()[0]! * laid.w, tip()[1]!];
  const b = laid.bend;
  const fraction = b ? Math.max(0, Math.min(1, (ty - b.from) / (b.to - b.from))) : 0;
  return {
    x: laid.x + tx * Math.cos(laid.rot) - ty * Math.sin(laid.rot) + fraction * (b?.dx ?? 0),
    y: laid.y + tx * Math.sin(laid.rot) + ty * Math.cos(laid.rot) + fraction * (b?.dy ?? 0),
  };
};
const TICKS = [0, 1, 7, 13, 31, 64, 200, 4001];
const fallen = (over: Partial<WorldItem> = {}): Partial<WorldItem> => ({ state: 'down', stateSince: 300, flags: FLAG.down, ...over });

describe('the lance\'s point of the knight', () => {
  const plan = riderPlan();

  it('is named in the rig once, on the knight\'s own key: ahead of his seat and over it', () => {
    expect(tip()).toHaveLength(2);
    expect(tip()[0]!).toBeGreaterThan(0);
    expect(tip()[1]!).toBeLessThan(0);
  });

  it('lies on the knight\'s own picture at the lance\'s foremost paint: paint just behind it and none of the key ahead of it', () => {
    const f = part.frames.find((x) => x.name === 'knight')!;
    const pic = decodePng(readFileSync(join(ROOT, 'assets-src', KNIGHT, f.file))) as Pic;
    const solid = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < pic.width && y < pic.height && pic.data[(y * pic.width + x) * 4 + 3]! > SOLID;
    const px = Math.round(f.anchor[0]! + tip()[0]! * part.size.px), py = Math.round(f.anchor[1]! + tip()[1]! * part.size.px);
    let behind = 0, ahead = 0;
    for (let y = py - ROWS; y <= py + ROWS; y++) for (let x = px - NEAR; x <= px; x++) if (solid(x, y)) behind++;
    for (let y = 0; y < pic.height; y++) for (let x = px + ONE + 1; x < pic.width; x++) if (solid(x, y)) ahead++;
    expect(behind, 'paint at the point').toBeGreaterThan(0);
    expect(ahead, 'paint of the key ahead of the point').toBe(0);
  });

  it('is read by lanceOf for each key of the gallop and of the halt, in L from the rider\'s place: the point as the knight carries it, lifted and leaned on that key', () => {
    for (const key of RIDDEN) {
      const j = states[key]!, got = lanceOf(key)!;
      expect(got[0], key).toBeCloseTo(j.seat[0]! + tip()[0]! * Math.cos(j.lean) - tip()[1]! * Math.sin(j.lean));
      expect(got[1], key).toBeCloseTo(j.seat[1]! - j.rise + tip()[0]! * Math.sin(j.lean) + tip()[1]! * Math.cos(j.lean));
    }
  });

  it('is nothing by lanceOf for a key he does not ride: the rearing keys, and a name that is no key of the horse', () => {
    for (const key of rig.rear) expect(lanceOf(key), key).toBeNull();
    expect(lanceOf('knight')).toBeNull();
  });

  it('lies ahead of the horse\'s muzzle and over it on every key he rides', () => {
    for (const key of RIDDEN) {
      expect(lanceOf(key)![0], key).toBeGreaterThan(muzzleOf(key)![0]!);
      expect(lanceOf(key)![1], key).toBeLessThan(muzzleOf(key)![1]!);
    }
  });

  it('is read by lanceAt where the painter lays the knight: the point on his laid key, turned as he is turned, at a gallop and at a halt, on the side he faces', () => {
    const seen = new Set<string>();
    for (const over of [{}, { speed: 0 }, { facing: -1 }, { facing: -1, speed: 0 }] as Partial<WorldItem>[]) {
      for (const now of TICKS) {
        const it = item(over), laid = knight(it, now)!, got = lanceAt(it, now)!, want = onLaid(laid);
        expect(got.key).toBe(poseAt(it, now).state);
        expect(got.side).toBe(it.facing);
        expect(got.x).toBeCloseTo(want.x);
        expect(got.y).toBeCloseTo(want.y);
        expect(got.x - it.x).toBeCloseTo(lanceOf(got.key)![0]! * it.facing);
        expect(got.y - it.y).toBeCloseTo(lanceOf(got.key)![1]!);
        seen.add(got.key);
      }
    }
    expect(seen.size).toBeGreaterThan(rig.halt.length);
  });

  it('jumps with the mirror on the tick his facing changes: to his other side, at the same height', () => {
    // two ticks that lay the same key of the gallop
    const n = TICKS.find((t) => poseAt(item(), t).state === poseAt(item(), t + 1).state)!;
    const before = lanceAt(item({ facing: 1 }), n)!, after = lanceAt(item({ facing: -1, since: n + 1 }), n + 1)!;
    expect(after.key).toBe(before.key);
    expect(after.side).toBe(-before.side);
    expect(after.x - item().x).toBeCloseTo(-(before.x - item().x));
    expect(after.y).toBeCloseTo(before.y);
  });

  it('is thrown with his picture by a hit, and is back in its place when the throw is over', () => {
    const hit = { hitAt: 40, angle: 2 };
    expect(lanceAt(item(hit), 40)).toEqual(lanceAt(item(), 40));
    const peak = 40 + plan.recoilTicks / 2;
    const thrown = lanceAt(item(hit), peak)!, calm = lanceAt(item(), peak)!;
    const pose = poseAt(item(hit), peak);
    expect(Math.hypot(pose.dx, pose.dy)).toBeCloseTo(plan.recoilL, 10);
    expect(thrown.x - calm.x).toBeCloseTo(pose.dx * tipShare, 10);
    expect(thrown.y - calm.y).toBeCloseTo(pose.dy * tipShare, 10);
    const actual = onLaid(knight(item(hit), peak)!);
    expect(thrown.x).toBeCloseTo(actual.x, 10);
    expect(thrown.y).toBeCloseTo(actual.y, 10);
    const later = 40 + plan.recoilTicks;
    expect(lanceAt(item(hit), later)).toEqual(lanceAt(item(), later));
  });

  it('is nothing in the death moment once the knight is out of the saddle and his key with the lance is not laid; for the white\'s length before it he sits as he was struck, the point as on that tick', () => {
    for (let since = 0; since < plan.flashTicks; since++) expect(lanceAt(item(fallen()), 300, since), `${since} ticks after the end`).toEqual(lanceAt(item(), 300));
    for (let since = plan.flashTicks; since <= plan.deathTicks; since++) {
      const it = item(fallen());
      expect(knight(it, 300, since), `${since} ticks after the end`).toBeUndefined();
      expect(lanceAt(it, 300, since), `${since} ticks after the end`).toBeNull();
    }
  });

  it('follows the width of a squash flip of the tests\' own length (the game\'s flip has no ticks)', () => {
    const FLIP_TICKS = 6;
    const p = { ...plan, flipTicks: FLIP_TICKS };
    for (let now = 100; now <= 100 + FLIP_TICKS; now++) {
      const it = item({ facing: -1, since: 100 }), laid = knight(it, now, undefined, FLIP_TICKS)!, got = lanceAt(it, now, undefined, p)!, want = onLaid(laid);
      expect(got.x).toBeCloseTo(want.x);
      expect(got.y).toBeCloseTo(want.y);
      expect(got.side).toBe(laid.w < 0 ? -1 : 1);
    }
  });

  it('is nothing for the item of the safety\'s ring, which lays no knight', () => {
    expect(lanceAt(item({ form: SAFETY_RING }), 0)).toBeNull();
  });
});
