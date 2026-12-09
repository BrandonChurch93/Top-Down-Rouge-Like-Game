// THE FIGHTER'S RIDE OF A LEVEL OF LAND 2, HELD AS THE FIRST LAND'S ARE: the clauses of
// tests/sim/integration/level-ride.ts (the ride ends by a Clear before the cap; every fight of the level's
// own row began and ended by a kill or by the escape of a Runner; every chest opened was collected and
// every recipe chosen made; the bed's guards find no fault at any tick), on a level of the data's second
// land. Each level has a test file of its own, so that the rides are ridden side by side and a red names
// its level. The ride is ride.ts's (the bed's first seed, kept alive, a view of 1 by name, watched).
// WRITTEN OUT, never read by a test: when the machine's environment names LA2_SEEN, what the watcher saw
// is written as JSON into that folder (a path from the repo's root; out/work/ is git-ignored), for the
// team's reading of the plan against the ride. Nothing is written when it is not named.
// No number of the game is typed.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { chestEnds, fightEnds } from '../../sim/integration/level-ride';
import { BED_MS } from '../../sim/integration/limits';
import { SEED, landRide, levelAt } from './ride';
import type { LandRide } from './ride';

const NONE = 0;

/** The rides of this process by the level's place, so that a file with more describes rides once. */
const rides = new Map<number, LandRide>();

/** The watched ride of the level at a place of the land's list; ridden once a process. */
export function rideOf(place: number): LandRide {
  let ride = rides.get(place);
  if (ride === undefined) {
    ride = landRide(place);
    rides.set(place, ride);
    const { level, run, seen, cap } = ride;
    const boss = run.facts.boss;
    console.log(`  the fighter on ${level.id}: ${run.steps} steps of a cap of ${cap}, the end ${run.file.end?.route ?? 'none'} on the world's tick ${run.file.end?.tick ?? 'none'}; ${level.fights.length} fights of the level's row, ${boss.startTicks.length} begun on ${boss.startTicks.join(', ')}, ${boss.killed} killed on ${boss.killTicks.join(', ')}; got away: ${boss.escapes.length === NONE ? 'none' : boss.escapes.map((e) => `fight ${e.fight} (${e.card}) on ${e.tick}, its health ${String(e.hp)} of ${String(e.maxHp)} as last seen`).join('; ')}; ${run.facts.enemies.kills} kills, ${run.facts.cards.hands} hands; chests ${run.facts.chests.dropped} dropped, ${run.facts.chests.opened} opened, ${run.facts.chests.collected} collected; ${seen.bodies.length} bodies and ${seen.hazards.length} hazards seen; faults ${run.faultCount}`);
    const out = process.env['LA2_SEEN'];
    if (out !== undefined && out !== '') {
      mkdirSync(out, { recursive: true });
      writeFileSync(join(out, `${level.id}.json`), JSON.stringify({
        level: level.id, seed: SEED, steps: run.steps, cap, end: run.file.end ?? null, boss, events: run.facts.events,
        kills: run.facts.enemies.kills, faults: run.faults, faultCount: run.faultCount, seen,
      }));
    }
  }
  return ride;
}

/** The tests of the fighter's ride of one level of the data's second land, by its place in the land's list. */
export function landLevel(place: number): void {
  const level = levelAt(place);

  describe(`the fighter's ride of ${level.id}: the whole level on the real modules, kept alive, a view of 1`, () => {
    let ride: LandRide;

    beforeAll(() => {
      ride = rideOf(place);
    }, BED_MS);

    it('the ride ends by a Clear before the cap', () => {
      const { run, cap } = ride;
      expect(run.capped, run.faults.join('\n')).toBe(false);
      expect(run.steps).toBeLessThan(cap);
      expect(run.file.end?.route).toBe('clear');
      expect(run.file.steps).toBe(run.steps);
    }, BED_MS);

    it('every fight of the level\'s own row began, and each ended by a kill or by the escape of a boss whose card is a Runner\'s: each end after its start, each start after the end before it', () => {
      const boss = ride.run.facts.boss;
      expect(level.fights.length).toBeGreaterThan(NONE);
      expect(fightEnds(level.fights.map((f) => f.row), boss)).toEqual([]);
      expect(boss.killed + boss.escapes.length).toBe(level.fights.length);
      expect(boss.killTicks.length).toBe(level.fights.length);
      expect(boss.escapes.length).toBe(ride.run.facts.events['bossEscaped'] ?? NONE);
    }, BED_MS);

    it('every chest the ride opened it collected, and every recipe chosen at a chest was made, one for one', () => {
      const facts = ride.run.facts;
      const made = (facts.events['evolved'] ?? NONE) + (facts.events['fused'] ?? NONE);
      expect(chestEnds(facts.chests, made)).toEqual([]);
      expect(facts.chests.chosen + facts.chests.notNow).toBe(facts.events['chestChoice'] ?? NONE);
    }, BED_MS);

    it('the bed\'s guards find no fault at any tick of the ride', () => {
      expect(ride.run.faults, `${level.id}: ${ride.run.faultCount} faults`).toEqual([]);
      expect(ride.run.faultCount).toBe(NONE);
    }, BED_MS);
  });
}
