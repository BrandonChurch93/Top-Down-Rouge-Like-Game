// THE GUARDS OF THE MARKS' ROWS (src/world/marks/index.ts: `guarded`, `MARK_ROWS`, `installField`), asked of
// the rows as they are registered.
//
// FOUND BY THE MUTATION SWEEP OF MARKS 213 (out/work/marks/a20/results/index.ts.jsonl and its heavy pass):
// changed copies of index.ts that passed every test of the marks' list that reaches the file. The clauses
// below name the changes they stop:
//   - `installField`: the guard `if (!fieldPictures()) return false` turned to "never", and its `false` to
//     `true`. Every test of the list asked the field's rows WITH the pictures held; none asked them without.
//   - the trail's row and the 31 status rows: their `false` (no plain line) turned to `true`. The tests of
//     a throw in those rows handed an item that cannot be read at all, of which no plain line can be laid
//     either way.
//   - `guarded`: `e instanceof Error` turned to "always" (a throw that is no Error was thrown by no fast
//     test), the warning taken out, and the changes of the line `if (plain && it.size > 0 && !it.line &&
//     !it.edges) sink.add('edge', ...)` that only the slow marks.test.ts reaches; its `> 0` turned to `>= 0`
//     and to `> 1` passed that one too (a mark of no size, and one of a size under one, were asked by none).
//
// MEASURED (out/work/marks/a20, the scratch of MARKS 213; Dec 10, 2026): of the 38 changed copies of index.ts
// 21 failed a fast test of the list and 17 passed them all; of those 17 this file fails 16. Alone it fails 30
// of the 38. THE ONE THAT LIVES, and why no clause chases it: `kind === 'status' && STATUS_ITEM_LOOKS
// .includes(look)` with `||` (l.109, `STATUS_ROWS`): the same list today, for every row of the kind `status`
// is of the 31 looks and no other kind bears one of them; a clause would hold a list of today, not a law.
//
// THE LAW ASKED is the file's own word: "Where the pictures are not there nothing is registered and the
// scene's stand-in digits and bar show: a painter cannot give a thing back to its stand-in, so a pack of
// before the part `ui-kit` must never meet these rows registered"; "`plain` false: nothing is laid in the
// place of a thing that threw (a mark that is no danger: the facing blade)"; of the trail and of the status
// rows, "It is no danger: where it throws nothing stands in its place"; and of a danger, "that line is what
// stands in. What was laid before the throw stays"; "The throws caught in this part's painters, each once".
//
// NO PAINTER IS CHANGED: a held law, not a cure. NOT green at its first run, said, not hidden: 35 of 36, the
// one red by THE TEST's own fault (it took a hazard with `edges` to lay something on a bare sink; it lays
// nothing there, rightly); that half-clause was taken out. Green since, and the two clauses added after the
// kill check (a throw that is no Error; the sizes) were green at their first run. The items, their places and
// sizes and the sink are the test's own and no number of the game.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldKind, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { ANY } from '../../../src/world/index';
import { fieldPictures } from '../../../src/world/marks/field';
import { MARK_ROWS, STATUS_ROWS, guarded, installField, painterFaults } from '../../../src/world/marks/index';
import { FACING, FACING_KIND } from '../../../src/world/marks/facing';
import { FORK_TRAIL, GRAFT_SEAM, NEUTRAL } from '../../../src/world/marks/numbers';
import { item } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own item: its place, its size, and the ticks of its run. */
const AT = { x: 3, y: 4 };
const SIZE = 1.5;
/** A size above nothing and under one: a small mark's. */
const SMALL = 0.5;
const SINCE = 400;
const RUN = 97;

type Laid = (string | number | undefined)[];
/**
 * The test's own sink: its FIRST laying throws with the words handed (so the row's painter throws at the
 * first thing it lays), every laying after it is kept: what the guard lays in the thing's place, if it lays.
 */
function throwing(words: string): { sink: WorldSink; after: Laid[]; calls: () => number } {
  const after: Laid[] = [];
  let calls = 0;
  const sink: WorldSink = {
    add(shape, x, y, sx, sy, rot, colour, alpha) {
      calls++;
      if (calls === 1) throw new Error(words);
      after.push([shape, x, y, sx, sy, rot, colour, alpha]);
    },
    picture() {
      calls++;
      throw new Error(words);
    },
    now: SINCE + RUN,
    pointL: 0,
  };
  return { sink, after, calls: () => calls };
}
const rowOf = (kind: WorldKind, look: string): WorldPainter => {
  const rows = MARK_ROWS.filter(([k, l]) => k === kind && l === look);
  expect(rows, `${kind} ${look}`).toHaveLength(1);
  return rows[0]![2];
};
/** An item with a size, no pale line of its own and no edges above the weapons: one a plain line could stand for. */
const sized = (kind: WorldKind, more: Partial<WorldItem>): WorldItem =>
  ({ ...item(kind, { id: 0, x: AT.x, y: AT.y, size: SIZE, ...more }), since: SINCE, until: SINCE + RUN }) as WorldItem;

