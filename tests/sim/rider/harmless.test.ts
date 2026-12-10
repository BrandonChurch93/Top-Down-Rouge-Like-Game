// A HELPER ITS BOSS HOLDS HARMLESS (OWED O297; work/CONTRACT-3-ASKS.md N5; the contract's key
// Enemy.harmlessUntil of src/sim/contract/types.ts and its one reading harmlessAt of sent.ts, the contract
// builder's 0e18bf10; game-plan/boss-cards/LA3-blighted-mire.md l.141, "Already risen guards walk to the
// indicated bank, harmless while moving"). The rider's part, by the lead's word of Dec 6, 2026, 10:11 PM MT:
// where a body's touch is tested against him, a body for which harmlessAt(body, tick) is true is passed over.
// The contract's own words: "on every tick before it the body's touch (Enemy.contact) lands no hit on the
// rider ... Enemy.contact is not written for it ... PICK ...: the touch alone. A strike the body began
// before it was sent runs out as it stands".
// No expected number is typed: a class's damage is classDamage of the data, the ticks are counted from the
// fixture's own clock and the contact timer's setting.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { harmlessAt, makeFixture, ticksOf } from '../../../src/sim/contract/index';
import type { DamageClass, Enemy, Fixture, Shape, SimEvent } from '../../../src/sim/contract/index';
import { classDamage, rider } from '../../../src/sim/rider/index';
import { ROOT, body, hazard } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const SAFETY = ticksOf(settingNumber('safety_after_hit_s'));
const CONTACT = ticksOf(settingNumber('contact_damage_interval_s'));
const HURT = settingNumber('rider_hurt_radius_L');
/** The ticks a body is held harmless in these tests: longer than both of his timers, so that none of them hides a hit. */
const HELD = SAFETY + CONTACT;

/** A rider at tick 1 with a pool no hit of a test can empty. */
function bed(): Fixture {
  const f = makeFixture({ modules: { rider } });
  f.state.build.derived.maxHp = f.state.rider.maxHp + (HELD + HELD) * classDamage(f.state, f.ctx, 'Crushing');
  rider.regen(f.state, f.ctx);
  f.state.clock.tick = 1;
  return f;
}
/** A body that stands on him and hurts by touch. */
const toucher = (f: Fixture, cls: DamageClass, more: Partial<Enemy> = {}): Enemy => body(f, f.state.rider.pos.x, f.state.rider.pos.y, { contactClass: cls, ...more });
type Landed = Extract<SimEvent, { type: 'riderHit' }>;
/** Step 10 on this tick: the hits that landed in it. */
function strike(f: Fixture): Landed[] {
  rider.takeHits(f.state, f.ctx);
  return f.ctx.takeEvents().filter((e): e is Landed => e.type === 'riderHit');
}

describe('the plan and the contract', () => {
  it('the plan\'s line is as this file reads it', () => {
    const text = readFileSync(join(ROOT, 'game-plan', 'boss-cards', 'LA3-blighted-mire.md'), 'utf8');
    expect(text).toContain('harmless while moving');
  });

  it('the contract\'s reading: true on every tick before the one the key names, false from it on and for a body that says none', () => {
    const f = bed();
    const until = f.state.clock.tick + HELD;
    const held = toucher(f, 'Hit', { harmlessUntil: until });
    expect(harmlessAt(held, until - 1)).toBe(true);
    expect(harmlessAt(held, until)).toBe(false);
    expect(harmlessAt(toucher(f, 'Hit'), f.state.clock.tick)).toBe(false);
  });
});

describe('a body its boss holds harmless stands on him', () => {
  it('on every tick before the one the key names its touch lands no hit: no event, his pool whole, no timer of his begun', () => {
    const f = bed();
    const until = f.state.clock.tick + HELD;
    toucher(f, 'Heavy', { harmlessUntil: until });
    const full = f.state.rider.hp;
    const taken = f.state.stats.hitsTaken;
    for (; f.state.clock.tick < until; f.state.clock.tick += 1) {
      expect(strike(f), `tick ${f.state.clock.tick}`).toEqual([]);
    }
    expect(f.state.rider.hp).toBe(full);
    expect(f.state.stats.hitsTaken).toBe(taken);
  });

  it('on the tick the key names its touch lands, whole, as the touch of the same body that says no key', () => {
    const held = bed();
    const free = bed();
    const until = held.state.clock.tick + HELD;
    toucher(held, 'Heavy', { harmlessUntil: until });
    toucher(free, 'Heavy');
    for (const f of [held, free]) f.state.clock.tick = until;
    const full = held.state.rider.hp;
    const landed = strike(held);
    expect(landed.map((e) => [e.class, e.attack, e.taken])).toEqual(strike(free).map((e) => [e.class, e.attack, e.taken]));
    expect(landed.length).toBe(1);
    expect(held.state.rider.hp).toBe(full - classDamage(held.state, held.ctx, 'Heavy'));
  });

  it('a key left to pass says nothing: a body whose tick is behind the clock touches as any other', () => {
    const f = bed();
    f.state.clock.tick += HELD;
    toucher(f, 'Hit', { harmlessUntil: f.state.clock.tick - 1 });
    expect(strike(f).map((e) => e.class)).toEqual(['Hit']);
  });

  it('its own words are not written: Enemy.contact stays true and the key stays what its boss wrote', () => {
    const f = bed();
    const until = f.state.clock.tick + HELD;
    const e = toucher(f, 'Hit', { harmlessUntil: until });
    expect(strike(f)).toEqual([]);
    expect(e.contact).toBe(true);
    expect(e.harmlessUntil).toBe(until);
  });

  it('beside a body that says no key: that one\'s touch lands, and the harmless one\'s higher class is not taken in its stead', () => {
    const f = bed();
    toucher(f, 'Heavy', { harmlessUntil: f.state.clock.tick + HELD });
    const graze = toucher(f, 'Graze');
    const landed = strike(f);
    expect(landed.map((e) => [e.class, e.from])).toEqual([['Graze', graze.id]]);
  });

  it('the touch alone (the contract\'s pick): a hazard it laid before it was sent hits as it stands', () => {
    const f = bed();
    const e = toucher(f, 'Hit', { harmlessUntil: f.state.clock.tick + HELD });
    const over: Shape = { kind: 'circle', x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: HURT };
    hazard(f, over, 'Heavy', { ownerId: e.id, attack: 'its strike' });
    const landed = strike(f);
    expect(landed.map((x) => [x.class, x.attack, x.from])).toEqual([['Heavy', 'its strike', e.id]]);
  });
});
