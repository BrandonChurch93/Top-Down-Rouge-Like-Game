// THE FIGHTER'S RIDE OF A LEVEL: one whole ride of the bed's fighter (bed.ts, FightRider;
// tests/sim/integration/fight-rider.test.ts holds that he is what his name says) on one level, on the real
// modules, under the bed's guards at every tick. Each level has a test file of its own, so that the rides
// are ridden side by side and a red names its level.
// WHY: the bed's whole rides stand on the first level alone; the levels after it were ridden by no test
// of the bed. A player who clears the first level meets the next within his first sitting.
// THE LEVELS THAT HAVE A FILE: of the first land the second to the tenth (the first has the bed's whole
// rides), level-2-ride.test.ts to level-10-ride.test.ts; of each land after it the first, the level a
// player who took the land before meets next, land-2-ride.test.ts to land-8-ride.test.ts.
// HOW A FIGHT MAY END (the lead's ruling of Dec 7, 2026, 9:17 AM MT: "every fight begun, and each ended
// by a kill or by bossEscaped of a boss whose card is a Runners. A ride where any other boss gets away,
// or a fight never ends, is red"): the sixth and the seventh level send the Fox Plunder-Rider, a Runner's
// card whose fight may end by his escape and no kill (game-plan/boss-cards/LA1-borderland-keep.md l.182),
// and the fighter loses him on both. `fightEnds` below is that clause's reader, and level-ends.test.ts
// its control on made rides. Each file prints which boss got away, on which tick, and the health the bed
// last saw him at.
// THE RIDE: the bed's first seed; the bed's start with the level's id in its place; no save's first run
// (a level after the first is ridden by a save that cleared the first); kept alive, so that the ride is
// the level's whole length and not the fighter's skill; at a view of 1 BY NAME (ZOOM_NONE; the lead's rule
// of Dec 5, 2026, 7:56 PM MT: no clause here is a clause of the view). The cap is the bed's own: twice
// the level's length.
// HELD, one clause a test: the ride ends by a Clear before the cap; every fight of the level's own row
// began, and each ended by a kill or by the escape of a boss whose card is a Runner's, each end after its
// start and each start after the end before it; every chest the ride opened it collected, and every
// recipe chosen at a chest was made, one for one (`chestEnds` below; level-chests.test.ts its control);
// the bed's guards find no fault at any tick.
// NOT HELD: the replay's check and the resume (the bed's whole rides of the first level hold them); a
// ride that is not kept alive; the second seed; the data's own start of the view; a level after the first
// of any land but the first (throwaway rides of them, said in work/INTEGRATION.md, hold nothing).
// No number of the game is typed: the level is a row of a land of the data, its length and its fights
// are that row's, the seed is the bed's, and every count is of what the ride met.
import { beforeAll, describe, expect, it } from 'vitest';
import { NO_TICK, ZOOM_NONE, levelId, ticksOf } from '../../../src/sim/index';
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
 * The plan's word of the role of a boss that may leave its fight unkilled (game-plan/ENEMIES-bosses.md,
 * section 2.6, the Runner; the level's row names its boss's role by this word).
 */
export const RUNNER = 'Runner';

/**
 * WHAT IS WRONG WITH HOW THE FIGHTS OF A RIDE BEGAN AND ENDED; an empty list where nothing is. `rows`: the
 * fights of the level's own row, in order. `boss`: what the bed saw (BedRun, facts.boss): the tick each
 * fight began on, the tick of each kill (NO_TICK where the boss got away: src/sim/boss/index.ts, leave),
 * and the escapes told. Held: every fight of the row began; each ended by a kill, or by the escape of a
 * boss whose row says the Runner's role; no fight ended both ways; each end after its start, each start
 * after the end before it; no escape of a fight the row does not hold.
 */
export function fightEnds(
  rows: readonly { who: string; role?: string }[],
  boss: Pick<BedRun['facts']['boss'], 'startTicks' | 'killTicks' | 'escapes'>,
): string[] {
  const faults: string[] = [];
  if (boss.startTicks.length !== rows.length) faults.push(`${rows.length} fights of the level's row, ${boss.startTicks.length} begun`);
  for (const e of boss.escapes) if (rows[e.fight] === undefined) faults.push(`an escape of the fight ${e.fight}, which the level's row does not hold`);
  let before = NONE;
  for (let i = NONE; i < rows.length; i++) {
    const row = rows[i]!;
    const name = `fight ${i} (${row.who})`;
    const began = boss.startTicks[i];
    const kill = boss.killTicks[i];
    const escape = boss.escapes.find((e) => e.fight === i);
    if (began === undefined) { faults.push(`${name} never began`); continue; }
    if (!(began > before)) faults.push(`${name} began on ${began}, not after the end before it on ${before}`);
    if (kill === undefined) { faults.push(`${name} never ended: no kill and no escape written`); continue; }
    let end = kill;
    if (kill === NO_TICK) {
      if (escape === undefined) { faults.push(`${name} never ended: no kill, and no escape told`); continue; }
      if (row.role !== RUNNER) faults.push(`${name} got away on ${escape.tick}, and its card is no Runner's`);
      end = escape.tick;
    } else if (escape !== undefined) {
      faults.push(`${name} was killed on ${kill} and got away on ${escape.tick}`);
    }
    if (!(end > began)) faults.push(`${name} ended on ${end}, not after its start on ${began}`);
    before = end;
  }
  return faults;
}

