// O2, the plan's line A2 (work/PHASE-2-MAP.md l.176): "the bed over every level: one ride a level, the
// contract held every tick, replay equal", its proof "`BED <rev>`: 80 of 80 end, 0 faults".
//
// THE RIDES LIE BEHIND A SWITCH (the lead's ruling ct108 (1) of Dec 11, 2026, 4:30 PM MT: "lay the sweep in as
// rides behind a switch, as the lords rides lie behind theirs, skipped in the plain npm test, so that any seat
// can run it"). A level's ride is two to four minutes of a quiet seat and is ridden twice (once by the bed,
// once by checkReplay), so the plain `npm test` rides none of them. Asked:
//
//   BED_SWEEP=all npx vitest run tests/sim/integration/bed-every-level.test.ts        every land the data holds
//   BED_SWEEP=3,4 npx vitest run tests/sim/integration/bed-every-level.test.ts        the lands named, a seat a land
//   BED_SWEEP=LA1.1 npx vitest run tests/sim/integration/bed-every-level.test.ts      a level by its id
//   BED_SWEEP_SEED=1 ...                                                             the bed's other seed (BED_SEEDS)
//
// Unasked, every level is still named, each a skipped test, so that the file's count says what was not ridden.
//
// THE RIDE. The real loop on the real modules (buildModules), the bed's watch on every tick (bed.ts), the
// bed's fighter (FightRider) from the level's own start: the first ride's start with the level named, not the
// first run, and the knight kept alive, so that the ride is the level's whole length and not the fighter's
// luck. A knight who is kept alive and asks for no way out has one end, the Clear; a ride that reaches the
// bed's cap (twice the level's length) has none and is red.
//
// WHAT A TEST ASKS, for its level: the ride ended, by a Clear, before the cap; the bed saw no fault on any tick;
// checkReplay of its file is equal at every checkpoint and at the end; the file is the same after it went to
// a text and came back. Each prints one line `BED <level> ...`, and the foot prints the sum, `BED: n of m end,
// k faults, r replays equal`: the plan's proof, to which the one who runs it adds the rev.
//
// NOT HELD HERE: a second seed unless asked; a knight who can die; another rider than the fighter; the hand's
// picks (the fighter takes the first card). MEASURED before this file stood, by a probe of the same ride
// (Dec 11, 2026, the first seed; lands 1 to 5 over main 567ee9a4, 6 to 8 over c8fa7029): 80 of 80 by a Clear,
// 0 faults, none capped; replay equal was NOT asked by that probe.
import { afterAll, describe, expect, it } from 'vitest';
import { buildModules, checkReplay, ticksOf } from '../../../src/sim/index';
import { levelId } from '../../../src/sim/contract/index';
import type { LevelId, RunStart } from '../../../src/sim/contract/index';
import { BED_SEEDS, FightRider, bedRun, data, start } from './bed';
import { rideLimit } from './limits';
import { lockLines } from './locks';

// The file's limit, as every file of the bed names one (limits.test.ts): the ride's, for its hooks. A test of
// it rides a whole level twice and names its own, longer one below.
rideLimit();

const MS_PER_S = 1000;
/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule (1) of Dec 4, 2026)
 * and given to each test as its own: a whole level ridden under the bed's watch and played again by
 * checkReplay, on a loaded seat. Of the test alone: no rule of the game reads it.
 */
const SWEEP_MS = 1800 * MS_PER_S;

/** The bed's own cap, as bed.ts has it for the first level: so many lengths of the level, in calls. */
const CAP_LENGTHS = 2;

/** Every land the data holds, by its number, and the levels of each. */
const LANDS: readonly number[] = data.tables.levels.map((land) => land.number);
function levelsOf(land: number): LevelId[] {
  return data.tables.levels.find((l) => l.number === land)!.levels.map((l) => levelId({ land, level: l.level }));
}

const EVERY: readonly LevelId[] = LANDS.flatMap((land) => levelsOf(land));

/** What was asked: `all`, or a list of lands by their numbers and of levels by their ids; what the data does not hold is left out. */
const asked = (process.env['BED_SWEEP'] ?? '').split(',').map((s) => s.trim()).filter((s) => s !== '');
const picked: readonly LevelId[] = EVERY.filter((id) => asked.includes('all') || asked.includes(id) || LANDS.some((land) => asked.includes(String(land)) && levelsOf(land).includes(id)));
const seedAsked = Number(process.env['BED_SWEEP_SEED'] ?? 0);
const seed = BED_SEEDS[seedAsked] ?? BED_SEEDS[0];

const sum = { ridden: 0, ended: 0, faults: 0, replays: 0 };

describe.runIf(picked.length > 0)('O2, the bed over every level: one ride a level on the real loop, the contract held every tick, replay equal', () => {
  for (const id of picked.length > 0 ? picked : EVERY) {
    it(`${id}, seed ${seed}, the bed's fighter, kept alive: the ride ends by a Clear before the cap, the bed sees no fault on any tick, and its replay is equal at every checkpoint and at the end`, () => {
      const cap = CAP_LENGTHS * ticksOf(data.level(id).lengthS);
      const from: RunStart = { ...start, level: id, firstRun: false, keptAlive: true };
      const run = bedRun(`bed ${id} ${seed}`, seed, new FightRider(), { start: from, capSteps: cap });
      const f = run.facts;
      const ended = !run.capped && f.loop.end === 'clear';
      const check = checkReplay(run.file, buildModules());
      sum.ridden += 1;
      sum.ended += ended ? 1 : 0;
      sum.faults += run.faultCount;
      sum.replays += check.equal ? 1 : 0;
      console.log(
        `BED ${id} seed ${seed}: end ${f.loop.end} tick ${f.loop.endTick} steps ${run.steps} of ${cap} capped ${run.capped}`
        + ` fights ${f.boss.startTicks.length} killed ${f.boss.killed} escapes ${f.boss.escapes.length} elites ${f.director.elitesArrived}`
        + ` kills ${f.enemies.kills} hits ${f.rider.hits} lowest ${Math.round(f.rider.lowestHp)} level ${f.cards.runLevel}`
        + ` minusZero ${run.minusZero ?? 'none'} faults ${run.faultCount}`
        + ` replay ${check.equal ? 'equal' : 'NOT EQUAL'} (${check.matched} of ${check.checkpoints} checkpoints) hash ${run.hash}`,
      );
      // The locks the ride met (row O190, the bed's half; locks.ts): a line of its own, so the line above stays as it was.
      for (const line of lockLines(f.locks)) console.log(`LOCKS ${id} seed ${seed}:${line}`);
      // It ended, and by the one end a knight kept alive who asks for no way out has.
      expect(run.capped, `${run.name}: stopped at the cap of ${cap} calls`).toBe(false);
      expect(f.loop.end, run.name).toBe('clear');
      // The contract held on every tick.
      expect(run.faults, `${run.name}: ${run.faultCount} faults`).toEqual([]);
      expect(run.faultCount).toBe(0);
      // Replay equal.
      expect(check.difference, run.name).toBeNull();
      expect(check.endEqual).toBe(true);
      expect(check.equal).toBe(true);
      expect(check.matched).toBe(run.file.checkpoints.length);
      expect(JSON.parse(JSON.stringify(run.file))).toEqual(run.file);
    }, SWEEP_MS);
  }

  afterAll(() => {
    console.log(`BED: asked ${asked.join(',')}, seed ${seed}: ${sum.ended} of ${picked.length} end, ${sum.faults} faults, ${sum.replays} replays equal, ${sum.ridden} ridden`);
  });
});
