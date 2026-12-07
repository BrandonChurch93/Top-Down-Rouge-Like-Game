// THE STRIPE OF A BEAM'S TELL AT TWO LOWER STRENGTHS, FOR A SHEET (the lead's look at MARKS 65, Dec 6, 2026,
// 12:03 PM MT, (b): "the live beam must be the strongest thing in the fan from its first step; on your sheet
// the tell s bright edge outshouts it. On the BUILT sheet show today beside the edge at two lower strengths;
// the beam is not brightened beyond its bound"; his mail of 12:49 PM MT: "STILL OWED BY YOU: the bright stripe
// of the tell stronger than the live beam (my bound of 12:03 PM)"; of 1:38 PM MT: "YOUR NEXT ROW YES: the
// bound of 12:03 PM on the stripe of the beam, a sheet").
//
// TODAY (tests/world/marks/sweep-beam.test.ts; game-plan/ENEMIES-lords.md l.387: "A 0.75 L bright preview
// stripe"; GAME-PLAN-settings.md l.137: "Every pale line is `Bright interior motion` at full strength, with
// the dark surround"): the stripe is `Bright interior motion` at full strength in a dark surround at full
// strength. That stays the look under the word of the beam alone, and no builder is asked for another word.
//
// THE LAW ASKED (src/world/marks/numbers.ts, SWEEP.asSoft, SWEEP.asSofter, SWEEP.stripeOf): two looks asked
// by name, for the sheet's dev page alone (as `bare` and `filled` are asked of a swept edge): with the word
// of one of them after the beam's,
//   - the tell's stripe and its dark surround are laid in the very shapes and places of today, in today's
//     order, each at that look's share of its strength (the two together, as the edge's fade into the rim
//     lowers them: a surround at full strength about a faint stripe would be the strongest line in the fan);
//   - the two shares are the painter's own named numbers, under 1, the softer the lower;
//   - nothing else of the tell moves: the print's wash and its two edges are today's;
//   - THE STRIKE IS TODAY'S, part for part: the beam is not brightened and not dimmed;
//   - Reduce Motion: the stripe stands at the data's steps as today, at the look's share.
// A guard: under the beam's word alone the stripe is at full strength (today).
//
// THE LOOK OF THE GAME SINCE (the lead's ruling of Dec 6, 2026, 2:14 PM MT, after his look at the sheets of
// MARKS 71: "(1) SOFTER, 0.3: YES. At 0.6 the stripe still outshouts the live beam on the darkest floor ...;
// at 0.3 the live beam is the strongest thing in the fan on both floors and the stripe is still found by its
// line. (2) the surround lowered with the stripe: YES. ... BUILD IT as the look of the game for the tell of
// every beam (no word of a builder needed), red first"):
//   - under the word of the beam alone, with or against, the tell is the tell of `softer`, part for part:
//     SWEEP.stripeInGame names that look;
//   - full strength, the look of before, is asked by a name of its own, SWEEP.asFull (for a sheet's "before",
//     and the way back: SWEEP.stripeInGame set to it); the two softer looks are measured against it;
//   - the strike is not touched under any of the words.
// The clauses of this ruling were written before its painter, and were red on the painter of MARKS 71.
//
// Written BEFORE the painter (red first). The items carry the words by hand: no builder writes them. No
// picture is read. The cones' places and sizes are the test's own (F1's as the card says them, l.387, l.389).
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { REDUCE_MOTION_BIT, SWEEP, paintNumbers } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the length of a point in L, how near two numbers are one. */
const POINT_L = 1 / 96;
const EPS = 1e-9;
const DEG = Math.PI / 180;

interface Beam { fx: number; fy: number; dir: number; half: number; reach: number; wide: number }
const BEAMS: Record<string, Beam> = {
  // F1 Boreal Sweep (l.387: "80-degree Cone to 6.5 L"; l.389: "A 0.75 L wide fixed-length beam").
  f1: { fx: 0.6, fy: -1.1, dir: 0.5, half: 40 * DEG, reach: 6.5, wide: 0.75 },
  // A short broad one, up the screen.
  short: { fx: -2.4, fy: 3.3, dir: -Math.PI / 2 - 0.2, half: 25 * DEG, reach: 2.2, wide: 0.5 },
};

