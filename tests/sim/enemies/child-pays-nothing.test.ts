// A body born of another body pays nothing at a kill by the rider: no experience, no gold, no chest (the
// lead's order en4 of Dec 9, 2026, 8:42 AM MT, in the place of the contract's form 'child', which no code
// bears: "for each way a body is born of another body ... one test that the child pays no experience, no gold
// and no chest at a kill by the rider"). The plan: ENEMIES-behaviours.md l.343 (a Splitter's children: "never
// split or drop further loot. They give no experience so the same parent does not pay twice"), l.369 (a
// Summoner's summons: "give no independent experience or loot"), l.699 (fight helpers: "including anything
// those helpers spawn, give no experience, gold or chest"); ENEMIES-elites.md l.21 and l.77 (an elite's
// summons, the Houndmaster's hounds among them: "zero experience, zero gold and zero chest").
//
// THE WAYS A BODY IS BORN OF ANOTHER (every caller of Host.spawnChild, src/sim/enemies/frame.ts), each on a
// ride of its own:
//  - a Summoner's summon (the Coven Hexer's Raise);
//  - an elite's summon (the Houndmaster's hound of Kennel Call; the six summoning elites, on the levels that
//    bring them, are held by ./elites/children-loop.test.ts, the elites' builder's);
//  - a Splitter's Small Child (the Sand Wraith's brood);
//  - a helper's child, both ways a helper bears one: a helper Summoner's summon and a helper Splitter's
//    Small Child.
// WHAT IS HELD of each, on the real loop (every module the game's own, src/sim/index buildModules: the pay
// is the field's and the chests' own, no stub's): on the tick the child is first seen the rider's kill of it
// (enemies.kill, the module's own word) is a kill, the run's count of kills rises by one, and the ground
// holds the gems, the coins, the pickups and the chests it held before, and the knight's experience and gold
// (state.xp, state.gold) stand as they stood. And THE COUNT MOVES: the kill of a
// body of the waves of the child's own kind, put beside it, lays a gem and a coin; the kill of the elite
// lays his chest.
// THE DRAW. The ride's stream of the coins gives its least number at every draw (src/core/rng.ts,
// Stream.next: "A number in [0, 1)"), under every share above nothing, so that every body of the waves
// carries a coin and a child would pay one if it paid at all. No number of the game is typed.
// What it does NOT hold: the coin a child shows (./child-coin.test.ts, with the cure of the order en1), a
// child's grace, its class, the cap; a body killed by no kill of the rider's (a blast, the field's clearing).
import { describe, expect, it } from 'vitest';
import { buildData, firstRideStart } from '../../../src/sim/contract/index';
import type { DataId, Enemy, EnemyForm, InputBody, RunStart, State, Vec } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { isSummon } from '../../../src/sim/enemies/summoner';
import { buildModules, createSim } from '../../../src/sim/index';
import type { Sim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider } from '../integration/bed';
import { RIDE_LIMIT_MS, VIEW_OF_ONE } from './driver';

const LIMIT_MS = RIDE_LIMIT_MS;
const data = buildData();
const RAISE = 'Raise, Summoner';
/** The least number a stream gives (src/core/rng.ts, Stream.next: "A number in [0, 1)"). */
const LEAST_DRAW = 0;

interface Ride {
  sim: Sim;
  state: State;
  /** One tick: the knight stands, answers what is asked of him, and is kept whole; `keep` is kept whole too. */
  step(keep?: Enemy): void;
  put(land: string, name: string, form: EnemyForm, at: Vec): Enemy;
  /** What lies on the ground: its gems, coins, pickups and chests, counted. */
  ground(): number[];
  /** What the knight holds: the state's experience and gold, whole, as words. */
  held(): string;
  /** The rider's kill of a body, by the module's own word: the ground and what the knight holds before it and after, and the kills the run counts more. */
  kill(e: Enemy): { before: number[]; after: number[]; heldBefore: string; heldAfter: string; kills: number };
}

