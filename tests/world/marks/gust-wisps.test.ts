// THE GUST'S PUFFS, SECOND SHEET (the lead's ruling of Dec 5, 2026, 7:54 AM MT, on sheet 8):
//   "SEEN: at 100 percent the gust is a handful of pale grey-white round blobs and a few straws; they read
//    as pale stones or tufts of cotton lying on the grass, and where several lie at one distance, as a
//    dotted ring; nothing says wind. ... (c) NOT as is. Before any clip, two changes, each red first where
//    a test can hold it: (1) the dust in the tan of land 1s road, the trails own tones, as the plan says
//    road dust and straw, not grey-white; (2) each puff DRAWN OUT along the gusts way, longer than it is
//    broad and thinning at its tail, of unlike sizes and depths, so that no still reads as pebbles or as a
//    ring; no shape may close into a line or band (LR328 (7) stands)."
// Written BEFORE the painter was changed (red first; the report says the red's figures and every edit made
// after it). No picture is read. Every item is made by hand: no builder of the scene lists a gust yet.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { kitCardNumber } from '../../../src/data/index';
import { GUST, landDust } from '../../../src/world/marks/numbers';
import { gust } from '../../../src/world/marks/gust';
import { inPart, item, outline, recorder, type Part } from './raster';
import { frontOf } from './gust-read';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// EDITED Dec 5, 2026, 9:10 AM MT for the lead's ruling of 8:54 AM MT (one dust tone for a land, named once):
// the gust's two dust tones are read as the land's (numbers.ts, landDust) where they were GUST's own; nothing else.
const DUST = landDust('LA1');

// The test's own: the length of a point in L, where the banner stands, a hair.
const POINT_L = 1 / 80;
const AT = { x: 1.3, y: -0.7 };
const HAIR = 1e-6;
const TURN = Math.PI * 2;
const RAD = Math.PI / 180;
/** The fronts a still is asked at. */
const STILLS = [2, 3, 4, 5];
// The test's own bounds, each the ruling's word made a figure:
/** "longer than it is broad": a puff is at least so many times as long, along its own way, as it is broad. */
const LONG_LEAST = 2;
/** "as pebbles": no part of a puff is round: each is at least so many times as long as broad. */
const PART_LONG_LEAST = 1.3;
/** "thinning at its tail": a puff's breadth near its tail is at most this share of its breadth near its head. */
const TAIL_BROAD_MOST = 0.8;
/** Where "near its tail" and "near its head" are: shares of the puff's length from each end. */
const NEAR_TAIL = 0.2;
const NEAR_HEAD = 0.3;
/** "of unlike sizes": in one still the longest puff is at least so many times the shortest, and so many lengths are met. */
const SIZES_APART = 1.6;
const SIZES_LEAST = 6;
/** "and depths": in one still the puffs' heads stand over at least this share of the card's depth, and the strongest is so many times the weakest. */
const DEPTH_SPREAD = 1 / 4;
const STRENGTHS_APART = 1.5;
/** "or as a ring": at no one distance from the banner is more than this share of the round under dust. */
const ROUND_MOST = 1 / 3;
/**
 * "not grey-white": how much of its strongest channel a tan's weakest channel falls short by, at the least.
 * RESTATED Dec 5, 2026, BEFORE the lift moved, as in tests/world/marks/dust.test.ts and for its reason (the
 * lead's mail of 9:35 AM MT: "the dust stays warm by (red - blue) / red at least 0.30 ... it must pass the
 * ruled lift (0.34) with room and must still REFUSE three fifths (0.22)"; that it refuses three fifths is held
 * there). It was 0.45.
 */
const TAN_LEAST = 0.3;
/** The steps a breadth is counted in, across a puff. */
const ACROSS_STEPS = 240;

const DEEP = kitCardNumber('W2', 'Strike', 'deep_L');

