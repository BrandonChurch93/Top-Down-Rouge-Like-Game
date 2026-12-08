// MARKS 145: HOW OFTEN A BOSS'S ROW CHANGES, the counter (the lead's order of Dec 7, 2026, 11:40 PM MT: "HOW
// OFTEN A BOSSS ROW CHANGES, counted in the rules alone on the stored and judged rides that hold a boss
// fight: for each fight how many times a status mark of the boss begins or ends, and the shortest time
// between two changes, with the rides named").
// This file holds the COUNTER (src/world/marks/dev/row-changes.ts): what it calls a change, a moment and a
// move, on rows written here by hand. The rides are played by dev/boss-row-count.mjs, which hands the
// counter what a boss's body shows tick by tick (Enemy.shown of the contract); a figure of a ride is that
// tool's.
// A CHANGE is one of the five marks of the row (STATUS_MARK_LOOKS) that is shown and was not (it begins) or
// was and is not (it ends). A MOMENT is a tick that holds one change or more. A MOVE is a moment at which a
// mark that STAYS stands at another place of the row as it is laid now, its middle under the bar's middle
// (layStatusRow): the fault of MARKS 142. What a body shows beside the five (a slow, a root) is no mark of
// the row and no change.
import { describe, expect, it, vi } from 'vitest';
import { rowWatch } from '../../../src/world/marks/dev/row-changes';
import { STATUS_MARK_LOOKS } from '../../../src/world/marks/status';

/** The time one clause may take, in milliseconds: a named number of this file's own. */
const LIMIT_MS = 5000;
vi.setConfig({ testTimeout: LIMIT_MS });

const [BLEED, BURN, CHILL, ROT, SHOCK] = STATUS_MARK_LOOKS;

/** A watch that has seen these rows, a tick each from `from` on; null: the body is not there. */
function seen(rows: readonly (readonly string[] | null)[], from = 100) {
  const watch = rowWatch();
  rows.forEach((row, i) => watch.see(from + i, row));
  return watch.told();
}

describe('the counter of a boss\'s row (MARKS 145)', () => {
  it('counts nothing on a row that never changes, and says how long it looked and how long the row was', () => {
    const empty = seen([[], [], []]);
    expect(empty).toMatchObject({ ticks: 3, shownTicks: 0, begins: 0, ends: 0, moments: 0, moves: 0, most: 0, shortest: null, goneWithBody: 0 });
    // A body first seen with marks on: they began before the look; the look counts no change of them.
    const held = seen([[CHILL, SHOCK], [SHOCK, CHILL], [CHILL, SHOCK]]);
    expect(held).toMatchObject({ ticks: 3, shownTicks: 3, begins: 0, ends: 0, moments: 0, moves: 0, most: 2, shortest: null });
  });

  it('counts each mark that begins and each that ends, and a tick with several as one moment', () => {
    const told = seen([[], [CHILL], [CHILL], [CHILL, SHOCK, ROT], [ROT], []]);
    expect(told.begins).toBe(3);
    expect(told.ends).toBe(3);
    expect(told.moments).toBe(4);
    expect(told.most).toBe(3);
    expect(told.shownTicks).toBe(4);
    expect(told.changes.map((c) => `${c.tick} ${c.look} ${c.kind}`)).toEqual([
      '101 chill begins', '103 rot begins', '103 shock begins', '104 chill ends', '104 shock ends', '105 rot ends',
    ]);
    // What is no mark of the row is no change, however it comes and goes.
    const beside = seen([['slow'], ['slow', CHILL], [CHILL, 'root'], [CHILL, 'frozen']]);
    expect(beside).toMatchObject({ begins: 1, ends: 0, moments: 1, most: 1, shownTicks: 3 });
  });

  it('says the shortest time between two moments in ticks, and the two ticks', () => {
    const gaps = seen([[], [BLEED], [BLEED], [BLEED], [BLEED], [], [], [BURN], [BURN]], 500);
    expect(gaps.moments).toBe(3);
    expect(gaps.shortest).toEqual({ ticks: 2, from: 505, to: 507 });
    expect(gaps.gaps).toEqual([4, 2]);
    // One moment alone has no time between two.
    expect(seen([[], [BLEED], [BLEED]]).shortest).toBeNull();
    // Two changes on one tick are one moment: no time of nought between them.
    expect(seen([[], [BLEED, BURN], [BLEED, BURN]]).shortest).toBeNull();
  });

  it('counts a move only where a mark that stays stands at another place of the row laid about its middle', () => {
    // A lone mark that comes or goes moves nobody.
    expect(seen([[], [CHILL], []])).toMatchObject({ moments: 2, moves: 0 });
    // A mark that comes beside one that stays moves it; so does one that ends.
    expect(seen([[CHILL], [CHILL, SHOCK], [CHILL]])).toMatchObject({ moments: 2, moves: 2 });
    // One comes as another ends on the same tick and the one that stays keeps its place: no move.
    expect(seen([[BLEED, CHILL], [BURN, CHILL]])).toMatchObject({ moments: 1, moves: 0 });
    // The same on the other side of it: the one that stays goes from the right of two to the left of two.
    expect(seen([[BLEED, CHILL], [CHILL, SHOCK]])).toMatchObject({ moments: 1, moves: 1 });
    // The order the body's list holds them in is not the row's: the row's order is the five's own.
    expect(seen([[SHOCK, BLEED], [BLEED, SHOCK]])).toMatchObject({ moments: 0, moves: 0 });
  });

  it('counts the marks a body takes with it apart, as no end of a mark', () => {
    const gone = seen([[], [CHILL], [CHILL, ROT], null, null]);
    expect(gone).toMatchObject({ ticks: 3, begins: 2, ends: 0, moments: 2, goneWithBody: 2 });
    // The body back (a boss that leaves and comes again): what it shows then began while it was away.
    const back = seen([[CHILL], null, [CHILL, ROT], [ROT]]);
    expect(back).toMatchObject({ ticks: 3, begins: 0, ends: 1, moments: 1, goneWithBody: 1 });
  });
});
