// LAND 4, THE ORDER OF A LEVEL'S TWO LESSONS (the team of Land 4; the cure is the director's owner's).
// game-plan/ENEMIES-behaviours.md l.646: "`Lesson A` means the first new regular role in that level's
// first-meeting entry (Pack Flanker on level 1, because minute zero teaches Swarmer); `Lesson B` means the
// second. The lesson slot itself may debut that role, never a different untaught one."
// l.703: "In each two-item cell the comma is order, not simultaneity."
// l.709, the row of this land: "| LA4 | Swarmer, Pack Flanker | Heavy Shieldbearer, Skirmisher | Sapper,
// Telegraphed Charger | Flier, Summoner | Splitter | Burrower |".
// THE CLAUSE HELD, one: on a level of this land whose entry holds two regular roles new on it, the first body
// of the entry's first role comes onto the field before the first body of its second.
// WHY IT IS ASKED: the ride of LA4.4 (tests/lands/la4/rides/) met the Mirage Priest, the land's Summoner, in
// the minute of Lesson A and the Desert Roc-Chick, its Flier, in the minute of Lesson B: the entry's order
// turned round. The director reads the new roles in the roster's order (src/sim/director/plan-of-level.ts,
// newRoles: "in roster order"), and the roster writes this land's Summoner before its Flier.
// THE RIDE: the real loop with every module of the game (buildModules), the integration bed's fighter
// (tests/sim/integration/bed.ts, FightRider) kept alive, a save that is past its first ride, at a view of 1
// BY NAME (ZOOM_NONE), from the level's first second to the end of the last minute row that names a lesson.
// (On the director's own bed, where nobody kills, the second lesson's body of the fourth level did not come
// inside those minutes at all, MEASURED Dec 9, 2026: this file asks the order as a player meets it.)
// No number of the game is typed: the land is found by its code, the levels and their entries are the plan's
// table as the data carries it, the roles of a body are the state's, and the rows are the data's.
// CARRIED AS AN EXPECTED FAIL (the lead's rule R47 of Dec 9, 2026, 3:41 PM MT: "a land head rides a round only
// green. Each difference is an expected fail (it.fails) named EXPECTED FAIL Dn (plan lines; whose cure it is):
// what it holds"; its row stands in tests/tools/skips.list.ts). The clause asserts what the plan asks and fails
// FOR ITS OWN REASON; no expect is loosened. THE OWNER OF THE CURE takes the mark and the row out in the sha of
// the cure: write `it` for `it.fails`; vitest reds the expected fail once the cure has made the clause hold.
import { describe, expect, it, vi } from 'vitest';
import { minuteRows } from '../../../src/data/index';
import { planTable } from '../../../src/data/plan-tables';
import { ZOOM_NONE, buildModules, createSim, ticksOf } from '../../../src/sim/index';
import type { LevelId, RunStart } from '../../../src/sim/index';
import { FightRider, start } from '../../sim/integration/bed';

/** The limit of one test of this file, of its own (the lead's rule (1) of Dec 4, 2026: a ride of the real loop). */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

/** The land's code: a name of the data, no number of the game. */
const LAND = 'LA4';
/** A seed of this file: any whole number. */
const SEED = 20261209;
const NONE = 0;
/** How many roles an entry of two lessons holds: a count of this file's question, no number of the game. */
const PAIR = 2;
/** The tick a role was never seen on. */
const NEVER = -1;
/** One second, to turn ticks into seconds for the printed line: a unit, no number of the game. */
const S_ONE = 1;
/** The cap of a ride in the level's lengths, as the bed's own: a bound, not a figure of a rule. */
const CAP_LENGTHS = 2;
/** The word a minute row gives a lesson's slot (l.646). */
const LESSON = /^Lesson /;

const table = planTable('ENEMIES-behaviours').tables.find((t) => t.header[NONE] === 'Land' && t.header.some((h) => /pursuit/.test(h)));
const entryRow = (table?.rows as unknown as string[][] | undefined)?.find((r) => r[NONE] === LAND);

