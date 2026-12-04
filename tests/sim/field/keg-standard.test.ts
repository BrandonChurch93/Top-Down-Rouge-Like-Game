// A keg on the Skull-Banner Warchief's planted standard, in the real loop (src/sim/loop/) with every real
// module of the registry: the field's keg (src/sim/field/index.ts, usePickup), the boss frame's damage of a
// part (src/sim/boss/index.ts) and the Warchief's own bar of the standard (src/sim/boss/warlord.ts).
// The stubbed twin is tests/sim/field/ground.test.ts ("a boss's part on screen is never killed by a keg").
//
// What is asked: "aimed at and hit like the boss" and "boss.damage ... never removes the body by its health"
// (src/sim/contract/types.ts l.449 to l.453); a boss takes one hit of min(max health x share, cap) by its
// pair of keg_large_hit_by_class (BALANCE-build.md l.124). The standard is a part: it takes the boss's pair
// (the PICK at src/sim/field/index.ts, usePickup), is not killed, and stays the role's standard.
//
// What the measure's hand does, and nothing else: the level is the Warchief's own in the form asked for
// (tests/sim/boss/role-helpers.ts, fightOf); the wave's clock is put one tick before his fight and the
// fights before it are marked done (as tests/sim/boss/warlord-ride.ts does with `from: 'fight'`); the
// knight rides at the standard (AtTheStandard); at the first tick the standard is a target and stands,
// one keg is laid under the knight. Everything after is the loop's. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { WARLORD_KEY, warlordOwn } from '../../../src/sim/boss/warlord';
import { takeId, ticksOf } from '../../../src/sim/contract/index';
import type { SimEvent } from '../../../src/sim/contract/index';
import { PICKUP } from '../../../src/sim/field/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { fightOf } from '../boss/role-helpers';
import { AtTheStandard } from '../boss/warlord-ride';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { RIDE_LIMIT_MS } from '../rider/ride-limit';

// A ride's time limit is the test's own and never the code's (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const TWO = 1 + 1;
/** The large bodies in the order of keg_large_hit_by_class's pairs (BALANCE-build.md l.124). */
const LARGE = ['elite', 'giant', 'boss', 'lord'];
const PAIRS = data.numbers('keg_large_hit_by_class');
const BOSS_SHARE = PAIRS[LARGE.indexOf('boss') * TWO]!;
const BOSS_CAP = PAIRS[LARGE.indexOf('boss') * TWO + 1]!;

interface Told {
  /** The tick before whose step the keg was laid; the tick of the keg's hit on the standard. */
  laidAt: number;
  hitAt: number;
  /** The standard's body when the keg was laid. */
  id: number;
  maxHp: number;
  hpBefore: number;
  barBefore: number;
  /** Every hit on the standard's body from the lay to the ride's end, in the order sent; of them the keg's; the kills of it. */
  all: Extract<SimEvent, { type: 'enemyHit' }>[];
  hits: Extract<SimEvent, { type: 'enemyHit' }>[];
  kills: number;
  /** After the step past the hit: the body, and the role's own. */
  hpAfter: number;
  gone: boolean;
  barAfter: number;
  toppled: boolean;
  standard: number;
}

function ride(strong: boolean, seed: number): Told {
  const where = fightOf('Warlord', strong);
  const row = data.level(where.level);
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const rider = new AtTheStandard(new EveryTickRider(seed));
  const told: Told = { laidAt: -1, hitAt: -1, id: -1, maxHp: 0, hpBefore: 0, barBefore: 0, all: [], hits: [], kills: 0, hpAfter: 0, gone: true, barAfter: 0, toppled: true, standard: -1 };
  const cap = TWO * ticksOf(row.lengthS);
  let past = 0;
  for (let steps = 0; steps < cap && state.run.end === null && past < TWO; steps++) {
    const fight = state.boss;
    const own = fight !== null && fight.stage === 'fight' && fight.own[WARLORD_KEY] !== undefined ? warlordOwn(fight) : null;
    const part = own === null ? undefined : state.enemies.find((e) => e.id === own.standard && !e.gone);
    if (told.laidAt < 0 && own !== null && part !== undefined && part.targetable && !own.toppled && state.run.overlay === null) {
      state.field.pickups.push({ id: takeId(state, 'pickup'), pos: { x: state.rider.pos.x, y: state.rider.pos.y }, kind: PICKUP.keg, amount: 0 });
      told.laidAt = state.clock.tick;
      told.id = part.id;
      told.maxHp = part.maxHp;
      told.hpBefore = part.hp;
      told.barBefore = own.standardHp;
    }
    for (const e of sim.step(rider.inputs(state)).events) {
      if (told.id < 0) continue;
      if (e.type === 'enemyKilled' && e.id === told.id) told.kills += 1;
      if (e.type !== 'enemyHit' || e.id !== told.id) continue;
      told.all.push(e);
      if (e.weapon === PICKUP.keg) {
        told.hits.push(e);
        if (told.hitAt < 0) told.hitAt = state.clock.tick;
      }
    }
    // The step of the hit and the one after it: the tidy-up of a tick has run once past the hit.
    if (told.hitAt >= 0) past += 1;
  }
  if (state.boss !== null && state.boss.own[WARLORD_KEY] !== undefined) {
    const own = warlordOwn(state.boss);
    const body = state.enemies.find((e) => e.id === told.id);
    told.hpAfter = body === undefined ? 0 : body.hp;
    told.gone = body === undefined || body.gone;
    told.barAfter = own.standardHp;
    told.toppled = own.toppled;
    told.standard = own.standard;
  }
  return told;
}

describe('a keg on the Warchief\'s planted standard, in the real loop with every real module', () => {
  for (const strong of [false, true]) {
    for (const seed of BED_SEEDS) {
      it(`${strong ? 'the stronger form' : 'the plain form'}, seed ${seed}: one hit of the boss's pair, no kill, the same standard`, () => {
        const t = ride(strong, seed);
        const amount = Math.min(t.maxHp * BOSS_SHARE, BOSS_CAP);
        // The keg was laid, and taken on the step it lay under the knight.
        expect(t.laidAt).toBeGreaterThanOrEqual(0);
        expect(t.hitAt).toBe(t.laidAt + 1);
        // One hit, of the boss's pair: min(max health x share, cap).
        expect(t.hits.map((h) => h.amount)).toEqual([amount]);
        expect(amount).toBeGreaterThan(0);
        // The standard stood with more than the hit, so this asks the keg and not a topple.
        expect(t.barBefore).toBeGreaterThan(amount);
        // Never killed by its health: no kill is sent, the body is there, it is still the role's standard.
        expect(t.kills).toBe(0);
        expect(t.gone).toBe(false);
        expect(t.standard).toBe(t.id);
        expect(t.toppled).toBe(false);
        // What the body and the role's bar lost is the hits sent, the keg's among them, and nothing more.
        expect(t.all).toEqual(expect.arrayContaining(t.hits));
        expect(t.hpAfter).toBe(t.all.reduce((hp, h) => hp - h.amount, t.hpBefore));
        expect(t.barAfter).toBe(t.all.reduce((hp, h) => hp - h.amount, t.barBefore));
        expect(t.hpAfter).toBeLessThanOrEqual(t.hpBefore - amount);
      });
    }
  }
});
