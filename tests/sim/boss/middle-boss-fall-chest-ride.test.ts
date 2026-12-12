// ROW O3029, THE CHEST'S CLAUSE, ON THE REAL LOOP WITH A CHEST THE TEST PUTS IN THE FALL.
//
// THE RULING (the lead's bb66 of Dec 11, 2026, 1:24 AM MT, a working pick by rule 24): "a chest touched inside
// the fall of a middle boss does not open inside it. It is queued and opens on the step the fall ends, before
// any queued hand."
// THE PLAN: game-plan/ENEMIES-bosses.md l.223: "A boss's death plays 0.12 s of hitstop (a tiny freeze) and a
// shockwave of dust, then the body falls and fades in 1.0 s." The data names the two times
// `boss_death_hitstop_s` and `boss_death_fall_s`.
//
// WHY THIS FILE: tests/sim/boss/middle-boss-fall-no-hand.test.ts holds the clause on stored rides, and held it
// of something by one ride, replays/la1-5-all-seed-0.json, whose boss's chest was touched 8 ticks after the
// kill. Main recorded that ride anew, and in it no chest is touched in the fall. MEASURED Dec 11, 2026 on the
// join of the row's head with main e6621f0f: of the 23 stored rides of replays/ and judged/, 17 kill a middle
// boss and none has a chest touched in his fall. So the clause held of nothing on a ride. Here the chest is
// put in the fall by the test, so the clause does not hang on what a stored ride happens to do.
//
// THE TEST'S HANDS, none a player's: the wave clock is set one tick before the fight's mark, as
// tests/sim/boss/escape-gems-ride.test.ts sets it; the knight stands and his health is filled on every tick;
// the boss is killed by one blow through the enemies' own door inside step 7, on the first tick he stands in
// his fight; and the chest his death drops (src/sim/boss/index.ts, `die`: chests.drop at the place he fell) is
// asked of the real chests at the knight's own place, so the field's step 9 finds it touched inside the fall.
// Every call goes through to the real module. The control turns the boss's word `falling` to false and
// nothing else. The game's modules are one set for every sim, so each ride takes its hands off them again.
//
// No number of the game is typed: every time is a setting read by its name.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart, ticksOf } from '../../../src/sim/index';
import type { Sim, SimEvent } from '../../../src/sim/index';
import { FALL_HOLDS_HANDS } from '../../../src/sim/boss/index';
import { BED_SEEDS, StandRider } from '../integration/bed';

/** This file's own limit for a test, in milliseconds: each rides the real loop (the lead's rule: at least 240,000). */
const REAL_LOOP_MS = 240_000;
vi.setConfig({ testTimeout: REAL_LOOP_MS });

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;

const data = buildData();
const start = { ...firstRideStart(data), firstRun: false };
const row = data.level(start.level);
/** The level's first fight that is not its last: a middle boss. */
const FIGHT = row.fights.findIndex((x) => !x.last);
/** The seed of every ride of this file: the bed's first. */
const SEED = BED_SEEDS[NONE];
/** The most steps a ride of this file waits for a thing: the level's own length, a limit of the test. */
const LIMIT = ticksOf(row.lengthS);
/** The fall of a boss in ticks, the two times of the data by their names, counted as the boss's module counts them. */
const FALL = ticksOf(data.number('boss_death_hitstop_s') + data.number('boss_death_fall_s'));

interface Ride {
  sim: Sim;
  /** The tick of the kill; none before it. */
  killedAt: number;
  /** The chests the boss's death dropped, by their ids. */
  dropped: number[];
  /** The ticks after whose step a touched chest waited unopened. */
  waited: number[];
  events: SimEvent[];
}

/**
 * What a ride laid over the modules. The game's modules are one set for every sim (src/sim/index.ts,
 * buildModules), so each is taken off when its test is over, the last laid first.
 */
const laid: (() => void)[] = [];
afterEach(() => {
  while (laid.length > NONE) laid.pop()!();
});

/**
 * The real loop from one tick before the fight's mark until the tick after the fall's end, the middle boss
 * killed on the first tick of his fight and his chest dropped under the knight's feet. `held` false: the
 * boss's word `falling` says false all the ride (the control).
 */