/** The painter's numbers as asked (not there before the painter is built). */
const S = SWEEP as unknown as { asSoft?: string; asSofter?: string; asFull?: string; stripeInGame?: string; stripeOf?: { full?: number; soft?: number; softer?: number } };
const SOFT = S.asSoft ?? 'NOT-BUILT-SOFT';
const SOFTER = S.asSofter ?? 'NOT-BUILT-SOFTER';
const FULL = S.asFull ?? 'NOT-BUILT-FULL';
const BEAM = `${SWEEP.word}.${SWEEP.asBeam}`;
const AGAINST = `${SWEEP.word}.${SWEEP.asAgainst}.${SWEEP.asBeam}`;
/** Each look: its word's part, and its share of the stripe's strength. */
const LOOKS: [string, string, () => number][] = [
  ['soft', SOFT, () => S.stripeOf?.soft ?? Number.NaN],
  ['softer', SOFTER, () => S.stripeOf?.softer ?? Number.NaN],
];

function row(b: Beam, t: number, word: string, more: Record<string, unknown> = {}): WorldItem {
  return item('hazard', { look: 'sector.Heavy', form: 'tell', t, x: b.fx, y: b.fy, size: b.reach, size2: 0, angle: b.dir, arc: b.half, mark: word, part: { wide: b.wide }, ...more } as Partial<WorldItem>);
}
/** Everything the game's painter lays of an item, its wash too, in the order laid. */
function laid(it: WorldItem): Part[] {
  const rec = recorder(POINT_L, 0);
  hazard(it, rec.sink as WorldSink);
  return rec.parts;
}
const place = (p: Part): string => [p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.colour, p.p0, p.p1].map((v) => (typeof v === 'number' ? v.toFixed(9) : v)).join(' ');
const key = (p: Part): string => `${place(p)} ${p.alpha.toFixed(9)}`;

const n = paintNumbers();
/** The stripe in a beam's tell and its surround: the parts that are not there at another share of the tell. */
function stripeOf(b: Beam, t: number, word: string, more: Record<string, unknown> = {}): { all: Part[]; at: number[] } {
  const all = laid(row(b, t, word, more));
  const other = new Set(laid(row(b, t < 0.5 ? t + 0.37 : t - 0.37, word, more)).map(place));
  const at: number[] = [];
  all.forEach((p, i) => { if (!other.has(place(p)) && (p.colour === n.palette.bright || p.colour === n.edge)) at.push(i); });
  return { all, at };
}

