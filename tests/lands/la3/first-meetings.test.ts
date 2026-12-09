// LAND 3, A DIFFERENCE: THE ORDER OF THE TWO LESSONS OF LEVEL 4.
// The plan: game-plan/ENEMIES-behaviours.md l.701 to l.714, "First meetings in the ten levels of each land", l.703:
// "In each two-item cell the comma is order, not simultaneity", and the land's row reads on level 4
// "Flier, War Banner"; l.646: "`Lesson A` means the first new regular role in that level's first-meeting
// entry (Pack Flanker on level 1, because minute zero teaches Swarmer); `Lesson B` means the second".
// The build on main 988badfc: the lessons are taken in the order of the roster's bodies
// (src/sim/director/plan-of-level.ts, newRoles and lessonRoles: "in roster order"), and the roster writes
// the Swamp Hag before the Plague Mosquito, so level 4 teaches the War Banner first and the Flier second.
// The first part reads the director's own word of the lessons against the plan's table as the data carries
// it (src/data/plan-tables). The second plays THE REAL LOOP of each level whose cell is written in another
// order than the roster, at a view of 1 by name, from its first tick until both roles have arrived, and
// holds which arrived first.
// Every number of the game is read from the data. The cure is the director's owner's (enemies_builder).
// THE DIFFERENCE IS CARRIED AS EXPECTED FAILS (the lead's rule R47 of 3:41 PM MT, Dec 9, 2026: "a land head
// rides a round only green. Each difference is an expected fail (it.fails) named EXPECTED FAIL Dn (plan
// lines; whose cure it is): what it holds"; "the owner of the cure takes mark and row out in the sha of the
// cure"). The cells written in another order than the roster (`parted`, worked out from the data, no level
// typed) are where the two orders part: on them both clauses are expected fails, asserting what the plan
// asks; on every other cell the first clause is a plain test. Each has its row in tests/tools/skips.list.ts.
// TO FLIP ONE: write `it.each` for `it.fails.each`, take "EXPECTED FAIL D3 (...): " off its name and its row
// out of the list; once the cure makes a clause pass, vitest reds its expected fail until that is done.
import { describe, expect, it, vi } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId } from '../../../src/sim/index';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import type { InputBody, State } from '../../../src/sim/contract/index';
import { planTable } from '../../../src/data/index';
import { lessonRoles, newRoles, roleOfBody, rowsOfLevel, slotRoles } from '../../../src/sim/director/index';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop"). PICK (no line of the plan): the least
 * the rule names. A limit of the clock only: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const data = buildData();
const LAND = 'LA3';
const SEED = 20261209;
/** The plan's table, by the words of its section and of its first column (ENEMIES-behaviours.md l.701, l.705). */
const SECTION = 'First meetings in the ten levels of each land';
const FIRST_COLUMN = 'Land';

/**
 * What the standing knight answers a screen that waits on him, so that the ride goes on (a foe that falls to
 * another foe's blast pays experience): a hand is skipped, a chest is taken as it lies, a fall is risen from.
 */
function answer(state: State): InputBody[] {
  const overlay = state.run.overlay;
  if (overlay === null || state.run.gateTick < overlay.inputFrom) return [];
  if (overlay.kind === 'hand') return [{ type: 'skip' }];
  if (overlay.kind === 'chest') return [overlay.stage === 'choice' ? { type: 'prompt', prompt: 'chestChoice', choice: overlay.choices[0] ?? null } : { type: 'prompt', prompt: 'chestCollect' }];
  return [{ type: 'prompt', prompt: 'revive', rise: true }];
}

/** The land's cells of the plan's table: the level a column names ("L4, air plus one") and the roles of its cell, in the cell's order. */
function cells(): { level: number; roles: string[] }[] {
  const table = planTable('ENEMIES-behaviours').tables.find((t) => t.section[t.section.length - 1] === SECTION && t.header[0] === FIRST_COLUMN);
  if (!table) throw new Error(`the data carries no table of "${SECTION}"`);
  const row = table.rows.find((r) => r[0] === LAND);
  if (!row) throw new Error(`the table of "${SECTION}" holds no row of ${LAND}`);
  return table.header.slice(1).map((head, i) => {
    const level = /^L(\d+)\b/.exec(head);
    if (!level) throw new Error(`the column "${head}" names no level`);
    return { level: Number(level[1]), roles: row[i + 1]!.split(',').map((w) => w.trim()) };
  });
}

