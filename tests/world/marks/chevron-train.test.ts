// THE CHEVRONS' TRAIN ON A CROSSING (the lead's ruling of Dec 5, 2026, 12:43 PM MT on the chevrons' four
// sheets, my question 1: "YES: the train on a crossing (l.115 moving chevrons cover the crossing; FX6-4 shows
// one, two, three), red first, the second Stampede sheet"). The plan's lines:
//   game-plan/ENEMIES-behaviours.md l.115 (the Crow Sweep): "Stampede lane for ev_stampede_warn_s ...; moving
//     chevrons cover the crossing";
//   l.131 (an elite's Cut-in): "two chevrons slide down the line and stop at the far rim": the Cut-in keeps two;
//   l.48: "Chevrons point along the attack path and reach the far rim at release".
// The approved FX6-4 at its three moments shows one chevron by the attacker, two, then three toward the far
// rim: more come in at the attacker's end as the tell runs.
//
// THE LAW ASKED: a lane whose item carries the train's word (numbers.ts, CHEVRON.train: MINE UNTIL RULED, as
// CHEVRON.word is; no builder writes it) wears the lead two as the lane of CHEVRON.word does, at the same
// places at every share of the tell, and behind them the same two again at every step (CHEVRON.stepOf of the
// painted breadth) for as long as the two stand whole inside the two edge lines at the attacker's end. So at
// the tell's first frame there are the lead two alone, and at release the train covers the lane from the far
// rim back to within a step of the attacker's end.
//
// Written BEFORE the painter (red first). The items carry the word by hand. No picture is read.
// THE RED (Dec 5, 2026, 2:33 PM MT, on the painter of 91b35be2): 7 failed, 18 passed of 25. The 18 green: the
// first word's two, the strike, the lane too small and the mark that is no lane are today's painter's own; the
// two tests of each lane that read the train's places and its lines found none asked and none laid (no word,
// no step). On the child: 25 passed. Not edited after the red but for this note.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { paintNumbers, widths } from '../../../src/world/marks/index';
import { CHEVRON } from '../../../src/world/marks/numbers';
import { item, outline, reader, type Part } from './raster';
import { EPS, LANES, POINT_L, at, frontOf, inside, laid, pointsOf, rowOf, same, type Rect } from './chevron-read';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const SHARES = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1];
/** A step is a share of the painted breadth: more than nothing, and no more than so many breadths (the test's own bounds of a named number). */
const STEP_LEAST = 0.25;
const STEP_MOST = 2;
/** A lane far longer than any window: the train is held to its named most all the same (the test's own length, in L). */
const ENDLESS: Rect = { x: 0, y: 0, half: 5000, w: 0.7, way: 0.3 };
/** The pictures of a coarse screen: a point a quarter of a line (chevrons.test.ts: the lines are then broader than the outset). */
const COARSE_L = 1 / 4;

const n = paintNumbers();
const w = widths(n, POINT_L, true, 0);
const o = n.outsetL;
const h = w.pale / 2;
const CLEAR = w.dark + w.pale + w.surround + h;
// RESTATED with the second child (the two looks behind one lever, chevron-look.test.ts; Dec 5, 2026, 2:36 PM
// MT): this file's law is the OPEN look's, so its items ask the open look by its name, whatever the lever
// (CHEVRON.filled) says. Before, they carried the plain words, which wear the open look while the lever
// stands at open: the same paint, part for part (held in chevron-look.test.ts).
const TRAIN = `${CHEVRON.train}.${CHEVRON.asOpen}`;
const TWO = `${CHEVRON.word}.${CHEVRON.asOpen}`;
const STEP_OF: number = CHEVRON.stepOf;
const MOST: number = CHEVRON.trainMost;

