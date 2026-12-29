import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { runner, runnerOwn } from '../../src/sim/boss/runner';
import { brambleCutoff, cutoffOwn } from '../../src/sim/boss/runner-la2';
import { ANY, register, unregister } from '../../src/world/index';
import { CUTOFF_ARROW_LOOK, cutoffArrow } from '../../src/world/effects/cutoff';
import { NEUTRAL } from '../../src/world/marks/numbers';
import { at, rideTo, roleFixture, tick, until } from '../sim/boss/role-helpers';
import { recorder } from './marks/raster';

it('paints the Hart’s escape arrow between the real end briar and the clear disk centre', () => {
  const f = roleFixture(frame => runner(frame, [brambleCutoff()]), 'Runner', false, 2);
  const { state, body, fight, kit } = f;
  const own = runnerOwn(fight), ring = fight.ring!;
  f.answer = () => true;
  until(f, () => {
    const rear = at(body.pos, own.head, -kit.caltrop.withinL / 2);
    const side = kit.caltrop.radiusL * 2 + f.data.number('rider_body_radius_L');
    const turns = [1, -1].map(s => at(rear, own.head + s * Math.PI / 2, side));
    const dist = (p: typeof rear) => Math.hypot(p.x - ring.x, p.y - ring.y);
    rideTo(f, turns.sort((a, b) => dist(a) - dist(b))[0]!);
    return own.solids.length > 0;
  }, 'linked R1');
  const link = cutoffOwn(fight);
  expect(link.gap).toBeTruthy();
  const scene = new SceneModel();
  register('burst', CUTOFF_ARROW_LOOK, ANY, cutoffArrow());
  try {
    let seen = f.ctx.events.length, snap = false;
    while (state.clock.tick < link.until) {
      tick(f);
      const events = f.ctx.events.slice(seen);
      seen = f.ctx.events.length;
      if (events.some(e => e.type === 'bossBeat' && e.moment === 'B643')) snap = true;
      scene.tick(state, events);
      const arrow = scene.list(state, 0).find(q => q.look === CUTOFF_ARROW_LOOK);
      const now = state.clock.tick;
      if (!snap || now >= link.until) {
        expect(arrow).toBeUndefined();
        continue;
      }
      const { sink, parts } = recorder(1 / 24, now);
      layItem(arrow!, sink, undefined, false, state);
      const dx = link.gap!.x - link.end!.x, dy = link.gap!.y - link.end!.y;
      const distance = Math.hypot(dx, dy);
      expect(parts.some(p => p.shape === 'tri' && p.colour === NEUTRAL.inner && p.alpha > 0)).toBe(true);
      for (const p of parts) {
        const along = ((p.x - link.end!.x) * dx + (p.y - link.end!.y) * dy) / distance;
        expect(Math.cos(p.rot - Math.atan2(dy, dx))).toBeCloseTo(1);
        expect(along - p.sx / 2).toBeGreaterThanOrEqual(kit.caltrop.radiusL);
        expect(along + p.sx / 2).toBeLessThanOrEqual(distance + 1e-9);
      }
    }
    expect(snap).toBe(true);
  } finally {
    unregister('burst', CUTOFF_ARROW_LOOK, ANY);
  }
});
