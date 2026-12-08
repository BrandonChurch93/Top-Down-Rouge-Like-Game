// MARKS 149: THE COUNT OF A BOSS'S ROW ON MAIN'S RIDES, HELD (the lead's order of Dec 8, 2026, 1:54 AM MT:
// "turn the probe into a test of the tool on mains rides as they are now (the 801 moments), so the figures
// are MEASURED").
// WHAT IS HELD: tests/world/marks/boss-row-rides.json is the file dev/boss-row-count.mjs wrote of the rides
// of main 17fae168 (round T58): for each fight every change of the boss's row, by the rules alone. This test
// hands those changes to the counter again (dev/row-changes.ts) and holds the figures the tool printed, and
// the moves of a row grown from a left end in each order of the five.
// WHAT IS NOT HELD HERE, and why: this test plays no ride (21 rides, 708,441 steps: some 13 minutes alone)
// and reads no ride's file, so it does not go red when a round records the rides anew: the record is of
// the rides it names, each by its sha256, and the tool says whether they are still the tree's
// (dev/boss-row-count.mjs --pins tests/world/marks/boss-row-rides.json; a tool's run, not a test).
import { describe, expect, it, vi } from 'vitest';
import { BAR_ROW_ORDERS } from '../../../src/world/marks/dev/status-bar';
import { movesInOrder, rowWatch, type RowChange } from '../../../src/world/marks/dev/row-changes';
import { STATUS_MARK_LOOKS, type StatusMarkLook } from '../../../src/world/marks/status';
import record from './boss-row-rides.json';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The time one clause may take, in milliseconds: a named number of this file's own. */
const LIMIT_MS = 20000;

interface Fight { fight: number; card: string; ticks: number; begins: number; ends: number; moments: number; moves: number; movesLeft: number; most: number; changes: RowChange[] }
interface Ride { ride: string; sha256: string; steps: number; fights: Fight[] }
const RECORD = record as unknown as { of: string; stepHz: number; rides: Ride[] };
/** The fights whose body stood, with their rides. */
const fights = (): { ride: string; f: Fight }[] => RECORD.rides.flatMap((r) => r.fights.filter((f) => f.ticks > 0).map((f) => ({ ride: r.ride, f })));

/** THE COUNT'S FIGURES, as the tool printed them on main 17fae168 (out/work/marks/run/m148-count.log): the record's own, no number of the game. */
const COUNT = { rides: 21, ridesWithNoFight: 2, steps: 708441, fights: 34, moments: 801, begins: 446, ends: 376, moves: 567, movesLeft: 139 } as const;
/** The changes of each mark over all the fights. */
const BY_MARK: Record<StatusMarkLook, number> = { bleed: 245, burn: 16, chill: 152, rot: 49, shock: 360 };
/** The moments that move a staying mark in a row grown from a left end, in an order: the contract's, the offered one, the kinds that change most last, the fewest and the most of all orders. */
const ORDERS = { contract: 139, calm: 64, mostLast: 166, fewest: 61, most: 517 } as const;
const FEWEST: readonly StatusMarkLook[] = ['rot', 'bleed', 'burn', 'chill', 'shock'];

/** Every order of the five. */
function orders(of: readonly StatusMarkLook[] = STATUS_MARK_LOOKS): StatusMarkLook[][] {
  if (of.length <= 1) return [[...of]];
  return of.flatMap((look, i) => orders([...of.slice(0, i), ...of.slice(i + 1)]).map((rest) => [look, ...rest]));
}
/** The moves of all the fights in an order. */
const movesIn = (order: readonly StatusMarkLook[]): number => fights().reduce((sum, { f }) => sum + movesInOrder(f.changes, order), 0);

