// THE LINES THE WEAPONS' HELPER LEFT TO THE BUILDER (its mails of Dec 11, 2026; the lead's
// wb90 of 10:12 PM MT), EACH HELD HERE BY A TEST OF ITS OWN WHERE A CHANGE OF IT CHANGES WHAT THE WEAPON DOES.
// Tests alone: no line of src is changed. Found by changing each line a place at a time (23 changes of censer.ts
// l.30, l.43, l.51, l.67; iron_snares.ts l.151; plague_mire.ts l.83; saints_ray.ts l.102; stormward_snares.ts
// l.68, l.88, l.89; stats.ts l.65; recipes.ts l.122) and running, one file a call, the weapon's own light files
// of this folder and the helper's clauses file of that module; where a changed line stayed green, its clause had
// no test seen, and has one here.
// NOT HELD HERE, each the same outcome by reading (the record, work/reports/weapons_builder.md, AJ6):
// iron_snares.ts l.151 (the order of the Maw's pulls: each is asked of its own body alone); saints_ray.ts l.102,
// `from: at` (the knight's place, which frame.ts l.635 gives a hit that names none); stormward_snares.ts l.68,
// the target before the others (the bolt lies on its target's own place, so the nearest is the target).
// The plan by file and line (the words stand there):
//   game-plan/BALANCE-build.md l.200 (the ledger of a heal on a kill; the order of the deaths).
//   game-plan/BALANCE-weapons.md l.96 to l.110 (LR78: l.101 the ties, l.102 the returns, l.105 their end),
//     l.947, l.948 (a pool's tick), l.1107 (the bolt a snap calls).
//   game-plan/GAME-PLAN-systems.md l.99 (the ties of an aim: the nearer, then the older).
//   game-plan/BALANCE-build.md l.30 (a permanent rank).
//
// AS BUILT, held as built and named where it is held (each a reading of the code, none of them the plan's own
// words): the smoke's first tick is the tick its slot was taken and its last the tick itself (censer.ts l.43);
// a tick of the smoke that kills nothing lays no ledger by (censer.ts l.67); a pool takes the bodies in it
// nearest its middle first (plague_mire.ts l.83); a bolt whose target is dead strikes the nearest body to its
// spot first, and its chain leaves from that one (stormward_snares.ts l.68, l.75); the body last hit stays the
// chain's while it is alive and on the field, a target or not (stormward_snares.ts l.88); a permanent rank
// written under the bare kind is read where none is written under up_<kind> (stats.ts l.65); a recipe that is
// not ready is refused by the name of what it would make (recipes.ts l.122).
// Of these, as the code stands, by reading: the account writes its ranks by the ids of the table `upgrades`
// (src/app/bought.ts l.28), so no run writes a bare kind; the real enemies' damage turns a blow on a body that is
// no target away (src/sim/enemies/index.ts l.2512), so the returns of stormward_snares.ts l.88 are sent, drawn
// and heard there and deal nothing.
//
// The beds stand on the view of 1 BY NAME (helper.ts, BED_VIEW; weaponFixture lays it, and the bed made here
// by makeFixture, `bare`, names it). Every loop is a count of ticks or of a list. No number of the game is typed:
// every time, rank and amount is read from the data, from the plan's check rows or from what the weapon said.
import { describe, expect, it, vi } from 'vitest';
import { dataTableIds, proseNumber, settingNumber } from '../../../src/data/index';
import { firstRideStart, makeFixture, stubRider } from '../../../src/sim/contract/index';
import type { Derived, Enemy, Fixture, RiderModule } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { planWord } from '../../../src/sim/weapons/plan_words';
import { factsOf, readyIn, recipeAfter } from '../../../src/sim/weapons/recipes';
import { BED_VIEW, checkRows, forward, fusionRow, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, Landed, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** Half a length, and a quarter: the test's own units, no number of the game. */
const HALF = 1 / 2;
const QUARTER = HALF * HALF;
/** The test's own: one rank bought, and one more. Counts, no number of the game. */
const ONE_RANK = 1;
const TWO_RANKS = ONE_RANK + ONE_RANK;

/** The blows sent to the enemies' damage: every hit but a status's tick. */
const blows = (fx: WeaponFixture): Landed[] => fx.hits.filter((h) => h.kind !== 'status');
const blowsOn = (fx: WeaponFixture, e: Enemy): Landed[] => blows(fx).filter((h) => h.enemyId === e.id);

describe('censer.ts: the lines left (l.30, l.43, l.51, l.67)', () => {
  const ID = 'censer';
  const rows = checkRows(ID);
  const thurible = rows.at(-1)!;
  const radius = (r: CheckRow) => rowSetting('w_censer_radius_L', r);
  const tickS = (r: CheckRow) => rowSetting('w_censer_tick_s', r);
  const burn = (r: CheckRow) => rowSetting('w_censer_damage', r);
  const heal = settingNumber('w_censer_heal_per_kill_evolved');
  const cap = settingNumber('kill_heal_cap_per_s');

  // l.30, game-plan/BALANCE-build.md l.200, "Apply min(requested, missing HP, channel cap - eligible paid heal)".
  it('l.30: the heal asked on a kill is no more than the health the knight is short of', () => {
    const asked: number[] = [];
    // A rider that gives all that is asked of him and bounds nothing: the bound seen is the weapon's own.
    const rider: RiderModule = {
      ...stubRider,
      heal(state, _ctx, amount) {
        asked.push(amount);
        state.rider.hp += amount;
        return amount;
      },
    };
    const fx = weaponFixture(ID, thurible.rank, thurible.form, { modules: { rider } });
    // He is short of half of what one kill would give under the cap.
    const short = Math.min(heal, cap) * HALF;
    fx.state.rider.hp = fx.state.rider.maxHp - short;
    // A body one tick of the smoke kills, inside the smoke.
    const dies = still(fx, radius(thurible) * HALF, 0);
    dies.hp = burn(thurible);
    run(fx, 1);
    expect(dies.gone).toBe(true);
    expect(asked.length).toBe(1);
    expect(asked[0]).toBeCloseTo(short);
    expect(fx.state.rider.hp).toBeCloseTo(fx.state.rider.maxHp);
  });

  // l.43, AS BUILT (frame.ts, Shown: "The tick it began and the last tick it is live").
  for (const r of [rows[0]!, thurible]) {
    it(`l.43, ${r.label}: the smoke says the tick its slot was taken as its first and the tick itself as its last, on every tick`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      // The weapon is taken a tick time of its own into the ride, not on the ride's first tick.
      const taken = fx.state.clock.tick + fx.ctx.ticks(tickS(r));
      fx.state.clock.tick = taken;
      fx.slot.since = taken;
      // Through one tick time of the smoke and one tick more.
      const span = fx.ctx.ticks(tickS(r)) + 1;
      for (let i = 0; i < span; i++) {
        const tick = fx.state.clock.tick;
        run(fx, 1);
        const smoke = fx.state.shapes.filter((s) => s.weapon === ID);
        expect(smoke.map((s) => [s.from, s.until]), `tick ${tick}`).toEqual([[taken, tick]]);
      }
      // The premise: the ticks ridden went past the tick the slot was taken, so the two are told apart.
      expect(fx.state.clock.tick - 1).toBeGreaterThan(taken);
    });
  }

  // l.51, game-plan/BALANCE-build.md l.200, "process deaths in stable ID order".
  it('l.51: the bodies in the smoke are burnt in the order of their ids, whatever their order in the list', () => {
    const r = rows[0]!;
    const fx = weaponFixture(ID, r.rank, r.form);
    const first = still(fx, radius(r) * HALF, 0);
    const second = still(fx, -radius(r) * HALF, 0);
    expect(first.id).toBeLessThan(second.id);
    fx.state.enemies.reverse();
    expect(fx.state.enemies.map((e) => e.id)).toEqual([second.id, first.id]);
    run(fx, 1);
    expect(fx.hits.map((h) => h.enemyId)).toEqual([first.id, second.id]);
  });

  // l.67, AS BUILT: the slot's own is a part of the state, and a tick with no kill writes nothing into it.
  for (const r of [rows[0]!, thurible]) {
    it(`l.67, ${r.label}: a tick of the smoke that kills nothing lays no ledger by`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const lives = still(fx, radius(r) * HALF, 0);
      run(fx, 1);
      // The premise: the smoke burnt the body on this tick, and the body lives.
      expect(fx.hits.map((h) => h.enemyId)).toEqual([lives.id]);
      expect(lives.gone).not.toBe(true);
      expect(Object.hasOwn(fx.slot.own, 'paid')).toBe(false);
    });
  }
});

