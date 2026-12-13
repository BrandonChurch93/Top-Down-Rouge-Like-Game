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
// THE CUT FOOT (the lead's ruling of Dec 5, 2026, 9:15 AM MT; the contract's word `cutFoot`, the twelfth number
// of `WorldSink.picture`, its T48: "the share of the whole frame's height that is NOT drawn, taken from the
// frame's own lower edge ... What is left is drawn exactly where it lies when the frame is drawn whole"): the
// faults of the twenty-ninth sheet ("the feet are as uneven as the tips"; "while it rises each stake is its
// picture squashed from the foot") are put right by it: a stake is laid lower by what is hidden of it and
// that much of its foot is cut, so every foot stands on the neat line and no picture is ever scaled. THE BOX
// of a laid picture in these tests is therefore the box of what is DRAWN: the frame less its cut foot.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldKind, WorldSink } from '../../../src/contracts/world';
import { planTable } from '../../../src/data/plan-tables';
import { settingNumber } from '../../../src/data/settings';
import { proseNumber } from '../../../src/data/views';
import { blankItem } from '../../../src/scenes/level/kinds';
import { runnerGates } from '../../../src/sim/boss/runner';
import { FLAG, lookFor } from '../../../src/world/index';
import { RING_GATE, RING_WALL } from '../../../src/world/floors/look';
import { RING_WALL_KIND, paintRingWall, registerRingWall, unregisterRingWall } from '../../../src/world/floors/ring-wall';
import { SOLIDS } from '../../../src/world/floors/solids';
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

interface Laid { kind: 'picture' | 'shape'; what: string; x: number; y: number; sx: number; sy: number; rot: number; alpha: number; ax: number; ay: number; /** The share of the frame cut from its foot (`cutFoot`). */ cut: number }

/** A sink that writes down what is laid; to ask it the moment is a fault (the wall moves by the item's share alone). */
function sinkOf(laid: Laid[], pixelL = PIXEL_L): WorldSink {
  return {
    add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, _colour: number, alpha: number) => { laid.push({ kind: 'shape', what: shape, x, y, sx, sy, rot, alpha, ax: 0.5, ay: 0.5, cut: 0 }); },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, _tint: number, alpha: number, ax = 0.5, ay = 0.5, _add = false, cutFoot = 0) => { laid.push({ kind: 'picture', what: frame, x, y, sx, sy, rot, alpha, ax, ay, cut: cutFoot }); },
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

/**
 * The box a laid thing covers, in L: left, top, right, bottom (a shape's `sx`, `sy` are its half sizes: a disc).
 * A picture's is the box of what is DRAWN: the whole frame less the share cut from its foot (no piece of the
 * wall is mirrored or turned: a test below holds it).
 */
function boxOf(l: Laid): [number, number, number, number] {
  if (l.kind === 'shape') return [l.x - l.sx, l.y - l.sy, l.x + l.sx, l.y + l.sy];
  const w = Math.abs(l.sx), h = Math.abs(l.sy);
  const left = l.x - (l.sx > 0 ? l.ax : 1 - l.ax) * w;
  const top = l.y - (l.sy > 0 ? l.ay : 1 - l.ay) * h;
  return [left, top, left + w, top + h * (1 - l.cut)];
}

/** Where the foot of what is drawn of a picture lies down the screen, and how tall what is drawn is, in L. */
const footOf = (l: Laid): number => boxOf(l)[3];
const seenOf = (l: Laid): number => Math.abs(l.sy) * (1 - l.cut);

/** How near the ring's middle a laid thing's box comes, in L. */
function nearest(l: Laid, cx: number, cy: number): number {
  const [x0, y0, x1, y1] = boxOf(l);
  return Math.hypot(Math.max(x0 - cx, 0, cx - x1), Math.max(y0 - cy, 0, cy - y1));
}

