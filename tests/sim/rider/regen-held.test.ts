// R110 (kit/REQUESTS.md; the manager's BUILD-57 point 2 (b), ruled in Brandon's place, in the lead's orders
// of Dec 4, 2026, 12:17 and 12:24 PM MT: "IN F3'S WAIT THE KNIGHT'S HEALTH DOES NOT MEND BY TIME, from the
// end of F3's strike until the tick he stands inside. Nothing else of his changes"). The word is the
// contract's `isRegenHeld(state)` (a fight stands and carries `regenHeld`, a presence the lords write);
// the knight's health by time is the rider's step 11, `rider.regen`. Clause by clause:
//  (a) while the key stands, a hurt knight's health does not mend by time, on any tick;
//  (b) on the tick the key is gone it mends again, at the rate of the build (derived.regenPerS);
//  (c) a fight that carries no key, and no fight, mend as before;
//  (d) a heal that is no time's (rider.heal) is paid as before while the key stands;
//  (e) nothing else of his changes: his maximum health is followed as before, and regen writes nothing but
//      his health.
// No number is typed: the rate is the plan's cap, the hurt a class's damage, the spans from the data.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { isRegenHeld, makeFixture, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, Fixture } from '../../../src/sim/contract/index';
import { classDamage, rider } from '../../../src/sim/rider/index';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const RATE = settingNumber('regen_cap_per_s');
const RING_R = settingNumber('boss_arena_radius_L');
/** A span of ticks long enough to tell a mending from none: the warning before a fight. */
const SPAN = ticksOf(settingNumber('boss_warning_s'));

/** A knight hurt by one hit, who mends by time at the plan's cap. */
function hurtKnight(): Fixture {
  const f = makeFixture({ modules: { rider } });
  f.state.build.derived.regenPerS = RATE;
  f.state.clock.tick = 1;
  rider.hurt(f.state, f.ctx, { class: 'Hit', raw: classDamage(f.state, f.ctx, 'Hit'), attack: 'test-attack', from: -1, contact: false });
  f.ctx.takeEvents();
  return f;
}
/** A fight that stands, with the wait's key or with none. */
function fight(f: Fixture, held: boolean): BossFight {
  const b: BossFight = {
    fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'fight', warningUntil: 0,
    ring: { x: 0, y: 0, r: RING_R, locked: true }, open: false, openUntil: 0, own: {},
  };
  if (held) b.regenHeld = true;
  f.state.boss = b;
  return b;
}
function regen(f: Fixture, n = 1): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.regen(f.state, f.ctx);
  }
}
const copy = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

describe('R110: in the wait the knight\'s health does not mend by time', () => {
  it('the knight of these tests is hurt, lives, and mends by time: the tests ask something', () => {
    const f = hurtKnight();
    expect(f.state.rider.hp).toBeGreaterThan(0);
    expect(f.state.rider.hp).toBeLessThan(f.state.rider.maxHp);
    expect(RATE * stepSeconds() * SPAN).toBeGreaterThan(0);
  });

  it('(a) while the key stands his health is the same on every tick', () => {
    const f = hurtKnight();
    fight(f, true);
    expect(isRegenHeld(f.state)).toBe(true);
    const was = f.state.rider.hp;
    for (let i = 0; i < SPAN; i++) {
      regen(f);
      expect(f.state.rider.hp).toBe(was);
    }
  });

  it('(b) on the tick the key is gone he mends again, a tick\'s share of the build\'s rate', () => {
    const f = hurtKnight();
    const b = fight(f, true);
    regen(f, SPAN);
    const was = f.state.rider.hp;
    delete b.regenHeld;
    regen(f);
    expect(f.state.rider.hp).toBeCloseTo(was + RATE * stepSeconds(), 12);
    // And the same when the fight ends with the key on it: the fight takes the key with it.
    const g = hurtKnight();
    fight(g, true);
    regen(g, SPAN);
    g.state.boss = null;
    regen(g);
    expect(g.state.rider.hp).toBeCloseTo(was + RATE * stepSeconds(), 12);
  });

  it('(c) a fight that carries no key, and no fight, mend as before: the same health tick by tick', () => {
    const none = hurtKnight();
    const plain = hurtKnight();
    fight(plain, false);
    const start = none.state.rider.hp;
    for (let i = 0; i < SPAN; i++) {
      regen(none);
      regen(plain);
      expect(plain.state.rider.hp).toBe(none.state.rider.hp);
    }
    expect(none.state.rider.hp).toBeGreaterThan(start);
  });

  it('(d) a heal that is no time\'s is paid as before while the key stands, and says what it gave', () => {
    const f = hurtKnight();
    fight(f, true);
    regen(f);
    const missing = f.state.rider.maxHp - f.state.rider.hp;
    expect(rider.heal(f.state, f.ctx, missing + missing, 'food')).toBe(missing);
    expect(f.state.rider.hp).toBe(f.state.rider.maxHp);
    expect(f.ctx.takeEvents()).toMatchObject([{ type: 'riderHealed', amount: missing, source: 'food' }]);
  });

  it('(e) nothing else of his changes: his maximum health is followed in the wait as out of it', () => {
    const f = hurtKnight();
    fight(f, true);
    const gain = classDamage(f.state, f.ctx, 'Hit');
    const hp = f.state.rider.hp;
    const max = f.state.rider.maxHp;
    f.state.build.derived.maxHp = max + gain;
    regen(f);
    expect(f.state.rider.maxHp).toBe(max + gain);
    expect(f.state.rider.hp).toBe(hp + gain);
  });

  it('(e) in the wait regen writes nothing: the state after it is the state before it but for the tick, and it tells nothing', () => {
    const f = hurtKnight();
    fight(f, true);
    regen(f);
    const before = copy(f.state);
    regen(f, SPAN);
    const after = copy(f.state);
    after.clock.tick = before.clock.tick;
    expect(after).toEqual(before);
    expect(f.ctx.takeEvents()).toEqual([]);
  });
});