describe('plague_mire.ts: the line left (l.83)', () => {
  const ID = 'plague_mire';
  const grid = settingNumber('aim_densest_grid_L');
  const openAt = (fx: Fixture) => fx.ctx.ticks(settingNumber('w_mire_windup_s'));

  // AS BUILT (game-plan/BALANCE-weapons.md l.947, "each pool ticks every foe inside", names no order; the order
  // is the one of the ties of an aim, game-plan/GAME-PLAN-systems.md l.99: frame.ts, byNearThenOld).
  it('l.83: a pool\'s tick takes the bodies in it nearest its middle first, the younger before the older where it is the nearer', () => {
    const r = checkRows(ID)[0]!;
    const fx = weaponFixture(ID, r.rank, r.form);
    // Two bodies a step of the aim's grid apart along the knight's line: the pool opens on one of them.
    const elder = still(fx, grid + grid, 0);
    const younger = still(fx, grid, 0);
    expect(elder.id).toBeLessThan(younger.id);
    run(fx, openAt(fx) + 1);
    const pools = (fx.slot.own['pools'] ?? []) as unknown as { x: number; y: number }[];
    expect(pools.length).toBe(1);
    const from = (e: Enemy) => Math.hypot(e.pos.x - pools[0]!.x, e.pos.y - pools[0]!.y);
    // The premise: the younger body is the nearer to the pool's middle, so the list's own order is not the tick's.
    expect(from(younger)).toBeLessThan(from(elder));
    expect(blows(fx).map((h) => h.enemyId)).toEqual([younger.id, elder.id]);
  });
});

