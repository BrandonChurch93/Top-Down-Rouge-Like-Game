// A LANE'S TEETH, ASKED OF THE CHILD ITSELF (teeth.ts, laneTeeth): what it says, where it says no, where a
// tooth begins and how fast it comes up, and when the teeth come up sooner. MARKS 217, found by the
// mutation sweep of teeth.ts (the keeper's rows O2686 and O2699): 70 of its 243 copies with one change lived
// through teeth.test.ts, teeth-soft.test.ts and teeth-wired.test.ts, which ask the teeth through `hazard`
// alone: with the game's own widths, a sink at hand, and nothing read of what the child says.
//
// THE LAW (teeth.ts, its head and the words over laneTeeth; game-plan/ENEMIES-lords.md l.86; game-plan/
// GAME-PLAN-settings.md l.137: "All of it lies inside the two edge lines"):
//   - it says true where the lane can hold teeth, at every share, also where none is laid yet, and false,
//     with nothing laid, where it can hold none; it needs no sink;
//   - as many teeth as whole steps fit the lane: a lane of exactly so many steps holds so many (a quotient
//     that falls short of the whole number by the machine's rounding is that number), one step holds one,
//     less than one step none;
//   - no breadth, a place that is no number, a surround or a `behind` under none or no number, an `under`
//     or an `inside` that is no number: none, each alone; a surround of none and a `behind` of none are held;
//   - a share that is no number is the tell's first frame: none laid;
//   - a tooth begins once the rear of the head's line and its surround (`behind` behind the head) is past the
//     foremost place of the whole tooth with its surround, and from there the head runs TEETH.riseOf of a
//     step until the tooth is whole: half that run on, the tooth is half as high;
//   - a whole tooth with its surround lies inside `inside` of the lane's middle line, between its two ends
//     (a corner past an end is as far as it is from that end), at the first place and at the last: held at
//     that breadth, none a hair under it;
//   - where the head's travel past the last tooth is too short for the lag and the rise, the teeth come up
//     sooner by so much that the last is whole exactly at the tell's end.
//
// NO PAINTER IS CHANGED: a held law, not a cure. The lanes, their places and the widths are the test's own
// and no number of the game (a surround of 0.3 of a lane's breadth and a `behind` of 3 L are no width of
// the game: the first is what brings a tooth's tip past a lane's end, the second what brings the lag to its
// cap); the step, the height, the base and the rise are read by name. The head's place at a share is the
// test's own word of paint.ts, laneFront: from `reach + under` before the first end to as far past the last.
//
// MEASURED (Dec 10, 2026; out/work/marks/a20/results/teeth.ts.kill.jsonl; each of the 70 copies that lived
// laid in a copy of the tree and this file alone run on it). At its first run on the true file 14 of its 16
// were green and 2 red, both by the test's own faults and none by the painter's: a sameness asked to the last
// bit of two sums, and a tooth at a lane's end asked to need 0.1 L more than every other where the lane
// gives 0.075 L; both mended in the test, then 16 green. 42 of the 70 fail a test of it; 28 live:
//   l.45, 1 (the slack of a count, 1e-9 to 2e-9): a quotient between the two short of a whole number, not asked.
//   l.65, 7 (the whole line taken out, each `||` to `&&`, `r > 0` to `>= 0`) and l.73, 11 (the same, and
//     its `return false`): guards behind guards. With l.65 out, a breadth or a place that is no number
//     gives a step, a length or a count that is none or no number, and l.73 or l.75 says no; with l.65 in,
//     l.73 is never the one to say it (the data's four numbers are above none).
//   l.94, 2 (`<=` to `<`: exactly the breadth it needs, the same number to the last bit, not asked; `cx + dx`
//     to `-`: the two feet are each other's mirror).
//   l.103, 3 (`p > 0` to `>= 0`; `p < 1` to true or `<= 1`): a share of none is none; a share over one
//     gives a head past every tooth, as one does.
//   l.113 and l.114, 3 (`up > 0` to `>= 0`: a tooth of no height is no shape and is passed by; `up < 1` to
//     `<= 1`, twice: exactly one is one).
//   l.116, 1 (the guard of a tooth so low that its surround's growth is no number): no share of the test
//     brings one so low.
// The slow tests: the reach map (MARKS 213's) names slow tests for one of the 28 alone (l.45, a line every
// file that loads teeth.ts reaches); NOT RUN on that copy.
import { describe, expect, it, vi } from 'vitest';
import { TEETH } from '../../../src/world/marks/numbers';
import { laneTeeth } from '../../../src/world/marks/teeth';
import type { Card, Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

type Lane = Extract<Card, { kind: 'lane' }>;
const AT = { x: 3, y: -2 };
const UP = -Math.PI / 2;
const CLOSE = 9;
/** The test's own: how little more or less than the breadth a tooth needs is asked; how little before a tooth's beginning. */
const HAIR = 1e-9;
const BEFORE = 1e-6;
/** How much more than every other tooth the tooth at a lane's end is to need, where a test means its tip to lie past that end, in L. */
const MORE = 0.05;

const lane = (len: number, way: number, r: number, more: Partial<Lane> = {}): Lane => ({ kind: 'lane', ...AT, x2: AT.x + Math.cos(way) * len, y2: AT.y + Math.sin(way) * len, r, ...more });
const wayOf = (c: Lane): number => Math.atan2(c.y2 - c.y, c.x2 - c.x);
const lenOf = (c: Lane): number => Math.hypot(c.x2 - c.x, c.y2 - c.y);
const stepOf = (c: Lane): number => TEETH.stepOf * c.r * 2;
const wholeOf = (c: Lane): number => TEETH.highOf * c.r * 2;
const riseOf = (c: Lane): number => TEETH.riseOf * stepOf(c);

/** The test's own widths, in L: how far the fill is grown past the card, how far the paint reaches from the middle line (here: far), a tooth's surround, the head's line and its surround. */
interface Ask { under: number; inside: number; surround: number; behind: number; stepped: boolean }
const PLAIN: Ask = { under: 0.395, inside: 100, surround: 0.03, behind: 0.06, stepped: false };

interface Piece { who: 'dark' | 'pale'; shape: string; x: number; y: number; sx: number; sy: number; rot: number }
function lay(card: Lane, p: number, o: Partial<Ask> = {}): { ok: boolean; pieces: Piece[] } {
  const a = { ...PLAIN, ...o };
  const pieces: Piece[] = [];
  const layer = (who: 'dark' | 'pale'): Lay => (shape, x, y, sx, sy, rot) => { pieces.push({ who, shape, x, y, sx, sy, rot }); };
  const ok = laneTeeth(card, p, layer('dark'), layer('pale'), a.under, a.inside, a.surround, a.behind, { stepped: a.stepped });
  return { ok, pieces };
}

interface Tooth { dark: Piece; pale: Piece; high: number }
/** The teeth laid: each a dark triangle and then a pale one, tip up the screen. */
function teeth(name: string, pieces: Piece[]): Tooth[] {
  expect(pieces.length % 2, `${name}: a dark and a pale one each`).toBe(0);
  const out: Tooth[] = [];
  for (let i = 0; i < pieces.length; i += 2) {
    const dark = pieces[i]!;
    const pale = pieces[i + 1]!;
    expect([dark.who, dark.shape, dark.rot, pale.who, pale.shape, pale.rot], `${name}: tooth ${i / 2}`).toEqual(['dark', 'tri', UP, 'pale', 'tri', UP]);
    out.push({ dark, pale, high: pale.sx });
  }
  return out;
}
/** The teeth of a lane that holds them. */
function held(name: string, card: Lane, p: number, o: Partial<Ask> = {}): Tooth[] {
  const { ok, pieces } = lay(card, p, o);
  expect(ok, `${name}: it says the lane holds teeth`).toBe(true);
  return teeth(name, pieces);
}
/** A lane that holds none: false, and nothing laid, at the tell's end and in its middle. */
function none(name: string, card: Lane, o: Partial<Ask> = {}): void {
  for (const p of [1, 0.5]) {
    const { ok, pieces } = lay(card, p, o);
    expect(ok, `${name}, share ${p}: it says no`).toBe(false);
    expect(pieces.length, `${name}, share ${p}: nothing laid`).toBe(0);
  }
}

/** A triangle's three corners: its tip, and its base's two ends (the shape `tri`: the tip at half its length along its turn). */
function corners(p: Piece): [number, number][] {
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  const at = (u: number, v: number): [number, number] => [p.x + c * u * p.sx - s * v * p.sy, p.y + s * u * p.sx + c * v * p.sy];
  return [at(0.5, 0), at(-0.5, 0.5), at(-0.5, -0.5)];
}
/** How far a place lies from the lane's middle line, between its two ends. */
function fromLine(c: Lane, x: number, y: number): number {
  const ux = Math.cos(wayOf(c));
  const uy = Math.sin(wayOf(c));
  const along = Math.min(lenOf(c), Math.max(0, (x - c.x) * ux + (y - c.y) * uy));
  return Math.hypot(x - c.x - ux * along, y - c.y - uy * along);
}
/** How far from the middle line a tooth's dark triangle reaches. */
const needOf = (c: Lane, t: Tooth): number => Math.max(...corners(t.dark).map(([x, y]) => fromLine(c, x, y)));
/** The share at which the fill's head stands `head` along a round-ended lane from its first end (paint.ts, laneFront). */
function shareAt(c: Lane, head: number, under: number, reach = c.r): number {
  const out = reach + under;
  return (head + out) / (lenOf(c) + out * 2);
}

const ASLANT = lane(5, 0.9, 0.4);

describe('MARKS 217: what a lane\'s teeth say, where they say no, and where a tooth begins (teeth.ts, laneTeeth), found by the mutation sweep', () => {
  it('true where the lane holds teeth, at every share, also where none is laid yet; no sink is needed', () => {
    const count = Math.floor(lenOf(ASLANT) / stepOf(ASLANT));
    expect(count).toBe(6);
    expect(held('the first frame', ASLANT, 0).length).toBe(0);
    let before = 0;
    for (const p of [0.1, 0.3, 0.5, 0.7, 0.9, 1]) {
      const t = held(`share ${p}`, ASLANT, p);
      expect(t.length, `share ${p}: no fewer than before`).toBeGreaterThanOrEqual(before);
      before = t.length;
    }
    const end = held('the tell\'s end', ASLANT, 1);
    expect(end.length).toBe(count);
    for (const t of end) expect(t.high, 'whole at the end').toBeCloseTo(wholeOf(ASLANT), CLOSE);
  });

  it('as many as whole steps fit: a quotient the machine rounds short of 3 is 3; one step holds one; two and a half hold two; less than one none', () => {
    const three = lane(0.3, 0, 0.05);
    expect(lenOf(three) / stepOf(three), 'the lane is what it is meant to be: short of 3 by the rounding').toBeLessThan(3);
    expect(held('three steps', three, 1).length).toBe(3);
    expect(held('one step', lane(0.8, 0, 0.4), 1).length).toBe(1);
    expect(held('one step and a part', lane(1.5, 0.9, 0.4), 1).length).toBe(1);
    expect(held('two steps and a half', lane(2, 0.9, 0.4), 1).length).toBe(2);
    none('less than one step', lane(0.79, 0, 0.4));
    none('no length', lane(0, 0, 0.4));
  });

  it('no breadth, a place that is no number, a width under none or no number: none, each alone', () => {
    expect(held('the lane as it is', ASLANT, 1).length).toBe(6);
    for (const r of [0, -0.4, Number.NaN, Number.POSITIVE_INFINITY]) none(`a breadth of ${r}`, { ...ASLANT, r });
    for (const k of ['x', 'y', 'x2', 'y2'] as const) {
      for (const v of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) none(`${k} ${v}`, { ...ASLANT, [k]: v });
    }
    for (const k of ['surround', 'behind'] as const) {
      for (const v of [-0.01, -5, Number.NaN]) none(`${k} ${v}`, ASLANT, { [k]: v });
    }
    for (const k of ['under', 'inside'] as const) {
      for (const v of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) none(`${k} ${v}`, ASLANT, { [k]: v });
    }
  });

  it('a surround of none and a `behind` of none are held: the teeth whole at the end, the dark one the pale one\'s own size where the surround is none', () => {
    const bare = held('a surround of none', ASLANT, 1, { surround: 0 });
    expect(bare.length).toBe(6);
    for (const t of bare) {
      expect(t.high).toBeCloseTo(wholeOf(ASLANT), CLOSE);
      expect([t.dark.x, t.dark.y, t.dark.sx, t.dark.sy]).toEqual([t.pale.x, t.pale.y, t.pale.sx, t.pale.sy]);
    }
    expect(held('a `behind` of none', ASLANT, 1, { behind: 0 }).length).toBe(6);
    expect(held('both none', ASLANT, 1, { surround: 0, behind: 0 }).length).toBe(6);
  });

  it('a share that is no number is the first frame: none laid; a share under none as none, over one as one', () => {
    expect(held('no number', ASLANT, Number.NaN).length).toBe(0);
    expect(held('under none', ASLANT, -0.5).length).toBe(0);
    expect(lay(ASLANT, 7)).toEqual(lay(ASLANT, 1));
    expect(lay(ASLANT, Number.POSITIVE_INFINITY)).toEqual(lay(ASLANT, 1));
    expect(lay(ASLANT, Number.NEGATIVE_INFINITY)).toEqual(lay(ASLANT, 0));
  });

  it('a tooth begins once the rear of the head\'s line is past the whole tooth\'s foremost place, and is half as high half the rise on', () => {
    const under = 2;
    const behind = 0.06;
    const c = ASLANT;
    const ux = Math.cos(wayOf(c));
    const uy = Math.sin(wayOf(c));
    const whole = held('the end', c, 1, { under, behind });
    expect(whole.length).toBe(6);
    // How far down the lane's way a whole tooth with its surround reaches from its place: read off what is laid at the end.
    const aheads = whole.map((t, i) => {
      const at = stepOf(c) * (i + 0.5);
      return Math.max(...corners(t.dark).map(([x, y]) => (x - c.x) * ux + (y - c.y) * uy - at));
    });
    const ahead = aheads[0]!;
    for (const a of aheads) expect(a, 'every tooth reaches as far from its own place').toBeCloseTo(ahead, CLOSE);
    expect(ahead, 'on this lane a tooth reaches down the lane\'s way').toBeGreaterThan(0.1);
    // The lane is what it is meant to be: the fill's travel past the last tooth is long enough for the lag and the rise.
    expect(behind + ahead).toBeLessThan(c.r + under);
    for (const i of [0, 2, 5]) {
      const begins = stepOf(c) * (i + 0.5) + ahead + behind;
      expect(held(`tooth ${i}, a hair before`, c, shareAt(c, begins - BEFORE, under), { under, behind }).length, `tooth ${i} is not laid before its beginning`).toBe(i);
      const half = held(`tooth ${i}, half the rise on`, c, shareAt(c, begins + riseOf(c) / 2, under), { under, behind });
      expect(half.length, `tooth ${i} is the last laid`).toBe(i + 1);
      expect(half[i]!.high, `tooth ${i} is half as high`).toBeCloseTo(wholeOf(c) / 2, CLOSE);
      for (const t of half.slice(0, i)) expect(t.high, 'those before it are whole').toBeCloseTo(wholeOf(c), CLOSE);
      const quarter = held(`tooth ${i}, a quarter of the rise on`, c, shareAt(c, begins + riseOf(c) / 4, under), { under, behind });
      expect(quarter[i]!.high, `tooth ${i} is a quarter as high`).toBeCloseTo(wholeOf(c) / 4, CLOSE);
      const done = held(`tooth ${i}, the rise on`, c, shareAt(c, begins + riseOf(c) + BEFORE, under), { under, behind });
      expect(done[i]!.high, `tooth ${i} is whole`).toBeCloseTo(wholeOf(c), CLOSE);
    }
  });

  const QUARTER = Math.PI / 4;
  const DOWN = Math.PI / 2;
  const fits: { name: string; card: Lane; surround: number; end?: 'first' | 'last' }[] = [
    { name: 'across the screen (the tip is the farthest)', card: lane(5, 0, 0.4), surround: 0.03 },
    { name: 'across the screen, the other way', card: lane(5, Math.PI, 0.4), surround: 0.03 },
    { name: 'aslant down the screen (the one foot is the farthest)', card: lane(5, QUARTER, 0.4), surround: 0.03 },
    { name: 'aslant up the screen (the other foot)', card: lane(5, -QUARTER, 0.4), surround: 0.03 },
    { name: 'aslant, the lane of the other tests', card: ASLANT, surround: 0.03 },
    { name: 'up the screen (both feet)', card: lane(5, UP, 0.4), surround: 0.03 },
    { name: 'down the screen, a broad surround (the first tooth\'s tip is past the first end)', card: lane(3.4 * 0.8, DOWN, 0.4), surround: 0.24, end: 'first' },
    { name: 'up the screen, a broad surround (the last tooth\'s tip is past the last end)', card: lane(3.4 * 0.8, UP, 0.4), surround: 0.24, end: 'last' },
  ];
  for (const { name, card, surround, end } of fits) {
    it(`a whole tooth with its surround lies inside the paint or none is laid, ${name}: held at the breadth it needs, none a hair under`, () => {
      const whole = held('with room to spare', card, 1, { surround });
      const count = Math.floor(lenOf(card) / stepOf(card) + HAIR);
      expect(whole.length).toBe(count);
      const needs = whole.map((t) => needOf(card, t));
      const need = Math.max(...needs);
      expect(need - Math.max(needs[0]!, needs[count - 1]!), 'no tooth between needs more than the first and the last').toBeLessThan(HAIR / 2);
      // The lane is what it is meant to be: the tooth at that end needs more than every other.
      if (end === 'first') expect(needs[0]!).toBeGreaterThan(Math.max(...needs.slice(1)) + MORE);
      if (end === 'last') expect(needs[count - 1]!).toBeGreaterThan(Math.max(...needs.slice(0, -1)) + MORE);
      for (const p of [1, 0.6]) {
        expect(lay(card, p, { surround, inside: need + HAIR }), `share ${p}: held, and laid as with room to spare`).toEqual(lay(card, p, { surround }));
      }
      expect(held('the breadth it needs', card, 1, { surround, inside: need + HAIR }).length).toBe(count);
      none('a hair under', card, { surround, inside: need - HAIR });
      none('half of it', card, { surround, inside: need / 2 });
    });
  }

  for (const under of [0, 0.3]) {
    it(`where the head's travel past the last tooth is too short, the teeth come up sooner and the last is whole exactly at the end (a square-ended lane grown ${under} L)`, () => {
      // A square-ended lane whose rectangle ends at its two ends; a `behind` of 3 L: the lag would be longer than the head's travel.
      const way = 0.9;
      const c = lane(5, way, 0.4, { square: true, reach: 0, way });
      const behind = 3;
      const count = 6;
      const last = stepOf(c) * (count - 0.5);
      const far = lenOf(c) + under;
      expect(behind, 'the lane is what it is meant to be').toBeGreaterThan(far - last);
      const end = held('the end', c, 1, { under, behind });
      expect(end.length).toBe(count);
      for (const t of end) expect(t.high, 'all whole at the end').toBeCloseTo(wholeOf(c), CLOSE);
      const half = held('half the rise before the end', c, shareAt(c, far - riseOf(c) / 2, under, 0), { under, behind });
      expect(half.length).toBe(count);
      expect(half[count - 1]!.high, 'the last is half as high half the rise before the end').toBeCloseTo(wholeOf(c) / 2, CLOSE);
      const quarter = held('three quarters of the rise before the end', c, shareAt(c, far - riseOf(c) * 0.75, under, 0), { under, behind });
      expect(quarter[count - 1]!.high, 'a quarter as high').toBeCloseTo(wholeOf(c) / 4, CLOSE);
      expect(held('the rise before the end', c, shareAt(c, far - riseOf(c) - BEFORE, under, 0), { under, behind }).length, 'the last begins the rise before the end').toBe(count - 1);
      // Each tooth before it begins a step sooner.
      for (const i of [0, 3]) {
        const at = far - riseOf(c) / 2 - stepOf(c) * (count - 1 - i);
        const t = held(`tooth ${i}`, c, shareAt(c, at, under, 0), { under, behind });
        expect(t.length).toBe(i + 1);
        expect(t[i]!.high).toBeCloseTo(wholeOf(c) / 2, CLOSE);
      }
    });
  }
});
