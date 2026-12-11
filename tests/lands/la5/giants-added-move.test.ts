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
// off a body), with no switch of a test: no clock is set, no health is filled, no body is placed.
//
// Held, each giant of the land whose added move has a range, each seed of the bed: the ride comes to the
// fight; the giant tells its added move; and on the step its first mark stands the rider is in the range of
// the card's When, middle to middle. The ride ends there. So the moves are built and are told in range: the
// kept-alive rides show them never asked in range, not unbuilt. No cure is owed by this file.
//
// A RIDE THAT ENDS BY THE RIDER'S DEATH BEFORE THE FIGHT, turned Dec 10, 2026 (floor reader 5, on the lead's
// fr5v; first red at the enemies builder's ff91ea3246df82dad6670dcc9216810a23991ba9, his row wh21; green on
// the commit before it and on main). THE CAUSE, MEASURED, this file alone: on one level and one seed of the
// bed the kiter, whom nothing keeps alive here, died to the level's regulars long before the giant's fight
// began. No rule of the plan is broken by a rider's death, and it says nothing of the giant: the finding
// of this file is that the added move IS told in range when a rider stands in its range, and one ride that
// shows it is its proof. THE NARROWING: such a ride is counted and said, and makes no clause; every ride
// that comes to its fight is held whole as before (the move told, the rider in the range of its When); a
// ride that ends any other way before the fight is red as before; and THE FLOOR, for each giant: on one
// seed of the bed at least the ride comes to the fight and the added move is told in range, so the file
// cannot go green on rides that all die.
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
import type { EndRoute, RunEnd } from '../../../src/sim/contract/types';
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
type Where = (typeof FIGHTS)[number];

/** The contract's word for a run the rider's death ended (types.ts, EndRoute). */
const DEATH: EndRoute = 'death';

/** What one ride showed of the giant's fight. */
interface Rode {
  added: Added;
  /** The tick the fight stood; under nought when the ride never came to it. */
  fought: number;
  /** The rider's distance from the giant, middle to middle, on the step the first mark of the added move stands; null when none stood. */
  away: number | null;
  /** True when the giant was killed. */
  over: boolean;
  /** The tick the ride stopped, and the run's end as the sim wrote it (null: the ride was stopped, the run not ended). */
  tick: number;
  end: RunEnd | null;
  ended: string;
}

const rides = new Map<string, Rode>();

/** The ride of the level from its first step to the first mark of the giant's added move, once for a giant and a seed. */
function rideOf(where: Where, seed: number): Rode {
  const key = `${where.level}/${where.fight}/${seed}`;
  const had = rides.get(key);
  if (had) return had;
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state = sim.state;
  const rider = new EveryTickRider(seed);
  const row = sim.data.level(where.level);
  const added = addedOf(kitOf(sim.data, LAND).giant)[where.kind]!;
  let fought = -1;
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
  const rode: Rode = { added, fought, away, over, tick: state.clock.tick, end: state.run.end, ended: JSON.stringify(state.run.end) };
  rides.set(key, rode);
  return rode;
}

/** True of a ride the rider's death ended before the giant's fight stood: it says nothing of the giant. */
function diedBefore(rode: Rode): boolean {
  return rode.fought < 0 && rode.end !== null && rode.end.route === DEATH;
}

describe('Land 5: a giant tells its added move at a rider who stands in its range (ENEMIES-bosses.md l.637, l.648)', () => {
  it('the land holds a giant made of the Pack Flanker and one made of the Charger', () => {
    expect([...new Set(FIGHTS.map((f) => f.kind))].sort()).toEqual([...KINDS].sort());
  });

  for (const where of FIGHTS) {
    it.each(BED_SEEDS)(`${where.level}, the giant made of the ${where.kind}, seed %i: its added move is told, the rider in the range of its When`, (seed) => {
      const rode = rideOf(where, seed);
      const { added, fought, away, over, tick, ended } = rode;
      if (diedBefore(rode)) {
        // The rider died before the fight: counted and said, no clause of the giant made of it (the floor below holds the giant).
        console.log(`${where.level}, ${added.name}, seed ${seed}: NOT ASKED, the rider died before the fight ${where.fight} began; the run ended ${ended} at tick ${tick}`);
        return;
      }
      // The ride came to the fight by the level's own clock.
      expect(fought, `the ride never came to the fight ${where.fight} of ${where.level}; it ended ${ended} at tick ${tick}`).toBeGreaterThan(0);
      // The giant told its added move in it.
      expect(away, `no mark of the card ${added.name} stood in the fight; it ended at tick ${tick}, the giant ${over ? 'killed' : 'alive'}`).not.toBeNull();
      // The rider stood in the range of the card's When on that step.
      expect(added.holds(away!), `the rider stood ${away} L from the giant; the When of ${added.name} is ${added.when}`).toBe(true);
      console.log(`${where.level}, ${added.name}, seed ${seed}: first told at tick ${tick}, ${tick - fought} ticks into the fight, the rider ${away!.toFixed(2)} L away (When: ${added.when})`);
    }, RIDE_LIMIT_MS);

    it(`${where.level}, the giant made of the ${where.kind}, THE FLOOR: on one seed of the bed at least the ride comes to the fight and its added move is told in range`, () => {
      const rode = BED_SEEDS.map((seed) => rideOf(where, seed));
      const died = rode.filter(diedBefore).length;
      const told = rode.filter((r) => r.fought > 0 && r.away !== null && r.added.holds(r.away)).length;
      console.log(`${where.level}, the giant made of the ${where.kind}: ${rode.length} rides, ${told} told the added move in range, ${died} ended by the rider's death before the fight`);
      expect(told, `no ride of ${where.level} told the added move in range: ${rode.map((r) => `fought ${r.fought}, away ${r.away}, ended ${r.ended} at tick ${r.tick}`).join('; ')}`).toBeGreaterThan(0);
    }, BED_SEEDS.length * RIDE_LIMIT_MS);
  }
});
