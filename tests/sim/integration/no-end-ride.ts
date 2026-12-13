// THE FIGHTER'S RIDE OF A LEVEL WHERE A BARRIER WITH NO END IS MADE (row O1991; the lead's word of Dec 8,
// 2026, 5:25 AM MT: what a throwaway probe says of such levels "stays STATED in your report until a test
// holds it or you say why none can").
// WHY: the bed's guard S2 (fills.ts) names a barrier with no end whose maker is listed no more. On the
// contract's stubs barrier-no-end.test.ts holds the guard itself. Two makers of the game raise such a
// barrier (src/sim/boss/breaker-la7.ts, the standing stone; src/sim/boss/marksman-la4.ts, the mirrors),
// and the level rides of the bed stand on the first land alone, where neither fights. Each maker has a
// test file of its own here, one ride each, so that the guard is asked on the real modules where the
// thing it watches is made.
// WHICH LEVEL: the first level of the data, in the lands' and the levels' own order, whose row holds a
// fight of the maker's card. The card is named by its name, the plan's own word, and found in the data:
// no number of the game is typed.
// THE RIDE, as level-ride.ts: the bed's fighter (bed.ts, FightRider), the bed's first seed, the bed's start
// with the level's id in its place, no save's first run, kept alive, at a view of 1 BY NAME (ZOOM_NONE: no
// clause here is a clause of the view). The cap is the bed's own: twice the level's length.
// HELD, one clause a test: the ride ends by a Clear before the cap; the maker's fight ended by a kill, so
// the maker left the field within the ride; a barrier with no end stood on a tick of the ride (the watch's
// own count, NO_END_FACT of fills.ts: without it the ride would ask nothing of S2); the bed's guards find
// no fault at any tick, S2 among them.
// AND, where the plan gives the maker ONE such thing (the caller says so, with the plan's line): no tick of
// the ride saw two barriers with no end of one maker and one kind stand together (the watch's count,
// TWO_OF_ONE_FACT of fills.ts; row O1991, "a second barrier where one should stand", the keeper's PICK
// 1835 (1) of Dec 12, 2026). Not asked of a maker whose card gives it many (the mirrors).
// NOT HELD: the other levels of the same maker and its stronger form; the second seed; the data's own
// start of the view; a ride that is not kept alive; a second barrier where one should stand for a maker
// of many.
import { beforeAll, describe, expect, it } from 'vitest';
import { NO_TICK, ZOOM_NONE, levelId, ticksOf } from '../../../src/sim/index';
import type { LevelId, RunStart } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, bedRun, data, start } from './bed';
import type { BedRun } from './bed';
import { NO_END_FACT, TWO_OF_ONE_FACT } from './fills';
import { BED_MS } from './limits';

/** Counts of the tests, no number of the game. */
const NONE = 0;
/** The cap of a ride in the level's lengths, as the bed's own CAP_STEPS: a bound, not a figure of a rule. */
const CAP_LENGTHS = 2;

/** The bed's first seed. */
const SEED = BED_SEEDS[NONE];

/** The first level of the data whose row holds a fight of the card, with the fight's place in that row; null where none does. */
function firstLevelOf(card: string): { id: LevelId; fight: number } | null {
  for (const land of data.tables.levels) {
    for (const row of land.levels) {
      const id = levelId({ land: land.number, level: row.level });
      const fight = data.level(id).fights.findIndex((f) => f.card === card);
      if (fight >= NONE) return { id, fight };
    }
  }
  return null;
}

/**
 * The tests of the fighter's ride of the first level where the body of the card `card` fights: a maker of a
 * barrier with no end. `one`: the plan gives this maker one such thing, never two at once.
 */
export function noEndRide(card: string, one = false): void {
  const at = firstLevelOf(card);
  if (at === null) throw new Error(`no level of the data holds a fight of the card ${card}`);
  const { id, fight } = at;
  const level = data.level(id);
  const cap = CAP_LENGTHS * ticksOf(level.lengthS);
  const START: RunStart = { ...start, level: id, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };

  describe(`the fighter's ride of ${id}, where ${card} raises a barrier with no end: the real modules, kept alive, a view of 1`, () => {
    let run: BedRun;

    beforeAll(() => {
      run = bedRun(`the fighter on ${id}, where ${card} fights, seed ${SEED}, a view of 1`, SEED, new FightRider(), { start: START, capSteps: cap });
      console.log(`  the fighter on ${id} (${card}, the fight ${fight} of ${level.fights.length}): ${run.steps} steps of a cap of ${cap}, the end ${run.file.end?.route ?? 'none'} on the world's tick ${run.file.end?.tick ?? 'none'}; kills on ${run.facts.boss.killTicks.join(', ') || 'none'}; a barrier with no end stood on ${run.facts.fills.written[NO_END_FACT] ?? NONE} ticks, two of one maker and one kind on ${run.facts.fills.written[TWO_OF_ONE_FACT] ?? NONE}; ${run.faultCount} faults of the bed`);
    }, BED_MS);

    it('the ride ends by a Clear before the cap', () => {
      expect(run.capped, run.faults.join('\n')).toBe(false);
      expect(run.steps).toBeLessThan(cap);
      expect(run.file.end?.route).toBe('clear');
    });

    it(`the fight of ${card} ended by a kill: the maker left the field within the ride`, () => {
      const kill = run.facts.boss.killTicks[fight];
      expect(kill, `the fight ${fight} of ${id}`).toBeDefined();
      expect(kill).not.toBe(NO_TICK);
    });

    it('a barrier with no end stood on a tick of the ride: the guard S2 had a thing to watch', () => {
      expect(run.facts.fills.written[NO_END_FACT] ?? NONE).toBeGreaterThan(NONE);
    });

    // A plain `if`, no skipped place: a maker of many has no such test at all.
    if (one) {
      it(`no tick of the ride saw two barriers with no end of one maker and one kind: ${card} has one`, () => {
        expect(run.facts.fills.written[TWO_OF_ONE_FACT] ?? NONE).toBe(NONE);
      });
    }

    it('the bed\'s guards find no fault at any tick of the ride, S2 among them', () => {
      expect(run.faults, `${id}: ${run.faultCount} faults`).toEqual([]);
      expect(run.faultCount).toBe(NONE);
    });
  });
}