const strike = (front: number, more: Partial<WorldItem> = {}): WorldItem => item('warning', { look: GUST.look, form: 'live', ...AT, size: front, t: 1, ...more });
// EDITED WITH THE HANG (Dec 5, 2026, after the painter's hang was built; the lead's ruling of 8:54 AM MT on
// sheet 10; gust-hang.test.ts holds what hangs): a puff's shape, size and depth are asked of the FRONT'S
// puffs, the picture less what hangs (./gust-read): a puff that hangs has no paler heart and may lie under the
// front's litter for a few ticks, so gathered by touch it would be read as one puff with it. No bound is
// moved. The tones and "no ring" ask the whole picture as before.
const front = (f: number): Part[] => frontOf(paint(strike(f)), AT, f, DEEP);
function paint(it2: WorldItem): Part[] {
  const rec = recorder(POINT_L, 0);
  gust(it2, rec.sink);
  return rec.parts;
}
/** Whether two parts touch: a point of one's rim, or its middle, lies in the other. */
function touch(a: Part, b: Part): boolean {
  return inPart(b, a.x, a.y) || inPart(a, b.x, b.y) || outline(a).some((q) => inPart(b, q.x, q.y)) || outline(b).some((q) => inPart(a, q.x, q.y));
}
/** The puffs of a picture: its dust (every part that is no straw) gathered where two parts touch. */
function puffs(parts: readonly Part[]): Part[][] {
  const dust = parts.filter((p) => p.colour !== GUST.straw);
  const of = dust.map((_, i) => i);
  const root = (i: number): number => (of[i] === i ? i : (of[i] = root(of[i]!)));
  for (let i = 0; i < dust.length; i++) for (let j = i + 1; j < dust.length; j++) if (root(i) !== root(j) && touch(dust[i]!, dust[j]!)) of[root(i)] = root(j);
  const by = new Map<number, Part[]>();
  dust.forEach((p, i) => by.set(root(i), [...(by.get(root(i)) ?? []), p]));
  return [...by.values()];
}
interface Read { long: number; broad: number; tilt: number; head: { x: number; y: number }; tail: { x: number; y: number }; ax: { x: number; y: number }; strong: number }
/**
 * A puff as it lies: its own way (the turn of its longest part, its head the end farther from the banner),
 * how long it is along that way and how broad across it, how far its way is turned off the gust's (the line
 * from the banner through its middle), its two ends, and its strongest part's strength.
 */
function read(puff: readonly Part[]): Read {
  const longest = [...puff].sort((a, b) => Math.max(b.sx, b.sy) - Math.max(a.sx, a.sy))[0]!;
  const th = longest.rot + (longest.sx >= longest.sy ? 0 : Math.PI / 2);
  let ax = { x: Math.cos(th), y: Math.sin(th) };
  const pts = puff.flatMap((p) => outline(p));
  const along = (q: { x: number; y: number }): number => (q.x - AT.x) * ax.x + (q.y - AT.y) * ax.y;
  const across = (q: { x: number; y: number }): number => -(q.x - AT.x) * ax.y + (q.y - AT.y) * ax.x;
  let u0 = Math.min(...pts.map(along)), u1 = Math.max(...pts.map(along));
  const v0 = Math.min(...pts.map(across)), v1 = Math.max(...pts.map(across));
  const at = (u: number, v: number): { x: number; y: number } => ({ x: AT.x + ax.x * u - ax.y * v, y: AT.y + ax.y * u + ax.x * v });
  const vm = (v0 + v1) / 2;
  let head = at(u1, vm), tail = at(u0, vm);
  // The head is the end farther from the banner.
  if (Math.hypot(head.x - AT.x, head.y - AT.y) < Math.hypot(tail.x - AT.x, tail.y - AT.y)) {
    [head, tail] = [tail, head];
    ax = { x: -ax.x, y: -ax.y };
    [u0, u1] = [-u1, -u0];
  }
  const mid = { x: (head.x + tail.x) / 2, y: (head.y + tail.y) / 2 };
  const way = Math.atan2(mid.y - AT.y, mid.x - AT.x);
  const tilt = Math.abs(Math.atan2(Math.sin(Math.atan2(ax.y, ax.x) - way), Math.cos(Math.atan2(ax.y, ax.x) - way)));
  return { long: u1 - u0, broad: v1 - v0, tilt, head, tail, ax, strong: Math.max(...puff.map((p) => p.alpha)) };
}
/** How broad a puff is at a share of its length from its tail (0) to its head (1), and how much dust lies on its way there. */
function breadthAt(puff: readonly Part[], r: Read, share: number): { broad: number; deep: number } {
  const x = r.tail.x + (r.head.x - r.tail.x) * share, y = r.tail.y + (r.head.y - r.tail.y) * share;
  const step = (r.broad * 2) / ACROSS_STEPS;
  let n = 0;
  for (let k = -ACROSS_STEPS / 2; k <= ACROSS_STEPS / 2; k++) if (puff.some((p) => inPart(p, x - r.ax.y * k * step, y + r.ax.x * k * step))) n++;
  return { broad: n * step, deep: puff.filter((p) => inPart(p, x, y)).reduce((s, p) => s + p.alpha, 0) };
}
/** How far a tone's weakest channel falls short of its strongest, as a share of the strongest: nought is a grey. */
function tan(rgb: number): { short: number; warm: boolean } {
  const r = (rgb >> 16) & 255, g = (rgb >> 8) & 255, b = rgb & 255;
  return { short: (Math.max(r, g, b) - Math.min(r, g, b)) / Math.max(r, g, b), warm: r > g && g > b };
}

