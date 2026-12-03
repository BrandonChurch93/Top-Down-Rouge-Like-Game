// The float edge of boss_kill_proc_every_share (D14; ENEMIES-bosses.md l.175; BALANCE-weapons.md l.112), for
// the two weapons of the helper's five whose kill effect goes off on a boss by steps of its health: the
// Censer (the Thurible's heal) and the Blight Curse (Pestilence). A boss whose health stands exactly at a
// whole step has that step counted, whatever the division of floats beside it says. The count is the frame's
// one count (bossSteps, killEffects); a boss's death is read from state.departed (the contract's revision 1).
// No number of the game is typed here: the healths of the edge are found by the test itself.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { noteDeparture, stubRider } from '../../../src/sim/contract/index';
import type { EnemiesModule, Enemy, RiderModule } from '../../../src/sim/contract/index';
import { checkRows, liftMarks, run, still, testEnemies, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

const share = settingNumber('boss_kill_proc_every_share');
/** The whole count of steps in a full health. */
const parts = Math.round(1 / share);
/** The count a division of floats gives: health lost over (the share times the full health). */
const byFloats = (maxHp: number, hp: number) => Math.floor((maxHp - hp) / (share * maxHp));

interface Edge { maxHp: number; step: number; hp: number }
/**
 * Every whole full health up to the square of the count of steps, and every step of it that stands at a whole
 * health, at which the division of floats is short of the step.
 */
function edges(): Edge[] {
  const out: Edge[] = [];
  for (let maxHp = 1; maxHp <= parts * parts; maxHp++) {
    for (let step = 1; step <= parts; step++) {
      if ((maxHp * step) % parts !== 0) continue;
      const hp = maxHp - (maxHp * step) / parts;
      if (byFloats(maxHp, hp) !== step) out.push({ maxHp, step, hp });
    }
  }
  return out;
}
const all = edges();
/** The first edge before the death, and the first at the death. */
const mid = all.find((e) => e.step < parts)!;
const death = all.find((e) => e.step === parts)!;

/** The enemies of a test in which every hit leaves the boss at exactly `left(boss)` health. */
function exact(left: (e: Enemy) => number): EnemiesModule {
  const base = testEnemies([]);
  return {
    ...base,
    damage(state, ctx, hit) {
      const e = state.enemies.find((b) => b.id === hit.enemyId);
      if (!e || e.gone || e.form !== 'boss') return base.damage(state, ctx, hit);
      const dealt = e.hp - left(e);
      e.hp = left(e);
      if (e.hp <= 0) e.gone = true;
      return { dealt, killed: e.gone };
    },
  };
}

/** A boss of a full health and a health now, at an offset from the knight. */
function boss(fx: WeaponFixture, dx: number, maxHp: number, hp: number): Enemy {
  const e = still(fx, dx, 0, 'boss');
  e.maxHp = maxHp;
  e.hp = hp;
  return e;
}

describe('the share and the edge', () => {
  it('boss_kill_proc_every_share is one whole part of a health: one over it is a whole number', () => {
    expect(Number.isInteger(1 / share)).toBe(true);
    expect(share * parts).toBe(1);
  });

  it('there are whole healths at which health lost over (share times full health) is one step short, before the death and at it', () => {
    expect(all.length).toBeGreaterThan(0);
    expect(mid).toBeDefined();
    expect(death).toBeDefined();
    expect(byFloats(mid.maxHp, mid.hp)).toBe(mid.step - 1);
    expect(byFloats(death.maxHp, death.hp)).toBe(parts - 1);
    expect(death.hp).toBe(0);
  });
});

describe('the Censer at the edge (the Thurible of Judgement)', () => {
  const ID = 'censer';
  const r: CheckRow = checkRows(ID).at(-1)!;
  const radius = settingNumber('w_censer_radius_L_evolved');
  const one = Math.min(settingNumber('w_censer_heal_per_kill_evolved'), settingNumber('kill_heal_cap_per_s'));
  const healing: RiderModule = {
    ...stubRider,
    heal(state, _ctx, amount) {
      const healed = Math.max(0, Math.min(amount, state.rider.maxHp - state.rider.hp));
      state.rider.hp += healed;
      return healed;
    },
  };
  function wounded(left: (e: Enemy) => number): { fx: WeaponFixture; from: number } {
    const fx = weaponFixture(ID, r.rank, r.form, { modules: { rider: healing, enemies: exact(left) } });
    fx.state.rider.hp = fx.state.rider.maxHp / 2;
    return { fx, from: fx.state.rider.hp };
  }

  for (const e of [mid, death]) {
    it(`a boss of ${e.maxHp} health taken to exactly ${e.hp} (step ${e.step} of ${parts}) from half a step above: the kill effect goes off once`, () => {
      const { fx, from } = wounded(() => e.hp);
      const b = boss(fx, radius / 2, e.maxHp, e.hp + e.maxHp / parts / 2);
      run(fx, 1);
      expect(b.hp).toBe(e.hp);
      expect(fx.state.rider.hp).toBeCloseTo(from + one);
    });
  }

  it('a boss taken to half a step above the edge heals nothing: the step is not passed', () => {
    const above = mid.hp + mid.maxHp / parts / 2;
    const { fx, from } = wounded(() => above);
    boss(fx, radius / 2, mid.maxHp, mid.hp + mid.maxHp / parts);
    run(fx, 1);
    expect(fx.state.rider.hp).toBe(from);
  });

  it('every edge found: the count the Censer heals by is the step, at each', () => {
    // The heal's cap hides a count above one, so each edge is taken alone, from half a step above it.
    for (const e of all) {
      const { fx, from } = wounded(() => e.hp);
      boss(fx, radius / 2, e.maxHp, e.hp + e.maxHp / parts / 2);
      run(fx, 1);
      expect(fx.state.rider.hp - from, `full health ${e.maxHp}, step ${e.step}`).toBeCloseTo(one);
    }
  });
});

describe('the Blight Curse at the edge (Pestilence)', () => {
  const ID = 'blight_curse';
  const r: CheckRow = checkRows(ID).at(-1)!;
  const reach = settingNumber('aim_reach_nearest_L');
  const pests = (fx: WeaponFixture) => (fx.slot.own['threads'] as { pest: boolean }[]).filter((t) => t.pest).length;
  const cursed = (fx: WeaponFixture, e: Enemy) => ((fx.slot.own['marks'] ?? []) as { id: number }[]).some((m) => m.id === e.id);

  /** A cursed boss standing half a step above the edge, its bursts so far run out or taken off. */
  function atEdge(e: Edge): { fx: WeaponFixture; b: Enemy } {
    const above = e.hp + e.maxHp / parts / 2;
    const fx = weaponFixture(ID, r.rank, r.form, { modules: { enemies: exact(() => above) } });
    const b = boss(fx, reach / 4, e.maxHp, e.maxHp);
    // The cast strikes it: it is cursed, and stands half a step above the edge.
    const period = fx.ctx.ticks(settingNumber('w_curse_cooldown_s_evolved'));
    for (let i = 0; i < period && !cursed(fx, b); i++) run(fx, 1, liftMarks);
    expect(cursed(fx, b)).toBe(true);
    run(fx, 1, liftMarks);
    expect(b.hp).toBe(above);
    fx.slot.own['threads'] = [];
    return { fx, b };
  }

  it(`a cursed boss of ${mid.maxHp} health that comes to exactly ${mid.hp} (step ${mid.step} of ${parts}) bursts once at the next look`, () => {
    const { fx, b } = atEdge(mid);
    b.hp = mid.hp;
    run(fx, 1, liftMarks);
    expect(pests(fx)).toBe(1);
  });

  /** The boss's death on the tick just ridden, noted in state.departed as the boss notes it (the contract's revision 1). */
  function dies(fx: WeaponFixture, b: Enemy): void {
    b.hp = 0;
    b.gone = true;
    noteDeparture(fx.state, b, true, null).tick = fx.state.clock.tick - 1;
  }

  it(`a cursed boss of ${death.maxHp} health that dies from half a step above bursts once: its death is the last step, and it is counted`, () => {
    const { fx, b } = atEdge(death);
    dies(fx, b);
    run(fx, 1, liftMarks);
    expect(pests(fx)).toBe(1);
  });

  it('a cursed boss that stays half a step above the edge bursts into nothing', () => {
    const { fx } = atEdge(mid);
    run(fx, 1, liftMarks);
    expect(pests(fx)).toBe(0);
  });

  it('every edge found: a cursed boss that comes to it from half a step above bursts once', () => {
    for (const e of all) {
      const { fx, b } = atEdge(e);
      if (e.hp <= 0) dies(fx, b);
      else b.hp = e.hp;
      run(fx, 1, liftMarks);
      expect(pests(fx), `full health ${e.maxHp}, step ${e.step}`).toBe(1);
    }
  });
});
