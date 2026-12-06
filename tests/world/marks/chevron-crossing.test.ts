// THE CROSSING'S WARNING ROW WEARS THE TRAIN IN THREES (the lead's ruling of Dec 5, 2026, 5:23 PM MT, on my
// question of 5:06 PM and the scene's builder's of 5:02 PM, who cannot write a word of way A into a row's
// `mark`: "(a) YES (it is the fit ruled 5:15 PM): the threes on a warning row whose mark is stampede in its
// tell; a bosss Stampede lane of kind hazard keeps way B; red first, behind your lever, a child for the T50
// join"). The row, as the scene's builder says it (5:16 PM MT, STATED): kind `warning`, look `capsule` bare,
// form `tell`, mark `stampede`, the lane's two ends, its half width, `size2` and `angle` of its box, `t` the
// tell's share, the flags with Reduce Motion's bit.
//
// THE LAW ASKED (numbers.ts, CHEVRON.crossing and CHEVRON.onCrossing; paint.ts, wayAOf):
//   A row of kind `warning` whose mark is the contract's word of a crossing (`stampede`), a lane in its tell,
//   lays, part for part, what the same row lays with the plain word of a train (CHEVRON.train) in the place
//   of its mark: so, the lever at filled, the filled train in threes; and with Reduce Motion's bit the same
//   train stepped. Its strike is laid as before (the whole footprint, as every lane's).
//   A row of kind `hazard` with the same mark (a boss's Stampede lane) keeps way B's band: it lays what a
//   square lane with a word of no chevrons lays, in the tell and in the strike, with the bit and without.
//   A warning row that is no lane wears no chevrons whatever its mark.
//   THE SWITCH (`CHEVRON.onCrossing`, mine): true. At false the warning row lays way B's band as before.
//
// Written BEFORE the painter (red first). The items carry the words by hand. No picture is read.
// THE RED (MEASURED Dec 5, 2026, 6:21 PM MT, this file alone, before the painter): 10 failed, 10 passed of 20:
// the two of the words (`CHEVRON.crossing` and `CHEVRON.onCrossing` are not there) and, lane for lane, the two
// of the plain train (the warning row lays way B's band: "bit 0, tell 0: expected false to be true"). Green
// before the painter, as they must be: the strike, a hazard lane's band, the switch off, a warning row that is no lane.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { DANGER_MARK_KINDS } from '../../../src/sim/contract/types';
import { CHEVRON, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { hazard, squareEnded, warning } from '../../../src/world/marks/paint';
import { recorder, type Part } from './raster';
import { LANES, POINT_L, rowOf, same, type Rect } from './chevron-read';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

interface Named { crossing?: string; onCrossing?: boolean }
const C = CHEVRON as typeof CHEVRON & Named;
/** The contract's word of a crossing's lane (src/sim/contract/types.ts, DANGER_MARK_KINDS). */
const STAMPEDE = 'stampede';
/** A word of no chevrons and of no shape of the data: a square lane in way B's band (the test's own). */
const NO_WORD = 'aWordOfNoChevrons';
const SHARES = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1];
const BITS = [0, REDUCE_MOTION_BIT];

type Painter = (it: WorldItem, sink: Parameters<typeof hazard>[1]) => void;
function laidBy(paint: Painter, it: WorldItem): Part[] {
  const rec = recorder(POINT_L, 0);
  paint(it, rec.sink);
  return rec.parts;
}
/** The scene's row of a crossing's warning: bare `capsule`, kind `warning`. */
const warned = (r: Rect, t: number, mark: string, flags: number, form = 'tell'): WorldItem =>
  ({ ...rowOf(r, { t, mark, flags, form } as Partial<WorldItem>), kind: 'warning', look: 'capsule' }) as WorldItem;
/** A boss's lane: kind `hazard`, a Hit. */
const hurting = (r: Rect, t: number, mark: string, flags: number, form = 'tell'): WorldItem => rowOf(r, { t, mark, flags, form } as Partial<WorldItem>);
const alike = (a: readonly Part[], b: readonly Part[]): boolean => a.length === b.length && a.every((p, i) => same(p, b[i]!));

describe('the crossing\'s warning row: the words', () => {
  it('the crossing\'s word is the contract\'s, and its lane has square ends', () => {
    expect(C.crossing).toBe(STAMPEDE);
    expect((DANGER_MARK_KINDS as readonly string[]).includes(STAMPEDE)).toBe(true);
    expect(squareEnded(STAMPEDE)).toBe(true);
    expect(squareEnded(NO_WORD)).toBe(true);
  });

  it('the switch is on', () => {
    expect(C.onCrossing).toBe(true);
  });
});