describe('(1) the dust in the tan of land 1\'s road, not grey-white', () => {
  it('the gust\'s two dust tones are tans of the road: red over green over blue, far from a grey; and they are the land\'s one dust', () => {
    for (const tone of [DUST.dust, DUST.light]) {
      const t = tan(tone);
      expect(t.warm, `tone ${tone.toString(16)}`).toBe(true);
      expect(t.short, `tone ${tone.toString(16)}`).toBeGreaterThanOrEqual(TAN_LEAST);
    }
    // (The trail's two tones of its own, which the lead saw as grey-white on sheet 8, are gone: tests/world/marks/dust.test.ts.)
    expect(DUST.light).not.toBe(DUST.dust);
  });

  it('the strike is laid in those tones and the straw\'s, and nothing else', () => {
    const seen = new Set(STILLS.flatMap((f) => paint(strike(f)).map((p) => p.colour)));
    expect([...seen].sort()).toEqual([DUST.dust, DUST.light, GUST.straw].sort());
  });
});

describe('(2) each puff drawn out along the gust\'s way, longer than it is broad, thinning at its tail', () => {
  it('no part of a puff is round ("pebbles"): each is longer than broad, and all of one puff lie one way', () => {
    let seen = 0;
    for (const f of STILLS) {
      for (const puff of puffs(front(f))) {
        const way = puff[0]!.rot;
        for (const p of puff) {
          seen++;
          expect(p.shape).toBe('disc');
          expect(p.sx, `front ${f}`).toBeGreaterThanOrEqual(p.sy * PART_LONG_LEAST - HAIR);
          expect(p.rot, `front ${f}: one way`).toBeCloseTo(way, 9);
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('a puff is at least twice as long as broad, and its long way is the gust\'s: from the banner outward, a little off it at the most', () => {
    let seen = 0;
    for (const f of STILLS) {
      for (const puff of puffs(front(f))) {
        const r = read(puff);
        seen++;
        expect(r.long, `front ${f}: long ${r.long.toFixed(3)} broad ${r.broad.toFixed(3)}`).toBeGreaterThanOrEqual(r.broad * LONG_LEAST);
        expect(r.tilt, `front ${f}: off the gust's way`).toBeLessThanOrEqual(GUST.tiltDeg * RAD + HAIR);
      }
    }
    expect(seen).toBeGreaterThan(20);
  });

  it('it thins at its tail: toward the banner it is narrower and holds less dust than toward the front', () => {
    for (const f of STILLS) {
      for (const puff of puffs(front(f))) {
        const r = read(puff);
        const tail = breadthAt(puff, r, NEAR_TAIL), head = breadthAt(puff, r, 1 - NEAR_HEAD);
        expect(head.broad, `front ${f}`).toBeGreaterThan(0);
        expect(tail.broad, `front ${f}: tail ${tail.broad.toFixed(3)} head ${head.broad.toFixed(3)}`).toBeLessThanOrEqual(head.broad * TAIL_BROAD_MOST);
        expect(tail.deep, `front ${f}: the dust on its way`).toBeLessThan(head.deep);
      }
    }
  });
});

describe('of unlike sizes and depths, so that no still reads as pebbles or as a ring', () => {
  it('unlike sizes: in one still the longest puff is well longer than the shortest, and many lengths are met', () => {
    for (const f of STILLS) {
      const longs = puffs(front(f)).map((p) => read(p).long);
      expect(Math.max(...longs) / Math.min(...longs), `front ${f}`).toBeGreaterThanOrEqual(SIZES_APART);
      expect(new Set(longs.map((l) => l.toFixed(2))).size, `front ${f}: lengths met`).toBeGreaterThanOrEqual(SIZES_LEAST);
    }
  });

  it('unlike depths: in one still the heads stand at unlike distances behind the front, and the puffs are of unlike strengths', () => {
    for (const f of STILLS) {
      const all = puffs(front(f)).map(read);
      const behind = all.map((r) => f - Math.hypot(r.head.x - AT.x, r.head.y - AT.y));
      expect(Math.max(...behind) - Math.min(...behind), `front ${f}: the heads' spread`).toBeGreaterThanOrEqual(DEEP * DEPTH_SPREAD);
      const strong = all.map((r) => r.strong);
      expect(Math.max(...strong) / Math.min(...strong), `front ${f}: strengths`).toBeGreaterThanOrEqual(STRENGTHS_APART);
    }
  });

  it('no ring: at no one distance from the banner is more than a third of the round under dust', () => {
    for (const f of STILLS) {
      const dust = paint(strike(f)).filter((p) => p.colour !== GUST.straw);
      const steps = Math.ceil((TURN * f) / 0.02);
      for (let d = 0.02; d < DEEP; d += 0.02) {
        let n = 0;
        for (let k = 0; k < steps; k++) {
          const a = (k / steps) * TURN;
          if (dust.some((p) => inPart(p, AT.x + Math.cos(a) * (f - d), AT.y + Math.sin(a) * (f - d)))) n++;
        }
        expect(n / steps, `front ${f}, ${d.toFixed(2)} L behind it`).toBeLessThanOrEqual(ROUND_MOST);
      }
    }
  });
});