// The first child's law (chevrons.test.ts), by the painter's named numbers.
const armOf = (r: Rect): number => Math.min(CHEVRON.armL, r.w + o - Math.max(CHEVRON.clearL, CLEAR));
const longOf = (r: Rect): number => armOf(r) * (CHEVRON.back + CHEVRON.tip);
function backOf(r: Rect, s: number): number {
  const g = o - CLEAR;
  return s <= r.w ? -r.half - g : -r.half - Math.sqrt(Math.max(0, g * g - (s - r.w) * (s - r.w)));
}
const fromOf = (r: Rect): number => backOf(r, armOf(r)) + longOf(r) + CHEVRON.gapL * (CHEVRON.count - 1);
const pointAt = (r: Rect, t: number): number => fromOf(r) + (r.half + o - CLEAR - fromOf(r)) * t;
/** The step from one two to the next, in L: the named share of the painted breadth. */
const stepOf = (r: Rect): number => STEP_OF * (r.w + o) * 2;
/** How many twos stand behind the lead two at a share of the tell: each whole inside the lines at the attacker's end. */
const behindAt = (r: Rect, t: number): number => Math.floor((pointAt(r, t) - fromOf(r)) / stepOf(r) + EPS);
/** Where every chevron's point is asked, the farthest first. */
function asked(r: Rect, t: number): number[] {
  const out: number[] = [];
  for (let k = 0; k <= behindAt(r, t); k++) for (let j = 0; j < CHEVRON.count; j++) out.push(pointAt(r, t) - stepOf(r) * k - CHEVRON.gapL * j);
  return out;
}
const pale = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.palette.bright);