/**
 * The lessons a cell asks, in the cell's order (l.646): its roles, less the ones the row of the level's first
 * second teaches ("minute zero teaches Swarmer") and the ones no row of the minute pattern names (the gold
 * runner's: "An event-only lesson does not fill a regular slot").
 */
function lessonsOf(level: number, roles: readonly string[]): string[] {
  const row = data.level(`${LAND}.${level}` as LevelId);
  const first = rowsOfLevel(row).filter((r) => r.startS === 0).flatMap((r) => r.slots.flatMap((s) => s.alternatives.map((a) => a.role as string)));
  const regular = slotRoles();
  return roles.filter((role) => regular.has(role) && !first.includes(role));
}

describe(`Land 3: the lessons of a level come in the order of its first-meeting cell (ENEMIES-behaviours.md l.703, "the comma is order")`, () => {
  const land = cells();

  it('the table of the data names the land, and a cell of two lessons at least', () => {
    expect(land.length).toBeGreaterThan(0);
    expect(land.some((c) => lessonsOf(c.level, c.roles).length > 1)).toBe(true);
  });

  // The cells whose order is not the roster's own: there the two orders part, and the ride shows which the level takes.
  const parted = land.filter((c) => {
    const asked = lessonsOf(c.level, c.roles);
    const roster = newRoles(data, data.level(`${LAND}.${c.level}` as LevelId)).filter((role) => asked.includes(role));
    return asked.length > 1 && asked.some((role, i) => roster[i] !== role);
  });
  const rowsOf = (list: typeof land) => list.map((c) => [c.level, c.roles.join(', '), c] as const);
  /** The first clause on a cell: the director's own word of the lessons is the cell's, in the cell's order. */
  const lessonsHeld = (cell: (typeof land)[number]): void => {
    const row = data.level(`${LAND}.${cell.level}` as LevelId);
    expect(lessonRoles(data, row)).toEqual(lessonsOf(cell.level, cell.roles));
  };

  it.each(rowsOf(land.filter((c) => !parted.includes(c))))("level %i (\"%s\"): the director's lessons are the cell's, in the cell's order", (_level, _said, cell) => {
    lessonsHeld(cell);
  });

  it.fails.each(rowsOf(parted))("EXPECTED FAIL D3 (game-plan/ENEMIES-behaviours.md l.703, l.709, l.646; the cure is enemies_builder's, the director): level %i (\"%s\"): the director's lessons are the cell's, in the cell's order", (_level, _said, cell) => {
    lessonsHeld(cell);
  });

  it('a cell of the land at least is written in another order than the roster (else the ride below holds nothing)', () => {
    expect(parted.length).toBeGreaterThan(0);
  });

  it.fails.each(rowsOf(parted))("EXPECTED FAIL D3 (game-plan/ENEMIES-behaviours.md l.703, l.709, l.646; the cure is enemies_builder's, the director): level %i (\"%s\") in the real loop: the first role of the cell arrives before the second", (_level, _said, cell) => {
    const [first, second] = lessonsOf(cell.level, cell.roles) as [string, string];
    const id = `${LAND}.${cell.level}` as LevelId;
    const row = data.level(id);
    const modules = buildModules();
    const sim = createSim({ ...firstRideStart(data), level: id, firstRun: false, fieldZoomStart: ZOOM_NONE }, SEED, 'computer', modules);
    const { state, ctx } = sim;
    // The knight stands, carries no weapon and is made whole before every step: the case asks who arrives, not who lives.
    state.build.weapons = [];
    modules.weapons.rebuild(state, ctx);
    const met = new Map<string, number>();
    // The ride ends when both have arrived, or at the level's first fight (the lessons of a level stand before it).
    const most = ctx.ticks(Math.min(...row.fights.map((f) => f.atS)));
    for (let i = 0; i < most && !(met.has(first) && met.has(second)); i++) {
      state.rider.hp = state.rider.maxHp;
      for (const e of sim.step(answer(state)).events) {
        if (e.type !== 'enemySpawned' || e.form !== 'regular') continue;
        const role = roleOfBody(data, row, e.body);
        if (role !== null && !met.has(role)) met.set(role, state.clock.tick);
      }
    }
    expect(met.has(first), `${first} arrived before the level's first fight`).toBe(true);
    expect(met.has(second), `${second} arrived before the level's first fight`).toBe(true);
    expect(met.get(first)!, `${first} at tick ${met.get(first)}, ${second} at tick ${met.get(second)}`).toBeLessThan(met.get(second)!);
  });
});
