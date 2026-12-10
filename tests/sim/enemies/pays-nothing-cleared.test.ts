// A body that pays nothing at its own end leaves nothing at a field clearing (the lead's ruling and order en8
// of Dec 9, 2026, 12:24 PM MT, row O2307; found by the contract's builder on played levels: raised bodies,
// small children of a Splitter and called hounds left a class gem at a boss's warning).
// The plan: ENEMIES-bosses.md l.67 ("At 1.0 s into the warning every ordinary enemy on the screen dies at
// once ... Each leaves its experience gems and any coin it carried where it stood"); ENEMIES-behaviours.md
// l.59 ("specifically no-drop children, summons and fight helpers are not ordinary wave bodies"), l.343 (a
// Splitter's children: "never split or drop further loot. They give no experience so the same parent does
// not pay twice"), l.369 (a Summoner's summons: "give no independent experience or loot"), l.699 (fight
// helpers: "including anything those helpers spawn, give no experience, gold or chest"); ENEMIES-elites.md
// l.69 (the Houndmaster: "summoned hounds are cleared by the arena boundary with no drops"); BALANCE-build.md
// l.126 ("One per eligible ordinary, Plunderer or elite death ... no helper or no-loot child drops").
//
// THE BODIES THAT PAY NOTHING AT THEIR OWN END (src/sim/enemies/index.ts, paysNothing), each on a ride of its
// own, on the REAL LOOP (every module the game's own, src/sim/index buildModules: the drop is the field's
// own, no stub's):
//  - a Summoner's summon (the Coven Hexer's Raise);
//  - an elite's summon (the Houndmaster's hound of Kennel Call);
//  - a Splitter's Small Child (the Sand Wraith's brood);
//  - a fight's helper itself;
//  - a helper's child, both ways a helper bears one: a helper Summoner's summon and a helper Splitter's
//    Small Child.
// WHAT IS HELD of each: on the tick the body is first seen it is cleared by the word the boss's module asks
// a body on screen with (enemies.remove, 'clearedOnScreen'): it is gone, no kill is counted, and the ground
// holds the gems, the coins, the pickups and the chests it held before, and the knight's experience and gold
// stand as they stood. And THE COUNT MOVES: a body of the waves of the same kind, put beside it and cleared
// the same way, lays a gem and a coin (l.67).
// And on the module's own bed (the field a double that counts the drops asked of it): a body the boss owns,
// cleared so, asks no drop; a body of the waves asks one.
// THE DRAW. The ride's stream of the coins gives its least number at every draw (src/core/rng.ts,
// Stream.next: "A number in [0, 1)"), under every share above nothing, so that every body of the waves
// carries a coin and a child would leave one if it left anything. No number of the game is typed.
// The rule reads no view: every bed is laid at a view of 1 by name.
// What it does NOT hold: the boss's own choice of who is cleared and when (tests/sim/boss/warning.test.ts,
// and the contract's builder's three rides to a warning: hounds-cleared-ride, summons-cleared-ride,
// children-cleared-ride); what a child pays at a kill (./child-pays-nothing.test.ts).
import { describe, expect, it } from 'vitest';
import { buildData, firstRideStart } from '../../../src/sim/contract/index';
import type { DataId, Enemy, EnemyForm, InputBody, RemoveHow, RunStart, State, Vec } from '../../../src/sim/contract/index';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { isSummon } from '../../../src/sim/enemies/summoner';
import { buildModules, createSim } from '../../../src/sim/index';
import type { Sim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider } from '../integration/bed';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, makeBed } from './driver';

