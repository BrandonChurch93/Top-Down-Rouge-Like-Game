// A SHORT LANE'S FILLED TWO STAND NEAR ONE ANOTHER (the second sheet's fault D2: "the filled two hardly
// travel. Two a step apart nearly fill this short lane ... on a short lane the filled two alone are a weak
// clock"; the lead's ruling of Dec 5, 2026, 3:13 PM MT, his point (2): "D2: your pick: on a lane too short
// for the step the two stand as near as their surrounds let; say on the sheet from which lane length the
// full step holds, and show the Cut-in at tell 0, 50 and 100 so that the travel is seen").
//
// THE LAW ASKED (numbers.ts, CHEVRON; the sharp chevron's own law is chevron-sharp.test.ts's):
//   A lane's filled two stand the train's step apart where the lead one then still TRAVELS at least `runOf`
//   steps from the tell's first frame to release. On a lane too short for that they stand AS NEAR AS THEIR
//   SURROUNDS LET: the second's surround's front lies on the back of the first's, so from point to point
//   they are an arm's breadth along the lane and the surround twice over the lean's sine apart; between the
//   two pale chevrons there is the dark of the two surrounds and nothing else, and no gap. Both are whole
//   inside the two edge lines at the tell's first frame, and the lead's point runs evenly to the far rim, as
//   before. A train is not touched: its chevrons stand a step apart on every lane.
//
// Written BEFORE the painter (red first). The items carry the words by hand. No picture is read.
// THE RED (Dec 5, 2026, 3:27 PM MT, on the painter of 22cfbee7, the sharp chevron): 7 failed, 4 passed of 11.
// The 4 green: a train's chevrons a step apart on the four lanes (today's painter's own).
import { describe, expect, it, vi } from 'vitest';
import { paintNumbers, widths } from '../../../src/world/marks/index';
import { CHEVRON } from '../../../src/world/marks/numbers';
import { reader, type Part } from './raster';
import { LANES, POINT_L, at, endsOnLine, frontOf, type Rect } from './chevron-read';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const SHARES = [0, 0.25, 0.5, 0.75, 1];
/** The lead travels at least so many steps where the two stand a step apart: the test's own bounds of the named number. */
const RUN_LEAST = 0.5;
const RUN_MOST = 2;
const BESIDE = POINT_L / 16;

type Named = { runOf?: number };
const C = CHEVRON as typeof CHEVRON & Named;
const n = paintNumbers();
const w = widths(n, POINT_L, true, 0);
const o = n.outsetL;
const g = o - w.dark - w.pale;
const s = w.surround;
const FILLED = `.${CHEVRON.asFilled}`;
const RUN_OF = C.runOf ?? NaN;
const LEAN = Math.atan2(1, CHEVRON.back + CHEVRON.tip);
const SIN = Math.sin(LEAN);
const TAN = Math.tan(LEAN);

/** The sharp chevron's law on a lane (chevron-sharp.test.ts, lawOf), and what this file asks of a lane's two. */
function lawOf(r: Rect): { T: number; nose: number; far: number; back: number; step: number; near: number; gap: number } {
  const painted = r.w + o;
  const A = Math.min(CHEVRON.fillBroadOf * painted, r.w + g - s);
  const T = (CHEVRON.fillLineOf * A * 2) / SIN;
  const nose = s / SIN;
  const farAt = (b: number): number => r.half + (b <= r.w ? g : Math.sqrt(Math.max(0, g * g - (b - r.w) * (b - r.w))));
  const Ad = A + s;
  const far = Math.min(farAt(0), farAt(Ad) + Ad / TAN) - nose;
  const back = -farAt(Ad) + Ad / TAN + T + nose;
  const step = CHEVRON.stepOf * painted * 2;
  const near = T + nose * 2;
  return { T, nose, far, back, step, near, gap: far - back - step >= RUN_OF * step ? step : near };
}
const bright = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.palette.bright);
const tipsOf = (r: Rect, word: string, t: number): number[] => endsOnLine(r, bright(frontOf(r, t, word)), o, POINT_L / 4, BESIDE);

