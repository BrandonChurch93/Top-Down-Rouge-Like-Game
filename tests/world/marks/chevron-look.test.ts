// THE CHEVRONS' TWO LOOKS BEHIND ONE LEVER, AND THE FILLED TWO OVER A FAINT SWEPT WASH (the lead's ruling of
// Dec 5, 2026, 12:43 PM MT on the chevrons' four sheets, my question 2):
//   "settings l.136 itself calls the fixtures chevrons a proposal, not yet a judged look, and the only
//    chevrons Brandons eye has passed are the FILLED ones of FX6-2 and FX6-4, more than half the lane broad.
//    So the second sheet lays BOTH beside one another at the game size, on the Charge lane and in the train:
//    the thin open pair as built, and filled pale chevrons in the dark surround at about half the painted
//    breadth (a filled chevron is a pale line grown broad: l.137 holds, all of it inside the two edge
//    lines). My working pick is the FILLED ... Keep both behind the one lever until he has seen it. Also on
//    that sheet ...: the Charge lane with the filled pair OVER a faint swept wash (way Bs fill at a named
//    low strength, no pale head line), as a third column".
//
// THE LAW ASKED (numbers.ts, CHEVRON):
//   THE LEVER, `filled`: what a lane of the plain words (CHEVRON.word, CHEVRON.train) wears. The two looks
//   can be asked by name too, for the sheet that sets them side by side: the word and `.open`, the word and
//   `.filled`, the word and `.filled.swept` (the names are CHEVRON.asOpen, asFilled, asSwept).
//   OPEN: the first child's thin two, part for part.
//   FILLED: "a pale line grown broad": the same two arms that meet at a point, the same lean, round at the
//   point and at the arms' ends, in the dark surround; the chevron is `fillBroadOf` of the painted breadth
//   broad from the outside of one arm's end to the outside of the other's, and its pale line `fillLineOf`
//   of the chevron's breadth. On a lane there are two (l.131), a step apart (CHEVRON.stepOf of the painted
//   breadth, the train's own step); in a train one at every step. The lead point runs evenly with the tell
//   from where they first stand whole inside the two edge lines to the far rim's lines, as PICK 59.
//   SWEPT: under the filled two, way B's fill part for part in its own colour at `sweptOf` of its strength;
//   no pale head line, no dark one, no brightening toward the head.
//
// Written BEFORE the painter (red first). The items carry the words by hand. No picture is read.
// THE RED (Dec 5, 2026, 2:35 PM MT, on the painter of e447c828, the train's child): 27 failed, 5 passed of 32.
// The 5 green: the strike and the words that are none (today's painter's own), and the filled train's points
// on the four lanes, where none was asked and none laid (no numbers). On the child: 31 passed and 1 failed, the
// test's own fault, edited and marked where it stands ("the two looks differ"); then 32 passed.
//
// EDITED Dec 5, 2026, 3:19 PM MT, for the lead's ruling of 3:13 PM MT on the second sheet, his point (3): "THE
// SWEPT WASH: NO, dropped, as you read D4 and D5 (two clocks in one lane); PICK 63 comes out with it". The
// swept wash's own test (way B's fill part for part under the filled two) is TAKEN OUT and one stands in its
// place, written before the painter was changed: no number and no name of the swept wash is left, and the
// word that asked it is no word of way A (the lane wears way B's band, as with every word that is none).
// THE RED (3:19 PM MT, on the painter of fd6cb17a): 6 failed, 26 passed of 32.
//
// EDITED Dec 5, 2026, 3:25 PM MT, for the same ruling's point (4): "sharp and notched as the approved FX6-2 and
// FX6-4 show (a pointed tip, a notched tail, the arms ends cut, the lighter edge inside the fill) ... Round
// fat arms read as a toy". The ROUND filled chevron is no longer built, so the two tests of its shape on
// every lane (its points told by a round part, a part of the surround for a part of the line) are TAKEN OUT:
// 16 tests, red on the sharp painter as they must be. The sharp shape's law stands in a file of its own,
// written before its painter (chevron-sharp.test.ts). The last two tests here read a filled chevron by its
// round parts too and are written anew for the sharp one (marked where they stand); what they ask is what
// they asked: the two looks differ, the lane's filled two are a step apart, they travel evenly and never
// back, the filled train grows and covers the crossing.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { paintNumbers, widths } from '../../../src/world/marks/index';
import { CHEVRON } from '../../../src/world/marks/numbers';
import type { Part } from './raster';
import { LANES, POINT_L, endsOnLine, frontOf, laid, rowOf, same, type Rect } from './chevron-read';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const SHARES = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1];
/** The ruling's "about half the painted breadth": the test's own bounds of the named share. */
const BROAD_LEAST = 0.4;
const BROAD_MOST = 0.6;
/** A filled chevron's line is a broad line and yet leaves the chevron open behind its point: the test's own bounds of the named share. */
const LINE_LEAST = 0.12;
const LINE_MOST = 0.35;
const COARSE_L = 1 / 4;

