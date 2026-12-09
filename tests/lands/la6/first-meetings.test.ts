// The first meetings of Land 6 against the plan's table and the rides (the lead's order of Dec 9, 2026,
// 1:51 PM MT, (2): "the levels, the waves").
//
// THE PLAN. game-plan/ENEMIES-behaviours.md l.703: "The first regular lessons are local to each land. In each
// two-item cell the comma is order, not simultaneity. The roster file supplies the enemy names." Its table,
// l.711, the row of LA6: "Swarmer, Pack Flanker | Heavy Shieldbearer, Skirmisher | Sapper, Telegraphed Charger
// | Flier, War Banner | Splitter | Summoner". l.646: "`Lesson A` means the first new regular role in that
// level's first-meeting entry (Pack Flanker on level 1, because minute zero teaches Swarmer); `Lesson B` means
// the second. The lesson slot itself may debut that role, never a different untaught one." The minute pattern
// (l.651 on) names the row of each: "60 s (1:00) | Lesson A or ...", "180 s (3:00) | Lesson B or ...".
//
// WHAT IS ASKED. Each level of the table is ridden by the bots (ride.ts) until every role of its cell has been
// met as a regular of the waves, or the level's first fight is warned. The roles of a cell are first met in
// the cell's order, and the k-th lesson of the level (the cell's roles less the role the row of the first
// second teaches) is first met inside the row of the minute pattern that names that lesson.
//
// MEASURED Dec 9, 2026 on main 988badfc (seed 0, the wide window): levels 1, 2, 3, 5 and 6 hold. Level 4 does
// not: its cell is "Flier, War Banner" and the ride meets the War Banner (Banner of Ruin) in the row of
// Lesson A and the Flier (Ash Drake) in the row of Lesson B. The rules take the lessons "in roster order"
// (src/sim/director/plan-of-level.ts, newRoles and lessonRoles), and the roster of the land writes the Banner
// of Ruin (game-plan/ENEMIES-rosters.md l.666, body 69) before the Ash Drake (l.674, body 70).
//
// CARRIED AS AN EXPECTED FAIL, D2 (the lead's rule R47 of Dec 9, 2026, 3:41 PM MT: "a land head rides a round
// only green. Each difference is an expected fail (it.fails) named EXPECTED FAIL Dn (plan lines; whose cure it
// is): what it holds"; its row is in tests/tools/skips.list.ts). A level has two tests on one ride: that every
// role of its cell is met before its first fight, a plain test; and the order and the rows. The second is the
// expected fail on a level where the difference shows today: one whose lessons the roster writes in another
// order than the plan's cell (`shows`, read from the data: the rules take them "in roster order"), so no
// level is named by hand and the expected fail fails FOR ITS OWN REASON. TO FLIP IT (the owner of the cure,
// in the sha of the cure): take `shows` and the `it.fails` arm out, so that every level is a plain test, and
// take the row out of the kept list; vitest reds the expected fail from the day the cure makes it pass.
//
// No number of the game is typed: the cells are the plan's table in the data, the rows the data's minute
// pattern, the bodies the catalogue's.
import { describe, expect, it } from 'vitest';
import { catalogue, minuteRows, planTable } from '../../../src/data/index';
import type { DataId, LevelId } from '../../../src/sim/contract/index';
import { data } from '../../bots/files';
import { LOOP_MS } from '../../bots/limits';
import { rideLevel } from './ride';

const LAND = 6;
const land = data.tables.levels.find((l) => l.number === LAND)!;
const CODE = land.code;
const SEED = 0;

/** The table of the first meetings (l.705): the one table of the behaviours file whose columns are levels by "L<n>, ..." after the land. */
const LEVEL_COLUMN = /^L(\d+), /;
const meetings = planTable('ENEMIES-behaviours').tables.filter((t) => t.header[0] === 'Land' && t.header.slice(1).every((h) => LEVEL_COLUMN.test(h)));

/** The cells of this land: the level and its roles in the cell's order. */
function cells(): { level: number; roles: string[] }[] {
  const table = meetings[0]!;
  const row = table.rows.find((r) => r[0] === CODE)!;
  return table.header.slice(1).map((h, i) => ({ level: Number(LEVEL_COLUMN.exec(h)![1]), roles: row[i + 1]!.split(',').map((role) => role.trim()) }));
}

/** The body of a regular role in this land: the catalogue's bestiary row "Regular: <role>". */
function bodyOf(role: string): DataId | undefined {
  const group = catalogue[`Bestiary / ${CODE}: ${land.name}`]!;
  return group.order.find((id) => group.items[id]!['Kind and role']!.raw === `Regular: ${role}`);
}

