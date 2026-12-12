// THE SWEEP OF CHANGES OVER THE GIANT OF LEVEL 1, SWEEP 13 (the keeper's row O3041; the lead's br192 of
// Dec 11, 2026): one line of src/sim/boss/index.ts that a change stood on through the lists, held here by a
// scene that turns red with that change (MEASURED, see the record). Tests alone; no line of src. No fight of
// the Keep has a part that shares its bar: the line is run by the Bombardier of Crossfire's land alone
// (shared-part.test.ts, (d)), with its one Hammer Warden, so the scene of three bodies is this test's own.
//
// THE BODIES OF THE ONE BAR, AS THEIR NUMBER GROWS (the contract's B10, src/sim/contract/types.ts,
// BossFight.enemyIds: "every body that shares the fight's one bar, in id order, `enemyId` among them";
// src/sim/boss/index.ts, shareBar). The sweep's change turned about the test of the list's length (`told.
// length !== ids.length` to `===`): a list that grew at its end, the bodies told before unchanged, was not
// written anew, and the fight went on naming fewer bodies than share its bar. It stood because every scene
// of the lists has one sharing part: the list is written once and then taken off.
// The scenes here lay a second sharing part while the first is told (it is named by the tick's end, by a
// tick and by a hit), take one of the three away (two are named), and the last (the key is gone).
//
// No number of the game is typed: the parts' places and sizes are the boss's own body's.
import { describe, expect, it, vi } from 'vitest';
import { boss } from '../../../src/sim/boss/index';
import { addPart, isPart } from '../../../src/sim/boss/role';
import type { Enemy, EnemyHit } from '../../../src/sim/contract/index';
import { TEST_WEAPON, bossFixture, enter, own, tick } from './helpers';
import type { BossFixture } from './helpers';
import { fightOf } from './role-helpers';

/** The limit of a test of this file, in ms: the boss's fixture for a few ticks, not the real loop; no number of the game. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The word of a part that shares its boss's bar (role.ts lays a part; the word is the role's to set). */
const SHARED = 'shared';

/** The body whose card names a pair, in its ring, with no part yet. */
function alone(): { f: BossFixture; first: Enemy } {
  const where = fightOf('Bombardier', false);
  const f = bossFixture({ level: where.level });
  const first = enter(f, where.fight);
  expect(own(f).kind).toBe('role');
  return { f, first };
}

/** A part of the test's own beside the boss, `n` bodies along x, that shares its bar. */
function sharer(f: BossFixture, first: Enemy, n: number): Enemy {
  const part = addPart(f.state, f.ctx, first, `twin ${n}`, { x: first.pos.x + first.radius * (n + n), y: first.pos.y }, first.radius, first.maxHp);
  part.ai[SHARED] = true;
  part.targetable = true;
  expect(isPart(f.state.boss!, part)).toBe(true);
  return part;
}

const inOrder = (...bodies: Enemy[]): number[] => bodies.map((b) => b.id).sort((p, q) => p - q);

describe('the fight names every body of its one bar as their number grows and falls (contract B10; sweep 13 of O3041)', () => {
  it('a second sharing part laid while the first is told is named by the tick\'s end, each id once and in id order; one taken away, two are named; the last, and the key is gone', () => {
    const { f, first } = alone();
    const fight = f.state.boss!;
    const second = sharer(f, first, 1);
    tick(f);
    expect(fight.enemyIds).toEqual(inOrder(first, second));
    // The list grows at its end: the third body's id is over both.
    const third = sharer(f, first, 2);
    expect(third.id).toBeGreaterThan(Math.max(first.id, second.id));
    tick(f);
    expect(fight.enemyIds).toEqual(inOrder(first, second, third));
    expect(fight.enemyIds).toContain(fight.enemyId);
    // The three carry the one bar.
    expect([second.hp, third.hp]).toEqual([first.hp, first.hp]);
    // One of the three no longer shares: the list falls, at its middle and at its end in turn.
    delete second.ai[SHARED];
    tick(f);
    expect(fight.enemyIds).toEqual(inOrder(first, third));
    second.ai[SHARED] = true;
    tick(f);
    expect(fight.enemyIds).toEqual(inOrder(first, second, third));
    delete third.ai[SHARED];
    tick(f);
    expect(fight.enemyIds).toEqual(inOrder(first, second));
    delete second.ai[SHARED];
    tick(f);
    expect('enemyIds' in fight).toBe(false);
  });

  it('a hit tells the grown list too, on a fight no tick has told it to', () => {
    const { f, first } = alone();
    const fight = f.state.boss!;
    const second = sharer(f, first, 1);
    tick(f);
    expect(fight.enemyIds).toEqual(inOrder(first, second));
    const third = sharer(f, first, 2);
    const h: EnemyHit = { enemyId: third.id, amount: first.maxHp / [first, second, third, first].length, weapon: TEST_WEAPON, crit: false };
    expect(boss.damage(f.state, f.ctx, third, h).killed).toBe(false);
    expect(fight.enemyIds).toEqual(inOrder(first, second, third));
    expect([second.hp, third.hp]).toEqual([first.hp, first.hp]);
  });
});