/** A ride of the first level on the real loop, at a view of one, every body of the waves a coin's carrier. */
function ride(seed: number): Ride {
  const start: RunStart = { ...firstRideStart(data), firstRun: false, fieldZoomStart: VIEW_OF_ONE };
  const sim = createSim(start, seed, 'computer', buildModules());
  const state = sim.state;
  const coins = sim.ctx.stream('gold.carrier');
  coins.next = (): number => {
    coins.uint32();
    return LEAST_DRAW;
  };
  const answers = new EveryTickRider(seed);
  const ground = (): number[] => [state.field.gems.length, state.field.coins.length, state.field.pickups.length, state.field.chests.length];
  const held = (): string => JSON.stringify([state.xp, state.gold]);
  return {
    sim, state, ground, held,
    step(keep) {
      state.rider.hp = state.rider.maxHp;
      if (keep && !keep.gone) keep.hp = keep.maxHp;
      const inputs: InputBody[] = state.run.overlay !== null ? answers.inputs(state) : [];
      sim.step(inputs);
    },
    put(land, name, form, at) {
      return sim.modules.enemies.spawn(state, sim.ctx, { body: bodyId(data, land, name) as DataId, form, pos: at, hpMult: 1, hp: null, slot: -1 });
    },
    kill(e) {
      const before = ground();
      const heldBefore = held();
      const kills = state.stats.kills;
      sim.modules.enemies.kill(state, sim.ctx, e.id, null);
      return { before, after: ground(), heldBefore, heldAfter: held(), kills: state.stats.kills - kills };
    },
  };
}

/** The place `d` L beside the knight, on his right. */
const beside = (r: Ride, d: number): Vec => ({ x: r.state.rider.pos.x + d, y: r.state.rider.pos.y });
/** The middle of the Raise's band. */
const band = (): number => (num(RAISE, 'rangeFrom_L') + num(RAISE, 'range_L')) / 2;
/** The living bodies of the enemies' own that name `parent` as the body they were born of. */
const bornOf = (r: Ride, parent: Enemy): Enemy[] => r.state.enemies.filter((o) => o.owner === 'enemies' && !o.gone && o.parent === parent.id && o.form !== 'part');

/** The ride stepped until a child of `parent` lives, the parent kept whole; the bound is the level's own length. */
function toChild(r: Ride, parent: Enemy, keep: boolean): Enemy[] {
  const most = r.sim.ctx.ticks(data.level(r.state.meta.start.level).lengthS);
  let kids: Enemy[] = [];
  for (let i = 0; i < most && kids.length === 0; i++) {
    r.step(keep ? parent : undefined);
    kids = bornOf(r, parent);
  }
  return kids;
}

/** What is asked of the kill of a child: a kill, and the ground as it was. */
function paysNothing(r: Ride, child: Enemy, what: string): void {
  const got = r.kill(child);
  expect(child.gone || child.hp <= 0, `${what}: it is killed`).toBe(true);
  expect(got.kills, `${what}: the rider's kill is counted`).toBe(1);
  expect(got.after, `${what}: its kill lays no gem, coin, pickup or chest (gems, coins, pickups, chests)`).toEqual(got.before);
  expect(got.heldAfter, `${what}: and the knight's experience and gold stand as they stood`).toBe(got.heldBefore);
}

/** The count moves: the kill of a body of the waves of that kind, put beside the knight, lays a gem and a coin. */
function wavePays(r: Ride, body: DataId, what: string): void {
  const one = r.sim.modules.enemies.spawn(r.state, r.sim.ctx, { body, form: 'regular', pos: beside(r, band()), hpMult: 1, hp: null, slot: -1 });
  expect(one.carriesGold, `${what}: a body of the waves carries a coin on this ride`).toBe(true);
  const got = r.kill(one);
  expect(got.after[0]! - got.before[0]!, `${what}: the kill of a body of the waves lays its gem`).toBe(1);
  expect(got.after[1]! - got.before[1]!, `${what}: and its coin`).toBe(1);
}

