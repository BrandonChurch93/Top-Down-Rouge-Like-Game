// THE STRIKE OF A SWEPT CONE THAT KEEPS THE TELL'S FILL (Castellan Vane's V1 Gate Sweep and V5 Banner
// Reversal, the Horned Warden's W2 Crooked Axe; a look asked by name on a dev lay, NOT the game's).
//
// THE FAULT (the sheets of MARKS 75, a ride of the rules on T53's first head: at the tell's last tick the
// whole painted fan wears the fill; at the strike's first tick the fill is gone from all of it but the thin
// part the blade has crossed, so the fan falls back pale at the very tick the danger begins, and the part
// crossed is only a little deeper than the fan beside it).
//
// THE ORDER (the lead's mail of Dec 6, 2026, 3:19 PM MT): "a cure on a dev lay, red first, a sheet to me
// first ...: the part swept takes the live colour at full, the rest stays at the strength of the last tick
// of the tell, and the fill does NOT fall back at the tick the danger begins. Nothing of it in the game
// before my look." His bound of 10:16 AM MT: "THE PART THAT HURTS NOW is the strongest thing in the mark."
// HIS RULING ON THE FIRST SHEET (4:12 PM MT, the part crossed at full: "a flat crimson slab with no floor
// through it"): "THE PLAN, 0.82 (GAME-PLAN-settings.md l.137, the filled part of a front), not at full: my
// word of 3:19 PM was looser than the plan and the plan stands. So: SWEEP.liveOf at 0.82, the fill of the
// tell kept on the rest (no fall back: that part is right and stays)".
//
// THE LAW ASKED (src/world/marks/numbers.ts, SWEEP.asKept, SWEEP.asCrossed, SWEEP.strikeInGame; sweep.ts;
// paint.ts). A swept cone's strike whose item carries, after the sweep's word, the word of this look lays:
//   - THE REST: the fill of the tell's last tick, piece for piece: the core's colour at the core's strength
//     once on every place of the whole painted fan, from the strike's first tick to its last;
//   - THE PART SWEPT: over it, the core's colour once on every place the blade has crossed (the pieces the
//     look of today lays there at the core's strength), none ahead of the blade, AT THE STRENGTH THAT, LAID
//     OVER THE REST, LEAVES OF THE FLOOR WHAT `Core stroke` AT THE PLAN'S STRENGTH OF A FILLED FRONT LEAVES
//     (the plan's number read by name, PaintNumbers.stripeStrength; none typed here): the part swept stands
//     at the plan's strength, neither over it (two fills one on another) nor at full;
//   - everything else as the look of today: the whole fan's wash, its two edge lines, no line of the tell.
// The game's own look (the sweep's word alone) is the look of today until the lead has looked: the lever
// names it. The tell is not touched by either word; nor are the head's strike (A6) and the beam's (F1).
// PICKS, said in the report: "the live colour" is `Core stroke`, the colour a strike's fill is painted in
// (GAME-PLAN-settings.md l.137); with Reduce Motion the rest is the WHOLE fan too (the tell's last step
// stands short of it; the strike's danger is the whole fan's).
//
// Written BEFORE the painter (red first). The items carry the word by hand: no builder writes it. No picture
// is read. The cones' places and sizes are the test's own (the cards' angles and reaches, ENEMIES-lords.md
// l.66, l.110, l.153) and reach no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { REDUCE_MOTION_BIT, SWEEP, paintNumbers } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the length of a point in L, how near two numbers are one, the whole of a strength. */
const POINT_L = 1 / 96;
const EPS = 1e-6;
const DEG = Math.PI / 180;
const FULL = 1;

interface Cone { x: number; y: number; r: number; half: number; dir: number; hole: number }
const CONES: Record<string, Cone> = {
  // V1 Gate Sweep (l.66: "a 115-degree fan out to 2.6 L").
  v1: { x: 1.3, y: -0.7, r: 2.6, half: 57.5 * DEG, dir: 0.4, hole: 0 },
  // V5 Banner Reversal (l.110: "a 145-degree fan out to 2.5 L").
  v5: { x: -4.2, y: 3.1, r: 2.5, half: 72.5 * DEG, dir: -2.2, hole: 0 },
  // W2 Crooked Axe (l.153: "the outer 1.05 L to 2.5 L of a 100-degree sweep").
  w2: { x: -0.9, y: 1.4, r: 2.5, half: 50 * DEG, dir: 2.1, hole: 1.05 },
};