describe('stormward_snares.ts: the lines left (l.68, l.88)', () => {
  const ID = 'stormward_snares';
  const r = fusionRow(ID);
  const snap = settingNumber('f_stormward_snap_damage');
  const bolt = settingNumber('f_stormward_bolt_damage');
  const jumps = settingNumber('f_stormward_jumps');
  const lone = settingNumber('f_stormward_lone_return_total_share');
  const strike = settingNumber('w_bell_strike_radius_L');
  const storm = () => weaponFixture(ID, r.rank, r.form);
  /** The tick a snare of the first drop arms: a foe that stands on it then springs it, and its bolt is called. */
  const armAt = (fx: Fixture) => fx.ctx.ticks(settingNumber('w_snares_windup_s')) + fx.ctx.ticks(planWord('w_snares_armed_after_s'));
  const jumpGap = (fx: Fixture) => fx.ctx.ticks(proseNumber('bell_chain_jump_gap_s'));
  /** The place of the first snare of a drop, as an offset from the knight at the drop: behind him. */
  const behind = (fx: Fixture) => ({ x: -planWord('w_snares_line_first_L') * forward(fx).x, y: -planWord('w_snares_line_first_L') * forward(fx).y });
  /** A still body by the first snare, `across` L to the side of the knight's way. */
  const by = (fx: Fixture, across: number): Enemy => still(fx, behind(fx).x - forward(fx).y * across, behind(fx).y + forward(fx).x * across);
  /** Every return of a bolt: its lone share of the bolt's hit, split evenly, one a jump gap from the tick it was called. */
  const returns = (fx: Fixture, called: number) => Array.from({ length: jumps }, (_, i) => [(bolt * lone) / jumps, called + (i + 1) * jumpGap(fx)]);

  // AS BUILT (stormward_snares.ts l.75, "with no target struck, from the first body the bolt struck"; the order
  // of the bodies in the strike is the one of the ties, game-plan/BALANCE-weapons.md l.101, "nearest first").
  it('l.68: with its target dead by the snap, the bolt strikes the nearest body to its spot first, the younger before the older, and the chain leaves from that one', () => {
    const fx = storm();
    const on = by(fx, 0);
    // The snap is all the health it has.
    on.hp = snap;
    const elder = by(fx, strike * HALF);
    const younger = by(fx, -strike * QUARTER);
    expect(elder.id).toBeLessThan(younger.id);
    const called = armAt(fx);
    run(fx, called + jumps * jumpGap(fx) + 1);
    expect(on.gone).toBe(true);
    expect(blowsOn(fx, on).map((h) => h.amount)).toEqual([snap]);
    // The bolt's strike, a direct hit, on the tick it was called: the nearer body first.
    expect(blows(fx).filter((h) => h.tick === called && h.kind === 'direct').map((h) => [h.enemyId, h.amount])).toEqual([[younger.id, bolt], [elder.id, bolt]]);
    // No body is left that the bolt has not struck: its jumps return to the body the chain leaves from.
    expect(blowsOn(fx, younger).filter((h) => h.tick > called).map((h) => [h.amount, h.tick])).toEqual(returns(fx, called));
    expect(blowsOn(fx, elder).filter((h) => h.tick > called)).toEqual([]);
  });

  // AS BUILT (game-plan/BALANCE-weapons.md l.105, "if the body dies or is gone first, the returns left are
  // dropped", names a death and a leaving, and no body that is alive, on the field and no target): its returns
  // are sent; what they deal there is the enemies' damage to say (the bed's deals them in full).
  it('l.88: a body last hit that is no target any more, alive and on the field, is still sent the returns', () => {
    const fx = storm();
    const on = by(fx, 0);
    const called = armAt(fx);
    run(fx, called + 1);
    expect(blowsOn(fx, on).map((h) => h.amount)).toEqual([snap, bolt]);
    on.targetable = false;
    run(fx, jumps * jumpGap(fx));
    expect(on.gone).not.toBe(true);
    expect(blowsOn(fx, on).filter((h) => h.tick > called).map((h) => [h.amount, h.tick])).toEqual(returns(fx, called));
  });
});

