// The muzzle's point of the mount, named in the rig and read by `muzzleOf` and `muzzleAt` (the lead's mail of Dec 4,
// 2026, 11:18 AM MT, answer (2): `a named muzzle per key in src/world/rider/rig.json with a reader, red first ...
// Say ... what the reader gives on the turn's tick (the point jumps with the mirror; what is already in the air
// stays in the world ...) and at the rear (the death moment's two keys)`). BUILD-56, point 4: the frost breath is
// the mount's and leaves the muzzle; the effects' painter reads the point here.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { stepHz } from '../../../src/sim/contract/ticks';
import { FLAG } from '../../../src/world/index';
import { MOUNT, SAFETY_RING, fallAt, muzzleAt, muzzleOf, poseAt, riderPainter, riderPlan } from '../../../src/world/rider/index';
import type { FrameBook } from '../../../src/world/rider/index';
import rig from '../../../src/world/rider/rig.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file's tests read carried files and ride no loop of the rules.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = resolve(__dirname, '..', '..', '..');
interface Pic { width: number; height: number; data: Uint8Array }
interface Part { size: { px: number }; frames: { name: string; file: string; anchor: number[] }[] }
const part = JSON.parse(readFileSync(join(ROOT, 'assets-src', MOUNT, 'part.json'), 'utf8')) as Part;
const KEYS = [...rig.gallop, ...rig.halt, ...rig.rear];
const states = rig.states as unknown as Record<string, { poll: number[]; muzzle?: number[] }>;
const point = (key: string): number[] => states[key]!.muzzle!;

// The picture's own measures of this test, in pixels of a key (no number of the game): paint counts from half of
// a byte, as where the keys are cut; the point lies within NEAR of paint behind it; nothing of the head lies
// further ahead than ONE pixel in the rows within ROWS of it.
const SOLID = 127;
const NEAR = 3;
const ONE = 1;
const ROWS = 6;

const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'rider', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 1, flags: 0, speed: 5, ...over });
// every frame one L wide: a layer's width is then the share of the whole it is laid at, signed by the side
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
/** Where the painter lays the horse's key on a tick: its name, its place and its signed width. */
function horse(it: WorldItem, now: number, sinceEnd?: number, flipTicks?: number): { key: string; x: number; y: number; w: number } {
  let got: { key: string; x: number; y: number; w: number } | undefined;
  const lead = `${MOUNT}/horse-`;
  const sink: WorldSink = {
    now, ...(sinceEnd === undefined ? {} : { sinceEnd }),
    add: () => { throw new Error('the painted rider lays no stand-in shape'); },
    picture: (frame, x, y, sx) => { if (frame.startsWith(lead)) got = { key: frame.slice(lead.length), x, y, w: sx }; },
  };
  riderPainter(every, undefined, undefined, undefined, flipTicks === undefined ? {} : { flipTicks })(it, sink);
  return got!;
}
const TICKS = [0, 1, 7, 13, 31, 64, 200, 4001];
const fallen = (over: Partial<WorldItem> = {}): Partial<WorldItem> => ({ state: 'down', stateSince: 300, flags: FLAG.down, ...over });