// The names are read loosely: before the painter knows them the words below name no look, and a cone so
// named wears its crescent (sweep.ts, sweepAsk), which is the red.
const LOOKS = SWEEP as unknown as { asKept?: string; asCrossed?: string; strikeInGame?: string; liveOf?: unknown };
const WITH = SWEEP.word;
const AGAINST = `${SWEEP.word}.${SWEEP.asAgainst}`;
const kept = (word: string): string => `${word}.${String(LOOKS.asKept)}`;
const crossed = (word: string): string => `${word}.${String(LOOKS.asCrossed)}`;
const WAYS: [string, 1 | -1][] = [[WITH, 1], [AGAINST, -1]];

function row(c: Cone, t: number, word: string | undefined, more: Partial<WorldItem> = {}): WorldItem {
  return item('hazard', { look: 'sector.Heavy', form: 'tell', t, x: c.x, y: c.y, size: c.r, size2: c.hole, angle: c.dir, arc: c.half, ...(word === undefined ? {} : { mark: word }), ...more } as Partial<WorldItem>);
}
/** The strike's ticks, the test's own (V1's strike rode 21 on T53's first head, STATED by a dev tool). */
const OF = 21;
/** The strike's row at its tick `i` of `OF`: the whole fan, the word, and the part crossed beside it. */
function struck(c: Cone, word: string | undefined, turn: 1 | -1, i: number, more: Record<string, unknown> = {}): WorldItem {
  const span = (2 * c.half * (i + 1)) / OF;
  const part = { angle: c.dir + turn * (span / 2 - c.half), arc: span / 2 };
  return { ...row(c, 1, word, { form: 'live' }), part, ...more } as WorldItem;
}

/** What the game's painter lays of an item; its wash is said apart, as words. */
function laid(it: WorldItem): { parts: Part[]; wash: string[] } {
  const rec = recorder(POINT_L, 0);
  const wash: string[] = [];
  const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  sink.wash = (...args: unknown[]) => { wash.push(args.map((v) => (typeof v === 'number' ? v.toFixed(9) : String(v))).join(' ')); };
  hazard(it, sink);
  return { parts: rec.parts, wash };
}
const n = paintNumbers();
/** A part's place and shape, its strength left out. */
const shape = (p: Part): string => [p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.p0, p.p1].map((v) => (typeof v === 'number' ? v.toFixed(9) : v)).join(' ');
const key = (p: Part): string => `${shape(p)} ${p.colour} ${p.alpha.toFixed(9)}`;
const isCore = (p: Part): boolean => p.colour === n.palette.core && Math.abs(p.alpha - n.coreStrength) < EPS;
/** The plan's strength of a filled front (GAME-PLAN-settings.md l.137), by name. */
const PLAN = n.stripeStrength;
/** The strength of the layer laid over the rest on the part swept: with the rest under it, the plan's. */
const OVER = FULL - (FULL - PLAN) / (FULL - n.coreStrength);
const isLive = (p: Part): boolean => p.colour === n.palette.core && Math.abs(p.alpha - OVER) < EPS;
const sorted = (keys: string[]): string[] => [...keys].sort();