function ride(held: boolean): Ride {
  const modules = buildModules();
  const sim = createSim(start, SEED, 'computer', modules);
  const { state, ctx } = sim;
  state.clock.wave = ctx.ticks(row.fights[FIGHT]!.atS) - ONCE;
  const rider = new StandRider();
  const r: Ride = { sim, killedAt: NONE - ONCE, dropped: [], waited: [], events: [] };
  let blow = true;

  // The boss's chest, asked of the real chests at the knight's own place.
  const drop = modules.chests.drop;
  modules.chests.drop = (st, cx, pos, source) => {
    const chest = drop.call(modules.chests, st, cx, source === 'boss' ? { ...st.rider.pos } : pos, source);
    if (source === 'boss') r.dropped.push(chest.id);
    return chest;
  };
  // The blow, inside step 7 after the knight's own weapons: on the first tick the boss stands in his fight.
  const fire = modules.weapons.fire;
  modules.weapons.fire = (st, cx) => {
    fire.call(modules.weapons, st, cx);
    const fight = st.boss;
    if (!blow || fight === null || fight.stage !== 'fight' || fight.ring === null) return;
    const body = st.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (body === undefined) return;
    const got = modules.enemies.damage(st, cx, { enemyId: body.id, amount: body.maxHp, weapon: st.build.weapons[NONE]!.item, crit: false });
    if (!got.killed) return;
    blow = false;
    r.killedAt = st.clock.tick;
  };
  // The knight's health, after step 11: filled, so no hit of the fight ends the ride.
  const regen = modules.rider.regen;
  modules.rider.regen = (st, cx) => {
    regen.call(modules.rider, st, cx);
    st.rider.hp = st.rider.maxHp;
  };
  const falling = modules.boss.falling;
  if (!held) modules.boss.falling = () => false;
  laid.push(() => {
    modules.boss.falling = falling;
    modules.rider.regen = regen;
    modules.weapons.fire = fire;
    modules.chests.drop = drop;
  });

  for (let k = NONE; k < LIMIT; k++) {
    if (!blow && state.clock.tick > r.killedAt + FALL) return r;
    r.events.push(...sim.step(rider.inputs(state)).events);
    if (!blow && state.field.touchedChests.length > NONE) r.waited.push(state.clock.tick);
  }
  throw new Error('not within the limit of the test: the middle boss killed and his fall ridden out');
}

/** The ticks the ride opened a chest on, from the kill on. */
const opened = (r: Ride): number[] => r.events.flatMap((e) => (e.type === 'chestOpened' && e.tick >= r.killedAt ? [e.tick] : []));
/** The ticks the ride opened a hand on, from the kill on. */
const hands = (r: Ride): number[] => r.events.flatMap((e) => (e.type === 'handOpened' && e.tick >= r.killedAt ? [e.tick] : []));
const inFall = (r: Ride) => (tick: number): boolean => tick >= r.killedAt && tick < r.killedAt + FALL;

describe('row O3029, the chest\'s clause, on the real loop: a chest touched inside a middle boss\'s fall waits, and opens on the tick the fall ends', () => {
  it('the ground of the test: the fall holds hands and chests (the switch of the row is on), the level has a middle boss, and the fall is more than one tick', () => {
    expect(FALL_HOLDS_HANDS).toBe(true);
    expect(FIGHT).toBeGreaterThanOrEqual(NONE);
    expect(FALL).toBeGreaterThan(ONCE);
  });

  it('RED CONTROL: with the boss\'s word `falling` turned to false, the same chest opens inside the fall', () => {
    const r = ride(false);
    expect(r.events.filter((e) => e.type === 'bossKilled')).toEqual([expect.objectContaining({ tick: r.killedAt, last: false })]);
    expect(r.dropped).toHaveLength(ONCE);
    expect(opened(r).filter(inFall(r)).length).toBeGreaterThan(NONE);
    // And the shower of the kill earns a level inside the fall, whose hand opens there too.
    expect(hands(r).filter(inFall(r)).length).toBeGreaterThan(NONE);
  });

  it('the chest of the boss, touched on a tick of his fall, opens on no tick of it and opens on the tick it ends, ahead of every hand', () => {
    const r = ride(true);
    const ends = r.killedAt + FALL;
    expect(r.events.filter((e) => e.type === 'bossKilled')).toEqual([expect.objectContaining({ tick: r.killedAt, last: false })]);
    expect(r.dropped).toHaveLength(ONCE);
    // The chest is in the fall: touched, and waiting unopened, on a tick of it.
    expect(r.waited.filter(inFall(r)).length, 'a touched chest waits on a tick of the fall').toBeGreaterThan(NONE);
    expect(opened(r).filter(inFall(r)), 'no chest opens on a tick of the fall').toEqual([]);
    expect(hands(r).filter(inFall(r)), 'no hand opens on a tick of the fall').toEqual([]);
    expect(opened(r), 'the chest opens on the tick the fall ends').toContain(ends);
    // Before any queued hand: of what opened on the tick the fall ends, the chest is told first.
    const atEnd = r.events.filter((e) => (e.type === 'chestOpened' || e.type === 'handOpened') && e.tick === ends);
    expect(atEnd[NONE]?.type).toBe('chestOpened');
    // The hand of the level earned in the fall (the control has it open there) opens on that tick too, behind the chest.
    expect(hands(r), 'the hand opens on the tick the fall ends').toContain(ends);
  });
});
