// The bed's run of a WALLED level: the first level of the first land on which the real field lays bounds and
// the director has a gold runner to send, ridden whole by the bed's fighter with the knight kept alive (so that the ride is the level's whole length
// and not the fighter's luck). Every other run of the bed in the plain list rides the first level, an Open
// Field; this one lays the bed's whole watch, its replay and its reading of the field's events (events-held.ts)
// over walls and gates.
//
// It closes the two rows that were owed in events-held.test.ts until the director's rev had landed: by level
// on the real field, an open level holds every event (the suite's clause in every run of the first level) and,
// on a walled level, what the ride tells of the gold runner's event. The second was written for the walls'
// rev ("starts 0 times and is said not held, 'walled'"); since THE GATE'S REV the gates ride with him
// (game-plan/BALANCE-feel.md l.307; game-plan/ENEMIES-behaviours.md l.488), he is sent on a walled level, and
// no rule says 'walled' (src/sim/director/index.ts, NOT_HELD). So here: 'walled' is said by no event of the
// ride, and the ride tells of his event no more often than the level has times for it.
// How often his event starts on this ride is the ride's own (a time that may not start waits, and the level
// may end first): printed, asked as no rule.
// Every other level, open or walled, lies behind the switch of bed-every-level.test.ts.
import { expect, it } from 'vitest';
import { buildModules, createSim } from '../../../src/sim/index';
import { levelId } from '../../../src/sim/contract/index';
import type { LevelId } from '../../../src/sim/contract/index';
import { GOLD_EVENT, goldRunner, goldTimesS } from '../../../src/sim/director/index';
import { BED_SEEDS, FightRider, data, start } from './bed';
import { heldLine, notHeldCount } from './events-held';
import { bedSuite } from './suite';
import { rideLimit } from './limits';

rideLimit();

const SEED = BED_SEEDS[0];
const land = data.level(start.level).land;
const ids: LevelId[] = data.tables.levels.find((l) => l.number === land)!.levels.map((l) => levelId({ land, level: l.level }));
const walled = (id: LevelId): boolean => createSim({ ...start, level: id }, SEED, 'computer', buildModules()).state.field.bounds !== undefined;
const golden = (id: LevelId): boolean => goldRunner(data, data.level(id)) !== null;
/**
 * The first level of the first land on which the real field lays bounds at the run's start and the director
 * has a gold runner to send; where no walled level has one, the first walled level.
 */
const WALLED = ids.find((id) => walled(id) && golden(id)) ?? ids.find(walled)!;

it('the first land has a walled level', () => {
  expect(WALLED).toBeDefined();
});

bedSuite({
  name: `the bed's fighter, kept alive, on a walled level of the first land (${WALLED}), seed ${SEED}`,
  seed: SEED,
  rider: () => new FightRider(),
  start: { ...start, level: WALLED, firstRun: false, keptAlive: true },
  also: (run) => {
    it('the level is walled, and the ride ends by a Clear', () => {
      expect(run().facts.walled).toBe(true);
      expect(run().capped).toBe(false);
      expect(run().file.end!.route).toBe('clear');
    });

    it("the gold runner's event on a walled level: 'walled' is said by no event of the ride, and the ride tells of his event no more often than the level has times for it", () => {
      const held = run().facts.held;
      const level = data.level(WALLED);
      const times = goldRunner(data, level) === null ? 0 : goldTimesS(level).length;
      const told = (held.started[GOLD_EVENT] ?? 0) + notHeldCount(held, GOLD_EVENT);
      console.log(`  ${WALLED}, the gold runner's event: times of the level ${times}, started ${held.started[GOLD_EVENT] ?? 0}, not held ${notHeldCount(held, GOLD_EVENT)} | ${heldLine(WALLED, held)}`);
      for (const kind of Object.keys(held.notHeld)) expect(notHeldCount(held, kind, 'walled'), kind).toBe(0);
      expect(told).toBeLessThanOrEqual(times);
    });
  },
});
