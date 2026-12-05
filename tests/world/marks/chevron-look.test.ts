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
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { paintNumbers, widths } from '../../../src/world/marks/index';
import { CHEVRON } from '../../../src/world/marks/numbers';
import { outline, reader, type Part } from './raster';
import { EPS, LANES, POINT_L, at, farOf, frontOf, inside, into, laid, pointsOf, rowOf, same, type Rect } from './chevron-read';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const SHARES = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1];
/** The ruling's "about half the painted breadth": the test's own bounds of the named share. */
const BROAD_LEAST = 0.4;
const BROAD_MOST = 0.6;
/** A filled chevron's line is a broad line and yet leaves the chevron open behind its point: the test's own bounds of the named share. */
const LINE_LEAST = 0.12;
const LINE_MOST = 0.35;
/** "A named low strength": the test's own bounds of the named share of way B's strength. */
const SWEPT_LEAST = 0.1;
const SWEPT_MOST = 0.5;
const COARSE_L = 1 / 4;

type Named = { train?: string; stepOf?: number; filled?: boolean; fillBroadOf?: number; fillLineOf?: number; sweptOf?: number; asOpen?: string; asFilled?: string; asSwept?: string };
const C = CHEVRON as typeof CHEVRON & Named;
const n = paintNumbers();
const w = widths(n, POINT_L, true, 0);
const o = n.outsetL;
const edges = o - w.dark - w.pale;
const TRAIN = C.train ?? 'no word of the train';
const OPEN = `.${C.asOpen ?? 'no name of the open look'}`;
const FILLED = `.${C.asFilled ?? 'no name of the filled look'}`;
const SWEPT = `${FILLED}.${C.asSwept ?? 'no name of the swept wash'}`;
const BROAD_OF = C.fillBroadOf ?? NaN;
const LINE_OF = C.fillLineOf ?? NaN;
const STEP_OF = C.stepOf ?? NaN;
const SWEPT_OF = C.sweptOf ?? NaN;

// THE FILLED LOOK'S LAW, by the painter's named numbers.
/** Half the painted breadth. */
const paintedOf = (r: Rect): number => r.w + o;
/** Half the pale line's breadth. */
const halfLine = (r: Rect): number => LINE_OF * BROAD_OF * paintedOf(r);
/** How far inside the painted outline the middle of the line may come: clear of the two edges, with its dark surround. */
const clearOf = (r: Rect): number => w.dark + w.pale + w.surround + halfLine(r);
/** An arm's end, the middle of its line, lies so far aside of the lane's middle line. */
const armOf = (r: Rect): number => Math.min(BROAD_OF * paintedOf(r) - halfLine(r), paintedOf(r) - clearOf(r));
const longOf = (r: Rect): number => armOf(r) * (CHEVRON.back + CHEVRON.tip);
const stepOf = (r: Rect): number => STEP_OF * paintedOf(r) * 2;
function backOf(r: Rect): number {
  const g = o - clearOf(r);
  const s = armOf(r);
  return s <= r.w ? -r.half - g : -r.half - Math.sqrt(Math.max(0, g * g - (s - r.w) * (s - r.w)));
}
const farEnd = (r: Rect): number => r.half + o - clearOf(r);
/** A lane's two: both whole at the tell's first frame. A train's: the lead one alone. */
const fromOf = (r: Rect, train: boolean): number => backOf(r) + longOf(r) + (train ? 0 : stepOf(r) * (CHEVRON.count - 1));
const pointAt = (r: Rect, t: number, train: boolean): number => fromOf(r, train) + (farEnd(r) - fromOf(r, train)) * t;
/** Where every filled chevron's point is asked, the farthest first. */
function asked(r: Rect, t: number, train: boolean): number[] {
  const many = train ? 1 + Math.floor((pointAt(r, t, true) - fromOf(r, true)) / stepOf(r) + EPS) : CHEVRON.count;
  return Array.from({ length: many }, (_, k) => pointAt(r, t, train) - stepOf(r) * k);
}
const pale = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.palette.bright);
const dark = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.edge);
const core = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.palette.core);
/** The farthest a list of parts reaches to either side of the lane's middle line. */
function asideOf(r: Rect, parts: readonly Part[]): number {
  let most = 0;
  for (const p of parts) {
    if (p.shape === 'disc') most = Math.max(most, Math.abs(into(r, p.x, p.y).b) + p.sx);
    else for (const q of outline(p, 64)) most = Math.max(most, Math.abs(into(r, q.x, q.y).b));
  }
  return most;
}

