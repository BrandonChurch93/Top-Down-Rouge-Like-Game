/**
 * A PLAYER'S RIDE INTO THE BREAKER OF THE FIRST LAND, on the real loop: its Charge keeps the plan's way B.
 *
 * T50 printed the word 'chevrons' on the lanes of way A (the Giant Cut-in and the Pounce Chain; held where a
 * player meets them by giant-flanker-ride.test.ts). The Breaker's Charge is a lane of way B and keeps the word
 * 'lane' (game-plan/ENEMIES-bosses.md l.260, card B1: "Tell: Charge lane (FX6-2, FX6-3), as wide as the
 * body"; the lead's row of Dec 6, 2026, 12:59 AM MT: "the real-loop ride of the charge of the Breaker of land
 * 1 (way B, lane kept)"). breaker.test.ts holds the word on the boss's fixture, where the rider and the
 * enemies are stubs. THIS FILE holds it where a player meets it: the level of the first land that has the
 * Breaker earliest in its list of fights, ridden from its first step on every real module (createSim on
 * buildModules) by the bed's every-tick rider (tests/sim/integration/bed.ts): no clock is set, no body is
 * placed. The wave clock brings the warning, the ring locks, and the Breaker plays its loop at a rider who
 * steers and whose weapons strike it.
 * THE ONE SWITCH OF A TEST: RunStart.keptAlive, the contract's own ("the knight's health never falls under
 * 1"; a hit still lands and pushes as it does). Without it the bed's rider of the second seed dies in the
 * field of this level before the Breaker's warning (measured Dec 6, 2026: the ride ended by death at tick
 * 11,121, the first seed came to the fight unaided); a ride that depends on how long a bot lives would go
 * red for the field's rules and not for the boss's.
 *
 * Held on every step of the fight: every hazard of the Charge's card says 'lane', no hazard of the boss's
 * says 'chevrons' (the Breaker has no lane of way A), and the bed's own reading of each step's events finds
 * no fault. Held at the end: the ride came to the fight by the level's clock, and a Charge was told in it.
 *
 * No number of the game is typed: the level and the fight are found in the data, the card's name is the
 * kit's, the cap of the steps is the bed's rule (twice the level's length) for this level.
 */
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { kitOf } from '../../../src/sim/boss/kit';
import { buildModules, createSim, ticksOf } from '../../../src/sim/index';
import type { DangerMarkKind, LevelId } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, eventFaults, start } from '../integration/bed';

/**
 * The time a test of this file may take: a test's own clock, no number of the game. It rides the real loop of
 * the rules (createSim), so it has the long limit of the lead's rule of Dec 4, 2026, 1:22 AM MT, and none
 * stands on vitest's own.
 */
const REAL_LOOP_MS = 240_000;
vi.setConfig({ testTimeout: REAL_LOOP_MS });

/** The words of the two ways of a lane's tell (the contract's DANGER_MARK_KINDS; tsc holds the names). */
const CHEVRONS: DangerMarkKind = 'chevrons';
const LANE: DangerMarkKind = 'lane';

/** The role's name in the data's list of a level's fights. */
const BREAKER = 'Breaker';

/** The level of the first land that has the Breaker earliest in its list (the least place, then the least level), and that place. */
function breakerFight(): { level: LevelId; land: number; fight: number } {
  const land = levels.reduce((a, b) => (a.number <= b.number ? a : b));
  let best: { level: LevelId; land: number; fight: number } | null = null;
  for (const lv of land.levels) {
    const fight = lv.fights.findIndex((x) => x.role === BREAKER);
    if (fight >= 0 && (best === null || fight < best.fight)) best = { level: `LA${land.number}.${lv.level}` as LevelId, land: land.number, fight };
  }
  if (best === null) throw new Error(`the first land holds no fight of the ${BREAKER}`);
  return best;
}

describe('a ride into the Breaker of the first land on the real loop', () => {
  it.each(BED_SEEDS)('seed %i: every lane of its Charge says lane, no hazard of its says chevrons, and the bed finds no fault', (seed) => {
    const where = breakerFight();
    const sim = createSim({ ...start, level: where.level, firstRun: false, keptAlive: true }, seed, 'computer', buildModules());
    const state = sim.state;
    const rider = new EveryTickRider(seed);
    const row = sim.data.level(where.level);
    const charge = kitOf(sim.data, where.land).breaker.charge.name;
    /** The Charges told in the fight, by the hazard's id: the word of its mark when it was first seen. */
    const told = new Map<number, string>();
    const faults: string[] = [];
    const wrong: string[] = [];
    let fought = -1;
    let over = false;
    const cap = 2 * ticksOf(row.lengthS);
    for (let steps = 0; steps < cap && state.run.end === null && !over; steps++) {
      const events = sim.step(rider.inputs(state)).events;
      for (const fault of eventFaults(events, state)) faults.push(`tick ${state.clock.tick}: ${fault}`);
      const fight = state.boss;
      // The fight is over at the Breaker's death: what the next boss of the level lays is not this file's.
      if (events.some((e) => e.type === 'bossKilled' && e.fight === where.fight)) over = true;
      if (fight === null || fight.fight !== where.fight) continue;
      if (fight.stage === 'fight' && fought < 0) fought = state.clock.tick;
      for (const h of state.hazards) {
        if (h.owner !== 'boss' || h.ownerId !== fight.enemyId) continue;
        const word = h.mark?.kind ?? '(no mark)';
        const card = h.attack === charge;
        if (word === CHEVRONS || (card && word !== LANE)) wrong.push(`tick ${state.clock.tick}: hazard ${h.id} (${h.attack}) says ${word}`);
        if (card && !told.has(h.id)) told.set(h.id, word);
      }
    }
    // The ride came to the fight by the level's own clock.
    expect(fought, `the ride never came to the fight ${where.fight} of ${where.level}; it ended ${JSON.stringify(state.run.end)} at tick ${state.clock.tick}`).toBeGreaterThan(0);
    expect(fought).toBeGreaterThanOrEqual(sim.ctx.ticks(row.fights[where.fight]!.atS));
    // A Charge was told in it, and every one of them under the word of way B, on every step.
    expect(told.size, `no lane of the card ${charge} was told`).toBeGreaterThan(0);
    expect(wrong.slice(0, 5)).toEqual([]);
    expect([...told.values()].every((word) => word === LANE)).toBe(true);
    expect(faults.slice(0, 5)).toEqual([]);
  });
});
