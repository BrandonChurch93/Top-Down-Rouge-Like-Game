// THE CRANK THAT STILL SPINS, TOLD ON THE QUARRELMASTER'S ITEM (the lead's row of Dec 7, 2026, 6:56 AM MT, on
// the giants' painter's ask: "in the rest after a Fan Volley the item says nothing of it ... fill it from the
// rules own count, crankWindOwn(fight).left where crankSpins(fight) is true, absent otherwise
// (src/sim/boss/marksman-la1.ts), read from fight.own by name as your fox-trail.ts reads its own"; card
// game-plan/boss-cards/LA1-borderland-keep.md l.65, the Crank Wind; the word, src/contracts/world.ts,
// WorldItem.spin, the contract builder's). Before this no item said `spin`.
// PLAINLY: the ride is the real loop with every real module (the recipe of fox-trail.test.ts: the wave's
// clock is put one tick before the Marksman's fight and the fights before it are marked done), with the
// integration bed's rider. THE TEST'S HAND, and nothing else: the knight's health is filled before each tick.
// The reading's own tests lay a fight's two bags by hand, in the forms the rules keep them in. No number of
// the game is typed: the count is the rules' own on the very tick, the window's length is the setting's.
// The view is not this test's matter: the ride's is the data's own.
import { describe, expect, it } from 'vitest';
import { MARKSMAN_KEY } from '../../../src/sim/boss/marksman';
import { CRANK_WIND_KEY, crankSpins, crankWind, crankWindOwn } from '../../../src/sim/boss/marksman-la1';
import { ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, Json, State } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { crankSpinOf } from '../../../src/scenes/level/crank-wind';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { fightOf } from '../../sim/boss/role-helpers';
import { BED_SEEDS, EveryTickRider, data, start } from '../../sim/integration/bed';
import { copy } from './run';

/** This file's own time limits, in milliseconds: one rides the real loop to a boss's recovery, the others read bags. */
const RIDE_MS = 240_000;
const READ_MS = 60_000;
/** The signature: its land and its role are its own words (src/sim/boss/marksman-la1.ts, crankWind). */
const SIGN = crankWind();
/** The window's whole length in ticks: the setting's (the card's l.65). */
const WINDOW = ticksOf(data.number('quarrel.crank_wind_s'));
/** Where between two ticks a picture is asked: at the tick's first moment, between, at its last. No measure of the game. */
const ALPHAS = [0, 0.5, 1];
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONE = 1;

/** A fight of the test's hand: the two bags alone, laid as the rules keep them. */
function fightWith(own: Record<string, Json>): BossFight {
  return { own } as unknown as BossFight;
}
/** The signature's bag and the loop's, as the rules lay them (CrankWindOwn; MarksmanOwn's phase and attack). */
const sign = (left: number): Json => ({ left, jams: NONE, jammed: -ONE });
const loop = (phase: string, attack: string): Json => ({ phase, attack });

/** What the rules say of the fight's crank on this tick: the count where it spins, else undefined. */
function rulesSay(fight: BossFight | null): number | undefined {
  if (fight === null || fight.own[CRANK_WIND_KEY] === undefined || fight.own[MARKSMAN_KEY] === undefined) return undefined;
  return crankSpins(fight) ? crankWindOwn(fight).left : undefined;
}