describe('the crossing\'s warning row wears the plain train', () => {
  for (const [name, r] of Object.entries(LANES)) {
    it(`${name}: in its tell it lays what the plain word of a train lays, part for part, also with Reduce Motion's bit`, () => {
      for (const flags of BITS) {
        for (const t of SHARES) {
          const mine = laidBy(warning, warned(r, t, STAMPEDE, flags));
          expect(mine.length, `bit ${flags}, tell ${t}: something is laid`).toBeGreaterThan(0);
          expect(alike(mine, laidBy(warning, warned(r, t, CHEVRON.train, flags))), `bit ${flags}, tell ${t}`).toBe(true);
        }
      }
    });

    it(`${name}: and that is the filled train in threes, not way B's band`, () => {
      const threes = `${CHEVRON.train}.${CHEVRON.asFilled}.${CHEVRON.asThrees}`;
      let unlikeBand = 0;
      for (const t of SHARES) {
        expect(alike(laidBy(warning, warned(r, t, STAMPEDE, 0)), laidBy(warning, warned(r, t, threes, 0))), `tell ${t}`).toBe(true);
        if (!alike(laidBy(warning, warned(r, t, STAMPEDE, 0)), laidBy(warning, warned(r, t, NO_WORD, 0)))) unlikeBand++;
      }
      expect(unlikeBand).toBeGreaterThan(0);
    });

    it(`${name}: its strike is laid as before: the whole footprint, as a lane of no chevrons`, () => {
      for (const flags of BITS) {
        const mine = laidBy(warning, warned(r, 1, STAMPEDE, flags, 'live'));
        expect(mine.length).toBeGreaterThan(0);
        expect(alike(mine, laidBy(warning, warned(r, 1, NO_WORD, flags, 'live'))), `bit ${flags}`).toBe(true);
      }
    });
  }
});

describe('what keeps way B', () => {
  for (const [name, r] of Object.entries(LANES)) {
    it(`${name}: a lane of kind hazard with the crossing's word lays way B's band, in the tell and the strike, with the bit and without`, () => {
      for (const flags of BITS) {
        for (const t of SHARES) {
          const mine = laidBy(hazard, hurting(r, t, STAMPEDE, flags));
          expect(mine.length).toBeGreaterThan(0);
          expect(alike(mine, laidBy(hazard, hurting(r, t, NO_WORD, flags))), `bit ${flags}, tell ${t}`).toBe(true);
          // Not for nothing: the plain train on the same row is another picture.
          if (t > 0 && t < 1) expect(alike(mine, laidBy(hazard, hurting(r, t, CHEVRON.train, flags))), `bit ${flags}, tell ${t}: the train is another`).toBe(false);
        }
        expect(alike(laidBy(hazard, hurting(r, 1, STAMPEDE, flags, 'live')), laidBy(hazard, hurting(r, 1, NO_WORD, flags, 'live'))), `bit ${flags}, strike`).toBe(true);
      }
    });
  }

  it('the switch off: the warning row lays way B\'s band as before', () => {
    const lever = CHEVRON as unknown as { onCrossing?: boolean };
    const was = lever.onCrossing;
    lever.onCrossing = false;
    try {
      for (const r of Object.values(LANES)) {
        for (const flags of BITS) {
          for (const t of SHARES) expect(alike(laidBy(warning, warned(r, t, STAMPEDE, flags)), laidBy(warning, warned(r, t, NO_WORD, flags))), `bit ${flags}, tell ${t}`).toBe(true);
        }
      }
    } finally {
      lever.onCrossing = was;
    }
  });

  it('a warning row that is no lane wears no chevrons whatever its mark: a ring and a circle', () => {
    for (const look of ['circle', 'ring']) {
      for (const t of SHARES) {
        const row = (mark: string): WorldItem => ({ ...warned(LANES['cutIn']!, t, mark, 0), look, size: 1.2, size2: look === 'ring' ? 0.6 : 0, angle: 0, arc: 0 }) as WorldItem;
        const mine = laidBy(warning, row(STAMPEDE));
        expect(mine.length).toBeGreaterThan(0);
        expect(alike(mine, laidBy(warning, row(NO_WORD))), `${look}, tell ${t}`).toBe(true);
      }
    }
  });
});