describe('the strike of a swept cone that keeps the fill of the tell (a look by name; the lead, Dec 6, 2026, 3:19 PM MT)', () => {
  it('the names: two looks of the strike, each a word of its own, and the game wears the kept look', () => {
    expect(typeof LOOKS.asKept).toBe('string');
    expect(typeof LOOKS.asCrossed).toBe('string');
    const words = [SWEEP.word, SWEEP.asAgainst, SWEEP.asBare, SWEEP.asFilled, SWEEP.asBeam, SWEEP.asHead, SWEEP.asSoft, SWEEP.asSofter, SWEEP.asFull, String(LOOKS.asKept), String(LOOKS.asCrossed)];
    expect(new Set(words).size).toBe(words.length);
    for (const w of words) expect(w).toMatch(/^[a-z]+$/);
    // The lead's order of Dec 6, 2026, 4:46 PM MT, after his look ("turn the lever"): the game wears the kept look.
    expect(LOOKS.strikeInGame).toBe('kept');
    // The name of the strength the part swept stands at: the plan's `Core stroke` of a filled front, not full.
    expect(LOOKS.liveOf).toBe('stroke');
    // The rest's strength is short of the plan's, so the part swept is the stronger and a strength of its own.
    expect(n.coreStrength).toBeLessThan(PLAN - EPS);
    expect(PLAN).toBeLessThan(FULL - EPS);
    expect(OVER).toBeGreaterThan(EPS);
    expect(Math.abs(OVER - n.coreStrength)).toBeGreaterThan(EPS);
    // The rest and the layer over it together leave of the floor what the plan's strength leaves.
    expect((FULL - n.coreStrength) * (FULL - OVER)).toBeCloseTo(FULL - PLAN, 9);
  });

  for (const [name, c] of Object.entries(CONES)) {
    for (const [word, turn] of WAYS) {
      // The lever turned (the lead's order of Dec 6, 2026, 4:46 PM MT): the word alone, as the rules write it, is
      // the kept look; the look of before stays by its own name (`asCrossed`), to undo.
      it(`${name}, "${word}": under the sweep's word alone the strike is the look the lever names, the kept one, part for part, at every tick`, () => {
        for (let i = 0; i < OF; i++) {
          const game = laid(struck(c, word, turn, i));
          const named = laid(struck(c, kept(word), turn, i));
          const before = laid(struck(c, crossed(word), turn, i));
          expect(game.parts.map(key), `tick ${i}`).toEqual(named.parts.map(key));
          expect(game.wash, `tick ${i}`).toEqual(named.wash);
          // And it is not the look of before, nor that the plain cone's strike: each word is known.
          expect(game.parts.map(key), `tick ${i}`).not.toEqual(before.parts.map(key));
          expect(before.parts.map(key), `tick ${i}`).not.toEqual(laid(row(c, 1, undefined, { form: 'live' })).parts.map(key));
        }
      });

      it(`${name}, "${word}": THE REST keeps the fill of the tell's last tick, piece for piece, from the strike's first tick to its last`, () => {
        const tell = laid(row(c, 1, `${word}.${SWEEP.asFilled}`)).parts.filter(isCore);
        expect(tell.length).toBeGreaterThan(0);
        for (let i = 0; i < OF; i++) {
          const mine = laid(struck(c, kept(word), turn, i)).parts.filter(isCore);
          expect(sorted(mine.map(key)), `tick ${i}`).toEqual(sorted(tell.map(key)));
        }
      });

      it(`${name}, "${word}": THE PART SWEPT wears the core's colour at the plan's strength over the rest, on the very pieces the look of today fills, and nowhere else`, () => {
        for (let i = 0; i < OF; i++) {
          const mine = laid(struck(c, kept(word), turn, i)).parts.filter(isLive);
          const today = laid(struck(c, crossed(word), turn, i)).parts.filter(isCore);
          expect(today.length, `tick ${i}`).toBeGreaterThan(0);
          expect(sorted(mine.map(shape)), `tick ${i}`).toEqual(sorted(today.map(shape)));
        }
        // The look of today lays nothing in that colour at that strength.
        expect(laid(struck(c, crossed(word), turn, 3)).parts.filter(isLive)).toEqual([]);
      });

      it(`${name}, "${word}": the part swept lies OVER the rest and under the fan's two edge lines; all else is the look of today's`, () => {
        for (let i = 0; i < OF; i += 4) {
          const mine = laid(struck(c, kept(word), turn, i));
          const today = laid(struck(c, crossed(word), turn, i));
          expect(mine.wash, `tick ${i}`).toEqual(today.wash);
          const others = (parts: Part[]): string[] => parts.filter((p) => !isCore(p) && !isLive(p)).map(key);
          expect(others(mine.parts), `tick ${i}`).toEqual(others(today.parts));
          const at = (is: (p: Part) => boolean): number[] => mine.parts.flatMap((p, k) => (is(p) ? [k] : []));
          const rest = at(isCore);
          const live = at(isLive);
          const lines = at((p) => !isCore(p) && !isLive(p));
          expect(rest.length, `tick ${i}`).toBeGreaterThan(0);
          expect(live.length, `tick ${i}`).toBeGreaterThan(0);
          expect(Math.max(...rest), `tick ${i}`).toBeLessThan(Math.min(...live));
          expect(Math.max(...live), `tick ${i}`).toBeLessThan(Math.min(...lines));
        }
      });

      it(`${name}, "${word}": the tell is not touched by either word of the strike's look, with Reduce Motion and without`, () => {
        for (const flags of [0, REDUCE_MOTION_BIT]) {
          for (const t of [0, 0.31, 0.5, 0.93, 1]) {
            const plain = laid(row(c, t, word, { flags }));
            for (const named of [kept(word), crossed(word)]) {
              const mine = laid(row(c, t, named, { flags }));
              expect(mine.parts.map(key), `${named} at ${t}`).toEqual(plain.parts.map(key));
              expect(mine.wash).toEqual(plain.wash);
            }
          }
        }
      });

      it(`${name}, "${word}": with Reduce Motion the strike is the same, the rest the WHOLE fan`, () => {
        for (let i = 0; i < OF; i += 5) {
          const still = laid(struck(c, kept(word), turn, i, { flags: REDUCE_MOTION_BIT }));
          const moving = laid(struck(c, kept(word), turn, i));
          expect(still.parts.map(key), `tick ${i}`).toEqual(moving.parts.map(key));
          expect(still.parts.filter(isLive).length, `tick ${i}`).toBeGreaterThan(0);
        }
      });
    }

    it(`${name}: a part that is none, or that does not begin at the side the blade enters at, is laid as the strike without the word; it never throws`, () => {
      const plain = laid(row(c, 1, undefined, { form: 'live' })).parts.map(key);
      const from = c.dir - c.half;
      for (const part of [undefined, null, 7, {}, { angle: Number.NaN, arc: 0.2 }, { angle: from + 0.2, arc: -1 }, { angle: c.dir + c.half - 0.2, arc: 0.2 }]) {
        let got: string[] = [];
        expect(() => { got = laid(struck(c, kept(WITH), 1, 3, { part })).parts.map(key); }).not.toThrow();
        expect(got, JSON.stringify(part ?? null)).toEqual(plain);
      }
      // And the word is known: with a part that can be read the strike is not the plain cone's.
      expect(laid(struck(c, kept(WITH), 1, 3)).parts.map(key)).not.toEqual(plain);
    });
  }

  it("the head's strike (A6) and the beam's (F1) are not touched by the word", () => {
    const c = CONES.v1!;
    const head = { angle: c.dir + 0.2, arc: 6.5 * DEG };
    const withHead = (word: string): string[] => laid({ ...row(c, 1, word, { form: 'live' }), part: head } as unknown as WorldItem).parts.map(key);
    const headed = `${SWEEP.word}.${SWEEP.asHead}`;
    expect(withHead(`${headed}.${String(LOOKS.asKept)}`)).toEqual(withHead(headed));
    expect(withHead(headed)).not.toEqual(laid(row(c, 1, undefined, { form: 'live' })).parts.map(key));
    const beam = { wide: 0.75, angle: c.dir + 0.1 };
    const withBeam = (word: string): string[] => laid({ ...row(c, 1, word, { form: 'live' }), part: beam } as unknown as WorldItem).parts.map(key);
    const beamed = `${SWEEP.word}.${SWEEP.asBeam}`;
    expect(withBeam(`${beamed}.${String(LOOKS.asKept)}`)).toEqual(withBeam(beamed));
  });
});