/**
 * WHAT IS WRONG WITH THE CHESTS OF A RIDE THAT ENDED BY A CLEAR; an empty list where nothing is. `chests`:
 * what the bed counted by the ride's events (BedRun, facts.chests). `made`: the evolutions and the fusions
 * told, together. Held: no more opened than dropped; every chest opened was collected ("Touch opens it",
 * game-plan/GAME-PLAN-exact-rules.md l.47, D1: an open chest holds the run, so a Clear leaves none open);
 * a chest takes one choice (D3, l.51); a recipe is made at a chest alone, one for each recipe chosen (D4,
 * l.53). A chest dropped and never touched is no fault: the fighter rides at bodies, not at chests.
 */
export function chestEnds(chests: Pick<BedRun['facts']['chests'], 'dropped' | 'opened' | 'collected' | 'chosen'>, made: number): string[] {
  const faults: string[] = [];
  if (chests.opened > chests.dropped) faults.push(`${chests.opened} chests opened of ${chests.dropped} dropped`);
  if (chests.collected !== chests.opened) faults.push(`${chests.opened} chests opened, ${chests.collected} collected`);
  if (chests.chosen > chests.opened) faults.push(`${chests.chosen} recipes chosen at ${chests.opened} chests opened`);
  if (made !== chests.chosen) faults.push(`${chests.chosen} recipes chosen at a chest, ${made} evolutions and fusions made`);
  return faults;
}

/**
 * The tests of the fighter's ride of one level of a land of the data. `place`: the level's place in that
 * land's list, counted from nought (the list's own order, no number of the game). `landPlace`: the land's
 * place in the data's list of lands, counted from nought; the first land where none is given.
 */
export function levelRide(place: number, landPlace: number = NONE): void {
  const land = data.tables.levels[landPlace]!;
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
      console.log(`  the fighter on ${id}: ${run.steps} steps of a cap of ${cap}, the end ${run.file.end?.route ?? 'none'} on the world's tick ${run.file.end?.tick ?? 'none'}; ${level.fights.length} fights of the level's row, ${boss.startTicks.length} begun on ${boss.startTicks.join(', ')}, ${boss.killed} killed on ${boss.killTicks.join(', ')}; got away: ${boss.escapes.length === NONE ? 'none' : boss.escapes.map((e) => `fight ${e.fight} (${e.card}) on ${e.tick}, its health ${String(e.hp)} of ${String(e.maxHp)} as last seen`).join('; ')}; ${run.facts.enemies.kills} kills, ${run.facts.cards.hands} hands; chests ${run.facts.chests.dropped} dropped, ${run.facts.chests.opened} opened, ${run.facts.chests.collected} collected, ${run.facts.chests.chosen} recipes chosen and ${run.facts.chests.notNow} not now, ${run.facts.events['evolved'] ?? NONE} evolved, ${run.facts.events['fused'] ?? NONE} fused; faults ${run.faultCount}`);
    }, BED_MS);

    it('the ride ends by a Clear before the cap', () => {
      expect(run.capped, run.faults.join('\n')).toBe(false);
      expect(run.steps).toBeLessThan(cap);
      expect(run.file.end?.route).toBe('clear');
      expect(run.file.steps).toBe(run.steps);
    });

    it('every fight of the level\'s own row began, and each ended by a kill or by the escape of a boss whose card is a Runner\'s: each end after its start, each start after the end before it', () => {
      const boss = run.facts.boss;
      expect(level.fights.length).toBeGreaterThan(NONE);
      expect(fightEnds(level.fights.map((f) => f.row), boss)).toEqual([]);
      expect(boss.killed + boss.escapes.length).toBe(level.fights.length);
      expect(boss.killTicks.length).toBe(level.fights.length);
      expect(boss.escapes.length).toBe(run.facts.events['bossEscaped'] ?? NONE);
    });

    it('every chest the ride opened it collected, and every recipe chosen at a chest was made, one for one', () => {
      const made = (run.facts.events['evolved'] ?? NONE) + (run.facts.events['fused'] ?? NONE);
      expect(chestEnds(run.facts.chests, made)).toEqual([]);
      expect(run.facts.chests.chosen + run.facts.chests.notNow).toBe(run.facts.events['chestChoice'] ?? NONE);
    });

    it('the bed\'s guards find no fault at any tick of the ride', () => {
      expect(run.faults, `${id}: ${run.faultCount} faults`).toEqual([]);
      expect(run.faultCount).toBe(NONE);
    });
  });
}