describe('the chevrons\' two looks behind one lever', () => {
  it('the lever and the looks\' numbers are named: the filled chevron about half the painted breadth, its line a share of it, the swept wash a low share of way B\'s strength', () => {
    expect(typeof C.filled).toBe('boolean');
    expect(BROAD_OF).toBeGreaterThanOrEqual(BROAD_LEAST);
    expect(BROAD_OF).toBeLessThanOrEqual(BROAD_MOST);
    expect(LINE_OF).toBeGreaterThanOrEqual(LINE_LEAST);
    expect(LINE_OF).toBeLessThanOrEqual(LINE_MOST);
    expect(SWEPT_OF).toBeGreaterThanOrEqual(SWEPT_LEAST);
    expect(SWEPT_OF).toBeLessThanOrEqual(SWEPT_MOST);
    expect(new Set([C.asOpen, C.asFilled, C.asSwept, undefined]).size).toBe(4);
  });

  for (const [name, r] of Object.entries(LANES)) {
    for (const [what, word] of [['a lane\'s two', CHEVRON.word], ['a train', TRAIN]] as const) {
      it(`${name}, ${what}: the plain word wears the look the lever names, part for part; asked by name the open look is the first child's`, () => {
        for (const t of SHARES) {
          const plain = laid(rowOf(r, { t, mark: word } as Partial<WorldItem>));
          const named = laid(rowOf(r, { t, mark: word + (C.filled ? FILLED : OPEN) } as Partial<WorldItem>));
          expect(named.length).toBe(plain.length);
          expect(named.every((p, i) => same(p, plain[i]!))).toBe(true);
          // The open look: every pale part is the rim's pale line broad (a box across, a disc through).
          const open = pale(frontOf(r, t, word + OPEN));
          expect(open.length).toBeGreaterThan(0);
          for (const p of open) expect(p.shape === 'disc' ? p.sx * 2 : p.sy).toBeCloseTo(w.pale, 9);
        }
      });

      it(`${name}, ${what}, FILLED: the points stand where the law asks, each chevron's arms end the same lean behind it and aside, and it is open behind its point`, () => {
        const train = word === TRAIN;
        const s = armOf(r);
        const long = longOf(r);
        const hl = halfLine(r);
        for (const t of SHARES) {
          const front = frontOf(r, t, word + FILLED);
          const got = pointsOf(r, front, n.palette.bright);
          const want = asked(r, t, train);
          expect(got.length, `${name} t ${t}`).toBe(want.length);
          got.forEach((a, k) => expect(a, `${name} t ${t} chevron ${k}`).toBeCloseTo(want[k]!, 5));
          const read = reader(pale(front));
          for (const point of want) {
            for (const [a, b] of [[point, 0], [point - long, s], [point - long, -s], [point - long / 2, s / 2], [point - long / 2, -s / 2]] as const) {
              expect(read(...at(r, a, b)), `${name} t ${t} at ${a.toFixed(3)}, ${b.toFixed(3)}`).toBeGreaterThan(0);
            }
            // Ahead of the point nothing is pale, and between the arms at their ends nothing: no arrowhead, no filled triangle.
            expect(read(...at(r, point + hl + POINT_L, 0))).toBe(0);
            expect(read(...at(r, point - long, 0))).toBe(0);
          }
        }
      });

      it(`${name}, ${what}, FILLED: a pale line grown broad, in the dark surround, in no other colour; about half the painted breadth broad; all of it inside the two edge lines; at release the point touches the far rim's`, () => {
        const train = word === TRAIN;
        const hl = halfLine(r);
        for (const t of SHARES) {
          const front = frontOf(r, t, word + FILLED);
          for (const p of front) {
            expect([n.edge, n.palette.bright]).toContain(p.colour);
            expect(p.alpha).toBe(1);
            for (const q of outline(p, 64)) expect(inside(r, edges, q.x, q.y), `${name} t ${t} a ${p.shape}`).toBeGreaterThan(-EPS);
          }
          const light = pale(front);
          const shade = dark(front);
          // The surround is laid whole before the first pale part (GAME-PLAN-settings.md l.137), a part for a part, each the surround broader all round.
          expect(front.slice(0, shade.length).every((p) => p.colour === n.edge)).toBe(true);
          expect(shade.length).toBe(light.length);
          light.forEach((p, i) => {
            const d = shade[i]!;
            expect(d.shape).toBe(p.shape);
            expect(Math.hypot(d.x - p.x, d.y - p.y)).toBeLessThan(EPS);
            if (p.shape === 'disc') {
              expect(p.sx).toBeCloseTo(hl, 9);
              expect(d.sx).toBeCloseTo(hl + w.surround, 9);
            } else {
              expect(p.sy).toBeCloseTo(hl * 2, 9);
              expect(d.sy).toBeCloseTo(hl * 2 + w.surround * 2, 9);
              expect(d.sx).toBeCloseTo(p.sx, 9);
            }
          });
          // Broad: from the outside of one arm's end to the outside of the other's. Where the lane's lines
          // leave less room than the named share (no lane of the test), less.
          expect(asideOf(r, light) * 2).toBeCloseTo(Math.min(BROAD_OF * paintedOf(r), paintedOf(r) - clearOf(r) + hl) * 2, 5);
          expect(farOf(r, front)).toBeCloseTo(pointAt(r, t, train) + hl + w.surround, 5);
          if (t === 1) expect(farOf(r, front)).toBeCloseTo(r.half + edges, 5);
        }
      });
    }

    it(`${name}, THE FILLED TWO OVER A FAINT SWEPT WASH: way B's fill part for part at the named share of its strength, then the filled two as without it; no head line, no brightening`, () => {
      for (const t of SHARES) {
        const swept = frontOf(r, t, CHEVRON.word + SWEPT);
        const filled = frontOf(r, t, CHEVRON.word + FILLED);
        const band = core(frontOf(r, t, 'lane', CHEVRON.word + FILLED));
        const under = swept.slice(0, swept.length - filled.length);
        // The filled two close the front, as they are without the wash.
        expect(swept.length - filled.length).toBeGreaterThanOrEqual(0);
        expect(swept.slice(under.length).every((p, i) => same(p, filled[i]!))).toBe(true);
        // What lies under them is way B's fill and nothing more.
        expect(under.length).toBe(band.length);
        under.forEach((p, i) => {
          const b = band[i]!;
          expect(p.colour).toBe(n.palette.core);
          expect(p.alpha).toBeCloseTo(b.alpha * SWEPT_OF, 9);
          expect(same({ ...p, alpha: b.alpha }, b)).toBe(true);
        });
        if (t > 0) expect(under.length).toBeGreaterThan(0);
      }
    });
  }

  it('the two looks differ on every lane, and a lane\'s filled two are the train\'s step apart', () => {
    for (const [name, r] of Object.entries(LANES)) {
      const open = frontOf(r, 0.5, CHEVRON.word + OPEN);
      const filled = frontOf(r, 0.5, CHEVRON.word + FILLED);
      // EDITED AFTER THE RED (2:35 PM MT), the test's own fault: it asked the filled chevron broader than the
      // open one on every lane, and on the lane as thin as a line it is not (the filled grows with the painted
      // breadth, the fixture's does not: there half of 0.98 L against the fixture's 0.51 L). Asked now: its
      // pale line is the broader on every lane, and the chevron on every lane but that one.
      const lineOf = (parts: Part[]): number => Math.max(...pale(parts).filter((p) => p.shape === 'disc').map((p) => p.sx * 2));
      expect(lineOf(filled)).toBeGreaterThan(lineOf(open) * 2);
      if (name !== 'thin') expect(asideOf(r, pale(filled))).toBeGreaterThan(asideOf(r, pale(open)));
      const got = pointsOf(r, filled, n.palette.bright);
      expect(got.length).toBe(CHEVRON.count);
      expect(got[0]! - got[1]!).toBeCloseTo(stepOf(r), 5);
    }
  });

  it('the filled two travel evenly and never back, and the filled train grows and covers the crossing', () => {
    const r = LANES.crossing!;
    let before = -Infinity;
    let many = 0;
    for (let i = 0; i <= 100; i++) {
      const t = i / 100;
      const far = farOf(r, frontOf(r, t, CHEVRON.word + FILLED));
      expect(far).toBeGreaterThan(before);
      before = far;
      const got = pointsOf(r, frontOf(r, t, TRAIN + FILLED), n.palette.bright);
      expect(got.length).toBeGreaterThanOrEqual(many);
      many = got.length;
    }
    expect(pointsOf(r, frontOf(r, 0, TRAIN + FILLED), n.palette.bright).length).toBe(1);
    const last = pointsOf(r, frontOf(r, 1, TRAIN + FILLED), n.palette.bright);
    expect(last.length).toBeGreaterThan(CHEVRON.count);
    expect(last[last.length - 1]! - fromOf(r, true)).toBeLessThan(stepOf(r));
  });

  it('the strike is the whole footprint filled with every word of the looks; a lane that cannot hold them wears way B\'s band; a word that is none of them is no way A', () => {
    const r = LANES.cutIn!;
    const live = laid(rowOf(r, { form: 'live', t: 1, mark: 'lane' } as Partial<WorldItem>));
    for (const word of [CHEVRON.word + OPEN, CHEVRON.word + FILLED, CHEVRON.word + SWEPT, TRAIN + OPEN, TRAIN + FILLED]) {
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
    for (const word of [`${CHEVRON.word}.`, `${CHEVRON.word}${FILLED}${FILLED}`, `${CHEVRON.word}${OPEN}.${C.asSwept}`, `${CHEVRON.word}.nothing`]) {
      const a = laid(rowOf(r, { t: 0.5, mark: word } as Partial<WorldItem>));
      const band = laid(rowOf(r, { t: 0.5, mark: 'lane' } as Partial<WorldItem>));
      expect(a.length).toBe(band.length);
      expect(a.every((p, i) => same(p, band[i]!))).toBe(true);
    }
  });
});