describe("a beam's tell: the look of its stripe in the game, and the three looks asked by name", () => {
  it('the words of the three looks are the painter\'s own, apart from each other and from the sweep\'s others; full is the whole strength, and the two lower shares are under 1, the softer the lower', () => {
    expect(typeof S.asSoft).toBe('string');
    expect(typeof S.asSofter).toBe('string');
    expect(typeof S.asFull).toBe('string');
    expect(new Set([SWEEP.word, SWEEP.asAgainst, SWEEP.asBare, SWEEP.asFilled, SWEEP.asBeam, SWEEP.asHead, SOFT, SOFTER, FULL]).size).toBe(9);
    for (const w of [SOFT, SOFTER, FULL]) expect(w).not.toContain('.');
    expect(S.stripeOf?.full).toBe(1);
    const soft = S.stripeOf?.soft ?? Number.NaN;
    const softer = S.stripeOf?.softer ?? Number.NaN;
    expect(soft).toBeLessThan(1);
    expect(softer).toBeLessThan(soft);
    expect(softer).toBeGreaterThan(0);
  });
  it('THE LOOK OF THE GAME is the softer one: the painter names it, and under the word of the beam alone, with or against, moving or stepped, the tell is the tell of `softer`, part for part', () => {
    expect(S.stripeInGame).toBe('softer');
    for (const b of Object.values(BEAMS)) {
      for (const base of [BEAM, AGAINST]) {
        for (const more of [{}, { flags: REDUCE_MOTION_BIT }]) {
          for (let k = 0; k <= 10; k++) {
            const game = laid(row(b, k / 10, base, more));
            expect(game.length).toBeGreaterThan(0);
            expect(game.map(key), `${base}, t ${k / 10}`).toEqual(laid(row(b, k / 10, `${base}.${SOFTER}`, more)).map(key));
          }
        }
      }
    }
  });
  it('the look of the game lowers the stripe and its surround alone: each at the softer share of what `full` lays, and every other part of the tell as `full` lays it', () => {
    const s = S.stripeOf?.softer ?? Number.NaN;
    for (const b of Object.values(BEAMS)) {
      for (const base of [BEAM, AGAINST]) {
        for (const t of [0, 0.2, 0.5, 0.9, 1]) {
          const full = stripeOf(b, t, `${base}.${FULL}`);
          const game = laid(row(b, t, base));
          expect(game.map(place)).toEqual(full.all.map(place));
          const stripe = new Set(full.at);
          expect(stripe.size).toBeGreaterThan(1);
          game.forEach((p, i) => {
            const was = full.all[i]!.alpha;
            expect(Math.abs(p.alpha - (stripe.has(i) ? was * s : was)), `t ${t}, part ${i}: ${key(p)}`).toBeLessThan(EPS);
          });
        }
      }
    }
  });
  it('a guard against a green for nothing: under the name of full strength the stripe and its surround are at full strength, the look of before', () => {
    for (const b of Object.values(BEAMS)) {
      for (const word of [`${BEAM}.${FULL}`, `${AGAINST}.${FULL}`]) {
        for (const t of [0, 0.2, 0.5, 0.9, 1]) {
          const { all, at } = stripeOf(b, t, word);
          expect(at.length).toBeGreaterThan(1);
          expect(at.some((i) => all[i]!.colour === n.palette.bright)).toBe(true);
          expect(at.some((i) => all[i]!.colour === n.edge)).toBe(true);
          for (const i of at) expect(Math.abs(all[i]!.alpha - 1)).toBeLessThan(EPS);
        }
      }
    }
  });
  for (const [name, part, share] of LOOKS) {
    for (const [bn, b] of Object.entries(BEAMS)) {
      for (const base of [BEAM, AGAINST]) {
        const word = `${base}.${part}`;
        it(`${bn}, "${word}": the stripe and its surround in the very shapes, places and order of full strength, each at the look's share of it, and nothing else of the tell moved`, () => {
          const s = share();
          expect(s).toBeGreaterThan(0);
          for (let k = 0; k <= 10; k++) {
            const t = k / 10;
            const today = stripeOf(b, t, `${base}.${FULL}`);
            const soft = laid(row(b, t, word));
            expect(soft.map(place), `${name}, t ${t}`).toEqual(today.all.map(place));
            const stripe = new Set(today.at);
            soft.forEach((p, i) => {
              const was = today.all[i]!.alpha;
              expect(Math.abs(p.alpha - (stripe.has(i) ? was * s : was)), `${name}, t ${t}, part ${i}: ${key(p)}`).toBeLessThan(EPS);
            });
          }
        });
        it(`${bn}, "${word}": the strike is the strike of every look, part for part: the beam is not brightened and not dimmed`, () => {
          for (const q of [0, 0.3, 0.5, 1]) {
            const line = b.dir - b.half + 2 * b.half * q;
            const more = { form: 'live', part: { wide: b.wide, angle: line } };
            const soft = laid(row(b, 1, word, more));
            expect(soft.length).toBeGreaterThan(0);
            expect(soft.map(key)).toEqual(laid(row(b, 1, base, more)).map(key));
            expect(soft.map(key)).toEqual(laid(row(b, 1, `${base}.${FULL}`, more)).map(key));
          }
        });
        it(`${bn}, "${word}": with Reduce Motion the stripe stands where full strength's stands, at the look's share`, () => {
          const s = share();
          const more = { flags: REDUCE_MOTION_BIT };
          for (const t of [0.1, 0.6, 0.95]) {
            const today = stripeOf(b, t, `${base}.${FULL}`, more);
            const soft = laid(row(b, t, word, more));
            expect(soft.map(place)).toEqual(today.all.map(place));
            const dimmed = soft.filter((p, i) => Math.abs(p.alpha - today.all[i]!.alpha * s) < EPS && Math.abs(p.alpha - today.all[i]!.alpha) > EPS);
            expect(dimmed.length).toBeGreaterThan(1);
          }
        });
      }
    }
  }
});