describe('the chevrons\' train on a crossing: the lead two, and the two again at every step behind them', () => {
  it('the train has a word of its own and a named step, a share of the painted breadth; and a named most', () => {
    expect(typeof CHEVRON.train).toBe('string');
    expect(CHEVRON.train).not.toBe(CHEVRON.word);
    expect(CHEVRON.train.length).toBeGreaterThan(0);
    expect(STEP_OF).toBeGreaterThanOrEqual(STEP_LEAST);
    expect(STEP_OF).toBeLessThanOrEqual(STEP_MOST);
    expect(Number.isInteger(MOST) && MOST >= 2).toBe(true);
  });

  for (const [name, r] of Object.entries(LANES)) {
    it(`${name}: the lead two are the lane's own two, part for part, at every share of the tell; and the tell wears no advancing fill`, () => {
      for (const t of SHARES) {
        const train = frontOf(r, t, TRAIN);
        const two = frontOf(r, t, TWO);
        expect(two.length).toBeGreaterThan(0);
        for (const p of two) expect(train.some((q) => same(p, q)), `${name} t ${t}: a ${p.shape} of the lead two`).toBe(true);
        expect(train.filter((p) => p.colour === n.palette.core)).toEqual([]);
        for (const p of train) {
          expect([n.edge, n.palette.bright]).toContain(p.colour);
          expect(p.alpha).toBe(1);
        }
        // The surround is laid whole before the first pale part (GAME-PLAN-settings.md l.137).
        const firstPale = train.findIndex((p) => p.colour === n.palette.bright);
        expect(firstPale).toBeGreaterThan(0);
        expect(train.slice(firstPale).every((p) => p.colour === n.palette.bright)).toBe(true);
      }
    });

    it(`${name}: behind the lead two the two stand again at every step, as many as stand whole inside the lines at the attacker's end, and no other`, () => {
      const s = armOf(r);
      const long = longOf(r);
      for (const t of SHARES) {
        const parts = pale(frontOf(r, t, TRAIN));
        const got = pointsOf(r, parts, n.palette.bright);
        const want = asked(r, t);
        expect(got.length, `${name} t ${t}`).toBe(want.length);
        got.forEach((a, k) => expect(a, `${name} t ${t} chevron ${k}`).toBeCloseTo(want[k]!, 5));
        const read = reader(parts);
        for (const point of want) {
          for (const [a, b] of [[point, 0], [point - long, s], [point - long, -s], [point - long / 2, s / 2], [point - long / 2, -s / 2]] as const) {
            expect(read(...at(r, a, b)), `${name} t ${t} at ${a.toFixed(3)}, ${b.toFixed(3)}`).toBeGreaterThan(0);
          }
          // An open chevron, no arrowhead: nothing pale ahead of the point nor between the arms behind it.
          expect(read(...at(r, point + h + POINT_L, 0))).toBe(0);
          expect(read(...at(r, point - long, 0))).toBe(0);
        }
      }
    });

    it(`${name}: every part of the train lies inside the two edge lines at every share of the tell`, () => {
      const edges = o - w.dark - w.pale;
      for (const t of SHARES) {
        for (const p of frontOf(r, t, TRAIN)) {
          for (const q of outline(p, 64)) expect(inside(r, edges, q.x, q.y), `${name} t ${t} a ${p.shape}`).toBeGreaterThan(-EPS);
        }
      }
    });

    it(`${name}: the lane of the first word keeps its two (the Cut-in's "two chevrons"), at every share of the tell`, () => {
      for (const t of SHARES) expect(pointsOf(r, frontOf(r, t, TWO), n.palette.bright).length).toBe(CHEVRON.count);
    });

    it(`${name}: the strike is the whole footprint filled, the same with the train's word and without it`, () => {
      const a = laid(rowOf(r, { form: 'live', t: 1, mark: TRAIN } as Partial<WorldItem>));
      const b = laid(rowOf(r, { form: 'live', t: 1, mark: 'lane' } as Partial<WorldItem>));
      expect(a.length).toBe(b.length);
      expect(a.every((p, i) => same(p, b[i]!))).toBe(true);
    });
  }

  it('THE TRAIN GROWS AND COVERS THE CROSSING: the lead two alone at the tell\'s first frame; never fewer as the tell runs; at release from the far rim back to within a step of the attacker\'s end', () => {
    const r = LANES.crossing!;
    expect(pointsOf(r, frontOf(r, 0, TRAIN), n.palette.bright).length).toBe(CHEVRON.count);
    let before = 0;
    for (let i = 0; i <= 200; i++) {
      const t = i / 200;
      const got = pointsOf(r, frontOf(r, t, TRAIN), n.palette.bright);
      expect(got.length).toBeGreaterThanOrEqual(before);
      expect(got.length).toBe(asked(r, t).length);
      // Each two of the train travels with the lead two: a whole step behind the two before it.
      for (let k = CHEVRON.count; k < got.length; k++) expect(got[k - CHEVRON.count]! - got[k]!).toBeCloseTo(stepOf(r), 5);
      before = got.length;
    }
    const last = pointsOf(r, frontOf(r, 1, TRAIN), n.palette.bright);
    // A crossing as long as a wide window holds more than the lead two and their first followers.
    expect(last.length).toBeGreaterThan(CHEVRON.count * 2);
    // The lead point touches the far rim's lines; the last two stand within a step of where the lead two began.
    expect(last[0]!).toBeCloseTo(r.half + o - CLEAR, 5);
    expect(last[last.length - CHEVRON.count]! - fromOf(r)).toBeLessThan(stepOf(r));
  });

  it('a lane that cannot hold the two whole inside its edge lines wears way B\'s band with the train\'s word too', () => {
    for (const r of Object.values(LANES)) {
      for (const t of [0, 0.25, 0.5, 1]) {
        const a = laid(rowOf(r, { t, mark: TRAIN } as Partial<WorldItem>), COARSE_L);
        const b = laid(rowOf(r, { t, mark: 'lane' } as Partial<WorldItem>), COARSE_L);
        expect(a.length).toBeGreaterThan(0);
        expect(a.length).toBe(b.length);
        expect(a.every((p, i) => same(p, b[i]!))).toBe(true);
      }
    }
  });

  it('the train is held to its named most on a lane without end, and is never thrown for', () => {
    const got = pointsOf(ENDLESS, frontOf(ENDLESS, 1, TRAIN), n.palette.bright);
    expect(got.length).toBe(MOST * CHEVRON.count);
    // The lead two are of them: what is left out is the far back of the train.
    expect(got[0]!).toBeCloseTo(ENDLESS.half + o - CLEAR, 4);
    for (const bad of [NaN, Infinity, -1]) expect(() => laid(rowOf(LANES.crossing!, { t: bad, mark: TRAIN } as Partial<WorldItem>))).not.toThrow();
    for (const bad of [NaN, -1]) {
      expect(() => laid(rowOf(LANES.crossing!, { size: bad, mark: TRAIN } as Partial<WorldItem>))).not.toThrow();
      expect(() => laid(rowOf(LANES.crossing!, { size2: bad, mark: TRAIN } as Partial<WorldItem>))).not.toThrow();
    }
  });

  it('the train\'s word on a mark that is no lane changes nothing', () => {
    const ring = (mark: string | undefined): Part[] => laid({ ...item('hazard', { look: 'circle.Heavy', form: 'tell', x: 1, y: 2, size: 1.4, t: 0.5 }), mark } as WorldItem);
    const a = ring(TRAIN);
    const b = ring(undefined);
    expect(a.length).toBe(b.length);
    expect(a.every((p, i) => same(p, b[i]!))).toBe(true);
  });
});
