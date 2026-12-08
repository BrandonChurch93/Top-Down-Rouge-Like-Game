// A TOPPLED STANDARD IS NO TARGET FROM THE TOPPLING HIT'S OWN TICK (game-plan/boss-cards/LA1-borderland-keep.md
// l.148 "a target with its own small bar", l.149 "when the standard has taken ... of the boss's health in
// damage, it topples"; the lead's row of Dec 7, 2026, 10:10 AM MT, (4): "targetable false on the tick of the
// toppling hit", on his sight of a ride: the planted standard at no health and still a target for one tick).
//
// The role reads a hit on the standard off the standard's health, in the frame's hand of the hit (the role's
// `hit`, src/sim/boss/warlord.ts, tend) and it topples on that tick. What says whether it is a target
// (`Enemy.targetable`) was written at the end of the role's own step alone, and the weapons fire after that
// step: so from the toppling hit to the role's next step the standard lay with an empty bar and was still
// named a target. This file holds that it is none from the hit on, by the frame's own door of a hit
// (boss.damage), with nothing written for the role.
//
// The Warlord of land 1 and the Keep's signature are ridden as the game has them (the frame's fixture, the
// registry's role). No number of the game is typed: a hit is the bar's own health or a part of it.
import { describe, expect, it, vi } from 'vitest';
import { boss } from '../../../src/sim/boss/index';
import { isPart } from '../../../src/sim/boss/role';
import { warlordOwn } from '../../../src/sim/boss/warlord';
import type { Enemy, EnemyHit } from '../../../src/sim/contract/index';
import { TEST_WEAPON, bossFixture, enter, tick, until } from './helpers';
import type { BossFixture } from './helpers';
import { fightOf } from './role-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT). Its ground: these tests ride a fixture and no pack, and a whole run on two cores has
// made such files many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

const own = (f: BossFixture) => warlordOwn(f.state.boss!);
const partsOf = (f: BossFixture): Enemy[] => f.state.enemies.filter((e) => !e.gone && isPart(f.state.boss!, e));

/** The Warlord of its first land in its fight, its standard planted, standing and a target. */
function planted(): { f: BossFixture; part: Enemy } {
  const where = fightOf('Warlord', false);
  const f = bossFixture({ level: where.level });
  enter(f, where.fight);
  until(f, () => partsOf(f).some((e) => e.targetable), 'the standard is planted and a target');
  const part = partsOf(f).find((e) => e.targetable)!;
  expect(part.id).toBe(own(f).standard);
  expect(own(f).toppled).toBe(false);
  return { f, part };
}

/** A weapon's hit on the standard, as the enemies module passes it on to the frame. */
function strike(f: BossFixture, on: Enemy, amount: number): { dealt: number; killed: boolean } {
  const h: EnemyHit = { enemyId: on.id, amount, weapon: TEST_WEAPON, crit: false };
  return boss.damage(f.state, f.ctx, on, h);
}

describe('a toppled standard is no target from the toppling hit\'s own tick (LA1 l.148, l.149)', () => {
  it('the hit that empties the bar topples it, and on that same tick, before any step of the role, it is no target', () => {
    const { f, part } = planted();
    const at = f.state.clock.tick;
    const bar = part.hp;
    expect(strike(f, part, bar).dealt).toBe(bar);
    // The hit's own tick: no step was taken.
    expect(f.state.clock.tick).toBe(at);
    expect(own(f).toppled).toBe(true);
    expect(part.hp).toBe(0);
    expect(part.gone).toBe(false);
    expect(part.targetable).toBe(false);
    // And a second hit of that tick takes nothing off it (the frame's own word of a body at no health).
    expect(strike(f, part, bar)).toEqual({ dealt: 0, killed: false });
    expect(part.targetable).toBe(false);
  });

  it('a hit that leaves health in the bar topples nothing and leaves it a target', () => {
    const { f, part } = planted();
    const bar = part.hp;
    const some = bar / 2;
    expect(strike(f, part, some).dealt).toBe(some);
    expect(own(f).toppled).toBe(false);
    expect(part.hp).toBe(bar - some);
    expect(part.targetable).toBe(true);
    tick(f);
    expect(part.targetable).toBe(true);
  });

  it('while it lies it is no target on any tick, and the tick it stands again it is one, with a full bar', () => {
    const { f, part } = planted();
    strike(f, part, part.hp);
    expect(own(f).toppled).toBe(true);
    let lay = 0;
    until(f, () => {
      if (!own(f).toppled) return true;
      lay += 1;
      expect(part.gone, `lying, ${lay} ticks on`).toBe(false);
      expect(part.targetable, `lying, ${lay} ticks on`).toBe(false);
      return false;
    }, 'the standard lies no more');
    expect(lay).toBeGreaterThan(0);
    until(f, () => own(f).planted && !own(f).toppled && partsOf(f).some((e) => e.id === own(f).standard && e.targetable), 'the standard stands again, a target');
    const again = partsOf(f).find((e) => e.id === own(f).standard)!;
    expect(again.hp).toBe(again.maxHp);
    expect(again.targetable).toBe(true);
  });
});