/** A lane as broad as the Cut-in's of the test, so long: half its length from flat end to flat end. */
const ofLength = (half: number): Rect => ({ ...LANES.cutIn!, half });
/** Half the length from which the full step holds on a lane so broad: where the lead then travels just `runOf` steps. */
function fullFrom(r: Rect): number {
  const law = lawOf(r);
  // The room between the lead's first and last place grows by the lane's length, one for one.
  return r.half + ((RUN_OF + 1) * law.step - (law.far - law.back)) / 2;
}

describe('a short lane\'s filled two stand as near as their surrounds let', () => {
  it('the number is named: how many steps the lead must still travel for the two to stand a step apart', () => {
    expect(RUN_OF).toBeGreaterThanOrEqual(RUN_LEAST);
    expect(RUN_OF).toBeLessThanOrEqual(RUN_MOST);
  });

  for (const [name, r] of Object.entries(LANES)) {
    it(`${name}: the two stand as the law asks at every share of the tell, the lead running evenly from where both are whole to the far rim`, () => {
      const law = lawOf(r);
      for (const t of SHARES) {
        const got = tipsOf(r, CHEVRON.word + FILLED, t);
        expect(got.length, `${name} t ${t}`).toBe(CHEVRON.count);
        expect(Math.abs(got[0]! - got[1]! - law.gap), `${name} t ${t}`).toBeLessThan(POINT_L / 2);
        const from = law.back + law.gap;
        expect(Math.abs(got[0]! - (from + (law.far - from) * t)), `${name} t ${t}`).toBeLessThan(POINT_L / 2);
      }
    });

    it(`${name}: a train's chevrons stand a step apart, short lane or long`, () => {
      const law = lawOf(r);
      const got = tipsOf(r, CHEVRON.train + FILLED, 1);
      for (let k = 1; k < got.length; k++) expect(Math.abs(got[k - 1]! - got[k]! - law.step), `${name} chevron ${k}`).toBeLessThan(POINT_L / 2);
    });
  }

  it('the Cut-in\'s lane is too short for the step: its two stand near, the dark of the two surrounds between them and nothing else, and the lead travels further than it would a step apart', () => {
    const r = LANES.cutIn!;
    const law = lawOf(r);
    expect(law.gap).toBe(law.near);
    expect(law.near).toBeLessThan(law.step);
    for (const t of SHARES) {
      const front = frontOf(r, t, CHEVRON.word + FILLED);
      const [lead] = tipsOf(r, CHEVRON.word + FILLED, t);
      const pale = reader(bright(front));
      const dark = reader(front.filter((p) => p.colour === n.edge));
      // Beside the middle line, from the back of the first's pale arm to the second's pale point: the two
      // surrounds, one behind the other, and no place bare between them.
      const from = lead! - law.T - BESIDE / TAN;
      for (let k = 1; k < 20; k++) {
        const a = from - (law.nose * 2 * k) / 20;
        const [x, y] = at(r, a, BESIDE);
        expect(dark(x, y), `t ${t}, ${k} twentieths behind the first`).toBeGreaterThan(0);
        expect(pale(x, y), `t ${t}, ${k} twentieths behind the first`).toBe(0);
      }
    }
    // The travel, from the first frame to release.
    const travel = tipsOf(r, CHEVRON.word + FILLED, 1)[0]! - tipsOf(r, CHEVRON.word + FILLED, 0)[0]!;
    expect(Math.abs(travel - (law.far - law.back - law.near))).toBeLessThan(POINT_L);
    expect(travel).toBeGreaterThan(law.far - law.back - law.step + law.step / 2);
  });

  it('from which length the full step holds: a lane as broad as the Cut-in\'s a little shorter than the law\'s length wears the two near, a little longer a step apart', () => {
    const half = fullFrom(LANES.cutIn!);
    expect(half).toBeGreaterThan(LANES.cutIn!.half);
    const shorter = ofLength(half - POINT_L);
    const longer = ofLength(half + POINT_L);
    expect(lawOf(shorter).gap).toBe(lawOf(shorter).near);
    expect(lawOf(longer).gap).toBe(lawOf(longer).step);
    for (const [lane, want] of [[shorter, lawOf(shorter).near], [longer, lawOf(longer).step]] as const) {
      const got = tipsOf(lane, CHEVRON.word + FILLED, 0.5);
      expect(got.length).toBe(CHEVRON.count);
      expect(Math.abs(got[0]! - got[1]! - want)).toBeLessThan(POINT_L / 2);
    }
  });
});
