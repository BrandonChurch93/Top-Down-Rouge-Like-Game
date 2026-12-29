// S2 of work/PHASE-1-MAP.md: healing and regeneration, ruling O11 (death is decided by the hit; a rider at
// zero health or under takes no healing and no regeneration), the death moment and the revive prompt
// (exact-rules G1, G2). No expected number is typed.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { makeFixture, stepSeconds, stubModules, ticksOf } from '../../../src/sim/contract/index';
import type { EndRoute, Fixture, InputEvent, Modules, RunStart } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { classDamage, rider } from '../../../src/sim/rider/index';
import { body, hazard } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

/** A field that only notes how the run was ended. */
function spyField(): { module: ReturnType<typeof stubModules>['field']; routes: EndRoute[] } {
  const routes: EndRoute[] = [];
  return { routes, module: { ...stubModules().field, endRun: (_s, _c, route) => { routes.push(route); } } };
}
const OWNED: Partial<RunStart> = { purchases: { extraReroll: false, chestRedraw: false, revive: true } };
const answer = (f: Fixture, rise: boolean, tick = f.state.run.gateTick): InputEvent => ({ type: 'prompt', prompt: 'revive', rise, tick });
/** A hit that takes all his health, landed in step 10. */
function lethal(f: Fixture): void {
  f.state.clock.tick += 1;
  hazard(f, { kind: 'circle', x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: 0 }, 'Heavy', { own: { raw: f.state.rider.maxHp } });
  rider.takeHits(f.state, f.ctx);
}

describe('healing and regeneration', () => {
  it('healing gives at most the missing health and says what it gave', () => {
    const f = makeFixture({ modules: { rider } });
    const raw = classDamage(f.state, f.ctx, 'Hit');
    expect(rider.heal(f.state, f.ctx, raw, 'food')).toBe(0);
    f.state.clock.tick = 1;
    rider.hurt(f.state, f.ctx, { class: 'Hit', raw, attack: 'test-attack', from: -1, contact: false });
    f.ctx.takeEvents();
    expect(rider.heal(f.state, f.ctx, raw + raw, 'food')).toBe(raw);
    expect(f.state.rider.hp).toBe(f.state.rider.maxHp);
    expect(f.ctx.takeEvents()).toMatchObject([{ type: 'riderHealed', amount: raw, source: 'food' }]);
  });

  it('regeneration adds regenPerS a second, a tick\'s share each tick, never past the maximum', () => {
    const f = makeFixture({ modules: { rider } });
    const rate = settingNumber('regen_cap_per_s');
    f.state.build.derived.regenPerS = rate;
    rider.regen(f.state, f.ctx);
    expect(f.state.rider.hp).toBe(f.state.rider.maxHp);
    const raw = classDamage(f.state, f.ctx, 'Hit');
    f.state.clock.tick = 1;
    rider.hurt(f.state, f.ctx, { class: 'Hit', raw, attack: 'test-attack', from: -1, contact: false });
    const hurt = f.state.rider.hp;
    rider.regen(f.state, f.ctx);
    expect(f.state.rider.hp).toBeCloseTo(hurt + rate * stepSeconds(), 12);
    const whole = Math.ceil(raw / (rate * stepSeconds()));
    for (let i = 0; i < whole; i++) rider.regen(f.state, f.ctx);
    expect(f.state.rider.hp).toBe(f.state.rider.maxHp);
  });

  it('when maximum health rises, current health rises by the same amount', () => {
    const f = makeFixture({ modules: { rider } });
    const raw = classDamage(f.state, f.ctx, 'Hit');
    f.state.clock.tick = 1;
    rider.hurt(f.state, f.ctx, { class: 'Hit', raw, attack: 'test-attack', from: -1, contact: false });
    const before = { hp: f.state.rider.hp, max: f.state.rider.maxHp };
    f.state.build.derived.maxHp = before.max + raw;
    rider.move(f.state, f.ctx);
    expect(f.state.rider.maxHp).toBe(before.max + raw);
    expect(f.state.rider.hp).toBe(before.hp + raw);
  });
});