/** The rows of the minute pattern that are a level's own, with the second each ends on. */
function rowsOf(level: number) {
  return minuteRows('run').filter((row) => row.levels.from <= level && level <= row.levels.to).map((row, i, all) => ({ row, fromS: row.startS, toS: all[i + 1]?.startS ?? Infinity }));
}
const names = (row: ReturnType<typeof rowsOf>[number]): string[] => row.row.slots.flatMap((s) => s.alternatives.map((a) => a.role as string));
/** The roles the row of a level's first second teaches (l.646, "minute zero teaches Swarmer"). */
const taughtAtZero = (level: number): string[] => rowsOf(level).filter((r) => r.fromS === 0).flatMap(names);
const LESSONS = ['Lesson A', 'Lesson B'];

describe(`Land ${LAND}: the first meetings of a level come in the order of the plan's cell (ENEMIES-behaviours.md l.703, l.711, l.646)`, () => {
  it('the premise: the data holds the one table, a row of the land, a body for every role of it, and a row of the pattern for each lesson', () => {
    expect(meetings.length).toBe(1);
    const all = cells();
    expect(all.length).toBeGreaterThan(0);
    for (const cell of all) for (const role of cell.roles) expect(bodyOf(role), `${CODE}.${cell.level} ${role}`).toBeDefined();
    for (const cell of all) {
      for (const lesson of LESSONS) expect(rowsOf(cell.level).filter((r) => names(r).includes(lesson)).length, `${CODE}.${cell.level} ${lesson}`).toBe(1);
      expect(taughtAtZero(cell.level).length).toBeGreaterThan(0);
    }
  });

  /** One ride of a level of the table: the wave second each role of its cell was first met at as a regular, and how the ride ended. */
  interface Met { stopped: boolean; thrown: string; metS: Map<DataId, number> }
  const rides = new Map<LevelId, Met>();
  function metOf(id: LevelId, roles: readonly string[]): Met {
    const had = rides.get(id);
    if (had) return had;
    const bodies = roles.map((role) => bodyOf(role)!);
    const metS = new Map<DataId, number>();
    let warned = false;
    const { ride, stopped } = rideLevel(id, SEED, {
      seen: (e, waveS) => {
        if (e.type === 'enemySpawned' && e.form === 'regular' && !metS.has(e.body)) metS.set(e.body, waveS);
        if (e.type === 'bossWarning') warned = true;
      },
      stepped: () => warned || bodies.every((b) => metS.has(b)),
    });
    const met: Met = { stopped, thrown: String(ride.thrown), metS };
    rides.set(id, met);
    return met;
  }

  /** The lessons of a cell: its roles less those the row of the first second teaches (l.646). */
  const lessonsOf = (cell: { level: number; roles: string[] }): string[] => cell.roles.filter((role) => !taughtAtZero(cell.level).includes(role));
  /** The place of a role's body in the land's roster, as the catalogue lists the bestiary. */
  const rosterPlace = (role: string): number => catalogue[`Bestiary / ${CODE}: ${land.name}`]!.order.indexOf(bodyOf(role)!);
  /** True where the difference D2 shows: the roster writes the level's lessons in another order than the plan's cell. */
  const shows = (cell: { level: number; roles: string[] }): boolean => {
    const lessons = lessonsOf(cell);
    return lessons.some((role, k) => k > 0 && rosterPlace(role) < rosterPlace(lessons[k - 1]!));
  };

  for (const cell of cells()) {
    const id = `${CODE}.${cell.level}` as LevelId;
    it(`${id}, "${cell.roles.join(', ')}": every role of the cell is met as a regular before the level's first fight`, () => {
      const met = metOf(id, cell.roles);
      expect(met.stopped, met.thrown).toBe(true);
      for (const role of cell.roles) expect(met.metS.has(bodyOf(role)!), `${role} was not met before the first fight`).toBe(true);
    }, LOOP_MS);

    const held = (): void => {
      const { metS } = metOf(id, cell.roles);
      // The cell's order.
      const order = [...cell.roles].sort((a, b) => metS.get(bodyOf(a)!)! - metS.get(bodyOf(b)!)!);
      expect(order).toEqual(cell.roles);
      // Each lesson in its own row of the pattern.
      for (const [k, role] of lessonsOf(cell).entries()) {
        const row = rowsOf(cell.level).find((r) => names(r).includes(LESSONS[k]!))!;
        const at = metS.get(bodyOf(role)!)!;
        expect(at, `${role}, ${LESSONS[k]}, first met at ${at} s`).toBeGreaterThanOrEqual(row.fromS);
        expect(at, `${role}, ${LESSONS[k]}, first met at ${at} s`).toBeLessThan(row.toS);
      }
    };
    const holds = `${id}, "${cell.roles.join(', ')}": first met in that order, each lesson in the row that names it`;
    if (shows(cell)) it.fails(`EXPECTED FAIL D2 (game-plan/ENEMIES-behaviours.md l.703, l.711, l.646; the cure is enemies_builder's, the director): ${holds}`, held, LOOP_MS);
    else it(holds, held, LOOP_MS);
  }
});
