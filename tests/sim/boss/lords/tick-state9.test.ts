// STATE 9, THE LORDS' PROOF (the contract's R117; the lead's ruling of Dec 4, 2026, 2:33 PM MT, point (3):
// "The lords' builder proves state 9 with the clause in (the entrance, a phase break, dying, a card's own
// shield): a tick pays nothing there; its gate of LORD 32 may already hold it, then the proof is the hand-in").
// The manager's BUILD-57 point 3 (b): "STANDS AS BUILT, the tick lost and the status's time running on ...
// State 9, a lord in its entrance, in a phase break (`the lord is unhittable and harmless`, ENEMIES-lords.md
// l.38), dying (`stop damage globally`, l.43) and under a card's own shield (F3's wait)."
// THE CLAUSE (the enemies' builder's, agent/enemies-tick 47554172): enemies.damage hands every tick of a
// status on a boss's body that is not a part on to boss.damage "whatever targetable says"; "which of its
// states are invulnerable, leaving or shielded is the boss's and the lords' to say". So from the clause on
// it is the lords' own damage (frame.ts, damageLord) that must turn the tick away in the four states, and
// not the body's `targetable`.
// THE TWO DOORS: every state is asked by both, in the real loop (`createSim` with `buildModules()`):
// `enemies.damage`, the door a status's tick takes (the weapons' frame sends it there with kind 'status'),
// and `boss.damage`, the lords' own answer. On a tree without the clause the first door is shut by the
// enemies themselves and the second keeps the lords' half; on a tree with it both reach damageLord. Where a
// Bleed and a Burn can stand on him in the state (dying, the shield) they are laid by the weapons' own words
// and left to tick; where none can (the entrance: nothing is laid on a body that is no target; a break: the
// gate ended them, union-gate-dots.test.ts) the tick is sent by the doors alone.
// No number of the game is typed here: every one is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import { isRegenHeld } from '../../../../src/sim/contract/index';
import type { DataId, Enemy, EnemyHit, EnemyHitResult } from '../../../../src/sim/contract/index';
import { gateHealth } from '../../../../src/sim/boss/lords/index';
import { addBleed, addBurn } from '../../../../src/sim/weapons/frame';
import type { Fire } from '../../../../src/sim/weapons/frame';
import { LANDS, data, landOfEntryCard, lordRide } from './union-ride';
import type { LordRide } from './union-ride';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names. A limit of the clock only.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const BLEEDER = 'greatsword' as DataId;
const BURNER = 'fireball' as DataId;
const bleedS = data.number('status_bleed_s');
const burnS = data.number('status_burn_s');
const bleedMax = data.number('status_bleed_max_stacks');
const tickS = data.number('status_dot_tick_s');
/** The card whose own shield is state 9's fourth: F3's wait (sovereign.ts, F3_WAIT_SHIELDS). */
const SHIELD_CARD = 'F3';

const DOORS = ['enemies.damage', 'boss.damage'] as const;
type Door = (typeof DOORS)[number];

/** A status's tick of the lord's whole health (a test's own amount: more than any gate's share), sent by a door. */
function tickBy(r: LordRide, door: Door): EnemyHitResult {
  const b = r.body();
  const hit: EnemyHit = { enemyId: b.id, amount: b.maxHp, weapon: BLEEDER, crit: false, kind: 'status' };
  return door === 'enemies.damage' ? r.sim.modules.enemies.damage(r.state, r.ctx, hit) : r.sim.modules.boss.damage(r.state, r.ctx, b, hit);
}

/** The teeth of tickBy: the same tick on him while he is a target lands (it is stopped at the gate, which is crossed). */
const NOTHING: EnemyHitResult = { dealt: 0, killed: false };

function fireOf(r: LordRide, weapon: DataId): Fire {
  return { state: r.state, ctx: r.ctx, slot: r.slot, own: {}, id: weapon, key: weapon, prefix: 'w', now: r.state.clock.tick, d: r.state.build.derived, evolved: false };
}

