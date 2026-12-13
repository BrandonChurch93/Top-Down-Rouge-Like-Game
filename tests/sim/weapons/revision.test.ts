// S3, the weapons' part of the contract's revision 1 (src/sim/contract/README.md, its last table):
// weapons.freeze (the Stillwater Phial's Freeze, BALANCE-build.md l.125), field.hitProp where a hit's shape
// reaches a breakable prop, and the one count of a boss's kill effects (line 13; ENEMIES-bosses.md l.175).
// weapons.block is tested with the Iron Bulwark and the Unbroken Charge, the Curse on state.departed with
// the Blight Curse. Every expected number is a setting or is computed from settings.
import { describe, expect, it } from 'vitest';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { stepSeconds, stubField } from '../../../src/sim/contract/index';
import type { DataId, Enemy, FieldModule } from '../../../src/sim/contract/index';
import { ALWAYS_OPEN } from '../../../src/sim/cards/pool';
import { bossSteps, killEffects, stepped } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { forward, run, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

const freezeS = settingNumber('phial_freeze_s');
const hardSlow = settingNumber('phial_hard_body_slow');
const hardSlowS = settingNumber('phial_hard_body_slow_s');
const phial = (fx: WeaponFixture, e: Enemy) => weapons.freeze?.(fx.state, fx.ctx, e.id, freezeS, hardSlow, hardSlowS, 'phial');
/** A weapon that reaches nothing in these tests: the bodies stand behind the knight's reach or are never aimed at. */
const quiet = () => weaponFixture('frost_horn', 1);
const behind = (fx: WeaponFixture, form: Enemy['form'] = 'regular') => still(fx, -forward(fx).x * Math.min(fx.state.view.w, fx.state.view.h) / 2, 0, form);

describe('weapons.freeze: the Stillwater Phial (the contract\'s revision 1)', () => {
  it('a regular stops for phial_freeze_s, and the ordinary immunity starts at the thaw', () => {
    const fx = quiet();
    const e = behind(fx);
    const now = fx.state.clock.tick;
    phial(fx, e);
    expect(e.stunUntil).toBe(now + fx.ctx.ticks(freezeS));
    expect(e.status['freezeImmuneUntil']).toBe(now + fx.ctx.ticks(freezeS) + fx.ctx.ticks(settingNumber('status_freeze_immunity_s')));
  });

  it('goes through the ordinary Freeze immunity: a body immune after a thaw is frozen again', () => {
    const fx = quiet();
    const e = behind(fx);
    phial(fx, e);
    run(fx, fx.ctx.ticks(freezeS) + 1);
    const now = fx.state.clock.tick;
    expect(e.status['freezeImmuneUntil'] as number).toBeGreaterThan(now);
    expect(e.stunUntil).toBeLessThan(now);
    phial(fx, e);
    expect(e.stunUntil).toBe(now + fx.ctx.ticks(freezeS));
  });

  it('an elite takes the Freeze for boss_freeze_resistance of its length', () => {
    const fx = quiet();
    const e = behind(fx, 'elite');
    phial(fx, e);
    expect(e.stunUntil).toBe(fx.state.clock.tick + fx.ctx.ticks(freezeS * settingNumber('boss_freeze_resistance')));
  });

  for (const form of ['giant', 'boss'] as const) {
    it(`a ${form} never hard-freezes from it: it loses phial_hard_body_slow of its speed for phial_hard_body_slow_s`, () => {
      const fx = quiet();
      const e = behind(fx, form);
      const stun = e.stunUntil;
      phial(fx, e);
      expect(e.stunUntil).toBe(stun);
      run(fx, 1);
      expect(e.slowMult).toBe(1 - hardSlow);
      run(fx, fx.ctx.ticks(hardSlowS));
      expect(e.slowMult).toBe(1);
    });
  }

  it('a body that is not there takes nothing, and no other body is touched', () => {
    const fx = quiet();
    const e = behind(fx);
    weapons.freeze?.(fx.state, fx.ctx, e.id + 1, freezeS, hardSlow, hardSlowS, 'phial');
    expect(e.stunUntil).toBeLessThanOrEqual(fx.state.clock.tick);
  });
});

interface Broken { id: number; by: DataId; tick: number }

/** The field, with its hitProp noted: the prop stays (the stub's field breaks nothing). */
function fieldOf(broken: Broken[]): FieldModule {
  return {
    ...stubField,
    hitProp(state, _ctx, id, by) {
      broken.push({ id, by, tick: state.clock.tick });
      return true;
    },
  };
}

/** A prop of no size at a body's place: a shape that reaches the body reaches the prop. */
function propAt(fx: WeaponFixture, e: Enemy): number {
  const id = fx.state.nextId.prop++;
  fx.state.field.props.push({ id, pos: { ...e.pos }, kind: 'standard', hp: 1, radius: e.hurtRadius });
  return id;
}

describe('field.hitProp: a hit\'s shape that reaches a breakable prop (the contract\'s revision 1)', () => {
  // The Blight Curse aims at bodies and has no shape of its own: it reaches no prop.
  const shaped = [...ALWAYS_OPEN].filter((id) => id !== 'blight_curse');
  const places = 8;

  for (const id of shaped) {
    it(`${id}: every foe it hits has the prop at its place given to the field by then, under the weapon's id`, () => {
      const broken: Broken[] = [];
      const fx = weaponFixture(id, 1, 'base', { modules: { field: fieldOf(broken) } });
      const short = Math.min(fx.state.view.w, fx.state.view.h) / 2;
      // Foes in a line ahead of the knight, out to the view's short side, each with a prop at its place.
      const twin = new Map<number, number>();
      for (let i = 1; i < places; i++) {
        const e = still(fx, (forward(fx).x * short * i) / places, 0);
        twin.set(e.id, propAt(fx, e));
      }
      // The Flail's ball rides a circle of its chain's length: one more foe stands on it.
      if (id === 'spiked_flail') {
        const e = still(fx, forward(fx).x * settingNumbers('w_flail_chain_L')[0]!, 0);
        twin.set(e.id, propAt(fx, e));
      }
      // Ridden until the first hit lands, then a second more.
      const most = fx.ctx.ticks(fx.data.level(fx.state.meta.start.level).lengthS);
      for (let t = 0; t < most && fx.hits.length === 0; t++) run(fx, 1);
      run(fx, Math.round(1 / stepSeconds()));
      expect(fx.hits.length).toBeGreaterThan(0);
      for (const h of fx.hits) {
        const first = broken.find((b) => b.id === twin.get(h.enemyId));
        expect(first, `the prop at foe ${h.enemyId}`).toBeDefined();
        expect(first!.tick).toBeLessThanOrEqual(h.tick);
        expect(first!.by).toBe(id);
      }
    });
  }

  it('a prop outside the shape is not given: the Frost Horn\'s cone reaches the prop ahead, never the one behind', () => {
    const broken: Broken[] = [];
    const fx = weaponFixture('frost_horn', 1, 'base', { modules: { field: fieldOf(broken) } });
    const near = fx.state.build.derived.pickupRadius;
    // The premise: a body that far ahead stands inside the cone's length (frost_horn.ts l.27, the row's first rank).
    expect(near).toBeLessThan(settingNumbers('w_horn_length_L')[0]!);
    const ahead = propAt(fx, still(fx, forward(fx).x * near, 0));
    const back = propAt(fx, still(fx, -forward(fx).x * near, 0));
    // Ridden until the first hit lands, and no longer than the level (the bound of the loop above).
    const most = fx.ctx.ticks(fx.data.level(fx.state.meta.start.level).lengthS);
    for (let t = 0; t < most && fx.hits.length === 0; t++) run(fx, 1);
    expect(fx.hits.length).toBeGreaterThan(0);
    expect(broken.some((b) => b.id === ahead)).toBe(true);
    expect(broken.some((b) => b.id === back)).toBe(false);
  });

  it('with no prop on the field nothing is asked of the field', () => {
    const broken: Broken[] = [];
    const fx = weaponFixture('censer', 1, 'base', { modules: { field: fieldOf(broken) } });
    still(fx, 0, 0);
    // Ridden until the first hit lands, and no longer than the level (the bound of the loops above).
    const most = fx.ctx.ticks(fx.data.level(fx.state.meta.start.level).lengthS);
    for (let t = 0; t < most && fx.hits.length === 0; t++) run(fx, 1);
    expect(fx.hits.length).toBeGreaterThan(0);
    expect(broken).toEqual([]);
  });
});

describe('the one count of a boss\'s kill effects (D14, boss_kill_proc_every_share), a giant as a boss (ENEMIES-bosses.md l.601, l.175)', () => {
  const share = settingNumber('boss_kill_proc_every_share');
  const all = Math.floor(1 / share);

  for (const form of ['boss', 'giant'] as const) {
    it(`a ${form} of the boss module's is counted by steps`, () => {
      const fx = quiet();
      const body = behind(fx, form);
      expect(body.owner).toBe('boss');
      expect(stepped(body)).toBe(true);
    });

    it(`a ${form} at full health has lost no step, a dead one all of them, and a step is counted only when whole`, () => {
      const fx = quiet();
      const body = behind(fx, form);
      expect(bossSteps(body)).toBe(0);
      expect(bossSteps(body, 0)).toBe(all);
      expect(bossSteps(body, body.maxHp * (1 - share / 2))).toBe(0);
      expect(bossSteps(body, body.maxHp * (1 - share - share / 2))).toBe(1);
    });

    it(`a loss of health sets off one kill effect for each step it went past; the ${form}'s death is the last step, not one more`, () => {
      const fx = quiet();
      const body = behind(fx, form);
      const full = body.maxHp;
      body.hp = full * (1 - share * 2 - share / 2);
      expect(killEffects(body, full, false)).toBe(2);
      const before = body.hp;
      body.hp = 0;
      expect(killEffects(body, before, true)).toBe(all - 2);
    });

    it(`a body of form ${form} that the boss module does not own is counted as any other body: once, at its death`, () => {
      const fx = quiet();
      const body = behind(fx, form);
      body.owner = 'enemies';
      expect(stepped(body)).toBe(false);
      const full = body.maxHp;
      body.hp = full * share;
      expect(killEffects(body, full, false)).toBe(0);
      body.hp = 0;
      expect(killEffects(body, full * share, true)).toBe(1);
    });
  }

  it('any other body sets off one kill effect when it is killed and none before', () => {
    const fx = quiet();
    for (const form of ['regular', 'elite', 'namedElite', 'helper'] as const) {
      const e = behind(fx, form);
      expect(stepped(e)).toBe(false);
      const full = e.maxHp;
      e.hp = full * share;
      expect(killEffects(e, full, false)).toBe(0);
      e.hp = 0;
      expect(killEffects(e, full * share, true)).toBe(1);
    }
  });
});
