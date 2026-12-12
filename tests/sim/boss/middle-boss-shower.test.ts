// ROW O2979, the boss's part: A MIDDLE BOSS PAYS AS A SHOWER OF GEMS THAT FLY, NOT AT ONCE.
//
// THE PLAN:
//  - game-plan/BALANCE.md l.365: "So the fight pays once, when the ring breaks into gems"; l.369, a middle
//    boss: "1.5 x the experience the rider needs for his next level, paid as one shower of gems that all fly to
//    him"; l.370, the last boss of a level: "The level ends; the payment shows as the shower and the final
//    rider level on the results screen"; l.373: "the payment is fixed when the boss dies".
//  - game-plan/ENEMIES-bosses.md l.86: "When the boss dies the wall breaks apart into experience gems that
//    scatter inward and are pulled to the knight (the fight's one experience payment, LR1 ...)".
//  - game-plan/GAME-PLAN-exact-rules.md l.21 (B1): "Apply XP when collected."
//  - src/sim/contract/modules.ts, GroundThing: a gem's word `flies` (the contract builder's 457e72c5).
// The lead's ruling of Dec 10, 2026, 11:56 PM MT: the row is the bosses' builder's, a mover. The failing test
// of the real loop is floor reader 8's (tests/sim/boss/middle-boss-payment-flies.test.ts); this file holds
// the frame's own lines on the boss's fixture.
//
// TWO PICKS of the bosses' builder are held here, each with its undo at `die` (src/sim/boss/index.ts):
//  (1) HOW MANY GEMS AND WHERE (the plan gives the wall and no count): as the manager's addendum 012, rule 10,
//      lays the gems of a Runner's ring: `runner.escape_gem_count` gems on the circle where the fight's own
//      ring wall stood, evenly spaced, the first at the top, each the same share.
//  (2) THE LAST BOSS IS PAID AT ONCE, as before (l.370: its payment "shows as the shower"; exact-rules F4: no
//      hand is queued from Clear on, and the run settles before a gem could land).
// No number of the game is typed: every count and size is a setting read by its name or a thing of the state.
import { describe, expect, it, vi } from 'vitest';
import type { GroundThing, Vec } from '../../../src/sim/contract/index';
import { boss } from '../../../src/sim/boss/index';
import { NEAR, TEST_WEAPON, bossFixture, enter, events, hit } from './helpers';
import type { BossFixture } from './helpers';
import { fightOf } from './role-helpers';

/** This file's own limit for a test, in milliseconds: each plays the boss's fixture to a fight, not the real loop. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

type Gem = Extract<GroundThing, { kind: 'gem' }>;
/** A whole turn, in radians. */
const TURN = Math.PI * 2;
const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const gemsOf = (f: BossFixture): Gem[] => f.calls.placed.filter((t): t is Gem => t.kind === 'gem');

/** A fight killed by one hit on the tick its body stands in the ring: the ring as it stood, and what was laid. */
function killed(f: BossFixture, fight: number): { ring: { x: number; y: number; r: number }; gems: Gem[] } {
  const b = enter(f, fight);
  const ring = { ...f.state.boss!.ring! };
  expect(gemsOf(f)).toEqual([]);
  expect(f.calls.xp).toEqual([]);
  expect(hit(f, b.maxHp).killed).toBe(true);
  return { ring, gems: gemsOf(f) };
}

/** What a middle boss's death lays: the count, the even share, the whole worth, the word, the circle. */
function isTheShower(f: BossFixture, ring: { x: number; y: number; r: number }, gems: Gem[]): void {
  const count = f.data.number('runner.escape_gem_count');
  const worth = f.data.number('boss_payout_levels') * f.xpNeed;
  // Nothing is credited on the tick of the kill: the payment is on the ground, fixed, and flies.
  expect(f.calls.xp).toEqual([]);
  expect(gems.length).toBe(count);
  for (const g of gems) {
    expect(g.xp).toBe(worth / count);
    expect(g.flies).toBe(true);
  }
  expect(gems.reduce((sum, g) => sum + g.xp, 0)).toBeCloseTo(worth);
  // On the circle where the ring's wall stood, the first at the top (y grows down), evenly, as a clock's hand goes.
  gems.forEach((g, k) => {
    const a = (k / count) * TURN;
    expect(dist(g.pos, { x: ring.x + Math.sin(a) * ring.r, y: ring.y - Math.cos(a) * ring.r })).toBeLessThan(NEAR);
  });
  expect(gems[0]!.pos.x).toBe(ring.x);
  expect(events(f, 'bossKilled')).toHaveLength(1);
}

describe('the payment of a middle boss is a shower of gems that fly (BALANCE.md l.369; ENEMIES-bosses.md l.86)', () => {
  it('a giant: on the tick of the kill nothing is credited; the gems lie on the circle of its ring, each an even share of boss_payout_levels, each with the word flies', () => {
    const f = bossFixture();
    expect(f.data.level(f.state.meta.start.level).fights[0]!.last).toBe(false);
    const { ring, gems } = killed(f, 0);
    isTheShower(f, ring, gems);
  });

  for (const strong of [false, true]) {
    it(`a caught Runner${strong ? ', stronger form' : ''}: the same shower, on the circle of its own ring`, () => {
      const where = fightOf('Runner', strong);
      const f = bossFixture({ level: where.level });
      expect(f.data.level(where.level).fights[where.fight]!.last).toBe(false);
      const { ring, gems } = killed(f, where.fight);
      expect(ring.r).toBe(f.data.number('boss_arena_radius_runner_L'));
      isTheShower(f, ring, gems);
    });
  }

  it('the two rings are not of one size, so the circle is the fight\'s own and no one setting', () => {
    const giant = bossFixture();
    enter(giant, 0);
    expect(giant.state.boss!.ring!.r).not.toBe(giant.data.number('boss_arena_radius_runner_L'));
  });

  it('a second blow on the dead body lays no second shower', () => {
    const f = bossFixture();
    const b = enter(f, 0);
    expect(hit(f, b.maxHp).killed).toBe(true);
    const laid = f.calls.placed.length;
    expect(laid).toBeGreaterThan(0);
    expect(boss.damage(f.state, f.ctx, b, { enemyId: b.id, amount: b.maxHp, weapon: TEST_WEAPON, crit: false })).toEqual({ dealt: 0, killed: false });
    expect(f.calls.placed.length).toBe(laid);
    expect(f.calls.xp).toEqual([]);
  });
});

describe('PICK (2): the last boss of a level is paid at once (BALANCE.md l.370; exact-rules F4)', () => {
  it('its payment is credited on the tick of the kill by the fight itself, and no gem is laid', () => {
    const f = bossFixture();
    const fights = f.data.level(f.state.meta.start.level).fights;
    const at = fights.findIndex((x) => x.last);
    expect(at).toBeGreaterThan(0);
    // The fights before it are over, as the level would have them.
    for (let k = 0; k < at; k++) f.state.fightsDone.push(k);
    const { gems } = killed(f, at);
    expect(gems).toEqual([]);
    expect(f.calls.xp).toEqual([{ amount: f.data.number('last_boss_payout_levels') * f.xpNeed, source: 'boss' }]);
  });
});