/** The regular roles a minute row may send: the names its slots write, in either column. */
const slotNames = new Set([...minuteRows('run'), ...minuteRows('lord')].flatMap((r) => r.slots.flatMap((s) => s.alternatives.map((a) => a.role as string))));
/** The end, in the wave's seconds, of the last row of a level's column that names a lesson. */
function lessonsEndS(): number {
  const rows = minuteRows('run');
  const last = rows.reduce((at, r, i) => (r.slots.some((s) => s.alternatives.some((a) => LESSON.test(a.role as string))) ? i : at), NEVER);
  const next = rows[last + 1];
  if (last === NEVER || next === undefined) throw new Error('The minute pattern holds no row of a lesson with a row after it');
  return next.startS;
}

/** The levels of the land whose first-meeting entry holds two regular roles: the level's number in the land and the two, in the entry's order. */
function pairs(): { level: number; first: string; second: string }[] {
  if (!table || !entryRow) throw new Error(`The data carries no row of ${LAND} in the plan's table of first meetings`);
  const out: { level: number; first: string; second: string }[] = [];
  for (let column = NONE + 1; column < table.header.length; column++) {
    const roles = entryRow[column]!.split(',').map((w) => w.trim());
    if (roles.length !== PAIR || !roles.every((r) => slotNames.has(r))) continue;
    const level = Number(/^L(\d+),/.exec(table.header[column]!)?.[1]);
    out.push({ level, first: roles[NONE]!, second: roles[NONE + 1]! });
  }
  return out;
}

/** The cell of the plan's table of first meetings that D1 is about (ENEMIES-behaviours.md l.709, the land's fourth level). */
const OWED_ENTRY = 'Flier, Summoner';

describe(`${LAND}: the two lessons of a level come in the order of its first-meeting entry (ENEMIES-behaviours.md l.646, l.703, l.709)`, () => {
  const asked = pairs();

  it('the plan\'s table names levels of two lessons in this land', () => {
    expect(asked.length).toBeGreaterThan(NONE);
  });

  /** What the clause holds of one level of two lessons: the first of the entry's two roles is met before the second. */
  const held = ({ level, first, second }: { level: number; first: string; second: string }): void => {
    const id = `${LAND}.${level}` as LevelId;
    const from: RunStart = { ...start, level: id, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };
    const sim = createSim(from, SEED, 'computer', buildModules());
    const rider = new FightRider();
    const state = sim.state;
    const to = ticksOf(lessonsEndS());
    const seen: Record<string, number> = { [first]: NEVER, [second]: NEVER };
    // A bound on the steps: a hand or a chest holds the wave's clock, and no ride of this file runs for ever.
    let left = CAP_LENGTHS * ticksOf(sim.data.level(id).lengthS);
    while (state.clock.wave < to && state.run.end === null && left-- > NONE) {
      sim.step(rider.inputs(state));
      for (const e of state.enemies) {
        if (e.gone || e.owner !== 'enemies' || e.form === 'elite' || e.form === 'namedElite') continue;
        if (e.role in seen && seen[e.role] === NEVER) seen[e.role] = state.clock.wave;
      }
    }
    const at = (role: string): string => (seen[role] === NEVER ? 'never' : `${(seen[role]! / ticksOf(S_ONE)).toFixed(1)} s`);
    const says = `${id}: the entry "${first}, ${second}"; the first ${first} at ${at(first)} of the wave, the first ${second} at ${at(second)}`;
    console.log(`  ${says}`);
    expect(seen[first], says).not.toBe(NEVER);
    expect(seen[second], says).not.toBe(NEVER);
    expect(seen[first]!, says).toBeLessThan(seen[second]!);
  };
  /** The entry whose order the built director turns today (D1): the plan's own cell of the table, in its words. */
  const owed = asked.filter((p) => `${p.first}, ${p.second}` === OWED_ENTRY);
  const plain = asked.filter((p) => !owed.includes(p));

  it('the entry that D1 names stands in the plan\'s table of this land', () => {
    expect(owed.map((p) => `${p.first}, ${p.second}`)).toEqual([OWED_ENTRY]);
  });

  it.each(plain)('level $level: the first $first comes before the first $second', held);

  for (const p of owed) {
    it.fails('EXPECTED FAIL D1 (game-plan/ENEMIES-behaviours.md l.646, l.703, l.709; the cure is of the enemies builder, in the director): on the level whose entry is "Flier, Summoner" the first Flier comes before the first Summoner', () => held(p));
  }
});