describe('stats.ts: the line left (l.65), the two keys of a permanent rank', () => {
  /** The stats of a run made with these permanent ranks, by the stat order. */
  function derivedWith(ranks: Record<string, number>): Derived {
    const fx = makeFixture({ start: { fieldZoomStart: BED_VIEW }, modules: { weapons } });
    Object.assign(fx.state.meta.start.permanentRanks, ranks);
    weapons.rebuild(fx.state, fx.ctx);
    return fx.state.build.derived;
  }
  /** The head of an id of the table `upgrades`; what follows it is the kind (stats.ts l.65). */
  const HEAD = 'up_';
  const ids = dataTableIds('upgrades');

  it('the table of the upgrades holds ids, each with the head the rule reads a rank by', () => {
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) expect(id.startsWith(HEAD), id).toBe(true);
  });

  // AS BUILT (the PICK of stats.ts l.60, src/sim/contract/types.ts, RunStart.permanentRanks, "the kind's data id").
  for (const id of ids) {
    const kind = id.slice(HEAD.length);
    it(`${id}: a rank written under the bare kind ${kind} alone counts as one written under ${id}`, () => {
      const named = derivedWith({ [id]: ONE_RANK });
      // The premise: one rank of it changes the stats.
      expect(named).not.toEqual(derivedWith({}));
      expect(derivedWith({ [kind]: ONE_RANK })).toEqual(named);
    });
    it(`${id}: with both keys written the rank under ${id} stands, and the bare kind's is not read`, () => {
      const named = derivedWith({ [id]: ONE_RANK });
      // The premise: a second rank of it changes the stats again, so the two ranks are told apart.
      expect(derivedWith({ [id]: TWO_RANKS })).not.toEqual(named);
      expect(derivedWith({ [id]: ONE_RANK, [kind]: TWO_RANKS })).toEqual(named);
    });
  }
});

describe('recipes.ts: the line left (l.122), the words of the refusal', () => {
  // AS BUILT: a caller that asks for a recipe that is not ready is told which.
  it('l.122: a recipe that is not ready is refused by the name of what it would make', () => {
    const starter = firstRideStart().loadout.starter;
    const relic = factsOf(starter)!.relic;
    const fx = makeFixture({ start: { fieldZoomStart: BED_VIEW }, modules: { weapons } });
    const since = fx.state.clock.tick;
    fx.state.build.weapons = [{ item: starter, rank: settingNumber('rank_cap'), form: 'base', since, own: {} }];
    fx.state.build.relics = [{ item: relic, rank: ONE_RANK, form: 'base', since, own: {} }];
    weapons.rebuild(fx.state, fx.ctx);
    const ready = readyIn(structuredClone(fx.state.build));
    expect(ready.length).toBe(1);
    const recipe = ready[0]!;
    // The premise: the result's name stands nowhere in the recipe's kind, so words that named the kind would not hold it.
    expect(recipe.kind.includes(recipe.into)).toBe(false);
    // The same build without the relic: the recipe is not ready there.
    const without = structuredClone(fx.state.build);
    without.relics = [];
    expect(readyIn(structuredClone(without))).toEqual([]);
    expect(() => recipeAfter(without, since, recipe)).toThrow(recipe.into);
  });
});
