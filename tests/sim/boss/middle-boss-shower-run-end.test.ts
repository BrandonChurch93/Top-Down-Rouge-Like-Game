// ROW O3059: THE SHOWER OF A MIDDLE BOSS, STILL IN THE AIR AT AN END OF THE RUN THAT IS NO CLEAR, IS NOT
// CREDITED. HELD HERE ON THE REAL LOOP WITH EVERY REAL MODULE; NO LINE OF THE GAME IS CHANGED FOR IT.
//
// THE ROW (the keeper's O3059): named NOT HELD by me in J 138 (rows O2979 and O3029): "at an end that is no
// Clear a shower still in the air is not credited (the field's word, R235)". The lead read it against the
// plan and ruled NO GAP, as the keeper's row gives his words of Dec 11, 2026, 3:14 AM MT: "(game-plan/
// GAME-PLAN-exact-rules.md l.79 F1, l.85 F4, l.101 G5): RULED NO GAP". So this is the rule, and a test of it.
//
// THE PLAN:
//  - exact-rules F1 (l.79): "a fatal hit wins priority over that tick's card or chest display. Process pickups
//    already collected before that fatal hit, but do not take new pickups afterward."
//  - exact-rules G5 (l.101): "Discard run build, charges, undisplayed loan flags, queued XP choices and
//    uncollected rewards when a run ends."
//  - exact-rules F4 (l.85), the one end that settles what lies: "When the last boss dies, mark Clear ...
//    Settle every already-dropped gem and coin, even off camera". No other end says so.
//  - exact-rules l.103, Save and leave: it "writes the current paused checkpoint ... without banking or ending
//    anything". It is no end: the last clause holds that the shower is kept through it.
//  - game-plan/BALANCE.md l.369, a middle boss: "paid as one shower of gems that all fly to him"; l.373: "the
//    payment is fixed when the boss dies".
//
// WHO HOLDS WHAT: the field holds one gem with the word `flies` on its own fixture at each end
// (tests/sim/field/gem-flies.test.ts, "the run ended by ... before it lands"). This file holds the boss's
// shower itself: a middle boss killed in his ring on the real loop, the gems his death lays, and each end the
// real loop has: the knight's death, End the run and Restart from Pause.
//
// THE TEST'S HANDS, none a player's: the wave clock is set one tick before the fight's mark, as
// tests/sim/boss/escape-gems-ride.test.ts sets it; the knight stands and his health is filled on every tick
// until the test lets him go; the boss is killed by one blow through the enemies' own door inside step 7, on
// the first tick he stands in his fight; the death of the knight is his health taken whole after step 11, so
// that step 12 finds him at none. The shower's gems are known by a watch on the field's `place`: each call
// goes through untouched. The game's modules are one set for every sim, so each ride takes its watches and
// hands off them again when it is over.
//
// No number of the game is typed: every count and size is a setting read by its name or a thing of the state.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart, ticksOf } from '../../../src/sim/index';
import type { EndRoute, InputBody, Sim, SimEvent, Vec } from '../../../src/sim/index';
import { SHOWER_FLIES } from '../../../src/sim/boss/index';
import { BED_SEEDS, StandRider } from '../integration/bed';
import { NEAR } from './helpers';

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

type Route = Extract<EndRoute, 'endRun' | 'restart'>;
const pause: InputBody = { type: 'pause' };
const ask = (prompt: Route | 'leave'): InputBody => ({ type: 'prompt', prompt, answer: 'ask' });
const yes = (prompt: Route | 'leave'): InputBody => ({ type: 'prompt', prompt, answer: 'confirm' });

/** One gem of the shower: its id on the field, where it was laid, what it holds. */
interface Share { id: number; laid: Vec; xp: number }
/** One call of the cards' gainXp, with the world's tick it came on. */
interface Credit { amount: number; source: string; tick: number }

interface Ride {
  sim: Sim;
  rider: StandRider;
  /** The test's hands: the blow is owed; the knight's health is filled; his health is taken. */
  hand: { blow: boolean; kept: boolean; fatal: boolean };
  /** The tick of the kill, and what the rider needed for his next level as the blow fell. */
  killedAt: number;
  need: number;
  shower: Share[];
  credits: Credit[];
  events: SimEvent[];
  /** Takes the test's watches and hands off the modules again. */
  off: () => void;
}

/**
 * The rides a test made. The game's modules are one set for every sim (src/sim/index.ts, buildModules), so
 * what a ride lays over them is taken off when its test is over, the last laid first.
 */
const made: Ride[] = [];
afterEach(() => {
  while (made.length > NONE) made.pop()!.off();
});

/** A step of the ride: the stander's own answers (a hand, a chest), or the inputs given. */
function go(r: Ride, inputs?: InputBody[]): boolean {
  const report = r.sim.step(inputs ?? r.rider.inputs(r.sim.state));
  r.events.push(...report.events);
  return report.worldTick;
}