describe('the muzzle\'s point of the mount', () => {
  const hz = stepHz();
  const plan = riderPlan();

  it('is named in the rig for every key of the horse: ahead of the rider\'s place, over the ground, ahead of that key\'s poll', () => {
    for (const key of KEYS) {
      const m = states[key]!.muzzle;
      expect(m, key).toHaveLength(2);
      expect(m![0], key).toBeGreaterThan(0);
      expect(m![1], key).toBeLessThan(0);
      expect(m![0], key).toBeGreaterThan(states[key]!.poll[0]!);
    }
  });

  it('lies on the key\'s own picture at the front of the nose: paint just behind it and none of the head ahead of it', () => {
    for (const key of KEYS) {
      const f = part.frames.find((x) => x.name === `horse-${key}`)!;
      const pic = decodePng(readFileSync(join(ROOT, 'assets-src', MOUNT, f.file))) as Pic;
      const solid = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < pic.width && y < pic.height && pic.data[(y * pic.width + x) * 4 + 3]! > SOLID;
      const px = Math.round(f.anchor[0]! + point(key)[0]! * part.size.px), py = Math.round(f.anchor[1]! + point(key)[1]! * part.size.px);
      let behind = 0, ahead = 0;
      for (let y = py - ROWS; y <= py + ROWS; y++) {
        for (let x = px - NEAR; x <= px; x++) if (solid(x, y)) behind++;
        for (let x = px + ONE + 1; x < pic.width; x++) if (solid(x, y) && x - px < part.size.px * (point(key)[0]! - states[key]!.poll[0]!)) ahead++;
      }
      expect(behind, `${key}: paint at the point`).toBeGreaterThan(0);
      expect(ahead, `${key}: paint of the head ahead of the point`).toBe(0);
    }
  });

  it('is read by muzzleOf for a rider looking right, in L from his place, and is nothing for a name that is no key of the horse', () => {
    for (const key of KEYS) expect(muzzleOf(key)).toEqual(point(key));
    expect(muzzleOf('knight')).toBeNull();
  });

  it('is read by muzzleAt where the painter lays the horse: the laid key\'s point from the horse\'s place, at a gallop and at a halt, on the side he faces', () => {
    for (const over of [{}, { speed: 0 }, { facing: -1 }, { facing: -1, speed: 0 }] as Partial<WorldItem>[]) {
      for (const now of TICKS) {
        const it = item(over), laid = horse(it, now), got = muzzleAt(it, now)!;
        expect(got.key).toBe(laid.key);
        expect(got.side).toBe(it.facing);
        expect(got.x).toBeCloseTo(laid.x + point(laid.key)[0]! * it.facing);
        expect(got.y).toBeCloseTo(laid.y + point(laid.key)[1]!);
      }
    }
  });

  it('jumps with the mirror on the tick his facing changes: to his other side, at the same height', () => {
    // two ticks that lay the same key of the gallop
    const n = TICKS.find((t) => poseAt(item(), t).state === poseAt(item(), t + 1).state)!;
    const before = muzzleAt(item({ facing: 1 }), n)!, after = muzzleAt(item({ facing: -1, since: n + 1 }), n + 1)!;
    expect(after.key).toBe(before.key);
    expect(after.side).toBe(-before.side);
    expect(after.x - item().x).toBeCloseTo(-(before.x - item().x));
    expect(after.y).toBe(before.y);
  });

  it('stays on the horse through the full flinch and after it', () => {
    const hit = { hitAt: 40, angle: 2 };
    expect(muzzleAt(item(hit), 40)).toEqual(muzzleAt(item(), 40));
    const peak = 40 + plan.recoilTicks / 2;
    const thrown = muzzleAt(item(hit), peak)!, calm = muzzleAt(item(), peak)!;
    const pose = poseAt(item(hit), peak);
    expect(Math.hypot(pose.dx, pose.dy)).toBeCloseTo(plan.recoilL, 10);
    expect(thrown).toEqual(calm);
    const laid = horse(item(hit), peak);
    expect(thrown.x).toBeCloseTo(laid.x + point(laid.key)[0]!);
    expect(thrown.y).toBeCloseTo(laid.y + point(laid.key)[1]!);
    const later = 40 + plan.recoilTicks;
    expect(muzzleAt(item(hit), later)).toEqual(muzzleAt(item(), later));
  });

  it('in the death moment is the point of the key the horse is laid on, turned with it about its hind hooves: his riding key for the white\'s length, then the rearing keys while he rears', () => {
    const seen = new Set<string>();
    for (let since = 0; since <= plan.deathTicks; since++) {
      const it = item(fallen()), laid = horse(it, 300, since), got = muzzleAt(it, 300, since)!;
      const pose = poseAt(it, 300, plan, undefined, since);
      const fall = fallAt(it, since, plan.deathTicks, plan.flashTicks);
      expect(got.key).toBe(fall ? fall.state : poseAt(item(), 300).state);
      expect(got.key).toBe(laid.key);
      const cos = Math.cos(pose.turn), sin = Math.sin(pose.turn), m = point(laid.key);
      expect(got.x).toBeCloseTo(laid.x + m[0]! * cos - m[1]! * sin);
      expect(got.y).toBeCloseTo(laid.y + m[0]! * sin + m[1]! * cos);
      seen.add(got.key);
    }
    for (const key of rig.rear) expect(seen, key).toContain(key);
  });

  it('follows the width of a squash flip of the tests\' own length (the game\'s flip has no ticks)', () => {
    const FLIP_TICKS = 6;
    const p = { ...plan, flipTicks: FLIP_TICKS };
    for (let now = 100; now <= 100 + FLIP_TICKS; now++) {
      const it = item({ facing: -1, since: 100 }), laid = horse(it, now, undefined, FLIP_TICKS), got = muzzleAt(it, now, undefined, p)!;
      expect(got.x).toBeCloseTo(laid.x + point(laid.key)[0]! * laid.w);
      expect(got.side).toBe(laid.w < 0 ? -1 : 1);
    }
  });

  it('is nothing for the item of the safety\'s ring, which lays no horse', () => {
    expect(muzzleAt(item({ form: SAFETY_RING }), 0)).toBeNull();
  });

  it('keeps no memory and changes nothing: the same item and tick give the same point, and the item is as it was', () => {
    const it = item({ hitAt: 3, angle: 1, facing: -1, since: 2 }), was = JSON.stringify(it);
    const a = muzzleAt(it, 5 * hz);
    muzzleAt(item({ speed: 0 }), 9);
    expect(muzzleAt(it, 5 * hz)).toEqual(a);
    expect(JSON.stringify(it)).toBe(was);
  });
});
