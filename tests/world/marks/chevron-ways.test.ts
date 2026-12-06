// THE CROSSING'S TRAIN IN THREE WAYS, FOR THE THIRD SHEET (the second sheet's fault U2; the lead's ruling of
// Dec 5, 2026, 3:13 PM MT: "17 pale arrows across the whole window is the brightest thing on the field and
// the approved shows one, two, three and no more. THE THIRD SHEET lays on the crossing, in the sharp shape
// ...: (a) the whole train as built, (b) the train in groups of three with a gap as long as a group, (c) the
// lead three alone, which grow one, two, three at the entry and travel to the far rim ... My lean is (b) or
// (c); no pick until seen").
//
// THE LAW ASKED (numbers.ts, CHEVRON; the sharp chevron's own law is chevron-sharp.test.ts's):
//   The ways are asked BY NAME, of the filled train alone, for the sheet that sets them side by side: the
//   train's word, a point, the filled look's name, and then nothing (a), or a point and `asThrees` (b), or a
//   point and `asLead` (c). The plain words are not touched: the lever stands, and no way is the game's
//   before the sheet is ruled.
//   (a) THE WHOLE TRAIN, as built: a chevron at every step behind the lead one.
//   (b) IN THREES: `groupOf` chevrons a step apart, then a gap as long as the group (from the group's lead
//       point to the hindmost one's arm ends), then the next group. So a group's lead point stands twice a
//       group's length behind the lead point of the group before it.
//   (c) THE LEAD THREE ALONE: the first `groupOf` of the train and no more.
//   In every way the lead point runs as the train's, and a chevron stands only where it is whole inside the
//   two edge lines at the attacker's end: so (b) and (c) grow one, two, three there as (a) does, each chevron
//   the train's own, part for part.
//
// Written BEFORE the painter (red first). The items carry the words by hand. No picture is read.
// THE RED (Dec 5, 2026, 3:29 PM MT, on the painter of ea82c378): 11 failed, 4 passed of 15. The 4 green: the
// whole train as built on the four lanes (today's painter's own).
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { paintNumbers, widths } from '../../../src/world/marks/index';
import { CHEVRON } from '../../../src/world/marks/numbers';
import type { Part } from './raster';
import { EPS, LANES, POINT_L, endsOnLine, frontOf, laid, rowOf, same, type Rect } from './chevron-read';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const SHARES = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1];
/** "Groups of three": the test's own bounds of the named count. */
const GROUP_LEAST = 2;
const GROUP_MOST = 5;
const BESIDE = POINT_L / 16;

type Named = { groupOf?: number; asThrees?: string; asLead?: string };
const C = CHEVRON as typeof CHEVRON & Named;
const n = paintNumbers();
const w = widths(n, POINT_L, true, 0);
const o = n.outsetL;
const g = o - w.dark - w.pale;
const s = w.surround;
const GROUP = C.groupOf ?? NaN;
const WHOLE = `${CHEVRON.train}.${CHEVRON.asFilled}`;
const THREES = `${WHOLE}.${C.asThrees ?? 'no name of the threes'}`;
const LEAD = `${WHOLE}.${C.asLead ?? 'no name of the lead three'}`;
const LEAN = Math.atan2(1, CHEVRON.back + CHEVRON.tip);
const SIN = Math.sin(LEAN);
const TAN = Math.tan(LEAN);

/** The sharp chevron's law on a lane (chevron-sharp.test.ts, lawOf), and a group's length. */
function lawOf(r: Rect): { far: number; back: number; step: number; group: number } {
  const painted = r.w + o;
  const A = Math.min(CHEVRON.fillBroadOf * painted, r.w + g - s);
  const T = (CHEVRON.fillLineOf * A * 2) / SIN;
  const nose = s / SIN;
  const farAt = (b: number): number => r.half + (b <= r.w ? g : Math.sqrt(Math.max(0, g * g - (b - r.w) * (b - r.w))));
  const Ad = A + s;
  const step = CHEVRON.stepOf * painted * 2;
  return { far: Math.min(farAt(0), farAt(Ad) + Ad / TAN) - nose, back: -farAt(Ad) + Ad / TAN + T + nose, step, group: (GROUP - 1) * step + A / TAN + T };
}
/** Where the points of a way are asked at a share of the tell, the farthest first. */
function asked(r: Rect, t: number, way: 'whole' | 'threes' | 'lead'): number[] {
  const { far, back, step, group } = lawOf(r);
  const lead = back + (far - back) * t;
  const out: number[] = [];
  for (let m = 0; m < 200; m++) {
    for (let k = 0; k < (way === 'whole' ? 1 : GROUP); k++) {
      const off = way === 'whole' ? m * step : m * group * 2 + k * step;
      if (lead - off >= back - EPS) out.push(lead - off);
    }
    if (way === 'lead') break;
  }
  return out;
}
const bright = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.palette.bright);
const tipsOf = (r: Rect, word: string, t: number): number[] => endsOnLine(r, bright(frontOf(r, t, word)), o, POINT_L / 4, BESIDE);