/** Steps until `holds`; it stops by name at the limit. */
function until(r: Ride, holds: () => boolean, what: string): number {
  for (let k = NONE; k < LIMIT; k++) {
    if (holds()) return k;
    go(r);
  }
  throw new Error(`not within the limit of the test: ${what}`);
}

/** The real loop from one tick before the fight's mark to the end of the tick the middle boss is killed on. */
function toTheKill(): Ride {
  const modules = buildModules();
  const sim = createSim(start, SEED, 'computer', modules);
  const { state, ctx } = sim;
  state.clock.wave = ctx.ticks(row.fights[FIGHT]!.atS) - ONCE;
  const r: Ride = { sim, rider: new StandRider(), hand: { blow: true, kept: true, fatal: false }, killedAt: NONE - ONCE, need: NONE, shower: [], credits: [], events: [], off: () => undefined };
  made.push(r);

  // The watch on the cards' credit: every call goes through.
  const gainXp = modules.cards.gainXp;
  modules.cards.gainXp = (st, cx, amount, source) => {
    r.credits.push({ amount, source, tick: st.clock.tick });
    gainXp.call(modules.cards, st, cx, amount, source);
  };
  // The watch on the field's laying: a gem laid with the word `flies` is a share of the shower; its id is the
  // one the field's list holds after the call and did not hold before it.
  const place = modules.field.place;
  modules.field.place = (st, cx, thing) => {
    const stood = new Set(st.field.gems.map((g) => g.id));
    place.call(modules.field, st, cx, thing);
    if (thing.kind !== 'gem' || thing.flies !== true) return;
    for (const g of st.field.gems) if (!stood.has(g.id)) r.shower.push({ id: g.id, laid: { ...thing.pos }, xp: thing.xp });
  };
  // The blow, inside step 7 after the knight's own weapons: on the first tick the boss stands in his fight.
  const fire = modules.weapons.fire;
  modules.weapons.fire = (st, cx) => {
    fire.call(modules.weapons, st, cx);
    const fight = st.boss;
    if (!r.hand.blow || fight === null || fight.stage !== 'fight' || fight.ring === null) return;
    const body = st.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (body === undefined) return;
    r.need = modules.cards.xpForNextLevel(st, cx);
    const got = modules.enemies.damage(st, cx, { enemyId: body.id, amount: body.maxHp, weapon: st.build.weapons[NONE]!.item, crit: false });
    if (!got.killed) return;
    r.hand.blow = false;
    r.killedAt = st.clock.tick;
  };
  // The knight's health, after step 11: filled while the test keeps him, taken whole when it lets him fall.
  const regen = modules.rider.regen;
  modules.rider.regen = (st, cx) => {
    regen.call(modules.rider, st, cx);
    if (r.hand.fatal) st.rider.hp = NONE;
    else if (r.hand.kept) st.rider.hp = st.rider.maxHp;
  };

  let on = true;
  r.off = () => {
    if (!on) return;
    on = false;
    modules.rider.regen = regen;
    modules.weapons.fire = fire;
    modules.field.place = place;
    modules.cards.gainXp = gainXp;
  };

  until(r, () => !r.hand.blow, 'the middle boss killed by the blow of the test');
  return r;
}

/** The worth of the shower: the setting's level-ups, as the rider's need stood when the boss died (BALANCE.md l.373). */
const worthOf = (r: Ride): number => data.number('boss_payout_levels') * r.need;
/** The shares of the shower that lie on the field, by the field's own list. */
const lying = (r: Ride) => r.shower.map((s) => r.sim.state.field.gems.find((g) => g.id === s.id));
/** What the cards credited as gems from a tick on. */
const gemsSince = (r: Ride, tick: number): number => r.credits.filter((c) => c.source === 'gem' && c.tick >= tick).reduce((sum, c) => sum + c.amount, NONE);

/** On the tick of the kill: the shower is laid whole, nothing of it is credited, the run goes on. */
function isLaidWhole(r: Ride): void {
  const count = data.number('runner.escape_gem_count');
  expect(r.events.filter((e) => e.type === 'bossKilled')).toHaveLength(ONCE);
  expect(r.sim.state.run.end).toBeNull();
  expect(r.sim.state.run.phase).toBe('live');
  expect(r.shower, 'each share of the shower is a gem of its own on the field').toHaveLength(count);
  expect(worthOf(r)).toBeGreaterThan(NONE);
  for (const s of r.shower) expect(Math.abs(s.xp - worthOf(r) / count)).toBeLessThan(NEAR);
  isInTheAir(r);
}

/** Every share still lies on the field with all it holds, and none lies where it was laid: it flies. */
function isInTheAir(r: Ride): void {
  lying(r).forEach((g, k) => {
    const s = r.shower[k]!;
    expect(g, `share ${k} of the shower lies on the field`).toBeDefined();
    expect(g!.xp, `share ${k} holds all it was laid with`).toBe(s.xp);
    expect(g!.pos, `share ${k} has left the place it was laid at`).not.toEqual(s.laid);
  });
}

