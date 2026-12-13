// THE FISSURE OF A LANE, ASKED OF THE PAINTER'S OWN PIECE (fissure.ts, laneFissure): where it says no and lays
// nothing, where its head stands at a share of the tell, and on which side of a bend the flat corner lies.
// MARKS 220, found by the mutation sweep of fissure.ts (the keeper's rows O2686 and O2699).
//
// THE LAW (the file's own words):
//   - "False, and nothing laid, where the lane can hold no such form: no breadth, a number that is none, or a
//     head whose run ... is shorter than the data's count of its own length"; "It never throws";
//   - the head's run: "from the fixture's first place on its card, `startL` from the CARD's first end ..., to
//     where its surround touches the far end's pale edge line, at release": TO the farthest place at which
//     each of the four corners of its surround still lies inside the two edge lines at the far end;
//   - "It reads no clock: it stands at the tell's share alone, and with Reduce Motion at the data's step the
//     tell has reached"; a share under none is none and over one is one;
//   - the crack: "its two ends keep the fixture's distances from the painted outline's two ends, and never
//     less than the two edge lines' breadth and half its own line; ... across by the same ratio as along, or as
//     far across as the two edge lines leave where that is less";
//   - "At each bend the outer corner is filled flat by one triangle whose tip is the bend".
//
// NO PAINTER IS CHANGED: a held law, not a cure. The test reads the fixture's numbers by the name numbers.ts
// gives them (FISSURE) and does the sums itself. The lanes and the breadths handed are the test's own.
// FOUND BY THE MUTATION SWEEP (Dec 10, 2026; out/work/marks/a20/results/fissure.ts.jsonl): of 331 changed
// copies of fissure.ts, 267 failed a fast test of the marks' list that reaches the file and 64 passed every
// one; none ran out of time, none stood on a line no test reaches. No fault of paint is found by it.
//
// MEASURED (out/work/marks/a20/results/fissure.ts.kill.jsonl; each of the 64 laid in a copy of the tree and
// this file alone run on it): 2 of its 27 tests red at its first run on the true file, by the test's own
// faults, and mended (the record, MARKS 220); 28 of the 64 fail a test of it; 36 live, each STATED by reading:
//   l.63 (4), l.64 (3), l.66 (3), l.74 (4), l.92 (2), l.106 (1), l.114 (3), 20: A GUARD BEHIND A GUARD. A number
//     that is none or without end, let past its own guard, comes to a later one that says the same no before
//     anything is laid: a place of the crack that is no number (l.114), a run that is no number (l.96), two
//     lines broader than the outset (l.87). The file says no in every such case; which line says it is not asked.
//   l.126 (2), l.127 (1), l.134 (4), 7: the two guards of a bend hold each other: a bend that does not turn has
//     a triangle of no base, and one with no base or no height does not turn.
//   l.81, l.88, 2 (the head's middle read across where it is read along, and the other way): the fixture's
//     two numbers are the same number (-0.005).
//   l.90, 2 (a corner of the surround asked twice in place of the hindmost): STATED, not measured: the
//     hindmost corner on the side the head leans from never lies nearest the far end.
//   l.93, l.96, l.138 (2), l.117, 5: `>` and `>=`, `<` and `<=` differ only where both sides are the same
//     number to the last bit; l.117's loop is left by its own `break` first.
// The one slow test that reaches each of the 36 is not run on them: none of the 36 changes a thing laid.
import { describe, expect, it, vi } from 'vitest';
import type { WorldShape } from '../../../src/contracts/world';
import { laneFissure } from '../../../src/world/marks/fissure';
import { FISSURE, chevronStep } from '../../../src/world/marks/numbers';
import type { Card, Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

type Lane = Extract<Card, { kind: 'lane' }>;
interface Piece { readonly on: 'core' | 'dark' | 'pale'; readonly shape: WorldShape; readonly x: number; readonly y: number; readonly sx: number; readonly sy: number; readonly rot: number }
interface Widths { readonly outset: number; readonly lines: number; readonly line: number; readonly surround: number }

const CLOSE = 9;
/** The test's own breadths: what the paint grows a card by, its two edge lines, the pale line, the dark about the head (L). */
const W: Widths = { outset: 0.2, lines: 0.06, line: 0.03, surround: 0.03 };
/** The test's own lane: 4 L long, half as broad as 0.5 L, its way neither along nor across the picture. */
const WAY = 0.7;
const LONG = 4;
const lane = (len = LONG, r = 0.5, way = WAY, x = 3, y = -2): Lane => ({ kind: 'lane', x, y, x2: x + Math.cos(way) * len, y2: y + Math.sin(way) * len, r });

/** What laneFissure says of a lane, and every piece it lays, in the order laid. */
function asked(card: Lane, p: number, w: Widths = W, stepped = false): { said: boolean; pieces: Piece[] } {
  const pieces: Piece[] = [];
  const lay = (on: Piece['on']): Lay => (shape, x, y, sx, sy, rot) => { pieces.push({ on, shape, x, y, sx, sy, rot }); };
  const said = laneFissure(card, p, lay('core'), lay('dark'), lay('pale'), w.outset, w.lines, w.line, w.surround, { stepped });
  return { said, pieces };
}

// The fixture's own, by the names numbers.ts gives them; the sums are the test's.
const [HEAD_FROM, HEAD_TO] = FISSURE.head;
const HEAD_LONG = Math.hypot(HEAD_TO[0] - HEAD_FROM[0], HEAD_TO[1] - HEAD_FROM[1]);
const LEAN = Math.atan2(HEAD_TO[1] - HEAD_FROM[1], HEAD_TO[0] - HEAD_FROM[0]);
const MID = [(HEAD_FROM[0] + HEAD_TO[0]) / 2, (HEAD_FROM[1] + HEAD_TO[1]) / 2] as const;

/** A place of the picture in the lane's own frame: along it from the card's first end, and across it. */
function inLane(card: Lane, x: number, y: number): [number, number] {
  const way = Math.atan2(card.y2 - card.y, card.x2 - card.x);
  const dx = x - card.x;
  const dy = y - card.y;
  return [dx * Math.cos(way) + dy * Math.sin(way), -dx * Math.sin(way) + dy * Math.cos(way)];
}

/** The four corners of the head's dark surround in the lane's frame, the head's middle at `along`. */
function corners(along: number, w: Widths): [number, number][] {
  const out: [number, number][] = [];
  for (const dl of [-1, 1]) for (const dw of [-1, 1]) {
    const l = dl * (HEAD_LONG / 2 + w.surround);
    const b = dw * (w.line / 2 + w.surround);
    out.push([along + Math.cos(LEAN) * l - Math.sin(LEAN) * b, MID[1] + Math.sin(LEAN) * l + Math.cos(LEAN) * b]);
  }
  return out;
}

/** How far past the far end's pale edge line a place lies (over none: outside): the outline is the card grown by the outset less the lines, a true offset. */
function pastFarEnd(card: Lane, len: number, w: Widths, [a, b]: [number, number]): number {
  const inset = w.outset - w.lines;
  // A lane with round ends by its own half breadth: the card's flat end stands `r` past its second place.
  const end = len + card.r;
  const over = Math.max(0, Math.abs(b) - card.r);
  const past = Math.max(0, a - end);
  return Math.hypot(over, past) - inset;
}

describe('MARKS 220: where the Fissure says no (fissure.ts, laneFissure), found by the mutation sweep', () => {
  it('a guard: the test\'s own lane holds the form, at every share asked and stepped', () => {
    for (const p of [0, 0.3, 1]) for (const stepped of [false, true]) {
      const { said, pieces } = asked(lane(), p, W, stepped);
      expect(said, `share ${p}`).toBe(true);
      expect(pieces.length, `share ${p}`).toBeGreaterThan(FISSURE.crack.length);
    }
    expect(FISSURE.leastRunHeads).toBeGreaterThan(0);
  });

  it('a lane of no breadth, of a breadth under none, or with a number that is none or without end: no, and nothing laid', () => {
    const good = lane();
    const bad: [string, Lane][] = [];
    for (const [what, v] of [['none', Number.NaN], ['without end', Number.POSITIVE_INFINITY], ['without end below', Number.NEGATIVE_INFINITY]] as const) {
      for (const key of ['x', 'y', 'x2', 'y2', 'r'] as const) bad.push([`${key} ${what}`, { ...good, [key]: v }]);
    }
    bad.push(['no breadth', { ...good, r: 0 }], ['a breadth under none', { ...good, r: -0.5 }]);
    for (const [what, card] of bad) {
      for (const p of [0, 0.5]) {
        const { said, pieces } = asked(card, p);
        expect(said, what).toBe(false);
        expect(pieces, what).toEqual([]);
      }
    }
  });

  it('a lane of no breadth under an outset broad enough to hold the head by itself: still no, and nothing laid', () => {
    // The outset alone leaves the head room across and along; what says no is the lane's own breadth.
    const broad: Widths = { outset: 0.6, lines: 0.06, line: 0.03, surround: 0.03 };
    expect(asked(lane(LONG, 0.001), 0.5, broad).said, 'a guard: a lane of a hair\'s breadth holds it').toBe(true);
    for (const r of [0, -0.001, -0.3]) {
      const { said, pieces } = asked(lane(LONG, r), 0.5, broad);
      expect(said, `half as broad as ${r}`).toBe(false);
      expect(pieces, `half as broad as ${r}`).toEqual([]);
    }
  });

  it('a crack line so broad that the crack\'s two ends meet or cross: no, and nothing laid, though the head has its run', () => {
    // Each end is kept from its painted end by the two edge lines' breadth and half the line: with a line as
    // long as the painted lane the two meet. The head, which leans, still fits across and has its run.
    const meet: Widths = { outset: 0.125, lines: 0.125, line: 3, surround: 0 };
    const card: Lane = { kind: 'lane', x: 0, y: 0, x2: 1, y2: 0, r: 1 };
    expect(asked(card, 0.5, { ...meet, line: 2.5 }).said, 'a guard: a line a little less broad holds it').toBe(true);
    for (const line of [3, 3.25, 3.5]) {
      const { said, pieces } = asked(card, 0.5, { ...meet, line });
      expect(said, `a line of ${line} L`).toBe(false);
      expect(pieces, `a line of ${line} L`).toEqual([]);
    }
  });

  it('a breadth of the paint that is none, without end or under none, a pale line of no breadth: no, and nothing laid, each alone', () => {
    const bad: [string, Widths][] = [];
    for (const key of ['outset', 'lines', 'line', 'surround'] as const) {
      bad.push([`${key} none`, { ...W, [key]: Number.NaN }], [`${key} without end`, { ...W, [key]: Number.POSITIVE_INFINITY }], [`${key} under none`, { ...W, [key]: -0.01 }]);
    }
    bad.push(['a pale line of no breadth', { ...W, line: 0 }]);
    for (const [what, w] of bad) {
      const { said, pieces } = asked(lane(), 0.5, w);
      expect(said, what).toBe(false);
      expect(pieces, what).toEqual([]);
    }
    // None of the four alone is asked for more than it is: an outset, two lines and a surround of none hold the form.
    expect(asked(lane(), 0.5, { outset: 0, lines: 0, line: 0.03, surround: 0 }).said).toBe(true);
    expect(asked(lane(), 0.5, { ...W, surround: 0 }).said).toBe(true);
    expect(asked(lane(), 0.5, { ...W, lines: 0 }).said).toBe(true);
    expect(asked(lane(), 0.5, { ...W, lines: W.outset }).said, 'two lines as broad as the outset').toBe(true);
  });

  it('a lane whose two places lie farther apart than a number holds: no, and nothing laid', () => {
    const far = Number.MAX_VALUE;
    for (const card of [{ ...lane(), x: -far, x2: far }, { ...lane(), y: far, y2: -far }, { ...lane(), x: -far, x2: far, y: -far, y2: far }]) {
      expect(Number.isFinite(card.x) && Number.isFinite(card.x2) && Number.isFinite(card.y) && Number.isFinite(card.y2)).toBe(true);
      const { said, pieces } = asked(card, 0.5);
      expect(said).toBe(false);
      expect(pieces).toEqual([]);
    }
  });

  it('two edge lines broader than the outset, or as broad as the lane and its outset: no, and nothing laid', () => {
    for (const [what, w] of [
      ['lines a hair over the outset', { ...W, lines: W.outset + 0.001 }],
      ['lines twice the outset', { ...W, lines: W.outset * 2 }],
      ['lines as broad as the half lane and the outset', { ...W, lines: 0.5 + W.outset }],
      ['lines broader than that', { ...W, lines: 0.5 + W.outset + 0.3 }],
    ] as [string, Widths][]) {
      const { said, pieces } = asked(lane(), 0.5, w);
      expect(said, what).toBe(false);
      expect(pieces, what).toEqual([]);
    }
  });

  it('a lane too narrow for the head\'s surround, and one too short for the head\'s run: no, and nothing laid; a hair broader or longer holds it', () => {
    // Too narrow: the surround's farthest corner across lies past the pale edge line of a side.
    const inset = W.outset - W.lines;
    const reachAcross = Math.max(...corners(0, W).map(([, b]) => Math.abs(b)));
    const narrow = reachAcross - inset;
    expect(narrow).toBeGreaterThan(0);
    expect(asked(lane(LONG, narrow - 0.002), 0.5).said, 'a hair too narrow').toBe(false);
    expect(asked(lane(LONG, narrow - 0.002), 0.5).pieces).toEqual([]);
    expect(asked(lane(LONG, narrow * 0.5), 0.5).said, 'half as broad').toBe(false);
    expect(asked(lane(LONG, narrow + 0.002), 0.5).said, 'a hair broader').toBe(true);
    // Too short: the run from the first place to the last is under the data's count of the head's own length.
    // (A lane half as broad as 0.1 L: its round ends give the head little run of their own.)
    const slim = 0.1;
    let shortest = 0;
    for (let len = 0; len <= 2; len += 0.001) if (asked(lane(len, slim), 0.5).said) { shortest = len; break; }
    expect(shortest, 'some lane short of 2 L is too short, and one of 2 L is not').toBeGreaterThan(0.001);
    const card = lane(shortest, slim);
    const first = inLane(card, ...headOf(asked(card, 0).pieces))[0];
    const last = inLane(card, ...headOf(asked(card, 1).pieces))[0];
    expect(last - first).toBeGreaterThanOrEqual(FISSURE.leastRunHeads * HEAD_LONG - 1e-9);
    expect(last - first).toBeLessThan(FISSURE.leastRunHeads * HEAD_LONG + 0.002);
    for (const len of [0, shortest / 2, shortest - 0.002]) {
      const { said, pieces } = asked(lane(len, slim), 0.5);
      expect(said, `${len} L long`).toBe(false);
      expect(pieces, `${len} L long`).toEqual([]);
    }
  });
});

/** The middle of the head's pale stretch. */
function headOf(pieces: readonly Piece[]): [number, number] {
  const pale = pieces.filter((p) => p.on === 'pale');
  expect(pale.length).toBe(1);
  return [pale[0]!.x, pale[0]!.y];
}

describe('MARKS 220: the Fissure\'s head (fissure.ts, laneFissure)', () => {
  const lanes: [string, Lane, Widths][] = [
    ['the test\'s own lane', lane(), W],
    ['a broad lane along the picture', lane(6, 1.2, 0, -1, 4), W],
    ['a narrow lane', lane(5, 0.12, -2.2), { outset: 0.2, lines: 0.04, line: 0.02, surround: 0.02 }],
    ['a lane with a thick surround', lane(3, 0.3, 2.9), { outset: 0.25, lines: 0.05, line: 0.04, surround: 0.07 }],
    // The head leans: under a line so broad a HIND corner of its surround lies nearest a side, and the round of
    // the far end's corner meets that one first.
    ['a slim lane under a line so broad that a hind corner of the head meets the far end first', lane(6, 0.059, 1.3), { outset: 0.36, lines: 0.06, line: 1.2, surround: 0 }],
  ];

  for (const [name, card, w] of lanes) {
    it(`${name}: one pale stretch laid after one dark that holds it by the surround on every side, the fixture's slash, leaning as it leans`, () => {
      for (const p of [0, 0.37, 1]) {
        const { said, pieces } = asked(card, p, w);
        expect(said).toBe(true);
        const dark = pieces.filter((x) => x.on === 'dark');
        const pale = pieces.filter((x) => x.on === 'pale');
        expect(dark.length).toBe(1);
        expect(pale.length).toBe(1);
        expect(pieces.indexOf(dark[0]!)).toBeLessThan(pieces.indexOf(pale[0]!));
        expect(pieces.indexOf(pale[0]!), 'the head is laid last').toBe(pieces.length - 1);
        expect(pale[0]!.shape).toBe('box');
        expect(dark[0]!.shape).toBe('box');
        expect([dark[0]!.x, dark[0]!.y]).toEqual([pale[0]!.x, pale[0]!.y]);
        expect(pale[0]!.sx).toBeCloseTo(HEAD_LONG, CLOSE);
        expect(pale[0]!.sy).toBeCloseTo(w.line, CLOSE);
        expect(dark[0]!.sx).toBeCloseTo(HEAD_LONG + w.surround * 2, CLOSE);
        expect(dark[0]!.sy).toBeCloseTo(w.line + w.surround * 2, CLOSE);
        const way = Math.atan2(card.y2 - card.y, card.x2 - card.x);
        expect(Math.cos(pale[0]!.rot - way - LEAN)).toBeCloseTo(1, CLOSE);
        expect(dark[0]!.rot).toBe(pale[0]!.rot);
        expect(pieces.filter((x) => x.on === 'core').length).toBe(pieces.length - 2);
      }
    });

    it(`${name}: at the lock the head stands at the fixture's first place, at release where a corner of its surround touches the far end's pale edge line`, () => {
      const len = Math.hypot(card.x2 - card.x, card.y2 - card.y);
      const [a0, b0] = inLane(card, ...headOf(asked(card, 0, w).pieces));
      // The card's first end is its flat end, `r` behind its first place.
      expect(a0).toBeCloseTo(-card.r + FISSURE.startL + MID[0], CLOSE);
      expect(b0).toBeCloseTo(MID[1], CLOSE);
      const [a1, b1] = inLane(card, ...headOf(asked(card, 1, w).pieces));
      expect(b1).toBeCloseTo(MID[1], CLOSE);
      expect(a1).toBeGreaterThan(a0);
      const past = corners(a1, w).map((c) => pastFarEnd(card, len, w, c));
      expect(Math.max(...past), 'the farthest corner touches the line').toBeCloseTo(0, CLOSE);
      for (const v of past) expect(v, 'no corner past it').toBeLessThan(1e-9);
    });

    it(`${name}: the head stands at the tell's share alone, a share under none as none and over one as one, and stepped at the data's step`, () => {
      const at = (p: number, stepped = false): number => inLane(card, ...headOf(asked(card, p, w, stepped).pieces))[0];
      const from = at(0);
      const to = at(1);
      for (const p of [0.1, 0.25, 0.5, 0.77, 0.999]) {
        expect(at(p), `share ${p}`).toBeCloseTo(from + (to - from) * p, CLOSE);
        expect(at(p, true), `share ${p}, stepped`).toBeCloseTo(from + (to - from) * chevronStep(p), CLOSE);
      }
      expect(at(0, true)).toBeCloseTo(from + (to - from) * chevronStep(0), CLOSE);
      expect(at(1, true)).toBeCloseTo(from + (to - from) * chevronStep(1), CLOSE);
      expect(chevronStep(0.77)).not.toBe(0.77);
      for (const under of [-0.5, -1e-9, Number.NEGATIVE_INFINITY, Number.NaN]) expect(at(under), `share ${under}`).toBe(from);
      for (const over of [1.5, 1 + 1e-9, Number.POSITIVE_INFINITY]) expect(at(over), `share ${over}`).toBe(to);
      // The crack reads no share: the same at every one.
      const crack = (p: number): Piece[] => asked(card, p, w).pieces.filter((x) => x.on === 'core');
      expect(crack(0.37)).toEqual(crack(0));
      expect(crack(1)).toEqual(crack(0));
    });
  }
});

describe('MARKS 220: the Fissure\'s crack (fissure.ts, laneFissure)', () => {
  const FIRST = FISSURE.crack[0]!;
  const LAST = FISSURE.crack[FISSURE.crack.length - 1]!;
  const MOST = Math.max(...FISSURE.crack.map(([, y]) => Math.abs(y)));
  const lanes: [string, Lane, Widths][] = [
    ['the test\'s own lane', lane(), W],
    ['a lane so narrow that the edge lines bound the crack across', lane(5, 0.12, -2.2), { outset: 0.2, lines: 0.04, line: 0.02, surround: 0.02 }],
    ['a short broad lane', lane(1.2, 0.9, 1.9), W],
    ['a lane whose lines are broader than the fixture\'s distances from the ends', lane(4, 0.6, 0.2), { outset: 0.4, lines: 0.3, line: 0.05, surround: 0.02 }],
  ];

  for (const [name, card, w] of lanes) {
    it(`${name}: a stretch between every two places of the fixture, its ends kept from the painted ends, across by the same ratio as along or as far as the lines leave`, () => {
      const core = asked(card, 0.5, w).pieces.filter((x) => x.on === 'core');
      const boxes = core.filter((x) => x.shape === 'box');
      expect(boxes.length).toBe(FISSURE.crack.length - 1);
      const len = Math.hypot(card.x2 - card.x, card.y2 - card.y);
      const back = -(card.r + w.outset);
      const long = len + (card.r + w.outset) * 2;
      const clear = w.lines + w.line / 2;
      const from = Math.max(FISSURE.endsL[0], clear);
      const to = Math.max(FISSURE.endsL[1], clear);
      const ratio = (long - from - to) / (LAST[0] - FIRST[0]);
      const across = Math.min(ratio, Math.max(0, card.r + w.outset - w.lines - w.line / 2) / MOST);
      expect(ratio).toBeGreaterThan(0);
      boxes.forEach((box, i) => {
        const half = box.sx / 2;
        const a = inLane(card, box.x - Math.cos(box.rot) * half, box.y - Math.sin(box.rot) * half);
        const b = inLane(card, box.x + Math.cos(box.rot) * half, box.y + Math.sin(box.rot) * half);
        const [ax, ay] = FISSURE.crack[i]!;
        const [bx, by] = FISSURE.crack[i + 1]!;
        expect(a[0], `stretch ${i}: its first end along`).toBeCloseTo(back + from + (ax - FIRST[0]) * ratio, CLOSE);
        expect(a[1], `stretch ${i}: its first end across`).toBeCloseTo(ay * across, CLOSE);
        expect(b[0], `stretch ${i}: its far end along`).toBeCloseTo(back + from + (bx - FIRST[0]) * ratio, CLOSE);
        expect(b[1], `stretch ${i}: its far end across`).toBeCloseTo(by * across, CLOSE);
        expect(box.sy, `stretch ${i}: its breadth`).toBe(w.line);
      });
      // The two ends: the fixture's distances from the painted ends, and no place nearer a side than the lines and half the line.
      const last = boxes[boxes.length - 1]!;
      const end = inLane(card, last.x + (Math.cos(last.rot) * last.sx) / 2, last.y + (Math.sin(last.rot) * last.sx) / 2);
      expect(back + long - end[0]).toBeCloseTo(to, CLOSE);
      for (const [, y] of FISSURE.crack) expect(Math.abs(y * across)).toBeLessThanOrEqual(card.r + w.outset - w.lines - w.line / 2 + 1e-9);
    });

    it(`${name}: at each bend one triangle, laid after the stretch that ends there, on the bend's outer side, its tip toward the bend`, () => {
      const core = asked(card, 0.5, w).pieces.filter((x) => x.on === 'core');
      const boxes = core.filter((x) => x.shape === 'box');
      const tris = core.filter((x) => x.shape === 'tri');
      expect(core.length).toBe(boxes.length + tris.length);
      expect(tris.length, 'every bend of the fixture turns').toBe(boxes.length - 1);
      for (let i = 0; i + 1 < boxes.length; i++) {
        const tri = core[core.indexOf(boxes[i]!) + 1]!;
        expect(tri.shape, `bend ${i}`).toBe('tri');
        const here = boxes[i]!;
        const next = boxes[i + 1]!;
        const w0: [number, number] = [Math.cos(here.rot), Math.sin(here.rot)];
        const w1: [number, number] = [Math.cos(next.rot), Math.sin(next.rot)];
        const bend: [number, number] = [here.x + (w0[0] * here.sx) / 2, here.y + (w0[1] * here.sx) / 2];
        const turns = w0[0] * w1[1] - w0[1] * w1[0];
        expect(Math.abs(turns), `bend ${i} turns`).toBeGreaterThan(1e-6);
        // The outer side: against the turn, along the line that halves the bend.
        const out: [number, number] = [-Math.sign(turns) * -(w0[1] + w1[1]), -Math.sign(turns) * (w0[0] + w1[0])];
        const off: [number, number] = [tri.x - bend[0], tri.y - bend[1]];
        const far = Math.hypot(...off);
        expect(far, `bend ${i}: the triangle stands off the bend`).toBeGreaterThan(0);
        expect(far, `bend ${i}: within half a line of it`).toBeLessThanOrEqual(w.line / 2 + 1e-9);
        expect((off[0] * out[0] + off[1] * out[1]) / (far * Math.hypot(...out)), `bend ${i}: on the outer side`).toBeCloseTo(1, CLOSE);
        // Its tip points back at the bend.
        expect(Math.cos(tri.rot) * -off[0] + Math.sin(tri.rot) * -off[1], `bend ${i}: its tip toward the bend`).toBeCloseTo(far, CLOSE);
        // Its two other corners are the two stretches' outer corners: half a line from the bend, square to each.
        const c0: [number, number] = [bend[0] + (-Math.sign(turns) * -w0[1] * w.line) / 2, bend[1] + (-Math.sign(turns) * w0[0] * w.line) / 2];
        const c1: [number, number] = [bend[0] + (-Math.sign(turns) * -w1[1] * w.line) / 2, bend[1] + (-Math.sign(turns) * w1[0] * w.line) / 2];
        expect(tri.sy, `bend ${i}: its base is the two corners' distance`).toBeCloseTo(Math.hypot(c1[0] - c0[0], c1[1] - c0[1]), CLOSE);
        expect(tri.sx, `bend ${i}: its height is from between them to the bend`).toBeCloseTo(Math.hypot((c0[0] + c1[0]) / 2 - bend[0], (c0[1] + c1[1]) / 2 - bend[1]), CLOSE);
      }
    });
  }

  it('a lane with no room across for the crack: every stretch on the middle line, no triangle broader than a hair, and the head as ever', () => {
    // The paint inside the two edge lines is no broader than the crack's own line.
    const w: Widths = { outset: 0.1, lines: 0.1, line: 0.62, surround: 0 };
    const card = lane(6, 0.3, 0.4);
    expect(card.r + w.outset - w.lines - w.line / 2).toBeLessThanOrEqual(0);
    const { said, pieces } = asked(card, 0.5, w);
    expect(said).toBe(true);
    const core = pieces.filter((x) => x.on === 'core');
    const boxes = core.filter((x) => x.shape === 'box');
    expect(boxes.length).toBe(FISSURE.crack.length - 1);
    for (const box of boxes) expect(inLane(card, box.x, box.y)[1]).toBeCloseTo(0, CLOSE);
    // SEEN HERE AND SAID IN THE RECORD (MARKS 220), not a law: on a lane that lies askew the places are in
    // one line but for the rounding of a sum, and each bend then wears a triangle of no breadth: a piece that
    // shows nothing. What is asked is that none is broader than a hair.
    for (const tri of core.filter((x) => x.shape !== 'box')) {
      expect(tri.shape).toBe('tri');
      expect(Math.abs(tri.sy)).toBeLessThan(1e-9);
      expect(Math.abs(inLane(card, tri.x, tri.y)[1]), 'inside the stretch\'s own breadth').toBeLessThan(w.line / 2);
    }
    expect(pieces.filter((x) => x.on === 'pale').length).toBe(1);
  });
});
