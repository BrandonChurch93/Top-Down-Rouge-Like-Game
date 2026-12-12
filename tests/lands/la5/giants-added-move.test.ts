// LAND 5, a finding of the rides, held where it stands: A GIANT TELLS ITS ADDED MOVE AT A RIDER WHO STANDS IN
// ITS RANGE.
//
// The plan: game-plan/ENEMIES-bosses.md, card G2, Pounce Chain (Giant Pack Flanker), l.637: "When: the rider
// is 2 to 6 L away."; card G3, Wall Breaker (Giant Charger), l.648: "When: the rider is 3 L or more away."
// The manager's addendum 010, rule 4, as the boss's file quotes it (src/sim/boss/index.ts): "On the first tick
// of that place the added attack starts if its card's When holds. If it does not, the giant's inherited move
// is told in that place"; addendum 010, rule 6: "A When's range is measured from the giant's middle to the
// rider's middle".
//
// The finding (the Land 5 team's rides of Dec 9, 2026, tests/lands/la5/rides/; work/reports/land-5.md): in the
// rides of the riders' test rider, whom the bot keeps alive, the Giant Snow Stalker told Giant Cut-ins and no
// Pounce Chain, and the Giant Glacial Ram told Giant Rams and no Wall Breaker. Land 8's team named the cause
// to try (its mail of 4:39 PM MT: on its two giants the kept-alive rider stood nearer than the move's range at
// every slot of it). THIS FILE tries it for Land 5: the same levels, ridden from their first step on every
// real module by the bed's every-tick rider (tests/sim/integration/bed.ts, EveryTickRider: a kiter, who keeps
// off a body), with the rules' one switch of a test and no other (RunStart.keptAlive, contract 3, R11: a hit
// lands and is counted, and his health does not fall under the rider module's floor by it): no clock is set,
// no health is written from outside the modules, no body is placed.
// WHY THE SWITCH (Dec 11, 2026; the enemies' builder's count on his line 60c9dc4c, STATED to this file): the
// kiter of one seed died in LA5.2's ring event before the giant came. Whether the kiter lives to the fight is
// the ride's and not the card's; what is held is the giant's tell. Until his health would fall under the floor
// the switch moves nothing. The test rider's rides are kept alive by the same switch: what parts the two is
// the rider, who there stands near a body and here keeps off it.
//
// Held, each giant of the land whose added move has a range, each seed of the bed: the ride comes to the
// fight; the giant tells its added move; and on the step its first mark stands the rider is in the range of
// the card's When, middle to middle. The ride ends there. So the moves are built and are told in range: the
// kept-alive rides show them never asked in range, not unbuilt. No cure is owed by this file.
//
// NOT HELD HERE: the Giant Frost Draugr's Warcry Rally (card G1, l.627 "When: any range"), told in the
// kept-alive rides too; that the kept-alive rider stands too near (a rider's way, the riders' builder's).
// No number of the game is typed: the levels are found by their giant in the data, the cards' names and the
// ranges are the kit's, the cap of the steps is the bed's rule (twice the level's length).
import { describe, expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { kitOf } from '../../../src/sim/boss/kit';
import type { Kit } from '../../../src/sim/boss/kit';
import { buildModules, createSim, ticksOf } from '../../../src/sim/index';
import type { LevelId } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, start } from '../../sim/integration/bed';
import { RIDE_LIMIT_MS } from './ride';

const LAND = 5;

/** A giant's added move with a range: its card in the kit, and whether a distance holds the card's When. */
interface Added { name: string; holds: (away: number) => boolean; when: string }

/** The added moves that have a range, by the regular the giant is made of (the data's word of a fight). */
function addedOf(giant: Kit['giant']): Record<string, Added> {
  return {
    'Pack Flanker': { name: giant.pounce.name, holds: (away) => away >= giant.pounce.fromL && away <= giant.pounce.toL, when: `${giant.pounce.fromL} to ${giant.pounce.toL} L` },
    Charger: { name: giant.wallbreaker.name, holds: (away) => away >= giant.wallbreaker.fromL, when: `${giant.wallbreaker.fromL} L or more` },
  };
}

/** The fights of the land whose giant is made of one of these regulars: the level, the place in its list, the regular. */
function giantFights(kinds: readonly string[]): { level: LevelId; fight: number; kind: string }[] {
  const land = levels.find((l) => l.number === LAND);
  if (!land) throw new Error(`the data holds no land ${LAND}`);
  const out: { level: LevelId; fight: number; kind: string }[] = [];
  for (const lv of land.levels) {
    lv.fights.forEach((x, fight) => {
      const kind = x.giantOf?.[0];
      if (kind !== undefined && kinds.includes(kind)) out.push({ level: `LA${land.number}.${lv.level}` as LevelId, fight, kind });
    });
  }
  return out;
}

const KINDS = ['Pack Flanker', 'Charger'] as const;
const FIGHTS = giantFights(KINDS);

describe('Land 5: a giant tells its added move at a rider who stands in its range (ENEMIES-bosses.md l.637, l.648)', () => {
  it('the land holds a giant made of the Pack Flanker and one made of the Charger', () => {
    expect([...new Set(FIGHTS.map((f) => f.kind))].sort()).toEqual([...KINDS].sort());
  });

  for (const where of FIGHTS) {
    it.each(BED_SEEDS)(`${where.level}, the giant made of the ${where.kind}, seed %i: its added move is told, the rider in the range of its When`, (seed) => {
      const sim = createSim({ ...start, level: where.level, firstRun: false, keptAlive: true }, seed, 'computer', buildModules());
      const state = sim.state;
      const rider = new EveryTickRider(seed);
      const row = sim.data.level(where.level);
      const added = addedOf(kitOf(sim.data, LAND).giant)[where.kind]!;
      let fought = -1;
      /** The rider's distance from the giant, middle to middle, on the step the first mark of the added move stands. */
      let away: number | null = null;
      let over = false;
      const cap = 2 * ticksOf(row.lengthS);
      for (let steps = 0; steps < cap && state.run.end === null && !over && away === null; steps++) {
        const events = sim.step(rider.inputs(state)).events;
        if (events.some((e) => e.type === 'bossKilled' && e.fight === where.fight)) over = true;
        const fight = state.boss;
        if (fight === null || fight.fight !== where.fight) continue;
        if (fight.stage === 'fight' && fought < 0) fought = state.clock.tick;
        const body = state.enemies.find((e) => e.id === fight.enemyId);
        if (!body) continue;
        if (state.hazards.some((h) => h.owner === 'boss' && h.ownerId === fight.enemyId && h.attack === added.name)) {
          away = Math.hypot(body.pos.x - state.rider.pos.x, body.pos.y - state.rider.pos.y);
        }
      }
      // The ride came to the fight by the level's own clock.
      expect(fought, `the ride never came to the fight ${where.fight} of ${where.level}; it ended ${JSON.stringify(state.run.end)} at tick ${state.clock.tick}`).toBeGreaterThan(0);
      // The giant told its added move in it.
      expect(away, `no mark of the card ${added.name} stood in the fight; it ended at tick ${state.clock.tick}, the giant ${over ? 'killed' : 'alive'}`).not.toBeNull();
      // The rider stood in the range of the card's When on that step.
      expect(added.holds(away!), `the rider stood ${away} L from the giant; the When of ${added.name} is ${added.when}`).toBe(true);
      console.log(`${where.level}, ${added.name}, seed ${seed}: first told at tick ${state.clock.tick}, ${state.clock.tick - fought} ticks into the fight, the rider ${away!.toFixed(2)} L away (When: ${added.when})`);
    }, RIDE_LIMIT_MS);
  }
});