type Named = { train?: string; stepOf?: number; filled?: boolean; fillBroadOf?: number; fillLineOf?: number; sweptOf?: number; asOpen?: string; asFilled?: string; asSwept?: string };
const C = CHEVRON as typeof CHEVRON & Named;
const n = paintNumbers();
const w = widths(n, POINT_L, true, 0);
const o = n.outsetL;
const TRAIN = C.train ?? 'no word of the train';
const OPEN = `.${C.asOpen ?? 'no name of the open look'}`;
const FILLED = `.${C.asFilled ?? 'no name of the filled look'}`;
/** The word that asked the swept wash until the ruling of 3:13 PM MT: written here, no longer named by the painter. */
const SWEPT = `${FILLED}.swept`;
const BROAD_OF = C.fillBroadOf ?? NaN;
const LINE_OF = C.fillLineOf ?? NaN;
const STEP_OF = C.stepOf ?? NaN;

/** Half the painted breadth, and a train's step (also from one to the other of a lane's filled two). */
const paintedOf = (r: Rect): number => r.w + o;
const stepOf = (r: Rect): number => STEP_OF * paintedOf(r) * 2;
/** The walk that finds a sharp chevron's point goes so far beside the middle line (chevron-read.ts, endsOnLine). */
const BESIDE = POINT_L / 16;
/** The filled chevrons' points along a lane, the farthest first, each to within a quarter of a point of the screen. */
const tipsOf = (r: Rect, front: readonly Part[]): number[] => endsOnLine(r, pale(front), o, POINT_L / 4, BESIDE);
const pale = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.palette.bright);

