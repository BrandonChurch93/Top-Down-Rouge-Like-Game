// The Roast Haunch in play: the food of the first level against the plan's rows.
//
// THE PLAN: game-plan/BALANCE.md l.69 ("`knight_health` | 100 | Maximum health at no upgrades."), l.76
// ("`food_every_s` | 70 | One food pickup (from a breakable prop) appears about this often."), l.77
// ("`food_heal` | 30 | Health it gives back."); game-plan/BALANCE-build.md l.122 ("Roast Haunch |
// `food_heal` = 30 HP of missing health, not a percent ... | One opportunity every `food_every_s` = 70 wave
// s. ... | `food_field_cap` = 3 reserved+loose.").
//
// WHAT IS HELD, in the whole game and not in one module: the knight of no upgrades starts whole at
// `knight_health`; the Roast Haunches he takes come no sooner than the opportunities of `food_every_s` on
// the wave clock (the first no sooner than the first, the second no sooner than the second); never more
// than `food_field_cap` of them lie or stand on the ground at once; each one taken names `food_heal`; and
// what it gives back is `food_heal` of the health he misses and no more: on a step with no hit and no other
// heal, the lesser of `food_heal` and what he missed before the step.
//
// WHAT TIME MENDS ON THE SAME STEP IS COUNTED, NOT LOOKED FOR AMONG THE EVENTS (the lead's ruling pb147 of
// Dec 13, 2026, on game-plan/BALANCE-build.md l.40: "Regen adds after the damage and healing events of the
// tick and never exceeds missing HP"): the plan asks no event of a regeneration, and the game sends none. So
// his health after a meal is his health before, what the food gave, then one step of the regeneration his
// build holds on that step, and never more than he still misses. That share is read from the step's own
// state and the contract's step length; a regeneration does not make a meal a mixed one.
//
// THE BED: the plan's rider with no upgrade, by the riders' own start and mind, read and not changed
// (bots/riders.ts riderStart, bots/policy.ts makeMind and decide), kept alive (CONTRACT 3,
// RunStart.keptAlive: a test rider's start), the real modules, the first level ridden to its end. He is the
// rider who is hit, so he misses health when he takes food.
//
// THE SEEDS: every ask rides the first seed of the test's own list. Whether he takes a Roast Haunch, and
// whether he then misses as much as it gives, is the ride's luck and no rule of the game: on the landed main
// c1274b26 (Dec 7, 2026) seed 3 brought five such meals, seed 1 one, seeds 2 and 4 none (he had 80 of 100 or
// more at each; MEASURED), where the tree before brought three on seed 1. So an ask whose ride brought it
// nothing to ask rides on through the list, a seed at a time, and is red only when no seed brought it one.
//
// NOT held here: which opportunity places a breakable and which marks a carrier, the carrier's fallback
// (`food_carrier_fallback_s`), the reserved places (a marked carrier is not seen from outside the field:
// the count held is of the food lying and the food breakables standing), a step where a hit and a food
// meet (only bounded). What a screen shows. No number, name or word of the game is typed.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { levelFactsOf, weaponIdsByName } from '../../bots/command';
import { BUILD_FILE, MODEL_FILE, SYSTEMS_FILE, readCardScore, readRecipes } from '../../bots/plan';
import { decide, makeMind } from '../../bots/policy';
import { riderStart } from '../../bots/riders';
import { settingNumber } from '../../src/data/index';
import { buildData, firstRideStart, isRegenHeld } from '../../src/sim/contract/index';
import type { RunStart } from '../../src/sim/contract/index';
import { stepSeconds, ticksOf } from '../../src/sim/contract/ticks';
import { PICKUP, PROP } from '../../src/sim/field/index';
import { buildModules, createSim } from '../../src/sim/index';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. This runs the game's own loop.
const RUNS_THE_LOOP_MS = 240_000;
// A ride on after the first seed is as long again: an ask may ride every later seed.
const RIDES_ON_MS = 600_000;
/** The seeds ridden, in their order: the test's own, no number of the game. The first is ridden for every ask. */
const SEEDS = [3, 1, 2];
const SEED = SEEDS[0]!;

/** One Roast Haunch taken. */
interface Taken {
  /** The wave clock of its step, in ticks. */
  wave: number;
  /** What its event named. */
  amount: number;
  /** His health and his most, before the step. */
  hp: number;
  maxHp: number;
  /** What the food gave back on that step, by the rider's own event. */
  gave: number;
  /** Whether a hit, or a heal of another source, came on the same step. */
  mixed: boolean;
  /**
   * What time alone mended on that step, after the food: the regeneration a second of his build as the step
   * left it, over the contract's step length; nothing where the contract holds the regeneration, nothing at
   * no health, and never more than he still missed.
   */
  mends: number;
  after: number;
}

