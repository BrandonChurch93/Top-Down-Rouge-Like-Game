// S3 of work/PHASE-1-MAP.md, 3.8: the aim ties, "the nearer foe first, then the older" (GAME-PLAN-systems.md
// l.99). The shared order of the frame, which every aimed weapon reads.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { byNearThenOld, nearest, nearestFirst } from '../../../src/sim/weapons/frame';
import { still, weaponFixture } from './helper';

describe('the aim ties', () => {
  // A length of the data, so that none is typed.
  const reach = settingNumber('aim_view_margin_L');

  it('the nearer foe comes first, whatever its age', () => {
    const fx = weaponFixture('greatsword', 1);
    const far = still(fx, reach, 0);
    fx.state.clock.tick += 1;
    const near = still(fx, reach / 2, 0);
    expect(nearestFirst(fx.state.enemies, fx.state.rider.pos, reach).map((e) => e.id)).toEqual([near.id, far.id]);
    expect(nearest(fx.state.enemies, fx.state.rider.pos, reach)!.id).toBe(near.id);
  });

  it('of two foes as near, the older comes first, whatever its place in the list', () => {
    const fx = weaponFixture('greatsword', 1);
    const older = still(fx, reach, 0);
    fx.state.clock.tick += 1;
    const younger = still(fx, -reach, 0);
    expect(older.spawnTick).toBeLessThan(younger.spawnTick);
    fx.state.enemies.reverse();
    expect(nearestFirst(fx.state.enemies, fx.state.rider.pos, reach).map((e) => e.id)).toEqual([older.id, younger.id]);
    expect([younger, older].sort(byNearThenOld(fx.state.rider.pos))[0]!.id).toBe(older.id);
  });

  it('of two foes as near and as old, the lower id comes first', () => {
    const fx = weaponFixture('greatsword', 1);
    const a = still(fx, 0, reach);
    const b = still(fx, 0, -reach);
    expect([b, a].sort(byNearThenOld(fx.state.rider.pos)).map((e) => e.id)).toEqual([a.id, b.id]);
  });

  it('a foe out of reach, gone or not targetable is not aimed at', () => {
    const fx = weaponFixture('greatsword', 1);
    const out = still(fx, reach + reach, 0);
    const gone = still(fx, reach / 2, 0);
    gone.gone = true;
    expect(nearest(fx.state.enemies.filter((e) => !e.gone && e.targetable), fx.state.rider.pos, reach)).toBeUndefined();
    expect(out.gone).toBe(false);
  });
});