describe('the chevrons\' two looks behind one lever', () => {
  it('the lever and the looks\' numbers are named: the filled chevron about half the painted breadth, its line a share of it; nothing of the swept wash is left', () => {
    expect(typeof C.filled).toBe('boolean');
    expect(BROAD_OF).toBeGreaterThanOrEqual(BROAD_LEAST);
    expect(BROAD_OF).toBeLessThanOrEqual(BROAD_MOST);
    expect(LINE_OF).toBeGreaterThanOrEqual(LINE_LEAST);
    expect(LINE_OF).toBeLessThanOrEqual(LINE_MOST);
    expect(new Set([C.asOpen, C.asFilled, undefined]).size).toBe(3);
    expect(C.sweptOf).toBeUndefined();
    expect(C.asSwept).toBeUndefined();
  });

  for (const [name, r] of Object.entries(LANES)) {
    for (const [what, word] of [['a lane\'s two', CHEVRON.word], ['a train', TRAIN]] as const) {
      it(`${name}, ${what}: the plain word wears the look the lever names, part for part; asked by name the open look is the first child's`, () => {
        for (const t of SHARES) {
          const plain = laid(rowOf(r, { t, mark: word } as Partial<WorldItem>));
          // RESTATED Dec 5, 2026, 4:10 PM MT (before: `word + (C.filled ? FILLED : OPEN)`; red on the two lanes
          // long enough for a second group when the lever went to filled): a filled train's plain word
          // stands in threes (chevron-lever.test.ts; the lead's ruling of 4:02 PM MT).
          const named = laid(rowOf(r, { t, mark: word + (C.filled ? (word === C.train ? `${FILLED}.${C.asThrees}` : FILLED) : OPEN) } as Partial<WorldItem>));
          expect(named.length).toBe(plain.length);
          expect(named.every((p, i) => same(p, plain[i]!))).toBe(true);
          // The open look: every pale part is the rim's pale line broad (a box across, a disc through).
          const open = pale(frontOf(r, t, word + OPEN));
          expect(open.length).toBeGreaterThan(0);
          for (const p of open) expect(p.shape === 'disc' ? p.sx * 2 : p.sy).toBeCloseTo(w.pale, 9);
        }
      });
    }

    it(`${name}, THE SWEPT WASH IS DROPPED: the word that asked it is no word of way A, and the lane wears way B's band part for part`, () => {
      for (const t of SHARES) {
        const was = laid(rowOf(r, { t, mark: CHEVRON.word + SWEPT } as Partial<WorldItem>));
        const band = laid(rowOf(r, { t, mark: 'lane' } as Partial<WorldItem>));
        expect(was.length).toBe(band.length);
        expect(was.every((p, i) => same(p, band[i]!))).toBe(true);
      }
    });
  }

  // WRITTEN ANEW Dec 5, 2026, 3:25 PM MT for the sharp filled chevron (the header): it asked the filled look's
  // line the broader and its points by their round parts.
  it('the two looks differ on every lane: the open one round thin lines at full strength, the filled one with no round part and a fill; and a long lane\'s filled two are the train\'s step apart', () => {
    // EDITED Dec 5, 2026, 3:27 PM MT (the ruling's point (2), chevron-near.test.ts): the step is asked of the
    // crossing alone; a short lane's two stand near, by that file's law.
    for (const [name, r] of Object.entries(LANES)) {
      const open = frontOf(r, 0.5, CHEVRON.word + OPEN);
      const filled = frontOf(r, 0.5, CHEVRON.word + FILLED);
      expect(open.some((p) => p.shape === 'disc')).toBe(true);
      expect(open.every((p) => p.alpha === 1)).toBe(true);
      expect(filled.some((p) => p.shape === 'disc')).toBe(false);
      expect(filled.some((p) => p.colour === n.palette.bright && p.alpha < 1)).toBe(true);
      const got = tipsOf(r, filled);
      expect(got.length).toBe(CHEVRON.count);
      if (name === 'crossing') expect(Math.abs(got[0]! - got[1]! - stepOf(r))).toBeLessThan(POINT_L);
    }
  });

  // WRITTEN ANEW Dec 5, 2026, 3:25 PM MT for the sharp filled chevron (the header): it read the points by their round parts.
  it('the filled two travel evenly and never back, and the filled train grows and covers the crossing', () => {
    const r = LANES.crossing!;
    let before = -Infinity;
    let many = 0;
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const far = tipsOf(r, frontOf(r, t, CHEVRON.word + FILLED))[0]!;
      expect(far).toBeGreaterThan(before);
      before = far;
      const got = tipsOf(r, frontOf(r, t, TRAIN + FILLED));
      expect(got.length).toBeGreaterThanOrEqual(many);
      many = got.length;
    }
    expect(tipsOf(r, frontOf(r, 0, TRAIN + FILLED)).length).toBe(1);
    const last = tipsOf(r, frontOf(r, 1, TRAIN + FILLED));
    expect(last.length).toBeGreaterThan(CHEVRON.count);
    // Behind the hindmost there is no room for one more: it stands within a step of where the lead one began.
    expect(last[last.length - 1]! - tipsOf(r, frontOf(r, 0, TRAIN + FILLED))[0]!).toBeLessThan(stepOf(r));
  });

  it('the strike is the whole footprint filled with every word of the looks; a lane that cannot hold them wears way B\'s band; a word that is none of them is no way A', () => {
    const r = LANES.cutIn!;
    const live = laid(rowOf(r, { form: 'live', t: 1, mark: 'lane' } as Partial<WorldItem>));
    for (const word of [CHEVRON.word + OPEN, CHEVRON.word + FILLED, TRAIN + OPEN, TRAIN + FILLED]) {
      const a = laid(rowOf(r, { form: 'live', t: 1, mark: word } as Partial<WorldItem>));
      expect(a.length).toBe(live.length);
      expect(a.every((p, i) => same(p, live[i]!))).toBe(true);
      for (const t of [0, 0.5, 1]) {
        const coarse = laid(rowOf(r, { t, mark: word } as Partial<WorldItem>), COARSE_L);
        const band = laid(rowOf(r, { t, mark: 'lane' } as Partial<WorldItem>), COARSE_L);
        expect(coarse.length).toBe(band.length);
        expect(coarse.every((p, i) => same(p, band[i]!))).toBe(true);
      }
    }
    // A word the painter does not hold: the lane wears the band, as every lane without a word of way A.
    for (const word of [`${CHEVRON.word}.`, `${CHEVRON.word}${FILLED}${FILLED}`, `${CHEVRON.word}${OPEN}.swept`, CHEVRON.word + SWEPT, `${CHEVRON.word}.nothing`]) {
      const a = laid(rowOf(r, { t: 0.5, mark: word } as Partial<WorldItem>));
      const band = laid(rowOf(r, { t: 0.5, mark: 'lane' } as Partial<WorldItem>));
      expect(a.length).toBe(band.length);
      expect(a.every((p, i) => same(p, band[i]!))).toBe(true);
    }
  });
});