const LIMIT_MS = RIDE_LIMIT_MS;
const data = buildData();
const RAISE = 'Raise, Summoner';
/** The least number a stream gives (src/core/rng.ts, Stream.next: "A number in [0, 1)"). */
const LEAST_DRAW = 0;
/** The way a body on screen leaves at a boss's warning (ENEMIES-bosses.md l.67; src/sim/boss/index.ts, clearField). */
const CLEARED: RemoveHow = 'clearedOnScreen';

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
  /** The rider's kill of a body, by the module's own word: the ground before it and after. */
  kill(e: Enemy): { before: number[]; after: number[] };
  /** The clearing of a body on screen, by the word the boss's module asks it with (src/sim/boss/index.ts, clearField: enemies.remove, 'clearedOnScreen'): the ground and what the knight holds before it and after, and the kills the run counts more. */
  clear(e: Enemy): { before: number[]; after: number[]; heldBefore: string; heldAfter: string; kills: number };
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
      sim.modules.enemies.kill(state, sim.ctx, e.id, null);
      return { before, after: ground() };
    },
    clear(e) {
      const before = ground();
      const heldBefore = held();
      const kills = state.stats.kills;
      sim.modules.enemies.remove(state, sim.ctx, e.id, CLEARED);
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

/** What is asked of the clearing of a body that pays nothing: gone, no kill, and the ground as it was. */
function leavesNothing(r: Ride, body: Enemy, what: string): void {
  const got = r.clear(body);
  expect(body.gone, `${what}: it is cleared`).toBe(true);
  expect(got.kills, `${what}: a clearing is no kill`).toBe(0);
  expect(got.after, `${what}: its clearing lays no gem, coin, pickup or chest (gems, coins, pickups, chests)`).toEqual(got.before);
  expect(got.heldAfter, `${what}: and the knight's experience and gold stand as they stood`).toBe(got.heldBefore);
}

/** The count moves: a body of the waves of that kind, put beside the knight and cleared the same way, lays a gem and a coin. */
function waveLeaves(r: Ride, body: DataId, what: string): void {
  const one = r.sim.modules.enemies.spawn(r.state, r.sim.ctx, { body, form: 'regular', pos: beside(r, band()), hpMult: 1, hp: null, slot: -1 });
  expect(one.carriesGold, `${what}: a body of the waves carries a coin on this ride`).toBe(true);
  const got = r.clear(one);
  expect(got.kills, `${what}: a clearing is no kill`).toBe(0);
  expect(got.after[0]! - got.before[0]!, `${what}: the clearing of a body of the waves lays its gem`).toBe(1);
  expect(got.after[1]! - got.before[1]!, `${what}: and its coin`).toBe(1);
}

describe('a body that pays nothing at its own end leaves nothing at a field clearing (the lead\'s ruling of Dec 9, 2026, 12:24 PM MT; ENEMIES-bosses.md l.67; ENEMIES-behaviours.md l.59, l.343, l.369, l.699; ENEMIES-elites.md l.69; BALANCE-build.md l.126)', () => {
  for (const seed of BED_SEEDS) {
    it(`a Summoner's summon, seed ${seed}`, { timeout: LIMIT_MS }, () => {
      const r = ride(seed);
      const caster = r.put('LA2', 'Coven Hexer', 'regular', beside(r, band()));
      const adds = toChild(r, caster, true);
      expect(adds.length).toBeGreaterThan(0);
      expect(isSummon(adds[0]!)).toBe(true);
      leavesNothing(r, adds[0]!, 'a Summoner\'s summon');
      waveLeaves(r, adds[0]!.body, 'a Summoner\'s summon');
    });

    it(`an elite's summon, the Houndmaster's hound of Kennel Call, seed ${seed}`, { timeout: LIMIT_MS }, () => {
      const r = ride(seed);
      const master = r.put('LA1', 'Houndmaster', 'namedElite', beside(r, band()));
      const hounds = toChild(r, master, true);
      expect(hounds.length).toBeGreaterThan(0);
      expect(isSummon(hounds[0]!)).toBe(true);
      leavesNothing(r, hounds[0]!, 'the Houndmaster\'s hound');
      waveLeaves(r, hounds[0]!.body, 'the Houndmaster\'s hound');
    });

    it(`a Splitter's Small Child, seed ${seed}`, { timeout: LIMIT_MS }, () => {
      const r = ride(seed);
      const parent = r.put('LA4', 'Sand Wraith', 'regular', beside(r, band()));
      // The parent's brood rises after the tell its death begins.
      r.kill(parent);
      const brood = toChild(r, parent, false);
      expect(brood.length).toBeGreaterThan(0);
      expect(brood[0]!.ai['small']).toBe(1);
      leavesNothing(r, brood[0]!, 'a Small Child');
      waveLeaves(r, parent.body, 'a Small Child');
    });

    it(`a fight's helper itself, seed ${seed}`, { timeout: LIMIT_MS }, () => {
      const r = ride(seed);
      const helper = r.put('LA2', 'Coven Hexer', 'helper', beside(r, band()));
      leavesNothing(r, helper, 'a fight\'s helper');
      waveLeaves(r, helper.body, 'a fight\'s helper');
    });

    it(`a helper's child, a helper Summoner's summon, seed ${seed}`, { timeout: LIMIT_MS }, () => {
      const r = ride(seed);
      const caster = r.put('LA2', 'Coven Hexer', 'helper', beside(r, band()));
      const adds = toChild(r, caster, true);
      expect(adds.length).toBeGreaterThan(0);
      expect(isSummon(adds[0]!)).toBe(true);
      leavesNothing(r, adds[0]!, 'a helper Summoner\'s summon');
      waveLeaves(r, adds[0]!.body, 'a helper Summoner\'s summon');
    });

    it(`a helper's child, a helper Splitter's Small Child, seed ${seed}`, { timeout: LIMIT_MS }, () => {
      const r = ride(seed);
      const parent = r.put('LA4', 'Sand Wraith', 'helper', beside(r, band()));
      r.kill(parent);
      const brood = toChild(r, parent, false);
      expect(brood.length).toBeGreaterThan(0);
      expect(brood[0]!.ai['small']).toBe(1);
      leavesNothing(r, brood[0]!, 'a helper Splitter\'s Small Child');
      waveLeaves(r, parent.body, 'a helper Splitter\'s Small Child');
    });
  }

  it('on the module\'s own bed: a body the boss owns, cleared on screen, asks no drop of the field; a body of the waves asks one', { timeout: LIMIT_MS }, () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const body = bodyId(data, 'LA1', 'Gargoyle Hound') as DataId;
    const at: Vec = { x: bed.state.rider.pos.x + band(), y: bed.state.rider.pos.y };
    const owned = bed.put(body, 'regular', at);
    owned.owner = 'boss';
    const wave = bed.put(body, 'regular', at);
    enemies.remove(bed.state, bed.ctx, owned.id, CLEARED);
    expect(bed.calls.drops, 'a body the boss owns leaves nothing').toEqual([]);
    enemies.remove(bed.state, bed.ctx, wave.id, CLEARED);
    expect(bed.calls.drops, 'a body of the waves leaves its drop, with no credit of a kill').toEqual([{ id: wave.id, credit: false }]);
  });
});
