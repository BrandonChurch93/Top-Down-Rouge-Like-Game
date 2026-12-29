import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { marksmanOwn } from '../../../src/sim/boss/marksman';
import { bossFixture, enter, rideRound, tick } from '../../sim/boss/helpers';

it('fires down the first locked line when the rider crosses during the close exit from Reload', () => {
  const f = bossFixture({ level: 'LA1.8', field: true });
  const body = enter(f, 2), model = new SceneModel();
  const fight = f.state.boss!;
  const role = marksmanOwn(fight);
  let closing = false;
  for (let i = 0; i < f.ctx.ticks(30); i++) {
    if (role.phase === 'opening') {
      expect(fight.open).toBe(true);
      closing = true;
    }
    // Approach during Reload. Cross to the other side after the first
    // warning: the new sight must not redirect the bolt already nocked.
    const crossed = closing && role.attack === 'burst';
    rideRound(f, closing ? 2 : 4, crossed ? Math.PI * .75 : Math.PI * .25);
    tick(f);
    model.tick(f.state, []);
    if (!closing || role.attack !== 'burst') continue;
    const now = f.state.clock.tick;
    const first = role.shots.find(s => s.nth === 0);
    if (!first || first.liveAt !== now) continue;
    expect(fight.open).toBe(false);
    expect(role.shots.some(s => s.nth === 1 && s.x1 < s.x0)).toBe(true);
    const bolt = f.state.hazards.find(h => h.id === first.id);
    expect(bolt?.phase).toBe('live');
    const bow = model.list(f.state, 0).find(it => it.kind === 'enemy' && it.id === body.id)!;
    expect(bow.angle).toBeCloseTo(Math.atan2(first.y1 - first.y0, first.x1 - first.x0));
    expect(bow.facing).toBe(1);
    return;
  }
  throw new Error('no close burst after Reload');
});