const pictures = (laid: Laid[], start: string): Laid[] => laid.filter((l) => l.kind === 'picture' && l.what.startsWith(name(start)));
const sizes = new Map<string, { wL: number; hL: number }>();
/** A frame's own size in L, read from the part's pack once. */
function frameOf(frame: string): { wL: number; hL: number } {
  let f = sizes.get(frame);
  if (f === undefined) { f = partPack().frames[name(frame)] as { wL: number; hL: number }; sizes.set(frame, f); }
  return f;
}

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

/** A Boss's drawn length and hurt radius by the plan's own table (as tests/world/floors/ring-gate.test.ts reads them). */
function bossOfThePlan(): { drawnL: number; hurtL: number } {
  for (const table of planTable('BALANCE-feel').tables) {
    const drawn = table.header.indexOf('Drawn length (L)');
    const hurt = table.header.indexOf('Hurt radius (L)');
    if (drawn < 0 || hurt < 0) continue;
    const row = table.rows.find((r) => r[0] === 'Boss');
    if (row) return { drawnL: Number(row[drawn]), hurtL: Number(row[hurt]) };
  }
  throw new Error('the plan\'s table of drawn lengths holds no Boss');
}

describe('the wall of a boss\'s ring, land 1: the way between what is DRAWN of an unbarred gate', () => {
  // The fifty-second sheet (assets-src/walls-la1/proof52.py, row O1225), read from the game's own stills: the
  // hinges of each unbarred post reach into the pick's clear way (the cut, assets-src/walls-la1/ring.py, sets a
  // post's inner face at its FOOT, "so that no px of the foot stands in the clear way"; the hinges stand higher
  // and farther in). The test above holds the way post to post; this one holds the way between the two
  // PICTURES, by the box of what is drawn: it changes nothing and was green from its first run.
  it('the two pictures reach into the pick\'s clear way from its two sides by less than a post is wide, and what they leave clear holds a Boss\'s drawn length and its hurt circle whole, by the plan\'s own table', { timeout: SUMS_MS }, () => {
    const boss = bossOfThePlan();
    const ring = { x: 3, y: -2 };
    const post = (frameOf(F.barred).wL - RING_GATE.widthL) / 2;
    for (const open of ['top', 'bottom'] as const) {
      const laid = laidFor(wallItem(R_RUNNER, 'fight', 1, true, runnerGates(open)));
      const left = pictures(laid, F.openLeft), right = pictures(laid, F.openRight);
      expect([left.length, right.length], open).toEqual([1, 1]);
      const inner = [boxOf(left[0]!)[2], boxOf(right[0]!)[0]] as const;
      const reach = [inner[0] - (ring.x - RING_GATE.widthL / 2), ring.x + RING_GATE.widthL / 2 - inner[1]];
      for (const r of reach) {
        expect(r, open).toBeGreaterThanOrEqual(-1e-9);
        expect(r, open).toBeLessThan(post);
      }
      const clear = inner[1] - inner[0];
      expect(clear, open).toBeLessThanOrEqual(RING_GATE.widthL + 1e-9);
      expect(clear, open).toBeGreaterThan(boss.drawnL);
      expect(clear, open).toBeGreaterThan(boss.hurtL * 2);
    }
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

  it('NO PART OF IT LIES INSIDE THE SOLID EDGE: a boss\'s ring and a Runner\'s, rising, standing and broken, by the box of what is drawn of every laid thing', { timeout: SUMS_MS }, () => {
    const cases: [string, WorldItem][] = [];
    for (const t of [0, 0.1, 0.2, 0.35, 0.5, 0.65, 0.8, 0.9, 1]) {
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
        expect(l.cut, `${what}: ${l.what}`).toBeGreaterThanOrEqual(0);
        expect(l.cut, `${what}: ${l.what}`).toBeLessThan(1);
        expect([l.rot, l.sx > 0, l.sy > 0], `${what}: ${l.what}`).toEqual([0, true, true]);
        expect(nearest(l, item.x, item.y), `${what}: ${l.what} at ${l.x}, ${l.y}`).toBeGreaterThanOrEqual(item.size - 1e-9);
      }
    }
    expect(seen).toBeGreaterThan(2000);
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

  it('THE FEET STAND LEVEL (cutFoot): what a stake is sunk is cut from its foot, so the foot of what is drawn stands on the neat line under every stake while the tips stay uneven; a wall laid for a window with no px is cut nowhere', { timeout: SUMS_MS }, () => {
    const item = wallItem(R_BOSS, 'fight', 1, true);
    for (const pixelL of [PIXEL_L, 1 / 96.442]) {
      const uneven = pictures(laidFor(item, pixelL), F.stake);
      const neat = pictures(laidFor(item, 0), F.stake);
      expect(neat.every((s) => s.cut === 0)).toBe(true);
      expect(uneven).toHaveLength(neat.length);
      // the painter walks the same places in the same order whatever the px: stake for stake
      const tips = new Set<number>();
      let cut = 0;
      for (let k = 0; k < uneven.length; k++) {
        const s = uneven[k]!, n = neat.find((q) => q.what === s.what && q.x === s.x && Math.abs(footOf(q) - footOf(s)) < 1e-9);
        expect(n, `${s.what} at ${s.x}, ${s.y}: its foot ${footOf(s)} is on no neat foot`).toBeDefined();
        // what is hidden is the sink, a whole number of device px, and the tip is lower by as much
        const hidden = s.cut * s.sy / pixelL;
        expect(Math.abs(hidden - Math.round(hidden)), `${s.what}: ${hidden} px hidden`).toBeLessThan(1e-6);
        expect((s.y - n!.y) / pixelL, s.what).toBeCloseTo(hidden, 6);
        tips.add(Math.round(hidden));
        if (s.cut > 0) cut++;
      }
      expect(tips.size).toBeGreaterThan(3);
      expect(cut).toBeGreaterThan(uneven.length / 2);
      // the shade lies on the neat line too: every disc at a foot of the neat wall
      const shades = laidFor(item, pixelL).filter((l) => l.kind === 'shape');
      expect(shades).toHaveLength(uneven.length);
      for (const d of shades) expect(neat.some((q) => q.x === d.x && Math.abs(q.y - d.y) < 1e-9), `a shade at ${d.x}, ${d.y}`).toBe(true);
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
  /** How tall what is drawn of every stake is, by its place (its x and where its drawn foot stands: neither moves while it rises). */
  const heights = (laid: Laid[]): Map<string, number> => new Map(pictures(laid, F.stake).map((s) => [`${s.what} ${s.x.toFixed(6)} ${footOf(s).toFixed(6)}`, seenOf(s)]));

  it('THE RISE (the plan\'s rise at the end of the warning, by the item\'s share): nothing stands at its start, every stake stands whole at its end, none ever sinks back, the far side stands before the near one, and no stake is wider or taller than its picture', { timeout: SUMS_MS }, () => {
    const at = (t: number): Laid[] => laidFor(wallItem(R_BOSS, 'fight', t, true));
    const whole = heights(at(1));
    expect([...heights(at(0)).values()].every((h) => h === 0) || pictures(at(0), F.stake).length === 0).toBe(true);
    let before = new Map<string, number>();
    for (let k = 0; k <= 20; k++) {
      const laid = at(k / 20);
      const now = heights(laid);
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
    const share = (s: Laid): number => seenOf(s) / frameOf(s.what.slice(WALLS_PART.length + 1)).hL;
    const mean = (list: number[]): number => list.reduce((a, b) => a + b, 0) / Math.max(1, list.length);
    const far = mean(mid.filter((s) => footOf(s) < -2 - R_BOSS / 2).map(share));
    const nearSide = mean(pictures(at(1), F.stake).filter((s) => footOf(s) > -2 + R_BOSS / 2).map((s) => {
      const m = mid.find((q) => q.what === s.what && q.x === s.x && Math.abs(footOf(q) - footOf(s)) < 1e-9);
      return m === undefined ? 0 : share(m);
    }));
    expect(far).toBeGreaterThan(nearSide);
    expect(far).toBeGreaterThan(0.5);
    // the banners hang whole at the end and not at the start
    expect(pictures(at(0), F.blue).filter((b) => b.alpha > 0 && seenOf(b) > 0)).toEqual([]);
    expect(pictures(at(1), F.blue)).toHaveLength(RING_WALL.bannerAt.length);
  });

  it('THE RISE IS NO SQUASH (cutFoot): at every share of it each stake, banner and gate is its picture at its own size; a stake and a gate come up out of the ground, the foot of what is drawn where it stands at the end, what is hidden a whole number of device px; a banner unrolls from its spar where it hangs', { timeout: SUMS_MS }, () => {
    for (const [r, gates] of [[R_BOSS, undefined], [R_RUNNER, runnerGates('top')]] as const) {
      const at = (t: number): Laid[] => laidFor(wallItem(r, 'fight', t, true, gates));
      const key = (l: Laid): string => `${l.what} ${l.x.toFixed(6)}`;
      const end = at(1);
      // where each piece's drawn foot stands at the end (a stake's x may stand on both halves: every foot of that key)
      const feet = new Map<string, number[]>();
      for (const l of end.filter((q) => q.kind === 'picture')) feet.set(key(l), [...(feet.get(key(l)) ?? []), footOf(l)]);
      const hung = new Map(pictures(end, F.blue).map((b) => [key(b), b.y]));
      let partStakes = 0, partBlues = 0, partGates = 0;
      for (let k = 0; k <= 40; k++) {
        const laid = at(k / 40);
        for (const l of laid.filter((q) => q.kind === 'picture')) {
          const f = frameOf(l.what.slice(WALLS_PART.length + 1));
          // never scaled, never mirrored, never turned
          expect([l.sx, l.sy, l.rot], `${l.what} at ${k / 40}`).toEqual([f.wL, f.hL, 0]);
          const hidden = l.cut * f.hL / PIXEL_L;
          expect(Math.abs(hidden - Math.round(hidden)), `${l.what} at ${k / 40}: ${hidden} px hidden`).toBeLessThan(1e-6);
          if (l.what.startsWith(name(F.blue))) {
            // a banner hangs where it hangs at the end and is shown from its spar down
            expect(l.y, `${l.what} at ${k / 40}`).toBe(hung.get(key(l)));
            if (l.cut > 0) partBlues++;
          } else {
            // a stake, a gate: the foot of what is drawn is where it stands at the end
            expect(feet.get(key(l))?.some((y) => Math.abs(y - footOf(l)) < 1e-9), `${l.what} at ${k / 40}: its foot at ${footOf(l)}`).toBe(true);
            if (l.what.startsWith(name(F.stake)) && seenOf(l) < f.hL / 2) partStakes++;
            if (l.what.startsWith(name('ring_gate')) && l.cut > 0) partGates++;
          }
        }
      }
      // the rise is seen: stakes less than half up, banners part unrolled, and a Runner's gates part up
      expect(partStakes).toBeGreaterThan(100);
      expect(partBlues).toBeGreaterThan(8);
      if (gates !== undefined) expect(partGates).toBeGreaterThan(4);
      // the end is whole but for the sink of a stake's foot
      for (const l of end.filter((q) => q.kind === 'picture' && !q.what.startsWith(name(F.stake)))) expect(l.cut, l.what).toBe(0);
    }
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

  it('THE BANNERS FALL WITH THEIR STAKES (the lead\'s ruling of Dec 5, 2026, 5:23 PM MT: "the banners fall with their stakes instead of thinning in place"): through the break no banner is laid thinner than whole; each comes down from where it hung, laid lower share by share and that much cut from its foot, so the lower edge of what is drawn never passes where it hung to; each at a moment of its own, and all are down by the share the last stake breaks by', { timeout: SUMS_MS }, () => {
    for (const [r, gates] of [[R_BOSS, undefined], [R_RUNNER, runnerGates('top')]] as const) {
      const at = (t: number): Laid[] => pictures(laidFor(wallItem(r, 'dead', t, false, gates)), F.blue);
      const key = (l: Laid): string => `${l.what} ${l.x.toFixed(6)} ${footOf(l).toFixed(6)}`;
      const hung = pictures(laidFor(wallItem(r, 'fight', 1, true, gates)), F.blue);
      expect(hung.length).toBeGreaterThan(0);
      // at the break's first picture every banner hangs as it hung
      expect(at(0)).toEqual(hung);
      const top = new Map(hung.map((b) => [key(b), b.y]));
      expect(top.size).toBe(hung.length);
      const STEPS = 80;
      const last = new Map<string, number>();
      const whole = new Set<number>();
      let part = 0;
      for (let k = 0; k <= STEPS; k++) {
        const t = (k / STEPS) * RING_WALL.fall.by;
        const laid = at(t);
        whole.add(laid.filter((b) => b.cut === 0).length);
        for (const b of laid) {
          const f = frameOf(b.what.slice(WALLS_PART.length + 1));
          // never thinner than whole, never scaled, never turned
          expect([b.alpha, b.sx, b.sy, b.rot], `${b.what} at ${t}`).toEqual([1, f.wL, f.hL, 0]);
          // its lower edge stays where it hung to (the key holds it): it is one of the banners that hung
          const hungAt = top.get(key(b));
          expect(hungAt, `${b.what} at ${t}: its lower edge at ${footOf(b)}`).not.toBeUndefined();
          // laid lower by what is cut from its foot, a whole number of device px, and never higher than before
          const down = b.y - hungAt!;
          expect(Math.abs(down - b.cut * f.hL), `${b.what} at ${t}`).toBeLessThan(1e-9);
          expect(Math.abs(down / PIXEL_L - Math.round(down / PIXEL_L)), `${b.what} at ${t}: ${down / PIXEL_L} px down`).toBeLessThan(1e-6);
          expect(down, `${b.what} at ${t}`).toBeGreaterThanOrEqual((last.get(key(b)) ?? 0) - 1e-9);
          last.set(key(b), down);
          if (b.cut > 0) part++;
        }
      }
      // the fall is seen: banners part down at many shares; and not all at one moment
      expect(part).toBeGreaterThan(hung.length * 3);
      expect(whole.size).toBeGreaterThan(3);
      // every banner came down, and none is laid from the share the last stake breaks by
      for (const b of hung) expect(last.get(key(b)) ?? 0, key(b)).toBeGreaterThan(frameOf(b.what.slice(WALLS_PART.length + 1)).hL / 2);
      expect(at(RING_WALL.fall.by)).toEqual([]);
      expect(at((1 + RING_WALL.fall.by) / 2)).toEqual([]);
    }
  });
});

describe('the wall of a boss\'s ring, land 1: who paints it', () => {
  it('is named for the wall\'s own kind, locked, fighting or dead, and taken back whole', { timeout: SUMS_MS }, () => {
    const kind: WorldKind = RING_WALL_KIND;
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

// ROW (c) OF THE BAND'S RULE (the lead's ruling of Dec 6, 2026, 12:49 AM MT, on the floors' forty-seventh sheet,
// where the stakes of a ring ran through things of the map): "nothing of the map stands in the band of the wall
// while a ring stands ... (c) a solid that cannot break (a pillar, a stone, a wall of the map) keeps its place,
// and there, alone, the pieces of the ring are not laid over its foot: that last is yours, by the list of the
// scene". The band's own word is the field's (src/sim/field/index.ts, THE BAND OF A RING IS CLEAR: "the band
// lies from ring.r to ring.r and boss_arena_band_L from the ring's centre"; a thing is in it "where any part of
// its circle lies between the two reaches").
// THE WORD IS THE CONTRACT'S (src/contracts/world.ts, WorldItem.solids on the kind arenaWall; the lead's loan of
// Dec 6, 2026, 4:16 PM MT): each a solid's own item's five numbers (its middle `x`, `y`, its radius `size`, its
// half spine `x2`, `y2`; 0, 0: round). The scene fills it after the landing; the item here is the test's own,
// typed by the contract with no cast.
// No size of the game is typed here: the feet are the painted solids' own bodies (solids.json).
describe('the wall of a boss\'s ring, land 1: it keeps off the foot of a solid of the map that stands in the band (row (c))', () => {
  type Stood = NonNullable<WorldItem['solids']>[number];
  const CX = 3, CY = -2, TURN = Math.PI * 2;
  const ROUND = SOLIDS.find((s) => s.class === 'small')!.bodyL / 2;
  const LONG = SOLIDS.find((s) => s.class === 'long')!.bodyL / 2;
  const withSolids = (r: number, form: string, t: number, solids: readonly Stood[], gates?: readonly { dir: number; open: boolean }[]): WorldItem =>
    Object.freeze<WorldItem>({ ...wallItem(r, form, t, true, gates, CX, CY), solids });
  /** A round solid whose middle stands mid band at the place `a` of the ring. */
  const roundAt = (r: number, a: number, off = BAND / 2): Stood => ({ x: CX + Math.cos(a) * (r + off), y: CY + Math.sin(a) * (r + off), size: ROUND, x2: 0, y2: 0 });
  /** A wall of the map across the band at the place `a`: its spine along the ring's own spoke. */
  const wallAt = (r: number, a: number): Stood => ({ ...roundAt(r, a), size: ROUND / 2, x2: Math.cos(a) * LONG, y2: Math.sin(a) * LONG });
  /** How near a box comes to a solid's spine, by many places along the spine (the test's own way, not the painter's). */
  const toSpine = (b: readonly [number, number, number, number], s: Stood): number => {
    let best = Infinity;
    for (let i = 0; i <= 400; i++) {
      const u = i / 200 - 1, px = s.x + s.x2 * u, py = s.y + s.y2 * u;
      best = Math.min(best, Math.hypot(Math.max(b[0] - px, 0, px - b[2]), Math.max(b[1] - py, 0, py - b[3])));
    }
    return best;
  };
  const meets = (l: Laid, s: Stood): boolean => toSpine(boxOf(l), s) < s.size;
  const isGate = (l: Laid): boolean => l.kind === 'picture' && [F.barred, F.openLeft, F.openRight].some((g) => l.what === name(g));
  const same = (p: Laid, q: Laid): boolean => JSON.stringify(p) === JSON.stringify(q);
  /** The things of `whole` that `fewer` leaves out; throws where `fewer` is not `whole` with things left out, in its order. */
  const leftOut = (whole: Laid[], fewer: Laid[]): Laid[] => {
    const out: Laid[] = [];
    let j = 0;
    for (const l of whole) { if (j < fewer.length && same(l, fewer[j]!)) j++; else out.push(l); }
    expect(j, 'what is laid about a solid is the wall without it, less what is left out').toBe(fewer.length);
    return out;
  };
  const PLACES = [-TURN / 4, -TURN / 8, 0, TURN / 6, TURN / 4, TURN * 3 / 8, TURN / 2];

  it('standing: no stake, no shade and no banner lies over the foot; there alone: the rest of the wall is laid as without the solid', { timeout: SUMS_MS }, () => {
    for (const r of [R_BOSS, R_RUNNER]) {
      const whole = laidFor(wallItem(r, 'fight', 1, true, undefined, CX, CY));
      let stakesOut = 0;
      for (const a of PLACES) {
        for (const solid of [roundAt(r, a), wallAt(r, a)]) {
          const laid = laidFor(withSolids(r, 'fight', 1, [solid]));
          for (const l of laid) expect(meets(l, solid), `${l.what} at ${a}`).toBe(false);
          const out = leftOut(whole, laid);
          const stakes = out.filter((l) => l.kind === 'picture' && l.what.startsWith(name(F.stake)));
          const shades = out.filter((l) => l.kind === 'shape');
          // each stake goes with its own shade, and each was over the foot by its picture or by its shade
          expect(shades.length, `${a}`).toBe(stakes.length);
          for (const s of stakes) expect(meets(s, solid) || shades.some((d) => d.x === s.x && meets(d, solid)), `${s.what} at ${a}`).toBe(true);
          for (const d of shades) expect(stakes.some((s) => s.x === d.x), `a shade at ${a}`).toBe(true);
          for (const b of out.filter((l) => l.kind === 'picture' && l.what.startsWith(name(F.blue)))) expect(meets(b, solid), `${b.what} at ${a}`).toBe(true);
          expect(out.every((l) => l.kind === 'shape' || l.what.startsWith(name(F.stake)) || l.what.startsWith(name(F.blue)))).toBe(true);
          // a foot mid band always has stakes over it
          expect(stakes.length, `${a}`).toBeGreaterThan(0);
          stakesOut += stakes.length;
        }
      }
      expect(stakesOut).toBeGreaterThan(PLACES.length * 2);
    }
  });

  it('the same stakes are left out all through the rise, and none comes back in the break: no piece, whole, cut or broken, lies over the foot', { timeout: SUMS_MS }, () => {
    for (const a of PLACES) {
      const solid = roundAt(R_BOSS, a);
      const outAt = (form: string, t: number): { laid: Laid[]; out: Laid[] } => {
        const laid = laidFor(withSolids(R_BOSS, form, t, [solid]));
        return { laid, out: leftOut(laidFor(wallItem(R_BOSS, form, t, true, undefined, CX, CY)), laid) };
      };
      const full = new Set(outAt('fight', 1).out.filter((l) => l.kind === 'picture' && l.what.startsWith(name(F.stake))).map((l) => l.x));
      expect(full.size).toBeGreaterThan(0);
      let seen = 0;
      for (let k = 1; k <= 20; k++) {
        const { laid, out } = outAt('fight', k / 20);
        for (const l of laid) expect(meets(l, solid), `${l.what} at ${a}, the rise at ${k / 20}`).toBe(false);
        for (const l of laid) if (l.kind === 'picture' && l.what.startsWith(name(F.stake))) expect(full.has(l.x), `${l.what} at ${a}, the rise at ${k / 20}`).toBe(false);
        seen += out.length;
      }
      expect(seen).toBeGreaterThan(0);
      let broken = 0;
      for (let k = 0; k < 20; k++) {
        const { laid, out } = outAt('dead', k / 20);
        for (const l of laid) expect(meets(l, solid), `${l.what} at ${a}, the break at ${k / 20}`).toBe(false);
        for (const l of laid) if (l.kind === 'picture' && (l.what.startsWith(name(F.stake)) || F.broken.some((b) => l.what === name(b)))) expect(full.has(l.x), `${l.what} at ${a}, the break at ${k / 20}`).toBe(false);
        broken += out.filter((l) => l.kind === 'picture' && F.broken.some((b) => l.what === name(b))).length;
      }
      expect(broken, `${a}`).toBeGreaterThan(0);
    }
  });

  it('a solid whose foot lies clear of the band, inside the ring or past the band, changes nothing; nor does a list with none', { timeout: SUMS_MS }, () => {
    for (const r of [R_BOSS, R_RUNNER]) {
      const whole = laidFor(wallItem(r, 'fight', 1, true, undefined, CX, CY));
      expect(laidFor(withSolids(r, 'fight', 1, []))).toEqual(whole);
      for (const a of PLACES) {
        // its edge a hair inside the solid edge; its edge a hair past the band's outer reach
        const inside = roundAt(r, a, -ROUND - 1e-6), outside = roundAt(r, a, BAND + ROUND + 1e-6);
        expect(laidFor(withSolids(r, 'fight', 1, [inside])), `inside at ${a}`).toEqual(whole);
        expect(laidFor(withSolids(r, 'fight', 1, [outside])), `outside at ${a}`).toEqual(whole);
        // and one whose edge just reaches the band from either side is kept off where a piece lies over it
        const reaching = roundAt(r, a, BAND + ROUND - 1e-6);
        for (const l of laidFor(withSolids(r, 'fight', 1, [reaching]))) expect(meets(l, reaching), `${l.what} at ${a}`).toBe(false);
      }
    }
  });

  it('several solids: the wall keeps off each; a gate of a Runner\'s ring is laid whatever stands at it', { timeout: SUMS_MS }, () => {
    const solids = PLACES.map((a) => roundAt(R_RUNNER, a));
    for (const gates of [runnerGates('bottom'), runnerGates('top')]) {
      const whole = laidFor(wallItem(R_RUNNER, 'fight', 1, true, gates, CX, CY));
      const laid = laidFor(withSolids(R_RUNNER, 'fight', 1, solids, gates));
      for (const l of laid) if (!isGate(l)) for (const s of solids) expect(meets(l, s), l.what).toBe(false);
      const out = leftOut(whole, laid);
      expect(out.length).toBeGreaterThan(0);
      expect(out.some(isGate)).toBe(false);
      expect(laid.filter(isGate)).toEqual(whole.filter(isGate));
      expect(laid.filter(isGate).length).toBeGreaterThan(0);
    }
  });

  it('READS THE WORD BY ITS TYPE: the contract holds `solids` and `gates` on the wall\'s item and the wall\'s kind, so the painter\'s file casts neither the item nor the kind and keeps no form of its own for a listed solid or a gate', { timeout: READ_MS }, () => {
    const code = readFileSync(join(ROOT, 'src', 'world', 'floors', 'ring-wall.ts'), 'utf8').split('\n')
      .filter((line) => !/^\s*(\/\/|\/\*|\*)/.test(line)).join('\n');
    expect(code, 'no cast of the item').not.toMatch(/\bitem as\b/);
    expect(code, 'no cast of the kind').not.toMatch(/\bas WorldKind\b/);
    expect(code, 'no form of its own').not.toMatch(/\binterface (Stood|Gate)\b/);
    expect(code, 'the list read off the item').toMatch(/\bitem\.solids\b/);
    expect(code, 'the gates read off the item').toMatch(/\bitem\.gates\b/);
    // By tsc: the kind is one of the contract's own, and a listed solid of the test is the contract's.
    const kind: WorldKind = RING_WALL_KIND;
    const item: WorldItem = withSolids(R_BOSS, 'fight', 1, [roundAt(R_BOSS, 0)]);
    expect(item.kind).toBe(kind);
    expect(item.solids!.length).toBeGreaterThan(0);
  });

  it('asks no clock and keeps nothing: the same item gives the same wall twice, and the wall without solids after it is as before it', { timeout: SUMS_MS }, () => {
    const before = laidFor(wallItem(R_BOSS, 'fight', 1, true, undefined, CX, CY));
    const item = withSolids(R_BOSS, 'fight', 1, [roundAt(R_BOSS, -TURN / 4), wallAt(R_BOSS, TURN / 6)]);
    expect(laidFor(item)).toEqual(laidFor(item));
    expect(laidFor(wallItem(R_BOSS, 'fight', 1, true, undefined, CX, CY))).toEqual(before);
  });
});
