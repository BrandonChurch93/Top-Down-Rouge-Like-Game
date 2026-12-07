// THE LOOK OF A SPENT STRIKE: a hazard seen and hurting no more (the lead's ruling of Dec 6, 2026, 3:30 PM
// MT: "a hazard seen and hurting no more stays to the end of its strike (the word: the contract builder; the
// rule: the rider field builder; the look of a spent strike: yours, a sheet first when the word stands)";
// the contract's word, src/contracts/world.ts, WorldItem.seen: "'spent' from the tick the hazard's own
// `seen` says 'spent' ... to the end of its strike: the strike is shown still and hurts no more ... A painter
// that does not read it lays the strike as one that hurts: more is warned of, never less"; the scene
// builder's word of 5:34 PM MT: the scene writes it on the mark and on the mark's line, in its tell and in
// its strike).
//
// WHAT THE PLAN SAYS (game-plan/LEAD-RULINGS.md, LR279: "A mark's outline stays whole and fixed from its
// first tell frame until its own strike ends, then clears all at once"; game-plan/ENEMIES-behaviours.md
// l.37: "Fade spent marks as the danger passes"; the lead's bound of Dec 6, 10:16 AM MT: "THE PART THAT
// HURTS NOW is the strongest thing in the mark"). Nothing hurts now in a spent mark: so nothing of the
// strike's hot fill is laid, and the outline stands whole and fixed.
//
// THE LAW ASKED (src/world/marks/paint.ts, hazard and paintSpent; numbers.ts, SPENT), the mark's own
// card, cut by its hole and its walls as the mark is:
//   - the two edge lines of the mark, whole, and NOTHING inside them: no wash, no fill;
//   - no front, no stripe, no head, no fuse, no shadow, no accent; nothing of it moves with `t`, with the
//     time or with what rides beside the item (`part`, a word of a sweep): a spent mark is still.
//   THE LOOK IS RULED (the lead, Dec 6, 2026, 5:56 PM MT, from the sheet of MARKS 83): "THE LOOK IS shell
//   ... cold and dark are DROPPED". The first writing of this file asked three looks by name; the two
//   dropped and their two clauses are taken out, and the look is asked by no name (said in the report).
//   PICKS, each said in the report:
//     - an item spent IN ITS TELL (a mark laid under a spent group: src/sim/contract/types.ts, Hazard.seen)
//       wears the same look: it warns of nothing that will come;
//     - a lingering patch (it stays: no hit spends it, seenStrays) is painted as before the word;
//     - a word that is not 'spent' is no word: the mark as before.
//   WIRED (the lead's order of Dec 6, 2026, 9:50 PM MT: "the marks read the word and paint the shell, red
//   first ... in every mark that can turn spent (ring, lane, fan, the beams fan, the bent bolt)"; his look
//   of MARKS 84: "(a) the turn hard, in one step, no fade: YES"): the game's painter `hazard` reads the word
//   itself. There is no lever and no painting by hand: this file, first written on the dev lay with a lever
//   off (MARKS 83, 84), asks the row of the game alone, and its two clauses of the lever are taken out.
//
// THE RED (Dec 6, 2026, on the main of round T54 with MARKS 85 and 86, 450f94c2): said in the report. Laid
// BEFORE the painter (red first). No picture is read. The sizes of the paint are the data's by name; the
// marks' own are the test's.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { paintNumbers } from '../../../src/world/marks/index';
import * as painter from '../../../src/world/marks/paint';
import * as numbers from '../../../src/world/marks/numbers';
import { count, item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L, the step of the places asked and their offset from a round place.
const POINT_L = 1 / 80;
const STEP = 0.11;
const OFF_X = 0.0031;
const OFF_Y = 0.0077;

const n = paintNumbers();

const word = (numbers as unknown as { SPENT?: { word: string } }).SPENT;
const SPENT = 'spent';

type Hole = NonNullable<WorldItem['hole']>;
/** A hole by its middle, half its length, half its width and the way of its length, as the contract says a box. */
function holeBox(mx: number, my: number, half: number, wide: number, way: number): Hole {
  const run = Math.max(half - wide, 0);
  const ux = Math.cos(way);
  const uy = Math.sin(way);
  return { x: mx - ux * run, y: my - uy * run, x2: mx + ux * run, y2: my + uy * run, size: wide, size2: half, angle: way };
}

const AT = { x: 10.3, y: 8.1 } as const;
const MARKS: Record<string, WorldItem> = {
  'a disk': item('hazard', { look: 'circle.Hit', ...AT, size: 3.4 }),
  'a ring': item('hazard', { look: 'ring.Heavy', ...AT, size: 6.2, size2: 1.1 }),
  'a cone': item('hazard', { look: 'sector.Hit', ...AT, size: 5.1, angle: 0.5, arc: 0.6 }),
  'a lane with square ends': item('hazard', { look: 'capsule.Heavy', ...AT, x2: AT.x + 5.2, y2: AT.y + 1.9, size: 0.8 }),
  'a lane with round ends': { ...item('hazard', { look: 'capsule.Hit', ...AT, x2: AT.x + 5.2, y2: AT.y + 1.9, size: 0.8 }), mark: numbers.TRACK.word } as WorldItem,
  'a ring with a strip cut out of it': { ...item('hazard', { look: 'ring.Heavy', ...AT, size: 6.2, size2: 1.1 }), hole: holeBox(AT.x + 3.4, AT.y + 1.4, 3.4, 1.05, 0.37) } as WorldItem,
};
const NAMES = Object.keys(MARKS);

const live = (name: string, more: Partial<WorldItem> = {}): WorldItem => ({ ...MARKS[name]!, form: 'live', t: 1, ...more }) as WorldItem;
const tell = (name: string, t: number, more: Partial<WorldItem> = {}): WorldItem => ({ ...MARKS[name]!, form: 'tell', t, ...more }) as WorldItem;
const spent = (it: WorldItem, word: unknown = SPENT): WorldItem => ({ ...it, seen: word }) as WorldItem;

function game(it: WorldItem, now = 0): Part[] {
  const got = recorder(POINT_L, now);
  painter.hazard(it, got.sink);
  return got.parts;
}
const of = (parts: readonly Part[], ...colours: number[]): Part[] => parts.filter((p) => colours.includes(p.colour));
/** The colours of a mark's lines: its dark edge, its pale edge, and the thin line of a hole's sides. */
const LINES = [n.edge, n.palette.bright, numbers.STRIP.line];
/**
 * THE OUTLINE of a mark, by no code of the spent look: the parts in the lines' colours that the mark lays
 * alike in its strike, in its tell's first frame and at its tell's middle. A front (a band's head, a cone's
 * crescent) wears the same colours but stands elsewhere at each of the three, and a strike's fill wears none
 * of them. (Mended after the red, said in the report: the first writing took every part of the strike in
 * these colours for the outline, and a cone's strike lays its crescent in them.)
 */
function outlineOf(name: string, more: Partial<WorldItem> = {}): Part[] {
  const same = (a: Part, b: Part): boolean => JSON.stringify(a) === JSON.stringify(b);
  const first = game(tell(name, 0, more));
  const middle = game(tell(name, 0.5, more));
  return of(game(live(name, more)), ...LINES).filter((p) => first.some((q) => same(p, q)) && middle.some((q) => same(p, q)));
}

describe('the look of a spent strike (WorldItem.seen; numbers.ts, SPENT; paint.ts, paintSpent)', () => {
  it('the word: SPENT stands in numbers.ts with the contract\'s word and nothing else; no lever, no look by name, no painting by hand', () => {
    expect(word, 'numbers.ts says no SPENT').toBeDefined();
    expect(word!.word).toBe(SPENT);
    expect(Object.keys(word!)).toEqual(['word']);
    expect((painter as unknown as Record<string, unknown>).spentByHand, 'a painting by hand stands in paint.ts').toBeUndefined();
  });

  it('THE TURN IS HARD, in one step: the item of the tick before the hit is the strike that hurts, part for part; with the word, the look whole; nothing between', () => {
    for (const name of NAMES) {
      const before = game(live(name, { liveAt: 0, endAt: 21 }), 7);
      const after = game(spent(live(name, { liveAt: 0, endAt: 21 })), 8);
      expect(of(before, n.palette.fill, n.palette.core).length, `${name}: the strike that hurts lays its fill`).toBeGreaterThan(0);
      expect(after, `${name}: the tick of the hit`).toEqual(outlineOf(name));
      expect(game(spent(live(name, { liveAt: 0, endAt: 21 })), 20), `${name}: the strike's last tick`).toEqual(after);
    }
  });

  it('THE LOOK: the strike\'s own two edge lines, part for part, and nothing of the wash\'s or the fill\'s colour; inside the lines no place is painted', () => {
    for (const name of NAMES) {
      const struck = game(live(name));
      const got = game(spent(live(name)));
      expect(of(got, n.palette.fill, n.palette.core), `${name}: wash or fill`).toEqual([]);
      expect(got, name).toEqual(outlineOf(name));
      expect(of(got, n.edge).length, `${name}: its dark edge`).toBeGreaterThan(0);
      expect(of(got, n.palette.bright).length, `${name}: its pale edge`).toBeGreaterThan(0);
      // Where the strike lays its wash and no line, the shell lays nothing.
      const wash = of(struck, n.palette.fill);
      const lines = of(struck, ...LINES);
      let asked = 0;
      const size = MARKS[name]!.size + Math.hypot(MARKS[name]!.x2 - MARKS[name]!.x || 0, MARKS[name]!.y2 - MARKS[name]!.y || 0);
      for (let x = AT.x - size + OFF_X; x < AT.x + size * 2; x += STEP) {
        for (let y = AT.y - size + OFF_Y; y < AT.y + size * 2; y += STEP) {
          if (count(wash, x, y) === 0 || count(lines, x, y) > 0) continue;
          asked++;
          expect(count(got, x, y), `${name} at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(0);
        }
      }
      expect(asked, `${name}: places asked`).toBeGreaterThan(20);
    }
  });

  it('the mark\'s line above the bodies (R123): as the line of a mark with no word, part for part', () => {
    for (const name of NAMES) {
      const line = game(live(name, { line: true }));
      expect(line.length, `${name}: a line`).toBeGreaterThan(0);
      expect(game(spent(live(name, { line: true }))), name).toEqual(line);
    }
  });

  it('a spent mark is STILL: the same parts in its tell at every share and in its strike, at every time, with Reduce Motion, and whatever rides beside it', () => {
    for (const name of NAMES) {
      const want = game(spent(live(name)));
      for (const t of [0, 0.3, 1]) expect(game(spent(tell(name, t))), `${name}, its tell at ${t}`).toEqual(want);
      // The strike's first tick (the accent) and a later one.
      for (const now of [0, 7]) expect(game(spent(live(name, { liveAt: 0, endAt: 21 })), now), `${name}, tick ${now}`).toEqual(want);
      expect(game(spent(live(name, { flags: numbers.REDUCE_MOTION_BIT }))), `${name}, Reduce Motion`).toEqual(want);
    }
    // A cone with the word of a sweep and the part its blade has crossed beside it: the whole fan's outline all the same.
    const swept = { ...live('a cone'), mark: numbers.SWEEP.word, part: { angle: 0.3, arc: 0.2 } } as WorldItem;
    expect(game(spent(swept)), 'a swept cone').toEqual(game(spent(live('a cone'))));
  });

  it('a lingering patch stays and is never spent: painted as before the word', () => {
    const patch = { ...item('hazard', { look: 'circle.Graze', form: 'live', ...AT, size: 1.4, t: 1, liveAt: 0, endAt: 100 }), mark: numbers.PATCH.word } as WorldItem;
    const want = game(patch, 30);
    expect(want.length).toBeGreaterThan(0);
    expect(game(spent(patch), 30)).toEqual(want);
  });

  it('a word that is not `spent` is no word: the mark is painted as before', () => {
    for (const word of ['hurting', '', 'Spent', 1, null]) {
      for (const name of ['a disk', 'a cone']) {
        expect(game(spent(live(name), word)), `${name}, ${JSON.stringify(word)}`).toEqual(game(live(name)));
        expect(game(spent(tell(name, 0.4), word)), `${name} in its tell, ${JSON.stringify(word)}`).toEqual(game(tell(name, 0.4)));
      }
    }
  });

  // Added after the red (said in the report): the scene's second row of marks.
  it('the row `warning` (an event\'s mark is a danger mark): with the word, the same look; a mark that hurts nobody is painted as before the word', () => {
    const warn = (it: WorldItem): Part[] => {
      const got = recorder(POINT_L, 0);
      painter.warning(it, got.sink);
      return got.parts;
    };
    for (const name of NAMES) {
      const ev = { ...tell(name, 0.4), kind: 'warning' } as WorldItem;
      expect(warn(spent(ev)), name).toEqual(outlineOf(name));
      expect(warn(ev), `${name}: with no word`).toEqual(game(tell(name, 0.4)));
    }
    for (const look of [painter.NEUTRAL_LOOK, painter.SOLID_LOOK]) {
      const calm = { ...tell('a disk', 0.4), kind: 'warning', look } as WorldItem;
      expect(warn(calm).length, look).toBeGreaterThan(0);
      expect(warn(spent(calm)), look).toEqual(warn(calm));
    }
  });

  it('what a spent mark costs is no more than its strike; and nothing throws', () => {
    for (const name of NAMES) {
      const struck = game(live(name)).length;
      expect(game(spent(live(name))).length, name).toBeLessThanOrEqual(struck);
    }
  });
});