describe('the reading of the Crank Wind\'s bag (crank-wind.ts, crankSpinOf)', () => {
  it('says the rules\' own count where the rules say the crank spins: in the Fan Volley\'s recovery and in the rest', () => {
    for (const [phase, attack] of [['recovery', 'fan'], ['rest', 'fan'], ['rest', 'burst']] as const) {
      for (const left of [WINDOW, ONE]) {
        const fight = fightWith({ [CRANK_WIND_KEY]: sign(left), [MARKSMAN_KEY]: loop(phase, attack) });
        expect(crankSpins(fight), `${phase} ${attack} ${left}: the rules say it spins`).toBe(true);
        expect(crankSpinOf(fight), `${phase} ${attack} ${left}`).toBe(left);
      }
    }
  }, READ_MS);

  it('says nothing where the rules say it does not spin: none left, a recovery of another attack, a tell, a strike', () => {
    for (const [phase, attack, left] of [['rest', 'fan', NONE], ['recovery', 'burst', WINDOW], ['tell', 'fan', WINDOW], ['strike', 'fan', WINDOW]] as const) {
      const fight = fightWith({ [CRANK_WIND_KEY]: sign(left), [MARKSMAN_KEY]: loop(phase, attack) });
      expect(crankSpins(fight), `${phase} ${attack} ${left}: the rules say it does not spin`).toBe(false);
      expect(crankSpinOf(fight), `${phase} ${attack} ${left}`).toBeUndefined();
    }
  }, READ_MS);

  it('says nothing and throws nothing of no fight, a fight with no such bag, and a bag of another form', () => {
    expect(crankSpinOf(null)).toBeUndefined();
    expect(crankSpinOf(fightWith({}))).toBeUndefined();
    expect(crankSpinOf(fightWith({ [MARKSMAN_KEY]: loop('rest', 'fan') })), 'a Marksman of another land: no bag of the signature').toBeUndefined();
    expect(crankSpinOf(fightWith({ [CRANK_WIND_KEY]: sign(WINDOW) })), 'no bag of the loop').toBeUndefined();
    expect(crankSpinOf(fightWith({ [CRANK_WIND_KEY]: [WINDOW], [MARKSMAN_KEY]: loop('rest', 'fan') })), 'a list').toBeUndefined();
    expect(crankSpinOf(fightWith({ [CRANK_WIND_KEY]: { left: 'all' }, [MARKSMAN_KEY]: loop('rest', 'fan') })), 'a count that is no number').toBeUndefined();
    expect(crankSpinOf(fightWith({ [CRANK_WIND_KEY]: null, [MARKSMAN_KEY]: null })), 'nothing').toBeUndefined();
  }, READ_MS);
});

describe('the item of the Quarrelmaster says the ticks its crank still spins (the lead\'s row of Dec 7, 2026, 6:56 AM MT)', () => {
  it('ridden on real modules: on every tick and in every picture the fight\'s body says the rules\' own count where the crank spins and nothing where it does not; no other thing says it', () => {
    const where = fightOf(SIGN.role, false, SIGN.land);
    const row = data.level(where.level);
    const seed = BED_SEEDS[0];
    const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
    const state: State = sim.state;
    state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
    state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - ONE;
    const rider = new EveryTickRider(seed);
    const model = new SceneModel();
    const cap = 2 * ticksOf(row.lengthS);
    let steps = NONE;
    let told = NONE;
    let rested = NONE;
    let most = NONE;
    let last = -ONE;
    while (state.run.end === null && steps < cap && told < WINDOW) {
      state.rider.hp = state.rider.maxHp;
      const events = sim.step(rider.inputs(state)).events;
      steps += ONE;
      model.tick(state, events);
      if (state.clock.tick === last) continue;
      last = state.clock.tick;
      const fight = state.boss;
      const want = rulesSay(fight);
      const what = `${where.level} ${SIGN.role}, tick ${state.clock.tick}`;
      let shown = false;
      for (const alpha of ALPHAS) {
        const list: DrawItem[] = copy(model.list(state, alpha));
        for (const o of list) {
          if (o.kind === 'enemy' && fight !== null && o.id === fight.enemyId) {
            shown = true;
            expect(o.spin, `${what}, alpha ${alpha}: the fight's body says the rules' count`).toBe(want);
          } else {
            expect(o.spin, `${what}, alpha ${alpha}: ${o.kind} ${o.id} says none`).toBeUndefined();
          }
        }
      }
      if (!shown) continue;
      if (want === undefined) rested += ONE;
      else {
        told += ONE;
        most = Math.max(most, want);
        expect(want, `${what}: a count of the window`).toBeGreaterThan(NONE);
        expect(want, `${what}: a count of the window`).toBeLessThanOrEqual(WINDOW);
      }
    }
    console.log(`crank-spin: ${where.level} ${SIGN.role}: ${steps} steps, ${told} ticks its item said a spin (the most left ${most} of ${WINDOW}), ${rested} ticks its item said none`);
    expect(told, 'the ride reached a Fan Volley\'s recovery: the crank spun in the rules and the item said so').toBe(WINDOW);
    expect(rested, 'the body stood listed on ticks its crank did not spin').toBeGreaterThan(NONE);
    expect(most, 'a spin was told from its first tick: the whole window left').toBe(WINDOW);
  }, RIDE_MS);
});