/** The steps the shower took to land where the run went on: ridden once, the measure of "after" for every end. */
let flown: { r: Ride; steps: number } | null = null;
function leftToFly(): { r: Ride; steps: number } {
  if (flown === null) {
    const r = toTheKill();
    isLaidWhole(r);
    const steps = until(r, () => lying(r).every((g) => g === undefined), 'every share of the shower taken up');
    // Its ride is over: its watches come off here, so a ride that stands under it goes on with its own.
    r.off();
    flown = { r, steps };
  }
  return flown;
}

/**
 * After the end: the run is ended by that route, once; the shower is not credited on the step of the end nor
 * in as many steps after it as the shower took to land where the run went on; the level of the end is the
 * level he had.
 */
function isNotCredited(r: Ride, route: Exclude<EndRoute, 'clear'>, had: { level: number; current: number }, creditsBefore: number): void {
  const state = r.sim.state;
  expect(state.run.end?.route).toBe(route);
  expect(r.events.filter((e) => e.type === 'runEnded')).toEqual([expect.objectContaining({ route })]);
  expect(state.run.end!.runLevel).toBe(had.level);
  expect({ level: state.xp.level, current: state.xp.current }).toEqual(had);
  expect(r.credits.length).toBe(creditsBefore);
  isInTheAir(r);
  const after = leftToFly().steps + ONCE;
  expect(after).toBeGreaterThan(ONCE);
  for (let k = NONE; k < after; k++) go(r, []);
  expect(r.credits.length).toBe(creditsBefore);
  expect({ level: state.xp.level, current: state.xp.current }).toEqual(had);
  expect(r.events.filter((e) => e.type === 'runEnded')).toHaveLength(ONCE);
  // What lay in the air lies there still, uncollected (G5): no share was taken up and none lost a part.
  lying(r).forEach((g, k) => expect(g?.xp, `share ${k} after the end`).toBe(r.shower[k]!.xp));
}

describe('row O3059: the shower of a middle boss, still in the air when the run ends without a Clear, is not credited (exact-rules F1, G5)', () => {
  it('the ground of the test: the shower flies (the switch of row O2979 is on), and the level has a middle boss', () => {
    expect(SHOWER_FLIES).toBe(true);
    expect(FIGHT).toBeGreaterThanOrEqual(NONE);
    expect(row.fights[FIGHT]!.last).toBe(false);
  });

  it('the control: left to fly, every share lands and the cards are paid the whole worth as gems, the run going on', () => {
    const { r, steps } = leftToFly();
    expect(steps).toBeGreaterThan(ONCE);
    expect(r.sim.state.run.end).toBeNull();
    expect(gemsSince(r, r.killedAt)).toBeGreaterThan(worthOf(r) - NEAR);
  });

  it('the knight dies on the tick after the kill: the run ends by death and no share is credited, then or after', () => {
    const r = toTheKill();
    isLaidWhole(r);
    expect(r.sim.state.rider.reviveLeft, 'no revive is bought on the start of the test: his fall is the end').toBe(NONE);
    // Gems he took up before the fatal hit are his (F1): the count is read after the step, the shower by its ids.
    r.hand.fatal = true;
    expect(go(r), 'a world tick').toBe(true);
    const state = r.sim.state;
    isNotCredited(r, 'death', { level: state.xp.level, current: state.xp.current }, r.credits.length);
  });

  it.each(['endRun', 'restart'] as const)('Pause on the step after the kill, then %s asked and confirmed: the run ends by it and no share is credited, then or after', (route) => {
    const r = toTheKill();
    isLaidWhole(r);
    const state = r.sim.state;
    const had = { level: state.xp.level, current: state.xp.current };
    const credits = r.credits.length;
    expect(go(r, [pause]), 'no world tick under Pause').toBe(false);
    expect(state.run.pause).not.toBeNull();
    go(r, [ask(route)]);
    expect(state.run.end).toBeNull();
    go(r, [yes(route)]);
    isNotCredited(r, route, had, credits);
  });

  it('Save and leave is no end (exact-rules l.103): the shower hangs under Pause and lands whole when play goes on', () => {
    const r = toTheKill();
    isLaidWhole(r);
    const state = r.sim.state;
    const credits = r.credits.length;
    expect(go(r, [pause])).toBe(false);
    go(r, [ask('leave')]);
    go(r, [yes('leave')]);
    expect(state.run.end).toBeNull();
    expect(state.run.pause).not.toBeNull();
    expect(r.credits.length).toBe(credits);
    isInTheAir(r);
    go(r, [{ type: 'resume' }]);
    until(r, () => lying(r).every((g) => g === undefined), 'every share of the shower taken up after the Leave');
    expect(state.run.end).toBeNull();
    expect(gemsSince(r, r.killedAt)).toBeGreaterThan(worthOf(r) - NEAR);
  });
});
