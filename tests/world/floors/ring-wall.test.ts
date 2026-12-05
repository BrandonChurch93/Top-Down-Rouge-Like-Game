// THE WALL OF A BOSS'S RING, LAND 1 (src/world/floors/ring-wall.ts; look.ts, RING_WALL; the pieces by
// assets-src/walls-la1/ring.py through make.py). The lead's word of Dec 5, 2026, 4:59 AM MT: "B's BANNERS, AND
// THE PICKET UNEVEN IN HEIGHT ALONE, NO LEAN ... every stake upright ... if a whole-pixel sink of the foot ...
// gives the uneven tips with no scaling at all, that is better still ... four of the five: leave out the
// upright bar's ... THE CUT AND THE BUILD behind the seam as ordered, red first, the rise and the break".
// The plan: game-plan/ENEMIES-bosses.md l.83 ("Above the band a low wall of the land's own material rises in
// 0.5 s at the end of the warning: Borderland Keep, sharpened stakes and torn blue banners"), l.86 ("When the
// boss dies the wall breaks apart ... and the band fades"), l.540 ("two gates on opposite sides, at the top
// and the bottom of the ring (LR277), drawn as barred gaps in the wall"), l.542 ("The gate farthest from the
// knight unbars").
// BEHIND THE SEAM: the scene lists no item of the wall on this tree (its round T48: a kind of its own for the
// wall, the gates on it; the lead's yes of 4:59 AM MT), so the item here is the test's own, as the floors'
// builder asked it of the contract's and the scene's builders (5:00 AM MT): what the arena's item carries
// while the ring is locked or the fight is dead, and `gates`. No size of the game is typed here.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldKind, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/settings';
import { proseNumber } from '../../../src/data/views';
import { blankItem } from '../../../src/scenes/level/kinds';
import { runnerGates } from '../../../src/sim/boss/runner';
import { FLAG, lookFor } from '../../../src/world/index';
import { RING_GATE, RING_WALL } from '../../../src/world/floors/look';
import { RING_WALL_KIND, paintRingWall, registerRingWall, unregisterRingWall } from '../../../src/world/floors/ring-wall';
import { WALLS_PART } from '../../../src/world/floors/walls';
import { drop, hold } from '../../../src/world/sheets/pack';
import { READ_MS, SUMS_MS } from './limits';
import { partPack } from './walled';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const DIR = join(ROOT, 'assets-src', WALLS_PART);
const BAND = proseNumber('boss_arena_band_L');
const R_BOSS = settingNumber('boss_arena_radius_L');
const R_RUNNER = settingNumber('boss_arena_radius_runner_L');
/** The wide window's px a L by the plan's own view (the tests' own px: any whole number of px does). */
const PIXEL_L = 1 / 80;
const F = RING_WALL.frames;
const name = (frame: string): string => `${WALLS_PART}/${frame}`;

interface Laid { kind: 'picture' | 'shape'; what: string; x: number; y: number; sx: number; sy: number; rot: number; alpha: number; ax: number; ay: number }

/** A sink that writes down what is laid; to ask it the moment is a fault (the wall moves by the item's share alone). */
function sinkOf(laid: Laid[], pixelL = PIXEL_L): WorldSink {
  return {
    add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, _colour: number, alpha: number) => { laid.push({ kind: 'shape', what: shape, x, y, sx, sy, rot, alpha, ax: 0.5, ay: 0.5 }); },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, _tint: number, alpha: number, ax = 0.5, ay = 0.5) => { laid.push({ kind: 'picture', what: frame, x, y, sx, sy, rot, alpha, ax, ay }); },
    get now(): number { throw new Error('the ring\'s wall reads no clock'); },
    pixelL,
  } as unknown as WorldSink;
}

/** The wall's item as the floors' builder asked it: the arena's own numbers, and the gates. */
function wallItem(r: number, form: string, t: number, locked: boolean, gates?: readonly { dir: number; open: boolean }[], x = 3, y = -2): WorldItem {
  const item = { ...blankItem(), kind: RING_WALL_KIND, id: 1, x, y, size: r, form, t, flags: locked ? FLAG.set : 0 };
  return Object.freeze(gates === undefined ? item : { ...item, gates }) as unknown as WorldItem;
}

/** What the painter lays for an item, with the part's own frames held. */
function laidFor(item: WorldItem, pixelL = PIXEL_L): Laid[] {
  const laid: Laid[] = [];
  const pack = partPack();
  hold(pack as never);
  try { paintRingWall(item, sinkOf(laid, pixelL)); } finally { drop(pack as never); }
  return laid;
}

