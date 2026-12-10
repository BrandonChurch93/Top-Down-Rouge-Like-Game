// The order of the lessons of a level of Land 8 against the plan's table of first meetings
// (game-plan/ENEMIES-behaviours.md l.705 to l.714, the row LA8; l.703: "In each two-item cell the comma is
// order, not simultaneity"; l.646: "`Lesson A` means the first new regular role in that level's first-meeting
// entry ...; `Lesson B` means the second").
//
// CURED (Dec 9, 2026) by the enemies builder's 807f9be3 on agent/enemies-level4 (the director; the keeper's
// row O2359): the test below stood as EXPECTED FAIL D1 until the join over that sha, where its mark and its
// row left (R53). What follows is what the rules did before it.
// What the rules did (src/sim/director/plan-of-level.ts, lessonRoles over newRoles "in roster order"):
// the lessons of a level were its new roles in the order of the roster's rows, not of the cell. On level 4 of
// the land the roster lists the War Banner (Standard of Dawn) before the Flier (Winged Sentinel), so the
// Standard is taught first and the Sentinel second, where the cell says "Flier, War Banner". MEASURED in a
// ride of LA8.4 by the test rider (tests/lands/la8/ride.ts, the riders' first seed), Dec 9, 2026: the first
// Standard of Dawn arrived at 60 s of the level and the first Winged Sentinel at 180 s.
//
// No number of the game is typed here: the cells
// are the plan's own (src/data/plan-tables), the levels are the data's.
import { describe, expect, it, vi } from 'vitest';
import { levels, planTable } from '../../../src/data/index';
import { levelId, makeFixture } from '../../../src/sim/contract/index';
import type { LevelData } from '../../../src/sim/contract/index';
import { lessonRoles, rowsOfLevel } from '../../../src/sim/director/index';

/**
 * The time limit of one test of this file, in the machine's milliseconds: a limit of the test's own and no
 * number of the game (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack,
 * a carried file ...; none stands on vitest's own 5,000"). It rides no loop.
 */
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

/** The land of this folder, by its code in the plan's tables. */
const LAND = 'LA8';
const { data } = makeFixture();
const mine: LevelData[] = levels
  .flatMap((land) => land.levels.map((l) => data.level(levelId({ land: land.number, level: l.level }))))
  .filter((l) => l.landCode === LAND);

/** The plan's table of first meetings: the one of the behaviours file whose first column is the land and whose others are levels. */
const table = planTable('ENEMIES-behaviours').tables.find((t) => t.header[0] === 'Land' && t.header.slice(1).every((h) => /^L\d+,/.test(h)))!;
const row = table.rows.find((r) => r[0] === LAND)!;
/** The cell of a level: its roles in the cell's own order. A cell of an event's lesson names no regular role in order. */
function cell(level: number): string[] | null {
  const at = table.header.findIndex((h) => h.startsWith(`L${level},`));
  if (at < 0) return null;
  return row[at]!.split(',').map((w) => w.trim());
}

describe('Land 8: the lessons of a level come in the order of its cell of first meetings (ENEMIES-behaviours.md l.703, l.714)', () => {
  it('the table is found and holds the land\'s row, a cell a level of the table', () => {
    expect(table, 'the table of first meetings').toBeDefined();
    expect(row, LAND).toBeDefined();
    expect(row.length).toBe(table.header.length);
    expect(mine.length).toBeGreaterThan(0);
  });

  it('on every level the cell names, the lessons are the cell\'s roles in the cell\'s order, less the ones the level\'s first row teaches', () => {
    const differences: string[] = [];
    for (const level of mine) {
      const roles = cell(level.level);
      if (roles === null) continue;
      const first = rowsOfLevel(level).filter((r) => r.startS === 0).flatMap((r) => r.slots.flatMap((s) => s.alternatives.map((a) => a.role as string)));
      const asked = roles.filter((role) => !first.includes(role));
      const got = lessonRoles(data, level);
      // The same roles, whatever the order: a cell this test cannot read is not called a difference of order.
      if ([...asked].sort().join('|') !== [...got].sort().join('|')) continue;
      if (asked.join('|') !== got.join('|')) differences.push(`${level.id}: the cell says "${asked.join(', ')}", the director teaches "${got.join(', ')}"`);
    }
    expect(differences).toEqual([]);
  });

  it('the cells of two roles are all read: no level of two lessons is passed over by the test above', () => {
    for (const level of mine) {
      const roles = cell(level.level);
      if (roles === null || lessonRoles(data, level).length < roles.length) continue;
      expect([...lessonRoles(data, level)].sort(), level.id).toEqual([...roles].sort());
    }
  });
});