describe('ruling O11: death is decided by the hit', () => {
  it('a rider at zero health after step 10 takes no healing, no regeneration and no rise of maximum health', () => {
    const spy = spyField();
    const f = makeFixture({ modules: { rider, field: spy.module } });
    f.state.build.derived.regenPerS = settingNumber('regen_cap_per_s');
    lethal(f);
    expect(f.state.rider.hp).toBe(0);
    expect(rider.heal(f.state, f.ctx, f.state.rider.maxHp, 'food')).toBe(0);
    rider.regen(f.state, f.ctx);
    f.state.build.derived.maxHp += f.state.rider.maxHp;
    rider.regen(f.state, f.ctx);
    expect(f.state.rider.hp).toBe(0);
    expect(f.ctx.takeEvents().some((e) => e.type === 'riderHealed')).toBe(false);
    // Nothing more hurts him either.
    const taken = f.state.stats.hitsTaken;
    f.state.clock.tick += ticksOf(settingNumber('safety_after_hit_s'));
    expect(rider.hurt(f.state, f.ctx, { class: 'Hit', raw: 1, attack: 'test-attack', from: -1, contact: false }).landed).toBe(false);
    expect(f.state.stats.hitsTaken).toBe(taken);
    rider.death(f.state, f.ctx);
    expect(spy.routes).toEqual(['death']);
  });

  it('a living rider is not ended', () => {
    const spy = spyField();
    const f = makeFixture({ modules: { rider, field: spy.module } });
    f.state.clock.tick = 1;
    rider.death(f.state, f.ctx);
    expect(spy.routes).toEqual([]);
    expect(f.state.run.overlay).toBeNull();
  });

  it('with no Revive (a new save) the death moment settles the run through the field: Defeat', () => {
    const f = makeFixture({ modules: { rider, field } });
    lethal(f);
    rider.death(f.state, f.ctx);
    expect(f.state.run.overlay).toBeNull();
    expect(f.state.run.phase).toBe('defeat');
    expect(f.state.run.end?.route).toBe('death');
    expect(f.ctx.takeEvents().some((e) => e.type === 'revivePrompt')).toBe(false);
  });
});

