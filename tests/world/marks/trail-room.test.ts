// THE DUST OF A TRAIL, ASKED OF THE PAINTER'S OWN PIECE (trail.ts, dustAlong): which places wear a puff and
// which a fleck, how strong each is, how a puff's lobes are strung, and what a path that is no path lays.
// MARKS 220, found by the mutation sweep of trail.ts (the keeper's rows O2686 and O2699): the fast tests of
// the list ask where no dust may lie and how it changes from stride to stride; a copy of the file that lays
// no whole puff at all, or no fleck at all, passes every one of them.
//
// THE LAW (the file's own words):
//   - "a whole puff where a place's first number is the least of `m` neighbours to each side, a small one
//     where its second number is; one does not ask after the other"; "a puff comes `m` places from the far
//     end and goes `m` places before the Runner's own";
//   - "THE ENDS THIN. The far end: nothing where a puff first can lie (`m` places from the end), whole
//     `thinL` farther from it. The near end: from where a puff goes ... to the body's rim, and never outside
//     the body: the first place lies one stride from the Runner";
//   - a puff: its lobes "Strung along the way: the first at the puff's back, the last at its front, one
//     between where its number says"; "The weak paler heart, about the puff's own place"; "Where the path
//     bends, smaller: both its ends stay by the path";
//   - "The dust first, then its paler hearts"; then "The loose flecks: where a place's third number says so,
//     thinning to nothing at the far end; and at every place under the Runner's body, whole";
//   - "It never throws: a path that is no list of places lays nothing"; "The places of a path that are
//     places: two finite lengths each. Anything else is left out"; "A path that stands still shows nothing".
//
// HOW: a place's first, second and third numbers are asked of the painter's own `grain` (said of it: "the
// same wherever and whenever it is asked"), so the test says by the law's words which places wear what, and
// reads a puff's own length and breadth off its heart. Which of a place's further numbers gives a lobe its
// size, its turn or its side is no law and is not asked: every lobe is asked to lie inside what the data's
// names allow. NO PAINTER IS CHANGED: a held law, not a cure. The paths and the tones are the test's own.
// FOUND BY THE MUTATION SWEEP (Dec 10, 2026; out/work/marks/a20/results/trail.ts.jsonl): of 349 changed
// copies of trail.ts, 203 failed a fast test of the marks' list that reaches the file and 146 passed every
// one; none ran out of time. No fault of paint is found by it.
//
// MEASURED (out/work/marks/a20/results/trail.ts.kill.jsonl; each of the 146 laid in a copy of the tree and
// this file alone run on it): 1 of its 36 tests red at its first run on the true file and 1 at each of two
// runs after, by the test's own faults, and mended (the record, MARKS 220). 107 of the 146 fail a test of it;
// 39 live, each STATED by reading:
//   18 (l.84, l.85, l.86, l.88 (2), l.89 (2), l.92 (2), l.96 (3), l.105 (3), l.173, l.174, l.175): another of
//     a place's own numbers is read, or the same to the other side: which number gives a size, a turn or a
//     side is no law.
//   5 (l.29, l.30, l.46, l.176 (2)): a fleck's turn is any; the tilt's bound a 181st part less; a place's
//     number less by one part in four thousand million.
//   8 (l.64 (2), l.72, l.92 (2), l.127, l.154 (2)): what is asked is not there: a neighbour past the list's
//     end, a strength under none (skipped at the next line), a puff of fewer than two lobes (the data's are
//     three and two), one place (its stride is no number), a place with no neighbours (its strength is none).
//   8 (l.64, l.72 (2), l.104, l.136, l.144, l.169, l.170): `>` and `>=`, `<` and `<=` differ only where both
//     sides are the same number to the last bit, or at none where both say the same.
// The two slow tests that reach the file are not run on the 39: none of them changes a law.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { TRAIL, type LandDust } from '../../../src/world/marks/numbers';
import { dustAlong, grain } from '../../../src/world/marks/trail';
import { READ_LIMIT_MS } from './limits';
import { item, recorder, type Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

interface Place { readonly x: number; readonly y: number }
interface Body { readonly x: number; readonly y: number; readonly size: number }

const CLOSE = 9;
const HAIR = 1e-9;
const RAD = Math.PI / 180;
/** The test's own tones, unlike each other and unlike any of the game. */
const TONE: LandDust = { road: 0x010203, dust: 0x112233, light: 0x445566 };

/** A straight path of `n` places a stride of `gap` apart, the first nearest the Runner. */
function straight(n: number, gap: number, way: number, x0: number, y0: number): Place[] {
  return Array.from({ length: n }, (_, i) => ({ x: x0 + Math.cos(way) * gap * i, y: y0 + Math.sin(way) * gap * i }));
}
/** The Runner one stride behind a path's first place, his body `size` broad. */
const rider = (path: readonly Place[], size: number): Body => ({ x: path[0]!.x * 2 - path[1]!.x, y: path[0]!.y * 2 - path[1]!.y, size });

function laid(path: unknown, body: Body = { x: 0, y: 0, size: 0 }): Part[] {
  const rec = recorder();
  dustAlong({ ...item('warning', { look: TRAIL.look, form: 'tell', x: body.x, y: body.y, size: body.size }), path } as WorldItem, rec.sink, TONE);
  return rec.parts;
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

interface Told { readonly gap: number; readonly m: number; readonly w: number[]; readonly puffs: { i: number; small: boolean }[]; readonly flecks: { i: number; w: number }[] }

/** What the law's words say of a path: the stride, the neighbours asked, every place's strength, the puffs and the flecks in the order laid. */
function told(path: readonly Place[], body: Body = { x: 0, y: 0, size: 0 }): Told {
  const n = path.length;
  let whole = 0;
  for (let i = 1; i < n; i++) whole += Math.hypot(path[i]!.x - path[i - 1]!.x, path[i]!.y - path[i - 1]!.y);
  const gap = whole / (n - 1);
  const m = Math.max(1, Math.round(TRAIL.everyL / gap / 2));
  const size = body.size > 0 && Number.isFinite(body.x) && Number.isFinite(body.y) ? body.size : 0;
  // The far end: nothing `m` places from it, whole `thinL` farther. The near end: nothing `m` places ahead of
  // the Runner's own place, whole at the body's rim; the place `i` lies `i + 1` strides from him.
  const w = path.map((_, i) => {
    const far = clamp01(((n - 1 - i - m) * gap) / TRAIL.thinL);
    const room = size - m * gap;
    return far * (room > 0 ? clamp01(((i + 1 - m) * gap) / room) : 1);
  });
  const least = (salt: number, i: number): boolean => {
    for (let j = Math.max(0, i - m); j <= Math.min(n - 1, i + m); j++) if (j !== i && grain(path[j]!, salt) <= grain(path[i]!, salt)) return false;
    return true;
  };
  const puffs: { i: number; small: boolean }[] = [];
  for (let i = m; i + m < n; i++) {
    if (!(w[i]! > 0)) continue;
    if (least(0, i)) puffs.push({ i, small: false });
    if (least(1, i)) puffs.push({ i, small: true });
  }
  const flecks: { i: number; w: number }[] = [];
  for (let i = 0; i < n; i++) {
    const under = size > 0 && Math.hypot(path[i]!.x - body.x, path[i]!.y - body.y) < size;
    if (!under && !(grain(path[i]!, 2) < TRAIL.fleckShare)) continue;
    const strength = under ? 1 : clamp01(((n - 1 - i) * gap) / TRAIL.thinL);
    if (strength > 0) flecks.push({ i, w: strength });
  }
  return { gap, m, w, puffs, flecks };
}

/** The parts of a picture told apart by the order the law names: the dust, then the hearts, then the flecks. */
function sorted(parts: readonly Part[], t: Told): { dust: Part[]; hearts: Part[]; flecks: Part[] } {
  const dust = parts.filter((p) => p.colour === TONE.dust);
  const light = parts.filter((p) => p.colour === TONE.light);
  expect(dust.length + light.length, 'two tones and no other').toBe(parts.length);
  expect(parts.slice(0, dust.length), 'the dust first').toEqual(dust);
  for (const p of parts) expect(p.shape).toBe('disc');
  expect(light.length, 'a heart a puff and a fleck a place that wears one').toBe(t.puffs.length + t.flecks.length);
  return { dust, hearts: light.slice(0, t.puffs.length), flecks: light.slice(t.puffs.length) };
}

/** A place of the picture in the frame of a straight path at one of its places: along the way and to its left. */
function inFrame(way: number, of: Place, x: number, y: number): [number, number] {
  return [(x - of.x) * Math.cos(way) + (y - of.y) * Math.sin(way), -(x - of.x) * Math.sin(way) + (y - of.y) * Math.cos(way)];
}

/** The test's own straight paths: a fine stride, so that a lobe's place along the way is told to a fiftieth of an L. */
const FINE = 0.02;
const PATHS: [string, number, Place[]][] = [
  ['a path up and to the right', 0.6, straight(320, FINE, 0.6, 2.25, -1.5)],
  ['a path down and to the left', -2.3, straight(320, FINE, -2.3, -4.1, 7.3)],
  ['a path straight down', Math.PI / 2, straight(320, FINE, Math.PI / 2, 11.7, 0.4)],
];

describe('MARKS 220: which places wear a puff and a fleck (trail.ts, dustAlong), found by the mutation sweep', () => {
  it('a guard: the test\'s own paths wear whole puffs, small puffs and flecks, with a body and without', () => {
    for (const [name, , path] of PATHS) {
      for (const body of [undefined, rider(path, 1)]) {
        const t = told(path, body);
        expect(t.m, name).toBe(Math.round(TRAIL.everyL / FINE / 2));
        expect(t.puffs.filter((p) => !p.small).length, `${name}: whole puffs`).toBeGreaterThan(2);
        expect(t.puffs.filter((p) => p.small).length, `${name}: small puffs`).toBeGreaterThan(2);
        expect(t.flecks.length, `${name}: flecks`).toBeGreaterThan(20);
      }
    }
    expect(TRAIL.lobes).toBeGreaterThan(2);
  });

  for (const [name, way, path] of PATHS) {
    for (const [who, body] of [['no body', undefined], ['a body of 1 L', rider(path, 1)], ['a body narrower than a puff comes from him', rider(path, 0.2)]] as const) {
      it(`${name}, ${who}: a heart at every place whose first number, and at every place whose second, is the least of its neighbours, at the place's strength; the dust before them, the flecks after`, () => {
        const t = told(path, body);
        const { dust, hearts } = sorted(laid(path, body), t);
        expect(dust.length, 'three lobes a whole puff, one fewer a small one').toBe(t.puffs.reduce((sum, p) => sum + (p.small ? TRAIL.lobes - 1 : TRAIL.lobes), 0));
        t.puffs.forEach((puff, k) => {
          const heart = hearts[k]!;
          const what = `puff ${k} at place ${puff.i}${puff.small ? ', small' : ''}`;
          const [along, across] = inFrame(way, path[puff.i]!, heart.x, heart.y);
          expect(along, `${what}: about the puff's own place`).toBeCloseTo(0, CLOSE);
          expect(Math.abs(across), `${what}: no farther aside than the data's`).toBeLessThanOrEqual(TRAIL.asideL + HAIR);
          expect(Math.cos(heart.rot - way), `${what}: its turn is the path's way`).toBeCloseTo(1, CLOSE);
          expect(heart.alpha, `${what}: its strength`).toBeCloseTo(TRAIL.heartAlpha * t.w[puff.i]!, CLOSE);
          // A puff's length is the data's, a small one's the data's share of it; its breadth the data's share of its length.
          const scale = puff.small ? TRAIL.smallOfPuff : 1;
          const long = (heart.sx * 2) / TRAIL.heartOf[0];
          const broad = (heart.sy * 2) / TRAIL.heartOf[1];
          expect(long, `${what}: its length`).toBeGreaterThanOrEqual(TRAIL.longL[0] * scale - HAIR);
          expect(long, `${what}: its length`).toBeLessThanOrEqual(TRAIL.longL[1] * scale + HAIR);
          expect(broad / long, `${what}: its breadth`).toBeGreaterThanOrEqual(TRAIL.broadOf[0] - HAIR);
          expect(broad / long, `${what}: its breadth`).toBeLessThanOrEqual(TRAIL.broadOf[1] + HAIR);
        });
      });

      it(`${name}, ${who}: a puff's lobes are strung along the way, the first at its back, the last at its front, each inside the puff's own length and breadth, at the puff's strength`, () => {
        const t = told(path, body);
        const { dust, hearts } = sorted(laid(path, body), t);
        let next = 0;
        t.puffs.forEach((puff, k) => {
          const heart = hearts[k]!;
          const count = puff.small ? TRAIL.lobes - 1 : TRAIL.lobes;
          const lobes = dust.slice(next, next + count);
          next += count;
          expect(lobes.length).toBe(count);
          const long = (heart.sx * 2) / TRAIL.heartOf[0];
          const broad = (heart.sy * 2) / TRAIL.heartOf[1];
          const aside = inFrame(way, path[puff.i]!, heart.x, heart.y)[1];
          lobes.forEach((lobe, j) => {
            const what = `puff ${k} at place ${puff.i}${puff.small ? ', small' : ''}, lobe ${j}`;
            expect(lobe.alpha, `${what}: its strength`).toBeCloseTo(TRAIL.lobeAlpha * t.w[puff.i]!, CLOSE);
            // On a straight path a lobe is whole: half as long and half as broad as the data's shares of the puff's.
            expect(lobe.sx, `${what}: its length`).toBeGreaterThanOrEqual((long / 2) * TRAIL.lobeLongOf[0] - HAIR);
            expect(lobe.sx, `${what}: its length`).toBeLessThanOrEqual((long / 2) * TRAIL.lobeLongOf[1] + HAIR);
            expect(lobe.sy, `${what}: its breadth`).toBeGreaterThanOrEqual((broad / 2) * TRAIL.lobeBroadOf[0] - HAIR);
            expect(lobe.sy, `${what}: its breadth`).toBeLessThanOrEqual((broad / 2) * TRAIL.lobeBroadOf[1] + HAIR);
            expect(Math.acos(Math.min(1, Math.cos(lobe.rot - way))), `${what}: its tilt off the way`).toBeLessThanOrEqual(TRAIL.tiltDeg * RAD + HAIR);
            const [along, across] = inFrame(way, path[puff.i]!, lobe.x, lobe.y);
            // It stands at a place of the path: the one nearest where its end meets the puff's end (back, front), or between.
            expect(along / t.gap, `${what}: at a place of the path`).toBeCloseTo(Math.round(along / t.gap), 6);
            const room = long / 2 - lobe.sx;
            if (j === 0) expect(Math.abs(along + room), `${what}: its back end at the puff's back`).toBeLessThanOrEqual(t.gap / 2 + HAIR);
            else if (j === count - 1) expect(Math.abs(along - room), `${what}: its front end at the puff's front`).toBeLessThanOrEqual(t.gap / 2 + HAIR);
            else expect(Math.abs(along), `${what}: between, nearer the middle than either end`).toBeLessThanOrEqual(room / 2 + t.gap / 2 + HAIR);
            // Across: inside the puff's breadth, about the puff's own side of the path.
            expect(Math.abs(across - aside), `${what}: inside the puff's breadth`).toBeLessThanOrEqual(broad / 2 - lobe.sy + HAIR);
          });
        });
        expect(next).toBe(dust.length);
      });

      it(`${name}, ${who}: a fleck at every place whose third number says so and at every place under the body, whole there, thinning to nothing at the far end`, () => {
        const t = told(path, body);
        const { flecks } = sorted(laid(path, body), t);
        t.flecks.forEach((fleck, k) => {
          const part = flecks[k]!;
          const what = `fleck ${k} at place ${fleck.i}`;
          const p = path[fleck.i]!;
          expect(Math.hypot(part.x - p.x, part.y - p.y), `${what}: by its place`).toBeLessThan(TRAIL.fleckAsideL + HAIR);
          expect(part.sx, `${what}: round`).toBe(part.sy);
          expect(part.sx, `${what}: its size`).toBeLessThanOrEqual(TRAIL.fleckL / 2 + HAIR);
          expect(part.sx, `${what}: its size`).toBeGreaterThan(TRAIL.fleckL / 4);
          expect(part.rot).toBe(0);
          expect(part.alpha, `${what}: its strength`).toBeCloseTo(TRAIL.fleckAlpha * fleck.w, CLOSE);
        });
        if (body) {
          const under = t.flecks.filter((f) => Math.hypot(path[f.i]!.x - body.x, path[f.i]!.y - body.y) < body.size);
          expect(under.length, 'every place under the body').toBe(path.filter((p) => Math.hypot(p.x - body.x, p.y - body.y) < body.size).length);
          for (const f of under) expect(f.w).toBe(1);
        }
        // The flecks do not all lie on their places, nor all to one side of them.
        const off = flecks.map((part, k) => [part.x - path[t.flecks[k]!.i]!.x, part.y - path[t.flecks[k]!.i]!.y] as const);
        expect(off.some(([x]) => x > 0.01) && off.some(([x]) => x < -0.01) && off.some(([, y]) => y > 0.01) && off.some(([, y]) => y < -0.01)).toBe(true);
      });
    }
  }

  it('to either side: over the test\'s own paths the hearts lie to both sides of the path, the lobes to both sides of their puff and tilted to both hands, and a middle lobe now back, now front', () => {
    const sides = { heart: [0, 0], lobe: [0, 0], tilt: [0, 0], middle: [0, 0] };
    let tilted = 0;
    const count = (of: number[], v: number, least: number): void => { if (v > least) of[1]!++; else if (v < -least) of[0]!++; };
    for (const [, way, path] of PATHS) {
      const t = told(path);
      const { dust, hearts } = sorted(laid(path), t);
      let next = 0;
      t.puffs.forEach((puff, k) => {
        const heart = hearts[k]!;
        const aside = inFrame(way, path[puff.i]!, heart.x, heart.y)[1];
        count(sides.heart, aside, TRAIL.asideL / 10);
        const lobes = dust.slice(next, next + (puff.small ? TRAIL.lobes - 1 : TRAIL.lobes));
        next += lobes.length;
        lobes.forEach((lobe, j) => {
          const [along, across] = inFrame(way, path[puff.i]!, lobe.x, lobe.y);
          count(sides.lobe, across - aside, 0.001);
          const tilt = Math.asin(Math.sin(lobe.rot - way));
          count(sides.tilt, tilt, RAD / 4);
          if (Math.abs(tilt) > (TRAIL.tiltDeg * RAD) / 4) tilted++;
          if (j > 0 && j < lobes.length - 1) count(sides.middle, along, t.gap / 2);
        });
      });
    }
    for (const [what, [under, over]] of Object.entries(sides)) {
      expect(under, `${what}: to the one side`).toBeGreaterThan(1);
      expect(over, `${what}: to the other`).toBeGreaterThan(1);
    }
    expect(tilted, 'a tilt of more than a quarter of the data\'s bound is no rare thing').toBeGreaterThan(sides.tilt[0]! / 2);
  });

  it('the two ends thin as the words say: nothing where a puff first can lie, whole `thinL` farther; under the body from where a puff goes to the body\'s rim, and never outside it', () => {
    const [, , path] = PATHS[0]!;
    const n = path.length;
    const t = told(path, rider(path, 1));
    const m = t.m;
    // The far end.
    expect(t.w[n - 1 - m]).toBe(0);
    expect(t.w[n - m]).toBe(0);
    expect(t.w[n - 1]).toBe(0);
    expect(t.w[n - 2 - m]).toBeCloseTo(FINE / TRAIL.thinL, CLOSE);
    expect(t.w[n - 1 - m - Math.round(TRAIL.thinL / FINE)]).toBeCloseTo(1, CLOSE);
    // The near end: the body's rim lies 1 L from the Runner, the place 49 one L from him.
    expect(t.w[m - 1]).toBe(0);
    expect(t.w[m]).toBeGreaterThan(0);
    expect(t.w[49]).toBeCloseTo(1, CLOSE);
    expect(t.w[48]).toBeLessThan(1);
    expect(t.w[60]).toBe(1);
    // A body that is none, of no size, or at no place: nothing thins at the near end.
    for (const body of [undefined, { ...rider(path, 1), size: 0 }, { ...rider(path, 1), size: -1 }, { ...rider(path, 1), x: Number.NaN }, { ...rider(path, 1), y: Number.POSITIVE_INFINITY }, { ...rider(path, 1), size: Number.NaN }]) {
      const bare = told(path, body);
      expect(bare.w[m], `a body ${JSON.stringify(body)}`).toBe(1);
      expect(bare.flecks.every((f) => f.w < 1 || f.i < n - 1 - Math.round(TRAIL.thinL / FINE) + 1)).toBe(true);
      const { hearts, flecks } = sorted(laid(path, body), bare);
      bare.puffs.forEach((puff, k) => expect(hearts[k]!.alpha, `place ${puff.i}`).toBeCloseTo(TRAIL.heartAlpha * bare.w[puff.i]!, CLOSE));
      bare.flecks.forEach((fleck, k) => expect(flecks[k]!.alpha, `fleck at place ${fleck.i}`).toBeCloseTo(TRAIL.fleckAlpha * fleck.w, CLOSE));
    }
  });

  it('a path in long strides: the neighbours asked are never fewer than one to each side', () => {
    for (const gap of [0.5, 0.7, 0.95, 1.4]) {
      const path = straight(90, gap, 0.3, -6.5, 2.75);
      const t = told(path);
      expect(t.m, `strides of ${gap} L`).toBe(1);
      expect(t.puffs.length, `strides of ${gap} L`).toBeGreaterThan(5);
      const { hearts } = sorted(laid(path), t);
      t.puffs.forEach((puff, k) => expect(inFrame(0.3, path[puff.i]!, hearts[k]!.x, hearts[k]!.y)[0], `strides of ${gap} L, place ${puff.i}`).toBeCloseTo(0, CLOSE));
    }
  });
});

describe('MARKS 220: where the path bends, and a path that is no path (trail.ts, dustAlong)', () => {
  it('a path that turns a tight round: half a stride short of either end of a lobe the path has left the lobe\'s long line by no more than the data\'s bound', () => {
    // The test's own: a round of 0.35 L, where a whole lobe's ends would stand off the path by more than the bound.
    const r = 0.35;
    const step = 0.01;
    const path: Place[] = Array.from({ length: 400 }, (_, i) => ({ x: 3 + Math.cos((i * step) / r) * r, y: -2 + Math.sin((i * step) / r) * r }));
    const off = (a: number): number => r * (1 - Math.cos(Math.max(0, a - step / 2) / r));
    expect(off((TRAIL.longL[1] / 2) * TRAIL.lobeLongOf[1]), 'a guard: the longest whole lobe does not fit this round').toBeGreaterThan(TRAIL.bendL * 1.2);
    const dust = laid(path).filter((p) => p.colour === TONE.dust);
    expect(dust.length).toBeGreaterThan(10);
    for (const lobe of dust) expect(off(lobe.sx), `a lobe half as long as ${lobe.sx.toFixed(3)} L`).toBeLessThanOrEqual(TRAIL.bendL + HAIR);
    // Smaller, not gone: a lobe is one of the data's steps of what it would be, and some are whole still.
    const least = ((TRAIL.longL[0] * TRAIL.smallOfPuff) / 2) * TRAIL.lobeLongOf[0];
    for (const lobe of dust) expect(lobe.sx).toBeGreaterThanOrEqual(least * Math.min(...TRAIL.bendSteps) - HAIR);
  });

  it('a path that turns a corner: no lobe on the straight before it runs past the corner by more than the bound and half a stride', () => {
    const step = 0.01;
    const reach = (TRAIL.longL[1] / 2) * TRAIL.lobeLongOf[1];
    let asked = 0;
    let close = 0;
    let after = 0;
    // The test's own: forty corners, each at a place of its own, so that the dust falls otherwise about each.
    for (let k = 0; k < 40; k++) {
      const corner = 2 + k * 0.013;
      const y0 = 5 + k * 0.37;
      const path: Place[] = [
        ...Array.from({ length: 200 }, (_, i) => ({ x: corner - (200 - 1 - i) * step, y: y0 })),
        ...Array.from({ length: 200 }, (_, i) => ({ x: corner, y: y0 + (i + 1) * step })),
      ];
      const dust = laid(path).filter((p) => p.colour === TONE.dust);
      // The lobes that stand on the first leg (their long way is its way, by no more than the tilt), and near
      // enough to the corner to reach past it whole. A lobe of the second leg lies along that one and is not asked.
      const along = (p: Part): boolean => Math.abs(Math.sin(p.rot)) <= Math.sin(TRAIL.tiltDeg * RAD) + HAIR;
      const near = dust.filter((p) => along(p) && p.x < corner - step * 2 && p.x > corner - reach && Math.abs(p.y - y0) < TRAIL.offMostL);
      for (const lobe of near) {
        asked++;
        expect(lobe.sx - (corner - lobe.x), `corner ${k}: a lobe ${(corner - lobe.x).toFixed(2)} L before it, half as long as ${lobe.sx.toFixed(3)} L`).toBeLessThanOrEqual(TRAIL.bendL + step / 2 + HAIR);
        // Shorter than the data's shortest whole lobe: one made smaller, by the bend alone.
        if (lobe.sx < ((TRAIL.longL[0] * TRAIL.smallOfPuff) / 2) * TRAIL.lobeLongOf[0] - HAIR) close++;
      }
      // The same of the second leg: a lobe that stands on it, just past the corner, does not run back past the corner.
      const up = (p: Part): boolean => Math.abs(Math.cos(p.rot)) <= Math.sin(TRAIL.tiltDeg * RAD) + HAIR;
      for (const lobe of dust.filter((p) => up(p) && p.y > y0 + step * 2 && p.y < y0 + reach && Math.abs(p.x - corner) < TRAIL.offMostL)) {
        asked++;
        expect(lobe.sx - (lobe.y - y0), `corner ${k}: a lobe ${(lobe.y - y0).toFixed(2)} L after it, half as long as ${lobe.sx.toFixed(3)} L`).toBeLessThanOrEqual(TRAIL.bendL + step / 2 + HAIR);
        if (lobe.sx < ((TRAIL.longL[0] * TRAIL.smallOfPuff) / 2) * TRAIL.lobeLongOf[0] - HAIR) after++;
      }
    }
    expect(asked, 'a guard: lobes stand near the corners').toBeGreaterThan(20);
    expect(after, 'a guard: some past the corner are made smaller too').toBeGreaterThan(0);
    expect(close, 'a guard: some of them are made smaller, so the law bites').toBeGreaterThan(0);
  });

  it('a path that is no list of places, one place, or a path that stands still: nothing, with a body over it or none, and nothing thrown', () => {
    const still = Array.from({ length: 40 }, () => ({ x: 1.5, y: -2.5 }));
    const body: Body = { x: 1.5, y: -2.5, size: 3 };
    for (const [what, path] of [
      ['no path', undefined], ['null', null], ['a word', 'a path'], ['a number', 7], ['a thing with a length', { length: 3, 0: { x: 0, y: 0 }, 1: { x: 1, y: 0 }, 2: { x: 2, y: 0 } }],
      ['an empty list', []], ['one place', [{ x: 1, y: 2 }]], ['a path that stands still', still], ['two places that are one', [{ x: 1, y: 2 }, { x: 1, y: 2 }]],
      ['a list of no places', [null, 3, 'a', {}, { x: 1 }, { y: 2 }, { x: 'a', y: 1 }, { x: Number.NaN, y: 1 }, { x: 1, y: Number.POSITIVE_INFINITY }]],
      ['one place among things that are none', [null, { x: 1, y: 2 }, { x: 'a', y: 1 }, { x: 2, y: Number.NaN }]],
    ] as [string, unknown][]) {
      expect(laid(path), what).toEqual([]);
      expect(laid(path, body), `${what}, under a body`).toEqual([]);
    }
  });

  it('what is no place is left out: a path with such things among its places wears the dust of its places alone', () => {
    const [, , path] = PATHS[0]!;
    const body = rider(path, 1);
    const whole = laid(path, body);
    expect(whole.length).toBeGreaterThan(50);
    const none: unknown[] = [null, undefined, 7, 'a place', {}, { x: 1 }, { y: 1 }, { x: '1', y: 1 }, { x: 1, y: '1' }, { x: Number.NaN, y: 1 }, { x: 1, y: Number.NaN }, { x: Number.POSITIVE_INFINITY, y: 1 }, { x: 1, y: Number.NEGATIVE_INFINITY }];
    const among: unknown[] = [];
    path.forEach((p, i) => { among.push(none[i % none.length], p); });
    among.push(...none);
    expect(laid(among, body)).toEqual(whole);
    // A place with more than its two lengths is a place.
    expect(laid(path.map((p) => ({ ...p, z: 4, name: 'a place' })), body)).toEqual(whole);
  });

  it('two places: no puff, for none has its neighbours, and the first wears its fleck under the body, faint without it or none', () => {
    const path = [{ x: 0.1, y: 0 }, { x: 0.2, y: 0 }];
    const body: Body = { x: 0, y: 0, size: 0.15 };
    const under = laid(path, body);
    expect(under.length).toBe(1);
    expect(under[0]!.colour).toBe(TONE.light);
    expect(under[0]!.alpha).toBe(TRAIL.fleckAlpha);
    expect(Math.hypot(under[0]!.x - 0.1, under[0]!.y)).toBeLessThan(TRAIL.fleckAsideL);
    const both = laid(path, { ...body, size: 0.5 });
    expect(both.length, 'the far end\'s own place wears its fleck under the body too').toBe(2);
    for (const part of both) expect(part.alpha).toBe(TRAIL.fleckAlpha);
    const bare = laid(path);
    expect(bare.length).toBe(told(path).flecks.length);
    for (const part of bare) expect(part.alpha).toBeCloseTo((TRAIL.fleckAlpha * 0.1) / TRAIL.thinL, CLOSE);
    // The body's rim is not under the body: a place as far from the Runner as the body is broad.
    expect(laid([{ x: 0.25, y: 0 }, { x: 0.5, y: 0 }], { x: 0, y: 0, size: 0.25 }).filter((p) => p.alpha === TRAIL.fleckAlpha).length).toBe(0);
  });

  it('it reads no clock and no chance, and a place\'s number is from none up to one, its own, another for another salt', () => {
    const [, , path] = PATHS[1]!;
    expect(laid(path, rider(path, 1))).toEqual(laid(path, rider(path, 1)));
    const seen = new Set<number>();
    for (const p of path) {
      for (const salt of [0, 1, 2, 3, 7]) {
        const g = grain(p, salt);
        expect(g).toBeGreaterThanOrEqual(0);
        expect(g).toBeLessThan(1);
        expect(grain({ x: p.x, y: p.y }, salt)).toBe(g);
        seen.add(g);
      }
    }
    expect(seen.size, 'no two alike among them').toBe(path.length * 5);
    const all = path.map((p) => grain(p, 0));
    expect(Math.min(...all)).toBeLessThan(0.05);
    expect(Math.max(...all)).toBeGreaterThan(0.95);
  });
});