/** The box a laid thing covers, in L: left, top, right, bottom (a shape's `sx`, `sy` are its half sizes: a disc). */
function boxOf(l: Laid): [number, number, number, number] {
  if (l.kind === 'shape') return [l.x - l.sx, l.y - l.sy, l.x + l.sx, l.y + l.sy];
  const w = Math.abs(l.sx), h = Math.abs(l.sy);
  const left = l.x - (l.sx > 0 ? l.ax : 1 - l.ax) * w;
  const top = l.y - (l.sy > 0 ? l.ay : 1 - l.ay) * h;
  return [left, top, left + w, top + h];
}

/** How near the ring's middle a laid thing's box comes, in L. */
function nearest(l: Laid, cx: number, cy: number): number {
  const [x0, y0, x1, y1] = boxOf(l);
  return Math.hypot(Math.max(x0 - cx, 0, cx - x1), Math.max(y0 - cy, 0, cy - y1));
}

const pictures = (laid: Laid[], start: string): Laid[] => laid.filter((l) => l.kind === 'picture' && l.what.startsWith(name(start)));
const frameOf = (frame: string): { wL: number; hL: number } => (partPack().frames[name(frame)] as { wL: number; hL: number });

describe('the wall of a boss\'s ring, land 1: its pieces', () => {
  it('the walls\' part holds twelve stakes, four blue banners, the gate barred and its two posts unbarred, and three pictures of a broken stake, each from its own take', { timeout: READ_MS }, () => {
    const part = JSON.parse(readFileSync(join(DIR, 'part.json'), 'utf8')) as { frames: { name: string; file: string; from: string; lies?: string }[] };
    const ring = part.frames.filter((f) => f.name.startsWith('ring_'));
    const want = [
      ...Array.from({ length: RING_WALL.stakes }, (_, i) => `${F.stake}${i}`),
      ...Array.from({ length: RING_WALL.blues }, (_, i) => `${F.blue}${i}`),
      F.barred, F.openLeft, F.openRight, ...F.broken,
    ];
    expect(ring.map((f) => f.name).sort()).toEqual([...want].sort());
    expect(RING_WALL.part).toBe(WALLS_PART);
    expect(RING_WALL.stakes).toBe(12);
    expect(RING_WALL.blues).toBe(4);
    for (const f of ring) {
      expect(existsSync(join(DIR, f.file)), f.file).toBe(true);
      expect(existsSync(join(DIR, f.from)), `${f.name}: its "from" ${f.from}`).toBe(true);
      // a ring's piece is no solid of the scene: it says neither flat nor stands
      expect(f.lies, f.name).toBeUndefined();
    }
  });

  it('the gate\'s clear way is the plan\'s, post to post, and the unbarred posts stand as far apart', { timeout: READ_MS }, () => {
    const made = JSON.parse(readFileSync(join(DIR, 'make.json'), 'utf8')) as { px_per_L: number; ring: { clearL: number; gate: { clearPx: number; scale: number } } };
    expect(made.ring.clearL).toBe(RING_GATE.widthL);
    expect(made.ring.gate.clearPx * made.ring.gate.scale / made.px_per_L).toBeCloseTo(RING_GATE.widthL, 4);
    const laid = laidFor(wallItem(R_RUNNER, 'fight', 1, true, runnerGates('bottom')));
    const posts = [...pictures(laid, F.openLeft), ...pictures(laid, F.openRight)];
    expect(posts).toHaveLength(2);
    expect(Math.abs(posts[0]!.x - posts[1]!.x)).toBeCloseTo(RING_GATE.widthL, 9);
  });
});

