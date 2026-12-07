// HOW A FIGHT OF A LEVEL'S RIDE MAY END (level-ride.ts, fightEnds): the control of the clause the level
// files hold, by the lead's ruling of Dec 7, 2026, 9:17 AM MT: "every fight begun, and each ended by a kill
// or by bossEscaped of a boss whose card is a Runners. A ride where any other boss gets away, or a fight
// never ends, is red."
// WHY: on the fighter's rides of the sixth and the seventh level the Fox Plunder-Rider gets away, as his
// card lets him (game-plan/boss-cards/LA1-borderland-keep.md l.182); the clause was "its boss was killed".
// A clause made wider must still call what it called: this file hands the reader made rides, no real one.
// No ride here and no view. No number of the game is typed: the rows are the data's own rows of the first
// land's fights, the word of no tick is the contract's, the ticks are four of this file in rising order.
import { describe, expect, it } from 'vitest';
import { NO_TICK, levelId } from '../../../src/sim/index';
import { data } from './bed';
import * as helper from './level-ride';
import { rideLimit } from './limits';

// The ride's limit by the rule of limits.test.ts: a file that reads the bed, which rides the loop, names it,
// though no test of this file rides.
rideLimit();

interface Row { who: string; role?: string; giantOf?: string[]; lord?: boolean }
interface Escape { fight: number; card: string; tick: number; hp: number | null; maxHp: number | null }
interface Ends { startTicks: number[]; killTicks: number[]; escapes: Escape[] }
/** The helper's reader and its word, taken by name so that the file runs where the helper has neither yet. */
const { fightEnds, RUNNER } = helper as unknown as { fightEnds: (rows: readonly Row[], boss: Ends) => string[]; RUNNER: string };

/** The first of a list, and the first fight of a ride. */
const FIRST = 0;
/** The second fight of a ride. */
const SECOND = 1;
/** Four ticks of the made rides, in rising order: any four, read by no rule of the game. */
const [T1, T2, T3, T4] = [100, 200, 300, 400] as const;

/** Every row of a fight of the data's first land. */
const LAND = data.tables.levels[FIRST]!;
const ROWS: Row[] = LAND.levels.flatMap((l) => data.level(levelId({ land: LAND.number, level: l.level })).fights.map((f) => f.row as Row));
/** A Runner's row, a row of another role, a giant's and a lord's, each the first the land holds. */
const RUNNERS = ROWS.find((r) => r.role === RUNNER)!;
const OTHERS = ROWS.find((r) => r.role !== undefined && r.role !== RUNNER && r.lord !== true)!;
const GIANTS = ROWS.find((r) => r.giantOf !== undefined)!;
const LORDS = ROWS.find((r) => r.lord === true)!;

function escape(fight: number, tick: number): Escape {
  return { fight, card: 'a card of the test', tick, hp: null, maxHp: null };
}

describe('how a fight of a level\'s ride may end: by a kill, or by the escape of a Runner', () => {
  it('the first land holds a row of each kind the controls stand on', () => {
    for (const row of [RUNNERS, OTHERS, GIANTS, LORDS]) expect(row).toBeDefined();
    expect(RUNNERS.role).toBe(RUNNER);
    expect(OTHERS.role).not.toBe(RUNNER);
  });

  it('two fights each killed after its start, the second begun after the first\'s kill: no fault, whatever the rows', () => {
    for (const rows of [[OTHERS, RUNNERS], [GIANTS, LORDS], [RUNNERS, OTHERS]]) {
      expect(fightEnds(rows, { startTicks: [T1, T3], killTicks: [T2, T4], escapes: [] })).toEqual([]);
    }
  });

  it('a Runner who gets away after his fight began is no fault, the first fight or the second', () => {
    expect(fightEnds([RUNNERS, OTHERS], { startTicks: [T1, T3], killTicks: [NO_TICK, T4], escapes: [escape(FIRST, T2)] })).toEqual([]);
    expect(fightEnds([OTHERS, RUNNERS], { startTicks: [T1, T3], killTicks: [T2, NO_TICK], escapes: [escape(SECOND, T4)] })).toEqual([]);
  });

  it('a boss of another role, a giant or a lord who gets away is a fault', () => {
    for (const row of [OTHERS, GIANTS, LORDS]) {
      expect(fightEnds([row, RUNNERS], { startTicks: [T1, T3], killTicks: [NO_TICK, T4], escapes: [escape(FIRST, T2)] }), row.who).not.toEqual([]);
    }
  });

  it('a fight that never ends is a fault: no kill written, or no kill and no escape told, a Runner\'s too', () => {
    expect(fightEnds([OTHERS, RUNNERS], { startTicks: [T1, T3], killTicks: [T2], escapes: [] })).not.toEqual([]);
    expect(fightEnds([OTHERS, RUNNERS], { startTicks: [T1, T3], killTicks: [T2, NO_TICK], escapes: [] })).not.toEqual([]);
  });

  it('a fight that never began is a fault', () => {
    expect(fightEnds([OTHERS, RUNNERS], { startTicks: [T1], killTicks: [T2], escapes: [] })).not.toEqual([]);
    expect(fightEnds([OTHERS], { startTicks: [], killTicks: [], escapes: [] })).not.toEqual([]);
  });

  it('a fight both killed and escaped is a fault, and an escape of a fight the row does not hold', () => {
    expect(fightEnds([RUNNERS, OTHERS], { startTicks: [T1, T3], killTicks: [T2, T4], escapes: [escape(FIRST, T2)] })).not.toEqual([]);
    expect(fightEnds([RUNNERS], { startTicks: [T1], killTicks: [T2], escapes: [escape(SECOND, T3)] })).not.toEqual([]);
  });

  it('an end at or before its start is a fault, a kill\'s and an escape\'s; and a start at or before the end before it', () => {
    expect(fightEnds([OTHERS], { startTicks: [T2], killTicks: [T2], escapes: [] })).not.toEqual([]);
    expect(fightEnds([OTHERS], { startTicks: [T2], killTicks: [T1], escapes: [] })).not.toEqual([]);
    expect(fightEnds([RUNNERS], { startTicks: [T2], killTicks: [NO_TICK], escapes: [escape(FIRST, T1)] })).not.toEqual([]);
    expect(fightEnds([OTHERS, RUNNERS], { startTicks: [T1, T2], killTicks: [T2, T4], escapes: [] })).not.toEqual([]);
    expect(fightEnds([RUNNERS, OTHERS], { startTicks: [T1, T2], killTicks: [NO_TICK, T4], escapes: [escape(FIRST, T3)] })).not.toEqual([]);
  });
});
