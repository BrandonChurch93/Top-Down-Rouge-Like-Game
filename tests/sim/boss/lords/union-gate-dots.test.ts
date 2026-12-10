// THE UNION of the lords' gate and the weapons' status bag, in the real loop (the manager's BUILD-57 point 5:
// "Bleed and Burn end on the lord at each gate"; game-plan/ENEMIES-lords.md l.38: "Stop damage at the gate and
// discard excess; cancel every tell, strike, pool, helper and old-phase damage over time on the lord"; the
// contract's R111, WeaponsModule.endDots). The lords' half alone is gate-dots.test.ts (the call, where and
// when, against a stand-in); the weapons' half alone is tests/sim/weapons/gate_dots.test.ts (what the call
// ends, against a stand-in of a gate). Here both are the built ones: `createSim` with `buildModules()`, a real
// lord at his lock, and a Bleed and a Burn laid on him by the weapons' own addBleed and addBurn (the lead's
// mail of Dec 4, 2026, 2:25 PM MT: "the union's test kept in the tree").
// No number of the game is typed here: every one is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import type { DataId, Enemy } from '../../../../src/sim/contract/index';
import { gateHealth } from '../../../../src/sim/boss/lords/index';
import { addBleed, addBurn } from '../../../../src/sim/weapons/frame';
import type { Fire } from '../../../../src/sim/weapons/frame';
import { LANDS, data, lordRide } from './union-ride';
import type { LordRide } from './union-ride';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names. A limit of the clock only.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** A weapon that lays a Bleed and one that lays a Burn, by the data's own names (their rows hold `bleed` and `burn`). */
const BLEEDER = 'greatsword' as DataId;
const BURNER = 'fireball' as DataId;
const bleedS = data.number('status_bleed_s');
const burnS = data.number('status_burn_s');
const bleedMax = data.number('status_bleed_max_stacks');
const tickS = data.number('status_dot_tick_s');

/** The weapons' own word of a shot, for a status laid now (as the weapons' own tests make it). */
function fireOf(r: LordRide, weapon: DataId): Fire {
  return { state: r.state, ctx: r.ctx, slot: r.slot, own: {}, id: weapon, key: weapon, prefix: 'w', now: r.state.clock.tick, d: r.state.build.derived, evolved: false };
}

/**
 * A Bleed at its most stacks and a Burn on the lord, laid now by the weapons' own words.
 * PICK (no line of the plan): their basis is the lord's whole health, a test's own amount, so that one tick
 * of them is more than a phase's whole share and crosses the gate by itself.
 */
function layBoth(r: LordRide): void {
  const b = r.body();
  addBleed(fireOf(r, BLEEDER), b, b.maxHp, bleedS, bleedMax);
  addBurn(fireOf(r, BURNER), b, b.maxHp);
}

const dots = (b: Enemy) => ({ bleed: b.status['bleed'] !== undefined, burn: b.status['burn'] !== undefined, burning: b.status['burning'] !== undefined });
const NONE = { bleed: false, burn: false, burning: false };
/** The longer of the two statuses' times and one tick's period more: past it nothing of them is left to pay. */
const wholeLife = (r: LordRide) => Math.max(r.ctx.ticks(bleedS), r.ctx.ticks(burnS)) + r.ctx.ticks(tickS);

describe('the union of a lord\'s gate and the weapons\' Bleed and Burn, in the real loop (BUILD-57 point 5; ENEMIES-lords.md l.38; the contract\'s R111)', () => {
  for (const land of LANDS) {
    describe(`land ${land}`, () => {
      it('the teeth: a Bleed and a Burn laid on him at his lock stand on him', () => {
        const r = lordRide(land, 1);
        layBoth(r);
        expect(dots(r.body())).toMatchObject({ bleed: true, burn: true });
      });

      it('a weapon\'s hit that reaches a gate ends them inside that hit, at each gate of his', () => {
        const r = lordRide(land, 1);
        for (let phase = 1; phase < r.phases; phase++) {
          r.until(() => r.own().step !== 'break' && r.body().targetable, 'a phase in which he is a target');
          layBoth(r);
          expect(dots(r.body())).toMatchObject({ bleed: true, burn: true });
          r.strike();
          // The gate is crossed inside the hit: the break stands, and the phase it opens is his already.
          expect(r.own()).toMatchObject({ step: 'break', phase: phase + 1 });
          expect(r.body().hp).toBe(gateHealth(r.body().maxHp, phase, r.phases));
          expect(dots(r.body())).toEqual(NONE);
        }
      });

      it('a Bleed and a Burn laid in the break lay nothing, and through the break and their whole time after it his health does not fall', () => {
        const r = lordRide(land, 1);
        layBoth(r);
        r.strike();
        expect(r.own().step).toBe('break');
        const hp = r.body().hp;
        layBoth(r);
        expect(dots(r.body())).toEqual(NONE);
        const breakTicks = r.until(() => r.own().step !== 'break', 'the break\'s end');
        expect(breakTicks).toBeGreaterThan(0);
        for (let i = 0; i < wholeLife(r); i++) r.step();
        expect(r.body().hp).toBe(hp);
        expect(r.own().phase).toBe(2);
      });

      it('a status\'s own tick that reaches the gate ends them from inside the weapons\' own loop: no throw, his health stands on the gate\'s, nothing is left', () => {
        const r = lordRide(land, 1);
        const gate = gateHealth(r.body().maxHp, 1, r.phases);
        layBoth(r);
        expect(r.own().step).not.toBe('break');
        const rode = r.until(() => r.own().step === 'break', 'the gate, by a tick of a status');
        expect(rode).toBeGreaterThan(0);
        expect(rode).toBeLessThanOrEqual(wholeLife(r));
        expect(r.body().hp).toBe(gate);
        expect(dots(r.body())).toEqual(NONE);
        r.until(() => r.own().step !== 'break', 'the break\'s end');
        for (let i = 0; i < wholeLife(r); i++) r.step();
        expect(r.body().hp).toBe(gate);
        expect(r.own().phase).toBe(2);
      });
    });
  }
});
