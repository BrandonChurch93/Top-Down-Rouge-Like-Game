// The first meetings of Land 7 (game-plan/ENEMIES-behaviours.md l.700 to l.713, the table "First meetings in
// the ten levels of each land", the row LA7) against what the director teaches on each level (the lessons of
// src/sim/director/plan-of-level.ts, lessonRoles): the Land 7 team's reading of the plan against the rules
// (the lead's order of Dec 9, 2026, 1:51 PM MT: "each difference is a failing test in tests/lands/la7/").
//
// THE DIFFERENCE HELD HERE: l.703 "In each two-item cell the comma is order, not simultaneity" and l.646
// "`Lesson A` means the first new regular role in that level's first-meeting entry ...; `Lesson B` means the
// second". The cell of the land's level 4 reads "Flier, War Banner". The director takes a level's lessons in
// the ROSTER's order (ENEMIES-rosters.md numbers the Gloom Piper, the War Banner, before the Gorget Moth, the
// Flier), so on the level the War Banner is Lesson A and the Flier Lesson B. MEASURED in the ride of LA7.4
// (tests/lands/la7/rides/LA7.4-met.md): the Gloom Piper is first born at minute 1, the Gorget Moth at minute 3.
// The cure is the director's owner's (the enemies builder; the same of every land whose cell and roster
// disagree): this file names the plan's line and asks nothing of how.
//
// Every role is a word of the plan's table or of the rosters; no number of the game is typed: a level's
// number is the one its column's heading opens with.
import { describe, expect, it, vi } from 'vitest';
import { minuteRows, planTable } from '../../../src/data/index';
import { levelId, makeFixture } from '../../../src/sim/contract/index';
import type { LevelData } from '../../../src/sim/contract/index';
import { lessonRoles, newRoles, slotRoles } from '../../../src/sim/director/index';
import { LA7_READ_MS } from './limits';
import { LAND_CODE, land } from './ride';

vi.setConfig({ testTimeout: LA7_READ_MS });

const { data } = makeFixture();

/** The plan's table of first meetings: the one whose first column is the land and whose row names this land. */
const TABLE = planTable('ENEMIES-behaviours').tables.find((t) => t.rows.some((r) => r[0] === LAND_CODE) && t.header.some((h) => /^L\d+,/.test(h)));
if (!TABLE) throw new Error(`the data holds no table of first meetings with a row ${LAND_CODE}`);
const ROW = TABLE.rows.find((r) => r[0] === LAND_CODE)!;

interface Cell {
  /** The level its column's heading opens with ("L4, air plus one"). */
  level: LevelData;
  /** The roles of the cell in the order written: "the comma is order" (l.703). */
  roles: string[];
}
const CELLS: Cell[] = TABLE.header.flatMap((heading, i) => {
  const n = /^L(\d+),/.exec(heading);
  if (!n) return [];
  const level = data.level(levelId({ land: land.number, level: Number(n[1]) }));
  // A cell may gloss a role in brackets or name an event of one (LA1's "Carrion Crow-Swarm local event
  // (Swarmer)"): the roles of a cell are its comma's parts, each as written.
  return [{ level, roles: String(ROW[i]).split(',').map((r) => r.trim()) }];
});

/** The roles the first second of a level's pattern teaches (l.646, "minute zero teaches Swarmer"): no lesson is theirs. */
const atNought = (level: LevelData): string[] =>
  [...minuteRows('run'), ...minuteRows('lord')]
    .filter((r) => r.levels.from <= level.level && level.level <= r.levels.to && r.startS === 0)
    .flatMap((r) => r.slots.flatMap((s) => s.alternatives.map((a) => a.role as string)));
/** The lessons the cell asks of a level, in the cell's order: its roles that have a slot and are not taught at nought. */
const asked = (cell: Cell): string[] => cell.roles.filter((role) => slotRoles().has(role) && !atNought(cell.level).includes(role));

describe('the first meetings of Land 7 (ENEMIES-behaviours.md l.705 to l.713, the row LA7) and the director\'s lessons', () => {
  it('the table names a cell for a level of the land, and each is a level the data holds', () => {
    expect(CELLS.length).toBeGreaterThan(0);
    for (const cell of CELLS) expect(cell.level.landCode, cell.level.id).toBe(LAND_CODE);
  });

  it('on every level of the table the roster first meets the roles of the cell, the order aside', () => {
    for (const cell of CELLS) expect([...newRoles(data, cell.level)].sort(), cell.level.id).toEqual([...cell.roles].sort());
  });

  it('on every level of the table the lessons are the cell\'s roles that have a slot, the order aside', () => {
    for (const cell of CELLS) expect([...lessonRoles(data, cell.level)].sort(), cell.level.id).toEqual([...asked(cell)].sort());
  });

  it('a cell of the land holds two lessons: the order of a cell is asked of something', () => {
    expect(CELLS.some((cell) => asked(cell).length > 1)).toBe(true);
  });

  // RULE R47 (the lead, 3:41 PM MT, Dec 9, 2026): a difference is an expected fail that names its code, its
  // lines of the plan and the owner of its cure, in the form Land 2 wrote (tests/lands/la2/level.ts, owedName);
  // its row stands in tests/tools/skips.list.ts. The owner of the cure writes `it` for `it.fails` and takes
  // the row out in the sha of the cure: vitest reds this place when the cure has made it pass.
  it.fails('EXPECTED FAIL D1 (game-plan/ENEMIES-behaviours.md l.703, l.713, l.646; the cure is enemies_builder\'s, the director): on every level of the table the lessons come in the cell\'s order', () => {
    for (const cell of CELLS) expect(lessonRoles(data, cell.level), cell.level.id).toEqual(asked(cell));
  });
});
