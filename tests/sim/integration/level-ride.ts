// THE FIGHTER'S RIDE OF A LEVEL OF THE FIRST LAND: one whole ride of the bed's fighter (bed.ts, FightRider;
// tests/sim/integration/fight-rider.test.ts holds that he is what his name says) on one level, on the real
// modules, under the bed's guards at every tick. Each level has a test file of its own, so that the rides
// are ridden side by side and a red names its level.
// WHY: the bed's whole rides stand on the first level alone; the levels after it were ridden by no test
// of the bed. A player who clears the first level meets the next within his first sitting.
// THE LEVELS THAT HAVE A FILE: the second to the fifth, and the eighth to the tenth. LEFT OUT AND NAMED:
// the sixth and the seventh. Each sends the Fox Plunder-Rider, a Runner's card whose fight may end by
// his escape and no kill (game-plan/boss-cards/LA1-borderland-keep.md l.182): on the fighter's probe of
// Dec 7, 2026 each of the two ended by a Clear with two of its three bosses killed and one escaped, so
// the clause below "its boss was killed" does not stand there as it is written. They wait for the lead's
// word on a clause that takes an escape of a Runner's card as a fight's end.
// THE RIDE: the bed's first seed; the bed's start with the level's id in its place; no save's first run
// (a level after the first is ridden by a save that cleared the first); kept alive, so that the ride is
// the level's whole length and not the fighter's skill; at a view of 1 BY NAME (ZOOM_NONE; the lead's rule
// of Dec 5, 2026, 7:56 PM MT: no clause here is a clause of the view). The cap is the bed's own: twice
// the level's length.
// HELD, one clause a test: the ride ends by a Clear before the cap; every fight of the level's own row
// began and its boss was killed, each kill after its start and each start after the kill before it; the
// bed's guards find no fault at any tick.
// NOT HELD: the replay's check and the resume (the bed's whole rides of the first level hold them); a
// ride that is not kept alive; the second seed; the data's own start of the view; any land but the first.
// No number of the game is typed: the level is a row of the data's first land, its length and its fights
// are that row's, the seed is the bed's, and every count is of what the ride met.
import { beforeAll, describe, expect, it } from 'vitest';
import { ZOOM_NONE, levelId, ticksOf } from '../../../src/sim/index';
import type { RunStart } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, bedRun, data, start } from './bed';
import type { BedRun } from './bed';
import { BED_MS } from './limits';

/** Counts of the tests, no number of the game. */
const NONE = 0;
/** The cap of a ride in the level's lengths, as the bed's own CAP_STEPS: a bound, not a figure of a rule. */
const CAP_LENGTHS = 2;

/** The bed's first seed. */
const SEED = BED_SEEDS[NONE];

/**
 * The tests of the fighter's ride of one level of the data's first land. `place`: the level's place in
 * that land's list, counted from nought (the list's own order, no number of the game).
 */
export function levelRide(place: number): void {
  const land = data.tables.levels[NONE]!;
  const row = land.levels[place]!;
  const id = levelId({ land: land.number, level: row.level });
  const level = data.level(id);
  const cap = CAP_LENGTHS * ticksOf(level.lengthS);
  const START: RunStart = { ...start, level: id, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };

  describe(`the fighter's ride of ${id}: the whole level on the real modules, kept alive, a view of 1`, () => {
    let run: BedRun;

    beforeAll(() => {
      run = bedRun(`the fighter on ${id}, seed ${SEED}, a view of 1`, SEED, new FightRider(), { start: START, capSteps: cap });
      const boss = run.facts.boss;
      console.log(`  the fighter on ${id}: ${run.steps} steps of a cap of ${cap}, the end ${run.file.end?.route ?? 'none'} on the world's tick ${run.file.end?.tick ?? 'none'}; ${level.fights.length} fights of the level's row, ${boss.startTicks.length} begun on ${boss.startTicks.join(', ')}, ${boss.killed} killed on ${boss.killTicks.join(', ')}; ${run.facts.enemies.kills} kills, ${run.facts.cards.hands} hands; faults ${run.faultCount}`);
    }, BED_MS);

    it('the ride ends by a Clear before the cap', () => {
      expect(run.capped, run.faults.join('\n')).toBe(false);
      expect(run.steps).toBeLessThan(cap);
      expect(run.file.end?.route).toBe('clear');
      expect(run.file.steps).toBe(run.steps);
    });

    it('every fight of the level\'s own row began and its boss was killed: each kill after its start, each start after the kill before it', () => {
      const boss = run.facts.boss;
      expect(level.fights.length).toBeGreaterThan(NONE);
      expect(boss.startTicks.length).toBe(level.fights.length);
      expect(boss.killed).toBe(level.fights.length);
      expect(boss.killTicks.length).toBe(level.fights.length);
      let before = NONE;
      for (let i = NONE; i < level.fights.length; i++) {
        expect(boss.startTicks[i]!, `fight ${i}: its start`).toBeGreaterThan(before);
        expect(boss.killTicks[i]!, `fight ${i}: its kill`).toBeGreaterThan(boss.startTicks[i]!);
        before = boss.killTicks[i]!;
      }
    });

    it('the bed\'s guards find no fault at any tick of the ride', () => {
      expect(run.faults, `${id}: ${run.faultCount} faults`).toEqual([]);
      expect(run.faultCount).toBe(NONE);
    });
  });
}
