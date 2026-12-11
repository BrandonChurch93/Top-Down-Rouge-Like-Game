// THE BODIES THAT CARRY A LAND'S RULE ARE THE THREE LESSONS OF THE LAND'S ROW (the keeper's row O2704: "seven
// typed lists of the bodies that carry a land's rule stand under src/sim/enemies, and no test holds them to
// the plan").
//
// The plan: game-plan/ENEMIES-behaviours.md l.508 to l.515, the table "What changes from one land to the
// next": each land's row names its rule and, as the lessons of its levels 1, 2 and 3, the three bodies that
// carry it (l.511 Sand Ridges, l.512 Shatter Shards, l.514 Fae Glamour, l.515 Geometric Formation); l.517:
// "Other regular bodies of that role and arena helpers keep the plain attack". The data gives the table whole
// as `landLessons` (src/data, made from the plan); the rules type the names again, each in its own file.
//
// WHAT IS HELD: for the four lists the enemies' builder has lent to nobody, that the typed list is the row's
// three lessons, in the levels' order (ridges.ts reads its shover by its place in the list, formation.ts
// names its three parts in that order). The land is found by the rule's own name, which each file reads from
// its card; no land and no body is typed here.
// WHAT IS NOT HELD: the three lists lent to the data's builder with their owner's yes of 8:51 AM MT, Dec 10,
// 2026 (lands/la2.ts, lands/la3.ts, lands/la6.ts), which he reads from the data; the giants, the named elite
// and the fight's hounds beside the lists (ridges.ts, shards.ts, glamour.ts: other lines of the plan); that a
// carrier lays its rule on a ride (tests/sim/enemies/land-rules-ride.test.ts and the lands' own rides).
import { describe, expect, it } from 'vitest';
import { dataTable } from '../../../src/data/index';
import { FORMATION_CARRIERS, FORMATION_RULE } from '../../../src/sim/enemies/formation';
import { GLAMOUR_CARRIERS, GLAMOUR_RULE } from '../../../src/sim/enemies/glamour';
import { RIDGE_CARRIERS, RIDGE_RULE } from '../../../src/sim/enemies/ridges';
import { SHARD_CARRIERS, SHARD_RULE } from '../../../src/sim/enemies/shards';

/** The time limit of a test of this file, in the machine's milliseconds: it reads the data's carried table; no number of the game. */
const READS_FILES_MS = 60_000;
/** A count of the tests, no number of the game. */
const ONE = 1;

const table = dataTable('landLessons');
/** The lessons' columns in the plan's own order: the header's cells that name a level's lesson. */
const LESSON_COLUMNS = table.header.filter((column) => column.endsWith('lesson'));
/** The rows of the table whose name is the rule's after the land's code ("LA4: Sand Ridges"). */
const rowsOf = (rule: string): string[] => table.order.filter((id) => {
  const name = table.rows[id].name;
  return name.slice(name.indexOf(':') + ONE).trim() === rule;
});
/** The three lessons of a row, in the levels' order. */
const lessonsOf = (id: string): string[] => LESSON_COLUMNS.map((column) => (table.rows as Record<string, { cells: Record<string, { raw: string }> }>)[id]!.cells[column]!.raw);

/** The four lists the rules type, each with the rule's name its own file reads from its card. */
const TYPED: readonly { file: string; rule: string; carriers: readonly string[] }[] = [
  { file: 'src/sim/enemies/ridges.ts', rule: RIDGE_RULE, carriers: RIDGE_CARRIERS },
  { file: 'src/sim/enemies/shards.ts', rule: SHARD_RULE, carriers: SHARD_CARRIERS },
  { file: 'src/sim/enemies/glamour.ts', rule: GLAMOUR_RULE, carriers: GLAMOUR_CARRIERS },
  { file: 'src/sim/enemies/formation.ts', rule: FORMATION_RULE, carriers: Object.values(FORMATION_CARRIERS) },
];

describe('the bodies that carry a land\'s rule are the three lessons of the land\'s row (ENEMIES-behaviours.md l.508 to l.515; the keeper\'s row O2704)', () => {
  it('the bed: the table gives a lesson for each of three levels, and each typed list is of a rule of its own', { timeout: READS_FILES_MS }, () => {
    expect(LESSON_COLUMNS.length).toBe(TYPED[0]!.carriers.length);
    expect(new Set(TYPED.map((t) => t.rule)).size).toBe(TYPED.length);
    for (const t of TYPED) expect(t.rule.length, `${t.file}: the rule's name`).toBeGreaterThan(0);
  });

  for (const t of TYPED) {
    it(`${t.file}: its rule names one row of the table, and its typed carriers are that row's lessons in the levels' order`, { timeout: READS_FILES_MS }, () => {
      const rows = rowsOf(t.rule);
      expect(rows.length, `the rows of the table named "${t.rule}"`).toBe(ONE);
      expect([...t.carriers], `${t.file}: the carriers of ${t.rule}`).toEqual(lessonsOf(rows[0]!));
    });
  }
});
