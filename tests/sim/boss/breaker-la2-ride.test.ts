/**
 * A PLAYER'S RIDE INTO THE BREAKER OF LAND 2, on the real loop: the seam of Crossed Graft is said among the
 * fight's grounds where a player meets it (kit/REQUESTS.md R26, the mapper's row O275; the contract's
 * BossFight.grounds, FightGround; game-plan/boss-cards/LA2-blackwood-weald.md l.31 to l.37).
 *
 * breaker-la2.test.ts holds the seam's ground on the boss's fixture, where the rider and the enemies are
 * stubs and the test puts the Sentinel and the rider. THIS FILE holds it on every real module (createSim on
 * buildModules), the level of the signature's land that has the Breaker earliest in its list of fights,
 * ridden from its first step by the bed's every-tick rider (tests/sim/integration/bed.ts): no clock is set,
 * no body is placed. As breaker-ride.test.ts, THE ONE SWITCH OF A TEST is RunStart.keptAlive, the contract's
 * own ("the knight's health never falls under 1"): a ride that depends on how long a bot lives would go red
 * for the field's rules and not for the boss's.
 *
 * Held on every step of the ride: the contract's guard of the grounds (groundStrays, asked with the world's
 * tick: the form, no ground said before it is shown, none left past its end) and the bed's reading of the
 * step's events find no fault. Held on every step of the fight: the fight says the seam's one ground exactly
 * while the signature shows a seam (fight.own['breaker.la2'].shown), and the ground is that seam: its line,
 * its two ticks, its state the crossings ridden. Held at the end: the ride came to the fight by the level's
 * clock, and over the bed's seeds a seam was shown.
 *
 * No number of the game is typed: the land is the signature's, the level and the fight are found in the
 * data, the cap of the steps is the bed's rule (twice the level's length) for this level.
 */
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { CROSSED_GRAFT_KEY, SEAM_ID, SEAM_KIND, SEAM_STATES, crossedGraft, graftOwn } from '../../../src/sim/boss/breaker-la2';
import { buildModules, createSim, groundStrays, groundsOf, ticksOf } from '../../../src/sim/index';
import type { FightGround, LevelId } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, eventFaults, start } from '../integration/bed';

/**
 * The time the test of this file may take: a test's own clock, no number of the game. It rides the real loop
 * of the rules (createSim) once a seed of the bed, so it has the long limit of the lead's rule of Dec 4,
 * 2026, 1:22 AM MT for each ride, and none stands on vitest's own.
 */
const REAL_LOOP_MS = 240_000;
vi.setConfig({ testTimeout: REAL_LOOP_MS * BED_SEEDS.length });

/** The role's name in the data's list of a level's fights. */
const BREAKER = 'Breaker';

/** The level of the signature's land that has the Breaker earliest in its list (the least place, then the least level), and that place. */
function breakerFight(): { level: LevelId; fight: number } {
  const land = levels.find((l) => l.number === crossedGraft().land)!;
  let best: { level: LevelId; fight: number } | null = null;
  for (const lv of land.levels) {
    const fight = lv.fights.findIndex((x) => x.role === BREAKER);
    if (fight >= 0 && (best === null || fight < best.fight)) best = { level: `LA${land.number}.${lv.level}` as LevelId, fight };
  }
  if (best === null) throw new Error(`land ${land.number} holds no fight of the ${BREAKER}`);
  return best;
}

describe('a ride into the Breaker of land 2 on the real loop: the seam among the fight\'s grounds', () => {
  it('on every step the grounds hold the contract\'s form; in the fight the seam\'s ground stands exactly while a seam is shown and is that seam; over the bed\'s seeds a seam is shown', () => {
    const where = breakerFight();
    /** The seams shown over all the seeds, by seed and the tick of the lock; the states they came to. */
    const seams = new Set<string>();
    const states = new Set<string>();
    for (const seed of BED_SEEDS) {
      const sim = createSim({ ...start, level: where.level, firstRun: false, keptAlive: true }, seed, 'computer', buildModules());
      const state = sim.state;
      const rider = new EveryTickRider(seed);
      const row = sim.data.level(where.level);
      const faults: string[] = [];
      const wrong: string[] = [];
      let fought = -1;
      let over = false;
      const cap = 2 * ticksOf(row.lengthS);
      for (let steps = 0; steps < cap && state.run.end === null && !over; steps++) {
        const events = sim.step(rider.inputs(state)).events;
        const tick = state.clock.tick;
        for (const fault of eventFaults(events, state)) faults.push(`tick ${tick}: ${fault}`);
        for (const fault of groundStrays(state.boss, tick)) faults.push(`tick ${tick}: ${fault}`);
        const fight = state.boss;
        // The fight is over at the Breaker's death: what the next boss of the level lays is not this file's.
        if (events.some((e) => e.type === 'bossKilled' && e.fight === where.fight)) over = true;
        if (fight === null || fight.fight !== where.fight) continue;
        const said = groundsOf(fight);
        if (fight.stage !== 'fight' || fight.own[CROSSED_GRAFT_KEY] === undefined) {
          // Before the Sentinel stands in its ring and from its death on: no ground.
          if (said.length > 0) wrong.push(`tick ${tick}: ${said.length} ground(s) in the stage ${fight.stage}`);
          continue;
        }
        if (fought < 0) fought = tick;
        const own = graftOwn(fight);
        if (!own.shown) {
          if (said.length > 0) wrong.push(`tick ${tick}: a ground stands and no seam is shown`);
          continue;
        }
        seams.add(`${seed}:${own.from}`);
        const seam: FightGround | undefined = said[0];
        const state_ = own.crossings > 0 ? SEAM_STATES[own.crossings - 1] : undefined;
        if (state_ !== undefined) states.add(state_);
        const shape = seam?.shape;
        const line = shape !== undefined && shape.kind === 'capsule' && shape.r === 0
          && shape.x0 === own.seam.x0 && shape.y0 === own.seam.y0 && shape.x1 === own.seam.x1 && shape.y1 === own.seam.y1;
        if (said.length !== 1 || seam === undefined || seam.id !== SEAM_ID || seam.kind !== SEAM_KIND || !line
          || seam.since !== own.from || seam.until !== own.until || seam.state !== state_ || (seam.side !== 1 && seam.side !== -1)) {
          wrong.push(`tick ${tick}: the seam ${JSON.stringify(own)} is said as ${JSON.stringify(said)}`);
        }
      }
      // The ride came to the fight by the level's own clock.
      expect(fought, `seed ${seed}: the ride never came to the fight ${where.fight} of ${where.level}; it ended ${JSON.stringify(state.run.end)} at tick ${state.clock.tick}`).toBeGreaterThan(0);
      expect(fought).toBeGreaterThanOrEqual(sim.ctx.ticks(row.fights[where.fight]!.atS));
      expect(wrong.slice(0, 5), `seed ${seed}`).toEqual([]);
      expect(faults.slice(0, 5), `seed ${seed}`).toEqual([]);
    }
    console.log(`BREAKER-LA2-RIDE ${where.level} fight ${where.fight}: seams shown ${JSON.stringify([...seams])}; states come to ${JSON.stringify([...states])}`);
    expect(seams.size, `no seam was shown in the fight ${where.fight} of ${where.level} over the seeds ${BED_SEEDS.join(', ')}`).toBeGreaterThan(0);
  });
});