/** The rows that are no danger, each with an item its painter lays something of. */
const QUIET: readonly (readonly [string, WorldKind, string, WorldItem])[] = [
  ['the facing blade', FACING_KIND, FACING.look, sized(FACING_KIND, { look: FACING.look, angle: 0.2 })],
  ['the fork\'s trail', 'warning', FORK_TRAIL.look, { ...sized('warning', { look: FORK_TRAIL.look, x2: AT.x + 6, y2: AT.y - 5, value: 1 }), shape: 'capsule' } as WorldItem],
  ['the graft\'s seam', 'warning', GRAFT_SEAM.look, { ...sized('warning', { look: GRAFT_SEAM.look, x2: AT.x + 2, y2: AT.y + 1, value: 1 }), shape: 'capsule' } as WorldItem],
  ...STATUS_ROWS.map(([kind, look]) => [`the status row "${look}"`, kind, look, sized(kind, { look, form: 'regular' })] as const),
];

describe('the guards of the marks\' rows (index.ts)', () => {
  it('the field\'s rows are registered only where the field\'s pictures are held: with no pack, none, and it says so', () => {
    expect(fieldPictures(), 'this file holds no pack').toBe(false);
    const seen: string[] = [];
    for (let again = 0; again < 2; again++) {
      expect(installField((kind, look, form) => { seen.push(`${kind}|${look}|${form}`); })).toBe(false);
      expect(seen).toEqual([]);
    }
  });

  it('the test asks the rows that are no danger: the blade, the trail, the seam and every status row, more than the three', () => {
    expect(STATUS_ROWS.length).toBeGreaterThan(1);
    expect(QUIET.length).toBe(STATUS_ROWS.length + 3);
    expect(new Set(QUIET.map(([, kind, look]) => `${kind} ${look}`)).size).toBe(QUIET.length);
    for (const [, , look] of QUIET) expect(look).not.toBe(ANY);
  });

  it('the test\'s sink does take the plain line of a danger that threw: one line round its place at its size, after the throw', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      for (const kind of ['hazard', 'warning', 'arena'] as const) {
        const words = `the test's own throw in the row ${kind}`;
        const before = painterFaults().length;
        const t = throwing(words);
        expect(() => rowOf(kind, ANY)(sized(kind, {}), t.sink), kind).not.toThrow();
        expect(t.after, kind).toEqual([['edge', AT.x, AT.y, SIZE, SIZE, 0, NEUTRAL.outer, 1]]);
        expect(painterFaults().slice(before), kind).toEqual([`${kind}: ${words}`]);
        // The same throw again: the line again, and nothing more said.
        const again = throwing(words);
        expect(() => rowOf(kind, ANY)(sized(kind, {}), again.sink), kind).not.toThrow();
        expect(again.after, kind).toEqual(t.after);
        expect(painterFaults().length, `${kind}: the same throw is said once`).toBe(before + 1);
      }
    } finally {
      warn.mockRestore();
    }
  });

  it('a throw that is no Error is said by its own words, under its row\'s kind', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const words = 'the test\'s own throw, a bare word and no Error';
      const before = painterFaults().length;
      const own: WorldPainter = () => { throw words; };
      const t = throwing('never thrown: the painter throws before it lays');
      expect(() => guarded('hazard', own)(sized('hazard', {}), t.sink)).not.toThrow();
      expect(painterFaults().slice(before)).toEqual([`hazard: ${words}`]);
    } finally {
      warn.mockRestore();
    }
  });

  it('the plain line of a danger that threw stands for every size above nothing, a small one too, and for no size nothing is laid', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const own: WorldPainter = () => { throw new Error('the test\'s own throw in a painter of its own'); };
      const safe = guarded('hazard', own);
      const laid = (size: number): Laid[] => {
        const after: Laid[] = [];
        const sink = { add: (...a: Laid) => { after.push(a); }, now: SINCE + RUN, pointL: 0 } as unknown as WorldSink;
        expect(() => safe(sized('hazard', { size }), sink), `size ${size}`).not.toThrow();
        return after;
      };
      expect(SMALL).toBeGreaterThan(0);
      expect(SMALL).toBeLessThan(1);
      expect(laid(SMALL)).toEqual([['edge', AT.x, AT.y, SMALL, SMALL, 0, NEUTRAL.outer, 1]]);
      expect(laid(SIZE)).toEqual([['edge', AT.x, AT.y, SIZE, SIZE, 0, NEUTRAL.outer, 1]]);
      expect(laid(0)).toEqual([]);
    } finally {
      warn.mockRestore();
    }
  });

  it.each(QUIET)('%s is no danger: where its painter throws, the picture goes on, the throw is kept once, and NOTHING is laid in its place', (_name, kind, look, it0) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const words = `the test's own throw in the row ${kind} ${look}`;
      const before = painterFaults().length;
      for (let again = 0; again < 2; again++) {
        const t = throwing(words);
        expect(() => rowOf(kind, look)(it0, t.sink)).not.toThrow();
        // The painter did lay: the throw is the sink's, at its first laying.
        expect(t.calls()).toBeGreaterThan(0);
        expect(t.after).toEqual([]);
      }
      expect(painterFaults().slice(before)).toEqual([`${kind}: ${words}`]);
      expect(warn).toHaveBeenCalledTimes(1);
    } finally {
      warn.mockRestore();
    }
  });
});