describe('a body born of another body pays no experience, no gold and no chest at the rider\'s kill (ENEMIES-behaviours.md l.343, l.369, l.699; ENEMIES-elites.md l.21, l.77)', () => {
  for (const seed of BED_SEEDS) {
    it(`a Summoner's summon, seed ${seed}`, { timeout: LIMIT_MS }, () => {
      const r = ride(seed);
      const caster = r.put('LA2', 'Coven Hexer', 'regular', beside(r, band()));
      const adds = toChild(r, caster, true);
      expect(adds.length).toBeGreaterThan(0);
      expect(isSummon(adds[0]!)).toBe(true);
      expect(adds[0]!.form).toBe('regular');
      paysNothing(r, adds[0]!, 'a Summoner\'s summon');
      wavePays(r, adds[0]!.body, 'a Summoner\'s summon');
    });

    it(`an elite's summon, the Houndmaster's hound of Kennel Call, seed ${seed}`, { timeout: LIMIT_MS }, () => {
      const r = ride(seed);
      const master = r.put('LA1', 'Houndmaster', 'namedElite', beside(r, band()));
      const hounds = toChild(r, master, true);
      expect(hounds.length).toBeGreaterThan(0);
      expect(isSummon(hounds[0]!)).toBe(true);
      expect(hounds[0]!.form).toBe('regular');
      paysNothing(r, hounds[0]!, 'the Houndmaster\'s hound');
      wavePays(r, hounds[0]!.body, 'the Houndmaster\'s hound');
      // The chests' count moves on this ride: the elite's own kill lays his chest.
      const got = r.kill(master);
      expect(got.after[3]! - got.before[3]!, 'the kill of the elite lays his chest').toBe(1);
    });

    it(`a Splitter's Small Child, seed ${seed}`, { timeout: LIMIT_MS }, () => {
      const r = ride(seed);
      const parent = r.put('LA4', 'Sand Wraith', 'regular', beside(r, band()));
      // The parent pays as a body of the waves does; its brood rises after its tell.
      const own = r.kill(parent);
      expect(own.after[0]! - own.before[0]!, 'the Splitter itself lays its gem').toBe(1);
      const brood = toChild(r, parent, false);
      expect(brood.length).toBeGreaterThan(0);
      expect(brood[0]!.ai['small']).toBe(1);
      paysNothing(r, brood[0]!, 'a Small Child');
      wavePays(r, parent.body, 'a Small Child');
    });

    it(`a helper's child, a helper Summoner's summon, seed ${seed}`, { timeout: LIMIT_MS }, () => {
      const r = ride(seed);
      const caster = r.put('LA2', 'Coven Hexer', 'helper', beside(r, band()));
      const adds = toChild(r, caster, true);
      expect(adds.length).toBeGreaterThan(0);
      // A child of a fight's helper is a helper (l.699, "including anything those helpers spawn").
      expect(adds[0]!.form).toBe('helper');
      expect(isSummon(adds[0]!)).toBe(true);
      paysNothing(r, adds[0]!, 'a helper Summoner\'s summon');
      wavePays(r, adds[0]!.body, 'a helper Summoner\'s summon');
    });

    it(`a helper's child, a helper Splitter's Small Child, seed ${seed}`, { timeout: LIMIT_MS }, () => {
      const r = ride(seed);
      const parent = r.put('LA4', 'Sand Wraith', 'helper', beside(r, band()));
      // A helper pays nothing itself (l.699).
      const own = r.kill(parent);
      expect(own.after, 'the helper Splitter itself lays nothing').toEqual(own.before);
      const brood = toChild(r, parent, false);
      expect(brood.length).toBeGreaterThan(0);
      expect(brood[0]!.ai['small']).toBe(1);
      paysNothing(r, brood[0]!, 'a helper Splitter\'s Small Child');
      wavePays(r, parent.body, 'a helper Splitter\'s Small Child');
    });
  }
});