describe('the wall of a boss\'s ring, land 1: how it is laid', () => {
  it('lays nothing while the ring is not locked, and nothing with no picture held', { timeout: SUMS_MS }, () => {
    expect(laidFor(wallItem(R_BOSS, 'warning', 0, false))).toEqual([]);
    expect(laidFor(wallItem(R_BOSS, 'fight', 1, false))).toEqual([]);
    const laid: Laid[] = [];
    paintRingWall(wallItem(R_BOSS, 'fight', 1, true), sinkOf(laid));
    expect(laid).toEqual([]);
  });

  it('a boss\'s ring: stakes all round, every one upright and at its picture\'s own size, eight banners of the four, no gate', { timeout: SUMS_MS }, () => {
    const laid = laidFor(wallItem(R_BOSS, 'fight', 1, true));
    const stakes = pictures(laid, F.stake);
    // round the whole foot line: a stake's width or less from one foot to the next
    expect(stakes.length).toBeGreaterThan(2 * Math.PI * R_BOSS / frameOf(`${F.stake}0`).wL * 0.8);
    for (const s of stakes) {
      const f = frameOf(s.what.slice(WALLS_PART.length + 1));
      expect(s.rot, s.what).toBe(0);
      expect([s.sx, s.sy], s.what).toEqual([f.wL, f.hL]);
      expect(s.alpha, s.what).toBe(1);
    }
    // THE WALL STANDS IN THE BAND: on the upper half every foot lies between the solid edge and the band's outer edge
    for (const s of stakes.filter((q) => q.y < -2 - RING_WALL.sinkL)) {
      const d = Math.hypot(s.x - 3, s.y + 2);
      expect(d, s.what).toBeGreaterThanOrEqual(R_BOSS);
      expect(d, s.what).toBeLessThanOrEqual(R_BOSS + BAND);
    }
    // every one of the twelve stands somewhere
    expect(new Set(stakes.map((s) => s.what)).size).toBe(RING_WALL.stakes);
    const blues = pictures(laid, F.blue);
    expect(blues).toHaveLength(RING_WALL.bannerAt.length);
    expect(new Set(blues.map((b) => b.what)).size).toBe(RING_WALL.blues);
    for (const b of blues) expect([b.rot, b.sx, b.sy]).toEqual([0, frameOf(b.what.slice(WALLS_PART.length + 1)).wL, frameOf(b.what.slice(WALLS_PART.length + 1)).hL]);
    expect(pictures(laid, 'ring_gate')).toEqual([]);
    expect(pictures(laid, 'ring_broken')).toEqual([]);
    // nothing but the ring's own pieces and the shade at a stake's foot
    expect(laid.filter((l) => l.kind === 'picture' && !l.what.startsWith(name('ring_')))).toEqual([]);
    expect(new Set(laid.filter((l) => l.kind === 'shape').map((l) => l.what))).toEqual(new Set(['disc']));
  });

  it('NO PART OF IT LIES INSIDE THE SOLID EDGE: a boss\'s ring and a Runner\'s, rising, standing and broken, by every laid thing\'s whole box', { timeout: SUMS_MS }, () => {
    const cases: [string, WorldItem][] = [];
    for (const t of [0, 0.2, 0.5, 0.8, 1]) {
      cases.push([`a boss's ring, locked, ${t}`, wallItem(R_BOSS, 'fight', t, true)]);
      cases.push([`a boss's ring, dead, ${t}`, wallItem(R_BOSS, 'dead', t, false)]);
      cases.push([`a Runner's ring, barred, ${t}`, wallItem(R_RUNNER, 'fight', t, true, runnerGates())]);
      cases.push([`a Runner's ring, the top unbarred, ${t}`, wallItem(R_RUNNER, 'fight', t, true, runnerGates('top'))]);
      cases.push([`a Runner's ring, the bottom unbarred, ${t}`, wallItem(R_RUNNER, 'fight', t, true, runnerGates('bottom'))]);
      cases.push([`a Runner's ring, dead, ${t}`, wallItem(R_RUNNER, 'dead', t, false, runnerGates('top'))]);
    }
    let seen = 0;
    for (const [what, item] of cases) {
      for (const l of laidFor(item)) {
        seen++;
        expect(nearest(l, item.x, item.y), `${what}: ${l.what} at ${l.x}, ${l.y}`).toBeGreaterThanOrEqual(item.size - 1e-9);
      }
    }
    expect(seen).toBeGreaterThan(1000);
  });

  it('THE PICKET IS UNEVEN BY A WHOLE-PIXEL SINK OF THE FOOT ALONE: no stake is scaled or turned, each foot stands a whole number of device px down the screen from the neat line, never more than the look\'s sink, and the same in every picture', { timeout: SUMS_MS }, () => {
    const item = wallItem(R_BOSS, 'fight', 1, true);
    for (const pixelL of [PIXEL_L, 1 / 96.442]) {
      const uneven = pictures(laidFor(item, pixelL), F.stake);
      // The neat line: the same wall laid for a window with no px (the sink says none): the painter then sinks no foot.
      const neat = pictures(laidFor(item, 0), F.stake);
      expect(uneven).toHaveLength(neat.length);
      const sinks = new Set<number>();
      const byPlace = (a: Laid, b: Laid): number => a.x - b.x || a.what.localeCompare(b.what);
      // the same stakes at the same x: a sink moves a foot down the screen alone
      const u = [...uneven].sort(byPlace), n = [...neat].sort(byPlace);
      const neatAt = new Map<string, number[]>();
      for (const s of n) neatAt.set(`${s.what} ${s.x}`, [...(neatAt.get(`${s.what} ${s.x}`) ?? []), s.y]);
      for (const s of u) {
        const ys = neatAt.get(`${s.what} ${s.x}`);
        expect(ys, `${s.what} at ${s.x}`).toBeDefined();
        // the nearest neat foot above it (two stakes can share an x: the ring's upper and lower half)
        const down = ys!.map((y) => s.y - y).filter((d) => d > -1e-9 && d <= RING_WALL.sinkL + 1e-9);
        expect(down.length, `${s.what} at ${s.x}, ${s.y}`).toBeGreaterThan(0);
        const px = Math.min(...down) / pixelL;
        expect(Math.abs(px - Math.round(px)), `${s.what}: ${px} px`).toBeLessThan(1e-6);
        sinks.add(Math.round(px));
      }
      // uneven: more than a few steps are used, the neat line (no sink) among them
      expect(sinks.size).toBeGreaterThan(3);
      expect(Math.max(...sinks) * pixelL).toBeLessThanOrEqual(RING_WALL.sinkL + 1e-9);
      expect(Math.max(...sinks) * pixelL).toBeGreaterThan(RING_WALL.sinkL / 2);
      expect(laidFor(item, pixelL)).toEqual(laidFor(item, pixelL));
    }
  });

  it('a Runner\'s ring: a gate at the top and one at the bottom by the rules\' own list, barred or unbarred as it says, and no stake in a gate\'s way', { timeout: SUMS_MS }, () => {
    const ring = { x: 3, y: -2 };
    for (const open of [null, 'top', 'bottom'] as const) {
      const gates = runnerGates(open);
      const laid = laidFor(wallItem(R_RUNNER, 'fight', 1, true, gates));
      const barred = pictures(laid, F.barred);
      const left = pictures(laid, F.openLeft), right = pictures(laid, F.openRight);
      expect(barred, `${open}`).toHaveLength(open === null ? 2 : 1);
      expect([left.length, right.length], `${open}`).toEqual(open === null ? [0, 0] : [1, 1]);
      for (const g of gates) {
        const top = Math.sin(g.dir) < 0;
        const here = (l: Laid): boolean => (l.y < ring.y) === top;
        if (g.open) {
          expect(left.filter(here), `${open}`).toHaveLength(1);
          expect(right.filter(here), `${open}`).toHaveLength(1);
          expect(left[0]!.x, `${open}`).toBeCloseTo(ring.x - RING_GATE.widthL / 2, 9);
          expect(right[0]!.x, `${open}`).toBeCloseTo(ring.x + RING_GATE.widthL / 2, 9);
        } else {
          expect(barred.filter(here), `${open}`).toHaveLength(1);
          expect(barred.filter(here)[0]!.x, `${open}`).toBeCloseTo(ring.x, 9);
        }
      }
      // no stake and no banner stands in the clear way, nor on a post
      const post = (frameOf(F.barred).wL - RING_GATE.widthL) / 2;
      for (const s of [...pictures(laid, F.stake), ...pictures(laid, F.blue)]) {
        const [x0, , x1] = boxOf(s);
        const clear = x1 <= ring.x - RING_GATE.widthL / 2 - post + 1e-9 || x0 >= ring.x + RING_GATE.widthL / 2 + post - 1e-9;
        expect(clear, `${open}: ${s.what} at ${s.x}`).toBe(true);
      }
    }
    // a ring with no list of gates, and one with an empty list, stand closed all round
    expect(pictures(laidFor(wallItem(R_RUNNER, 'fight', 1, true, [])), 'ring_gate')).toEqual([]);
    const closed = pictures(laidFor(wallItem(R_RUNNER, 'fight', 1, true)), F.stake);
    const gated = pictures(laidFor(wallItem(R_RUNNER, 'fight', 1, true, runnerGates())), F.stake);
    expect(closed.length).toBeGreaterThan(gated.length);
  });
});

