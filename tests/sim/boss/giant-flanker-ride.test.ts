/**
 * A PLAYER'S RIDE INTO THE GIANT PACK FLANKER, on the real loop: every lane it tells says the plan's way A.
 *
 * T50 printed the word 'chevrons' on the Giant Cut-in (ENEMIES-behaviours.md l.48, "Quick Cut-in when an
 * elite, a giant, a boss or a lord uses it ... A: travelling chevrons"; LEAD-RULINGS.md LR270) and on the
 * three Charge lanes of the Pounce Chain (ENEMIES-bosses.md l.638, "three Charge lanes (FX6-2, way A)"); the
 * lead's yes of Dec 5, 2026, 10:05 PM and 11:09 PM MT. giant-flanker.test.ts holds the word on the boss's
 * fixture, where the rider and the enemies are stubs. THIS FILE holds it where a player meets it: the level
 * of the first land whose list holds a giant made of the Pack Flanker, ridden from its first step on every
 * real module (createSim on buildModules) by the bed's every-tick rider (tests/sim/integration/bed.ts), with
 * no switch of a test: no clock is set, no health is filled, no body is placed. The wave clock brings the
 * warning, the ring locks, and the giant plays its loop at a rider who steers and whose weapons strike it.
 *
 * Held on every step of the fight: no hazard of the boss's says 'lane' (the giant of the Pack Flanker has no
 * lane of way B), every lane of the two cards says 'chevrons', and the bed's own reading of each step's
 * events finds no fault. Held at the end: the ride came to the fight, and each of the two cards told a lane.
 *
 * No number of the game is typed: the level and the fight are found in the data, the cards' names are the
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

/** The giant's kind in the data's list of a level's fights. */
const FLANKER = 'Pack Flanker';

/** The first level of the first land that holds a giant made of the Pack Flanker, and its place in the list. */
function flankerFight(): { level: LevelId; land: number; fight: number } {
  const land = levels.reduce((a, b) => (a.number <= b.number ? a : b));
  for (const lv of land.levels) {
    const fight = lv.fights.findIndex((x) => x.giantOf?.[0] === FLANKER);
    if (fight >= 0) return { level: `LA${land.number}.${lv.level}` as LevelId, land: land.number, fight };
  }
  throw new Error(`the first land holds no giant made of the ${FLANKER}`);
}

describe('a ride into the Giant Pack Flanker on the real loop', () => {
  it.each(BED_SEEDS)('seed %i: every lane of its Cut-in and of its Pounce Chain says chevrons, none says lane, and the bed finds no fault', (seed) => {
    const where = flankerFight();
    const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
    const state = sim.state;
    const rider = new EveryTickRider(seed);
    const row = sim.data.level(where.level);
    const kit = kitOf(sim.data, where.land).giant;
    const cards = [kit.cutin.name, kit.pounce.name];
    /** The lanes told in the fight, by the hazard's id: the card and the word of its mark when it was first seen. */
    const told = new Map<number, { attack: string; word: string }>();
    const faults: string[] = [];
    const wrong: string[] = [];
    let fought = -1;
    let over = false;
    const cap = 2 * ticksOf(row.lengthS);
    for (let steps = 0; steps < cap && state.run.end === null && !over; steps++) {
      const events = sim.step(rider.inputs(state)).events;
      for (const fault of eventFaults(events, state)) faults.push(`tick ${state.clock.tick}: ${fault}`);
      const fight = state.boss;
      // The fight is over at the giant's death: what the next boss of the level lays is not this file's.
      if (events.some((e) => e.type === 'bossKilled' && e.fight === where.fight)) over = true;
      if (fight === null || fight.fight !== where.fight) continue;
      if (fight.stage === 'fight' && fought < 0) fought = state.clock.tick;
      for (const h of state.hazards) {
        if (h.owner !== 'boss' || h.ownerId !== fight.enemyId) continue;
        const word = h.mark?.kind ?? '(no mark)';
        const card = cards.includes(h.attack);
        if (word === LANE || (card && word !== CHEVRONS)) wrong.push(`tick ${state.clock.tick}: hazard ${h.id} (${h.attack}) says ${word}`);
        if (card && !told.has(h.id)) told.set(h.id, { attack: h.attack, word });
      }
    }
    // The ride came to the fight by the level's own clock, the rider alive.
    expect(fought, `the ride never came to the fight ${where.fight} of ${where.level}; it ended ${JSON.stringify(state.run.end)} at tick ${state.clock.tick}`).toBeGreaterThan(0);
    expect(fought).toBeGreaterThanOrEqual(sim.ctx.ticks(row.fights[where.fight]!.atS));
    // Each of the two cards told a lane in it, and every one of them under the word of way A, on every step.
    for (const card of cards) {
      expect([...told.values()].filter((t) => t.attack === card).length, `no lane of the card ${card} was told`).toBeGreaterThan(0);
    }
    expect(wrong.slice(0, 5)).toEqual([]);
    expect([...told.values()].every((t) => t.word === CHEVRONS)).toBe(true);
    expect(faults.slice(0, 5)).toEqual([]);
  });
});