describe('the crossing\'s filled train in three ways, by name', () => {
  it('the ways are named: a count to a group, and a name each for the threes and for the lead three alone', () => {
    expect(Number.isInteger(GROUP)).toBe(true);
    expect(GROUP).toBeGreaterThanOrEqual(GROUP_LEAST);
    expect(GROUP).toBeLessThanOrEqual(GROUP_MOST);
    expect(new Set([CHEVRON.asOpen, CHEVRON.asFilled, C.asThrees, C.asLead, undefined]).size).toBe(5);
  });

  for (const [name, r] of Object.entries(LANES)) {
    for (const [way, word] of [['whole', WHOLE], ['threes', THREES], ['lead', LEAD]] as const) {
      it(`${name}, ${way}: the points stand where the law asks at every share of the tell, and every chevron is the whole train's own, part for part`, () => {
        for (const t of SHARES) {
          const got = tipsOf(r, word, t);
          const want = asked(r, t, way);
          // The lead one stands at every share of the tell, in every way.
          expect(want.length, `${name} t ${t}`).toBeGreaterThan(0);
          expect(got.length, `${name} t ${t}`).toBe(want.length);
          got.forEach((a, k) => expect(Math.abs(a - want[k]!), `${name} t ${t} chevron ${k}`).toBeLessThan(POINT_L / 2));
          if (way === 'threes') continue;
          // The lead three's parts are among the whole train's (the threes' later groups stand off the train's steps).
          const whole = frontOf(r, t, WHOLE);
          for (const p of frontOf(r, t, word)) expect(whole.some((q) => same(p, q)), `${name} t ${t}`).toBe(true);
        }
      });
    }
  }

  it('on the crossing: (c) grows one, two, three and no more, and its lead runs to the far rim; (b) is threes with a gap as long as a three; both are fewer than the whole train at release', () => {
    const r = LANES.crossing!;
    const { far, step, group } = lawOf(r);
    let many = 0;
    for (let i = 0; i <= 40; i++) {
      const count = tipsOf(r, LEAD, i / 40).length;
      expect(count).toBeGreaterThanOrEqual(many);
      expect(count - many).toBeLessThanOrEqual(1);
      many = count;
    }
    expect(tipsOf(r, LEAD, 0).length).toBe(1);
    expect(many).toBe(GROUP);
    expect(Math.abs(tipsOf(r, LEAD, 1)[0]! - far)).toBeLessThan(POINT_L / 2);
    const threes = tipsOf(r, THREES, 1);
    const whole = tipsOf(r, WHOLE, 1);
    expect(threes.length).toBeGreaterThan(GROUP);
    expect(threes.length).toBeLessThan(whole.length);
    expect(Math.abs(threes[0]! - whole[0]!)).toBeLessThan(POINT_L / 2);
    for (let k = 1; k < threes.length; k++) {
      const apart = threes[k - 1]! - threes[k]!;
      // Within a group a step; from a group's hindmost point to the next group's lead point, a group's length and its own length less the steps it holds.
      expect(Math.abs(apart - (k % GROUP === 0 ? group * 2 - (GROUP - 1) * step : step)), `chevron ${k}`).toBeLessThan(POINT_L / 2);
    }
  });

  it('the strike is the whole footprint filled; the ways are asked of the filled train alone: of a lane\'s two, of the open look and of the plain word they are no words of way A', () => {
    const r = LANES.cutIn!;
    const live = laid(rowOf(r, { form: 'live', t: 1, mark: 'lane' } as Partial<WorldItem>));
    const band = laid(rowOf(r, { t: 0.5, mark: 'lane' } as Partial<WorldItem>));
    for (const word of [THREES, LEAD]) {
      const a = laid(rowOf(r, { form: 'live', t: 1, mark: word } as Partial<WorldItem>));
      expect(a.length).toBe(live.length);
      expect(a.every((p, i) => same(p, live[i]!))).toBe(true);
      // A word of way A wears no band in its tell.
      const tell = laid(rowOf(r, { t: 0.5, mark: word } as Partial<WorldItem>));
      expect(tell.length === band.length && tell.every((p, i) => same(p, band[i]!))).toBe(false);
    }
    const tail = [`.${C.asThrees}`, `.${C.asLead}`];
    for (const word of tail.flatMap((x) => [CHEVRON.train + x, `${CHEVRON.train}.${CHEVRON.asOpen}${x}`, `${CHEVRON.word}.${CHEVRON.asFilled}${x}`, CHEVRON.word + x, `${WHOLE}${x}${x}`])) {
      const a = laid(rowOf(r, { t: 0.5, mark: word } as Partial<WorldItem>));
      expect(a.length, word).toBe(band.length);
      expect(a.every((p, i) => same(p, band[i]!)), word).toBe(true);
    }
  });
});