describe('the revive prompt (exact-rules G1, G2)', () => {
  /** An enemies module from before the contract's revision 1: it holds no push. */
  function olderEnemies(): Modules['enemies'] {
    const { push: _none, ...older } = stubModules().enemies;
    return older;
  }
  function fallen(enemies: Modules['enemies'] = olderEnemies()): { f: Fixture; routes: EndRoute[] } {
    const spy = spyField();
    const f = makeFixture({ modules: { rider, field: spy.module, enemies }, start: OWNED });
    lethal(f);
    f.ctx.takeEvents();
    rider.death(f.state, f.ctx);
    return { f, routes: spy.routes };
  }

  it('at zero health with a charge left: the prompt, nothing settled, and a guard on its input', () => {
    const { f, routes } = fallen();
    expect(routes).toEqual([]);
    expect(f.state.run.phase).toBe('live');
    expect(f.state.run.overlay).toEqual({ kind: 'revive', inputFrom: f.state.run.gateTick + ticksOf(settingNumber('card_input_delay_s')) });
    expect(f.ctx.takeEvents().map((e) => e.type)).toContain('revivePrompt');
    // Asked a second time, it does not open twice.
    rider.death(f.state, f.ctx);
    expect(f.ctx.takeEvents().some((e) => e.type === 'revivePrompt')).toBe(false);
  });

  it('an answer inside the guard, and any input that is no answer, choose nothing', () => {
    const { f, routes } = fallen();
    const from = (f.state.run.overlay as { inputFrom: number }).inputFrom;
    rider.overlayInput(f.state, f.ctx, answer(f, true, from - 1));
    rider.overlayInput(f.state, f.ctx, { type: 'steer', x: 0, y: 0, tick: from });
    rider.overlayInput(f.state, f.ctx, { type: 'prompt', prompt: 'chestCollect', tick: from });
    expect(f.state.run.overlay?.kind).toBe('revive');
    expect(f.state.rider.hp).toBe(0);
    expect(f.state.rider.reviveLeft).toBe(settingNumber('revive_charges'));
    expect(routes).toEqual([]);
  });

  it('Fall is the death moment', () => {
    const { f, routes } = fallen();
    rider.overlayInput(f.state, f.ctx, answer(f, false, (f.state.run.overlay as { inputFrom: number }).inputFrom));
    expect(f.state.run.overlay).toBeNull();
    expect(routes).toEqual(['death']);
    expect(f.state.rider.hp).toBe(0);
    expect(f.state.rider.reviveLeft).toBe(settingNumber('revive_charges'));
  });

  it('Rise again asks the push of the enemies module (revision 1): once, from his place, with the two settings, and moves no body itself', () => {
    const asks: unknown[][] = [];
    const { f } = fallen({ ...stubModules().enemies, push: (_s, _c, ...ask) => { asks.push(structuredClone(ask)); } });
    const reach = settingNumber('revive_push_radius_l');
    const near = body(f, reach / 2, 0);
    const at = { ...f.state.rider.pos };
    rider.overlayInput(f.state, f.ctx, answer(f, true, (f.state.run.overlay as { inputFrom: number }).inputFrom));
    expect(asks).toEqual([[at, reach, settingNumber('revive_push_distance_l')]]);
    // The push waits in the body's status for its owner's next move: the rider moves nothing.
    expect(near.pos).toEqual({ x: reach / 2, y: 0 });
    expect(near.prev).toEqual({ x: reach / 2, y: 0 });
  });

  it('Rise again: revive_health of the maximum, a charge spent, shots and tells cleared, no body moved by the rider, revive_safety_s', () => {
    const { f, routes } = fallen();
    const r = f.state.rider;
    const reach = settingNumber('revive_push_radius_l');
    const near = body(f, reach / 2, 0);
    const far = body(f, reach + reach, 0);
    const lord = body(f, 0, reach / 2, { owner: 'boss', form: 'boss' });
    const shot = hazard(f, { kind: 'capsule', x0: reach, y0: 0, x1: reach, y1: 0, r: 0 });
    const tell = hazard(f, { kind: 'circle', x: 0, y: 0, r: reach }, 'Heavy', { phase: 'tell' });
    const pool = hazard(f, { kind: 'circle', x: 0, y: 0, r: reach }, 'Graze', { once: false });
    f.ctx.takeEvents();
    rider.overlayInput(f.state, f.ctx, answer(f, true, (f.state.run.overlay as { inputFrom: number }).inputFrom));
    expect(routes).toEqual([]);
    expect(f.state.run.overlay).toBeNull();
    expect(r.hp).toBe(r.maxHp * settingNumber('revive_health'));
    expect(r.reviveLeft).toBe(settingNumber('revive_charges') - 1);
    expect([shot.phase, tell.phase, pool.phase]).toEqual(['spent', 'spent', 'live']);
    // With an enemies module that holds no push (the call is optional), he rises and no body is moved.
    expect(near.pos).toEqual({ x: reach / 2, y: 0 });
    expect(far.pos).toEqual({ x: reach + reach, y: 0 });
    expect(lord.pos).toEqual({ x: 0, y: reach / 2 });
    const safe = f.state.clock.tick + 1 + ticksOf(settingNumber('revive_safety_s'));
    expect(r.safetyUntil).toBe(safe);
    expect(f.ctx.takeEvents().map((e) => e.type)).toContain('revived');
    // The loop's call when the gate closes keeps the revive's safety and gives no shorter one.
    rider.rewardsClosed(f.state, f.ctx);
    expect(r.safetyUntil).toBe(safe);
    // The pool that stayed cannot hurt him inside it.
    const hp = r.hp;
    for (let t = f.state.clock.tick; t < safe; t++) {
      f.state.clock.tick = t;
      rider.takeHits(f.state, f.ctx);
    }
    expect(r.hp).toBe(hp);
    f.state.clock.tick = safe;
    rider.takeHits(f.state, f.ctx);
    expect(r.hp).toBeLessThan(hp);
  });

  it('with the charges spent the next death is the death moment', () => {
    const { f, routes } = fallen();
    for (let i = 0; i < settingNumber('revive_charges'); i++) {
      if (i > 0) {
        f.state.clock.tick = f.state.rider.safetyUntil;
        lethal(f);
        rider.death(f.state, f.ctx);
      }
      rider.overlayInput(f.state, f.ctx, answer(f, true, (f.state.run.overlay as { inputFrom: number }).inputFrom));
    }
    expect(f.state.rider.reviveLeft).toBe(0);
    f.state.clock.tick = f.state.rider.safetyUntil;
    lethal(f);
    expect(f.state.rider.hp).toBe(0);
    rider.death(f.state, f.ctx);
    expect(f.state.run.overlay).toBeNull();
    expect(routes).toEqual(['death']);
  });
});