/** A Bleed at its most stacks and a Burn on him by the weapons' own words, of a basis the test names. */
function layBoth(r: LordRide, basis: number): void {
  const b = r.body();
  addBleed(fireOf(r, BLEEDER), b, basis, bleedS, bleedMax);
  addBurn(fireOf(r, BURNER), b, basis);
}

const dots = (b: Enemy) => ({ bleed: b.status['bleed'] !== undefined, burn: b.status['burn'] !== undefined });
/** The longer of the two statuses' times and one tick's period more: past it nothing of them is left to pay. */
const wholeLife = (r: LordRide) => Math.max(r.ctx.ticks(bleedS), r.ctx.ticks(burnS)) + r.ctx.ticks(tickS);
const hitsOn = (r: LordRide) => r.events.filter((e) => e.type === 'enemyHit' && e.id === r.body().id).length;

/** To his last phase, a target: each gate by a hit of his whole health, and its break ridden out. */
function toLastPhase(r: LordRide): void {
  for (let phase = 1; phase < r.phases; phase++) {
    r.strike();
    r.until(() => r.own().step !== 'break' && r.body().targetable, 'the next phase, a target');
  }
  expect(r.own().phase).toBe(r.phases);
}

describe('state 9: a status\'s tick pays nothing on a lord in his entrance, in a phase break, dying and under a card\'s own shield (BUILD-57 3 (b); the contract\'s R117)', () => {
  for (const land of LANDS) {
    describe(`land ${land}`, () => {
      it('the teeth: the same tick, by either door, lands on him at his lock and reaches the gate', () => {
        for (const door of DOORS) {
          const r = lordRide(land, 1);
          const result = tickBy(r, door);
          expect(result.dealt, door).toBeGreaterThan(0);
          expect(r.body().hp, door).toBe(gateHealth(r.body().maxHp, 1, r.phases));
          expect(r.own().step, door).toBe('break');
        }
      });

      it('the entrance: by either door a tick deals nothing, and he stands at his whole health until the ring locks', () => {
        const r = lordRide(land, 1, {}, 'entrance');
        expect(r.state.boss!.stage).toBe('warning');
        expect(r.body().targetable).toBe(false);
        let asked = 0;
        r.until(() => {
          if (r.state.boss!.stage === 'fight') return true;
          for (const door of DOORS) expect(tickBy(r, door), door).toEqual(NOTHING);
          asked += 1;
          expect(r.body().hp).toBe(r.body().maxHp);
          return false;
        }, 'the ring\'s lock');
        expect(asked).toBeGreaterThan(0);
        expect(hitsOn(r)).toBe(0);
        expect(r.own().phase).toBe(1);
      });

      it('a phase break, each of his: by either door a tick deals nothing on every tick of the break, his health stands on the gate\'s, the next phase begins', () => {
        const r = lordRide(land, 1);
        for (let phase = 1; phase < r.phases; phase++) {
          r.until(() => r.own().step !== 'break' && r.body().targetable, 'a phase in which he is a target');
          // The loop says a hit's event at the step after it: the count is taken before the gate's own hit.
          const said = hitsOn(r);
          r.strike();
          const gate = gateHealth(r.body().maxHp, phase, r.phases);
          let asked = 0;
          r.until(() => {
            if (r.own().step !== 'break') return true;
            for (const door of DOORS) expect(tickBy(r, door), door).toEqual(NOTHING);
            asked += 1;
            expect(r.body().hp).toBe(gate);
            return false;
          }, 'the break\'s end');
          expect(asked).toBeGreaterThan(0);
          expect(r.own().phase).toBe(phase + 1);
          r.step();
          // The gate's own hit is the one hit said: no tick of the break was.
          expect(hitsOn(r)).toBe(said + 1);
        }
      });

      it('dying: a Bleed and a Burn that stood on him at the killing hit, and a tick by either door on every tick of his death, deal nothing; he is killed once and the fight pays once', () => {
        const r = lordRide(land, 1);
        toLastPhase(r);
        // PICK (no line of the plan): their basis is his whole health, a test's own amount, so that a tick let
        // through would be seen.
        layBoth(r, r.body().maxHp);
        expect(dots(r.body())).toEqual({ bleed: true, burn: true });
        const b = r.body();
        // The loop says a hit's event at the step after it: the count is taken before the killing hit.
        const said = hitsOn(r);
        r.strike();
        expect(r.own().step).toBe('dying');
        let asked = 0;
        // seam.ts, LORD_WRITES_BREAK_AND_DYING_STAGES (on since LORD 36): the stage is 'dying' from the killing hit.
        expect(r.state.boss!.stage).toBe('dying');
        for (let i = 0; i < wholeLife(r) && r.state.boss !== null && r.state.boss.stage === 'dying' && r.state.run.end === null; i++) {
          for (const door of DOORS) expect(tickBy(r, door), door).toEqual(NOTHING);
          asked += 1;
          r.step();
          expect(b.hp).toBe(0);
        }
        expect(asked).toBeGreaterThan(0);
        // The killing hit is the one hit said: no tick of his death was.
        expect(r.events.filter((e) => e.type === 'enemyHit' && e.id === b.id).length).toBe(said + 1);
        expect(r.state.stats.bossKillTicks).toHaveLength(1);
        r.until(() => r.events.some((e) => e.type === 'lordKilled') || r.state.run.end !== null, 'the death\'s end');
        for (let i = 0; i < wholeLife(r) && r.state.run.end === null; i++) r.step();
        expect(r.events.filter((e) => e.type === 'lordKilled')).toHaveLength(1);
        expect(r.state.stats.bossKillTicks).toHaveLength(1);
      });
    });
  }

  describe(`a card's own shield: ${SHIELD_CARD}'s wait, land ${landOfEntryCard(SHIELD_CARD)}`, () => {
    /** To the card's strike, the knight ridden out to the wall: he is still a target. */
    function toStrike(): LordRide {
      const r = lordRide(landOfEntryCard(SHIELD_CARD), 1);
      for (let phase = 1; phase < r.phases && r.own().card !== SHIELD_CARD; phase++) {
        r.strike();
        r.until(() => r.own().step !== 'break', 'the break\'s end', 'out');
      }
      r.until(() => r.own().card === SHIELD_CARD && r.own().step === 'strike', `${SHIELD_CARD}'s strike`, 'out');
      expect(r.body().targetable).toBe(true);
      return r;
    }

    it('a Bleed and a Burn that stood on him before the wait pay nothing while it stands; their time runs on and they end unpaid', () => {
      const r = toStrike();
      const gate = gateHealth(r.body().maxHp, r.own().phase, r.phases);
      // PICK (no line of the plan): a basis so small that what they pay in the strike's own time, while he
      // is still a target, is far from the gate: what stands above the gate, over the ticks of their whole
      // life and the Bleed's most stacks. A test's own amount.
      layBoth(r, (r.body().hp - gate) / wholeLife(r) / bleedMax);
      expect(dots(r.body())).toEqual({ bleed: true, burn: true });
      r.until(() => isRegenHeld(r.state), 'the wait', 'out');
      expect(r.own()).toMatchObject({ card: SHIELD_CARD, step: 'strike', shielded: true });
      // The teeth: they still stand on him as the wait begins, and no gate was reached.
      expect(dots(r.body())).toEqual({ bleed: true, burn: true });
      const hp = r.body().hp;
      expect(hp).toBeGreaterThan(gate);
      const said = hitsOn(r);
      for (let i = 0; i < wholeLife(r); i++) {
        r.step('out');
        expect(r.own().shielded).toBe(true);
        expect(r.body().hp).toBe(hp);
      }
      expect(hitsOn(r)).toBe(said);
      expect(dots(r.body())).toEqual({ bleed: false, burn: false });
    });

    it('by either door a tick deals nothing on every tick of the wait', () => {
      const r = toStrike();
      r.until(() => isRegenHeld(r.state), 'the wait', 'out');
      const hp = r.body().hp;
      const phase = r.own().phase;
      for (let i = 0; i < wholeLife(r); i++) {
        for (const door of DOORS) expect(tickBy(r, door), door).toEqual(NOTHING);
        r.step('out');
        expect(r.body().hp).toBe(hp);
      }
      expect(r.own()).toMatchObject({ card: SHIELD_CARD, step: 'strike', phase, shielded: true });
    });
  });
});