describe('the wall of a boss\'s ring, land 1: the rise and the break', () => {
  /** The height of every stake laid, by its place (its x and which half of the ring it stands on). */
  const heights = (laid: Laid[], cy: number): Map<string, number> => new Map(pictures(laid, F.stake).map((s) => [`${s.what} ${s.x.toFixed(6)} ${s.y < cy}`, Math.abs(s.sy)]));

  it('THE RISE (the plan\'s rise at the end of the warning, by the item\'s share): nothing stands at its start, every stake stands whole at its end, none ever sinks back, the far side stands before the near one, and no stake is wider or taller than its picture', { timeout: SUMS_MS }, () => {
    const at = (t: number): Laid[] => laidFor(wallItem(R_BOSS, 'fight', t, true));
    const whole = heights(at(1), -2);
    expect([...heights(at(0), -2).values()].every((h) => h === 0) || pictures(at(0), F.stake).length === 0).toBe(true);
    let before = new Map<string, number>();
    for (let k = 0; k <= 20; k++) {
      const laid = at(k / 20);
      const now = heights(laid, -2);
      for (const [key, h] of now) {
        expect(h, `${key} at ${k / 20}`).toBeGreaterThanOrEqual((before.get(key) ?? 0) - 1e-9);
        expect(h, `${key} at ${k / 20}`).toBeLessThanOrEqual(whole.get(key)! + 1e-9);
      }
      for (const key of before.keys()) expect(now.has(key), `${key} at ${k / 20}`).toBe(true);
      for (const s of pictures(laid, F.stake)) expect(s.sx).toBe(frameOf(s.what.slice(WALLS_PART.length + 1)).wL);
      before = now;
    }
    expect(before).toEqual(whole);
    // half way: the stakes at the top of the screen stand taller than those at the bottom
    const mid = pictures(at(0.5), F.stake);
    const share = (s: Laid): number => Math.abs(s.sy) / frameOf(s.what.slice(WALLS_PART.length + 1)).hL;
    const mean = (list: number[]): number => list.reduce((a, b) => a + b, 0) / Math.max(1, list.length);
    const far = mean(mid.filter((s) => s.y < -2 - R_BOSS / 2).map(share));
    const nearSide = mean(pictures(at(1), F.stake).filter((s) => s.y > -2 + R_BOSS / 2).map((s) => {
      const m = mid.find((q) => q.what === s.what && q.x === s.x && q.y > -2);
      return m === undefined ? 0 : share(m);
    }));
    expect(far).toBeGreaterThan(nearSide);
    expect(far).toBeGreaterThan(0.5);
    // the banners hang whole at the end and not at the start
    expect(pictures(at(0), F.blue).filter((b) => b.alpha > 0 && Math.abs(b.sy) > 0)).toEqual([]);
    expect(pictures(at(1), F.blue)).toHaveLength(RING_WALL.bannerAt.length);
  });

  it('THE BREAK (the boss dead; the item\'s share runs over the band\'s fade): the wall stands whole at its first picture, broken stakes lie at the feet on the way, and nothing is laid at its end', { timeout: SUMS_MS }, () => {
    const at = (t: number): Laid[] => laidFor(wallItem(R_BOSS, 'dead', t, false));
    const standing = laidFor(wallItem(R_BOSS, 'fight', 1, true));
    expect(pictures(at(0), F.stake)).toEqual(pictures(standing, F.stake));
    expect(pictures(at(0), 'ring_broken')).toEqual([]);
    const midway = at(0.6);
    expect(pictures(midway, 'ring_broken').length).toBeGreaterThan(pictures(standing, F.stake).length / 2);
    expect(new Set(pictures(midway, 'ring_broken').map((b) => b.what)).size).toBeGreaterThan(1);
    expect(pictures(midway, F.stake)).toEqual([]);
    expect(pictures(midway, F.blue)).toEqual([]);
    // what lies fades with the band: weaker later, gone at the end
    const strength = (t: number): number => Math.max(0, ...pictures(at(t), 'ring_broken').map((b) => b.alpha));
    expect(strength(0.9)).toBeLessThan(strength(0.6));
    expect(at(1)).toEqual([]);
    // a Runner's gate goes with its wall
    const runner = laidFor(wallItem(R_RUNNER, 'dead', 0.6, false, runnerGates('top')));
    expect(pictures(runner, 'ring_gate').every((g) => g.alpha < 1)).toBe(true);
    expect(laidFor(wallItem(R_RUNNER, 'dead', 1, false, runnerGates('top')))).toEqual([]);
  });
});

describe('the wall of a boss\'s ring, land 1: who paints it', () => {
  it('is named for the wall\'s own kind, locked, fighting or dead, and taken back whole', { timeout: SUMS_MS }, () => {
    const kind = RING_WALL_KIND as WorldKind;
    expect(lookFor(kind, '', 'fight')).toBeNull();
    registerRingWall();
    try {
      for (const look of ['', 'LA1']) for (const form of ['warning', 'fight', 'dead']) expect(lookFor(kind, look, form), `${look} ${form}`).toBe(paintRingWall);
      // the band stays the marks' painter's: the wall's painter answers for no arena
      expect(lookFor('arena', '', 'fight')).not.toBe(paintRingWall);
    } finally { unregisterRingWall(); }
    expect(lookFor(kind, '', 'fight')).toBeNull();
  });
});