describe('the count of a boss\'s row on the rides of main 17fae168, held (MARKS 149)', () => {
  it('the record names what it is of and each ride by its sha256; it holds the rides, the steps and the fights the tool printed', { timeout: LIMIT_MS }, () => {
    expect(RECORD.of).toContain('17fae1689f179d3a9914e6574024154ef6e00274');
    expect(RECORD.rides.length).toBe(COUNT.rides);
    for (const r of RECORD.rides) expect(r.sha256, r.ride).toMatch(/^[0-9a-f]{64}$/);
    expect(new Set(RECORD.rides.map((r) => r.ride)).size).toBe(COUNT.rides);
    expect(RECORD.rides.filter((r) => r.fights.length === 0).length).toBe(COUNT.ridesWithNoFight);
    expect(RECORD.rides.reduce((sum, r) => sum + r.steps, 0)).toBe(COUNT.steps);
    expect(fights().length).toBe(COUNT.fights);
  });

  it('the changes of each fight, handed to the counter again as the rows they make, give back the fight\'s own figures; over all the fights they are the count\'s', { timeout: LIMIT_MS }, () => {
    const sum = { moments: 0, begins: 0, ends: 0, moves: 0, movesLeft: 0 };
    const byMark = new Map<StatusMarkLook, number>(STATUS_MARK_LOOKS.map((look) => [look, 0]));
    for (const { ride, f } of fights()) {
      const watch = rowWatch();
      const row = new Set<StatusMarkLook>();
      watch.see((f.changes[0]?.tick ?? 0) - 1, []);
      for (let i = 0; i < f.changes.length;) {
        const tick = f.changes[i]!.tick;
        for (; i < f.changes.length && f.changes[i]!.tick === tick; i += 1) {
          const c = f.changes[i]!;
          expect((c.kind === 'begins') !== row.has(c.look), `${ride} fight ${f.fight}: at tick ${tick} ${c.look} ${c.kind} twice`).toBe(true);
          if (c.kind === 'begins') row.add(c.look); else row.delete(c.look);
          byMark.set(c.look, byMark.get(c.look)! + 1);
        }
        watch.see(tick, [...row]);
      }
      const t = watch.told();
      expect({ begins: t.begins, ends: t.ends, moments: t.moments, moves: t.moves, movesLeft: t.movesLeft, most: t.most }, `${ride} fight ${f.fight}`).toEqual({ begins: f.begins, ends: f.ends, moments: f.moments, moves: f.moves, movesLeft: f.movesLeft, most: f.most });
      for (const key of ['moments', 'begins', 'ends', 'moves', 'movesLeft'] as const) sum[key] += t[key];
    }
    expect(sum).toEqual({ moments: COUNT.moments, begins: COUNT.begins, ends: COUNT.ends, moves: COUNT.moves, movesLeft: COUNT.movesLeft });
    expect(Object.fromEntries(byMark)).toEqual(BY_MARK);
  });

  it('from a left end: the contract\'s order moves a staying mark at the count\'s moments, the offered order at fewer, the kinds that change most last at more; the fewest and the most of all orders', { timeout: LIMIT_MS }, () => {
    expect(movesIn(BAR_ROW_ORDERS.contract)).toBe(ORDERS.contract);
    expect(ORDERS.contract).toBe(COUNT.movesLeft);
    expect([...BAR_ROW_ORDERS.calm]).toEqual(['rot', 'burn', 'bleed', 'chill', 'shock']);
    expect(movesIn(BAR_ROW_ORDERS.calm)).toBe(ORDERS.calm);
    // The kinds that change most last: the order is made here from the record's own changes by mark, not typed.
    const mostLast = [...STATUS_MARK_LOOKS].sort((p, q) => BY_MARK[p] - BY_MARK[q]);
    expect(mostLast).toEqual(['burn', 'rot', 'chill', 'bleed', 'shock']);
    expect(movesIn(mostLast)).toBe(ORDERS.mostLast);
    const all = orders().map((order) => ({ order, moves: movesIn(order) })).sort((p, q) => p.moves - q.moves);
    expect(all.length).toBe(120);
    expect(all[0]).toEqual({ order: FEWEST, moves: ORDERS.fewest });
    expect(all[1]!.moves, 'the fewest is one order alone').toBeGreaterThan(ORDERS.fewest);
    expect(all[all.length - 1]!.moves).toBe(ORDERS.most);
    expect(all[all.length - 1]!.order[0], 'the most: Shock first').toBe('shock');
    // Where the offered order stands among the 120.
    expect(all.filter((o) => o.moves < ORDERS.calm).length).toBe(2);
  });
});