describe('the Roast Haunch gives back what the data says, in play', () => {
  const data = buildData();
  const id = firstRideStart(data).level;
  const level = data.level(id);
  const text = (file: string): string => readFileSync(join(__dirname, '..', '..', file), 'utf8');
  const seconds = (ticks: number): string => (ticks / ticksOf(1)).toFixed(1);

  interface Ride { first: { hp: number; maxHp: number }; taken: Taken[]; most: number; ended: boolean }
  const kept = new Map<number, Ride>();
  function ride(seed: number = SEED): Ride {
    const had = kept.get(seed);
    if (had) return had;
    const start: RunStart = { ...riderStart('none', { level: id, view: firstRideStart(data).view, modelWay: false, data }), keptAlive: true };
    const sim = createSim(structuredClone(start), seed, 'computer', buildModules());
    const state = sim.state;
    const mind = makeMind({
      data, seed, score: readCardScore(text(MODEL_FILE)).value,
      recipes: readRecipes(text(SYSTEMS_FILE), text(BUILD_FILE), weaponIdsByName(data)).value,
      modelWay: false, lord: levelFactsOf(id, data).lord,
    });
    const first = { hp: state.rider.hp, maxHp: state.rider.maxHp };
    const taken: Taken[] = [];
    let most = 0;
    // The cap: the fights and the overlays move no wave clock, so the steps outrun the level's length, and
    // never threefold.
    const cap = ticksOf(level.lengthS) * 3;
    for (let step = 0; state.run.end === null && step < cap; step += 1) {
      const hp = state.rider.hp;
      const maxHp = state.rider.maxHp;
      const report = sim.step(decide(state, mind));
      const foods = report.events.filter((e) => e.type === 'pickupCollected' && e.kind === PICKUP.food);
      if (foods.length > 0) {
        const heals = report.events.filter((e) => e.type === 'riderHealed');
        const gave = heals.filter((e) => e.type === 'riderHealed' && e.source === PICKUP.food).reduce((sum, e) => sum + (e.type === 'riderHealed' ? e.amount : 0), 0);
        const mixed = foods.length > 1 || report.events.some((e) => e.type === 'riderHit') || heals.some((e) => e.type === 'riderHealed' && e.source !== PICKUP.food);
        const fed = hp + gave;
        const mends = fed <= 0 || isRegenHeld(state) ? 0 : Math.max(0, Math.min(state.build.derived.regenPerS * stepSeconds(), state.rider.maxHp - fed));
        for (const e of foods) if (e.type === 'pickupCollected') taken.push({ wave: state.clock.wave, amount: e.amount, hp, maxHp, gave, mixed, mends, after: state.rider.hp });
      }
      const lying = state.field.pickups.filter((p) => p.kind === PICKUP.food).length + state.field.props.filter((p) => p.kind === PROP.food).length;
      if (lying > most) most = lying;
    }
    const made: Ride = { first, taken, most, ended: state.run.end !== null };
    kept.set(seed, made);
    return made;
  }

  it('starts the knight of no upgrades whole, at knight_health', () => {
    const { first, ended } = ride();
    expect(ended).toBe(true);
    expect(first.maxHp).toBe(settingNumber('knight_health'));
    expect(first.hp).toBe(first.maxHp);
  }, RUNS_THE_LOOP_MS);

  it('lets him take no Roast Haunch sooner than its opportunity of food_every_s, and holds no more than food_field_cap on the ground', () => {
    const every = ticksOf(settingNumber('food_every_s'));
    let meals = 0;
    // The first seed; then, while he took none, the seeds after it, a ride at a time.
    for (const [n, seed] of SEEDS.entries()) {
      if (n > 0 && meals > 0) break;
      const { taken, most } = ride(seed);
      meals += taken.length;
      for (const [i, t] of taken.entries()) expect(Math.floor(t.wave / every), `seed ${seed}, the Roast Haunch of ${seconds(t.wave)} s`).toBeGreaterThanOrEqual(i + 1);
      expect(most, `seed ${seed}`).toBeGreaterThan(0);
      expect(most, `seed ${seed}`).toBeLessThanOrEqual(settingNumber('food_field_cap'));
      console.log(`first level, the rider of no upgrades, seed ${seed}: ${taken.length} Roast Haunches taken at ${taken.map((t) => seconds(t.wave)).join(', ')} s of the wave clock (one opportunity every ${settingNumber('food_every_s')} s); at most ${most} lying or standing at once (food_field_cap ${settingNumber('food_field_cap')})`);
    }
    // The rides are of use only if he took one on some seed.
    expect(meals).toBeGreaterThan(0);
  }, RIDES_ON_MS);

  it('gives back food_heal of the health he misses, and no more', () => {
    const heal = settingNumber('food_heal');
    let whole = 0;
    // The first seed; then, while he took none missing as much as it gives, the seeds after it, a ride at a time.
    for (const [n, seed] of SEEDS.entries()) {
      if (n > 0 && whole > 0) break;
      const { taken } = ride(seed);
      const had = whole;
      let plain = 0;
      for (const t of taken) {
        const at = `seed ${seed}, the Roast Haunch of ${seconds(t.wave)} s`;
        expect(t.amount, at).toBe(heal);
        expect(t.gave, at).toBeLessThanOrEqual(heal);
        expect(t.after, at).toBeLessThanOrEqual(t.maxHp);
        if (t.mixed) continue;
        plain += 1;
        const missed = t.maxHp - t.hp;
        expect(t.gave, at).toBeCloseTo(Math.min(heal, missed), 9);
        expect(t.after, at).toBeCloseTo(t.hp + t.gave + t.mends, 9);
        if (missed >= heal) whole += 1;
      }
      console.log(`first level, the rider of no upgrades, seed ${seed}: ${taken.map((t) => `at ${seconds(t.wave)} s he had ${t.hp.toFixed(1)} of ${t.maxHp.toFixed(1)} and got ${t.gave.toFixed(1)}${t.mends > 0 ? ` and ${t.mends.toFixed(4)} by time` : ''}${t.mixed ? ' (a hit or another heal on the step)' : ''}`).join('; ')}; ${plain} on a step of their own, ${whole - had} of them the whole food_heal`);
    }
    // The rides are of use only if, on some seed, he took one while he missed as much as it gives.
    expect(whole).toBeGreaterThan(0);
  }, RIDES_ON_MS);
});
