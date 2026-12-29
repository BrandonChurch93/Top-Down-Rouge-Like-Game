import { expect, it } from 'vitest';
import { made, put, step } from '../sim/weapons/made_loop';
import { SceneModel } from '../../src/scenes/level/model';
import { STEER_GRID } from '../../src/sim/contract/index';
import { register } from '../../src/world/index';
import { installMarks } from '../../src/world/marks/index';
import { layItem } from '../../src/scenes/level/table';
import { recorder } from './marks/raster';

it('breaks the Toad pool at the approaching hoof and leaves no danger rim on the ride out', () => {
  installMarks(register);
  const run = made('LA3.4', null);
  const { state, ctx } = run.sim;
  const scene = new SceneModel();
  step(run);
  const prop = state.field.solids!.find(q => q.class === 'small')!.shape;
  const x = prop.x - 1.35, y = prop.y + 1.55;
  state.rider.pos = { x, y };
  const toad = put(run, 'enemy_la3_venom_toad', { x: x - 3.6, y });
  put(run, 'enemy_la3_bog_drowned', { x: x + 7, y: y + 6 });
  const hurt = ctx.data.number('rider_hurt_radius_L');
  let pool: { x: number; y: number; r: number } | undefined;
  let hit = 0;
  for (let i = 0; i < 220; i++) {
    const before = { ...state.rider.pos };
    const events = step(run, [{ type: 'steer', x: pool ? STEER_GRID : 0, y: 0 }]);
    scene.tick(state, events);
    const rows = scene.list(state, .5);
    const h = state.hazards.find(q => q.ownerId === toad.id && q.mark?.kind === 'patch');
    if (!pool && h?.phase === 'live' && h.shape.kind === 'circle') {
      pool = h.shape;
      expect(Math.hypot(pool.x - prop.x, pool.y - prop.y)).toBeLessThan(1.3);
      expect(rows.find(q => q.kind === 'hazard' && q.id === h.id)).toMatchObject({
        x: pool.x, y: pool.y, size: pool.r, form: 'live',
      });
    }
    if (!pool) continue;
    const dx = state.rider.pos.x - pool.x, dy = state.rider.pos.y - pool.y;
    const distance = Math.hypot(dx, dy);
    const graze = events.find(e => e.type === 'riderHit' && e.from === toad.id && e.class === 'Graze');
    const paint = rows.filter(q => q.card?.startsWith('Lingering Bile'));
    if (graze) {
      expect(hit).toBe(0);
      hit = state.clock.tick;
      expect(Math.hypot(before.x - pool.x, before.y - pool.y)).toBeGreaterThan(pool.r + hurt);
      expect(distance).toBeLessThanOrEqual(pool.r + hurt);
      expect(h).toBeUndefined();
      expect(paint.some(q => q.kind === 'hazard')).toBe(false);
      const stain = paint.find(q => q.kind === 'warning')!;
      const { sink, parts } = recorder(1 / 26, hit + .5);
      layItem(stain, sink);
      const foam = parts.filter(p => p.colour === 0xd3df76);
      expect(foam).toHaveLength(2);
      for (const p of foam) expect((p.x - pool.x) * dx + (p.y - pool.y) * dy).toBeGreaterThan(0);
    }
    if (hit && state.clock.tick > hit + ctx.ticks(.3) && distance > pool.r + hurt) {
      expect(paint).toHaveLength(0);
      expect(rows.find(q => q.kind === 'rider')?.speed).toBeCloseTo(state.build.derived.mountSpeed);
      expect(state.rider.vel.x).toBeCloseTo(state.build.derived.mountSpeed);
      return;
    }
  }
  throw new Error('did not cross and clear the live pool');
});
