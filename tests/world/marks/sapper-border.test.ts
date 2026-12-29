import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { deadFuseFacts } from '../../../src/world/effects';
import { deadFusePainter } from '../../../src/world/effects/deadfuse';
import { register, unregister } from '../../../src/world';
import { warning } from '../../../src/world/marks/paint';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from './raster';

it('keeps a Siege Sapper chain spark visible until the enemy-only pop at the border', () => {
  const paint = deadFusePainter('dead_fuse', () => null, deadFuseFacts);
  register('burst', 'dead_fuse', '*', paint);
  onTestFinished(() => unregister('burst', 'dead_fuse', '*'));
  const bed = makeBed(1, undefined, 'LA1.3');
  const { state, ctx } = bed;
  const top = state.view.y - state.view.h / 2;
  const x = state.view.x, y = top - .7;
  const body = bodyId(bed.data, 'LA1', 'Siege Sapper');
  const first = bed.put(body, 'regular', { x: x - 1, y });
  const second = bed.put(body, 'regular', { x, y });
  const target = bed.put(body, 'regular', { x: x + .6, y: top + .1 });
  const model = new SceneModel();
  model.tick(state, bed.events.splice(0));
  enemies.kill(state, ctx, first.id, null);
  model.tick(state, ctx.takeEvents());
  const pop = state.hazards.find(h => h.ownerId === second.id && h.attack === 'Dead Fuse')!;
  const at = Number(pop.own['at']);
  expect(at).toBeGreaterThan(state.clock.tick);
  for (;;) {
    const now = state.clock.tick;
    const rows = model.list(state, 0).filter(i => i.id === pop.id);
    const spark = rows.find(i => i.kind === 'warning' && i.mark === 'spark')!;
    const { sink, parts } = recorder(.026, now);
    warning(spark, sink);
    expect(parts.some(p => p.y >= top && Math.hypot(p.x - x, p.y - y) < 1.35)).toBe(true);
    const flash = rows.find(i => i.look === 'dead_fuse');
    if (now === at) {
      expect(target.gone).toBe(true);
      expect(spark.t).toBe(1);
      expect(flash).toMatchObject({ x: spark.x, y: spark.y, stateSince: at });
      const hit = recorder(.026, now);
      paint(flash!, hit.sink);
      expect(hit.parts.some(p => p.y >= top && p.alpha > 0)).toBe(true);
      break;
    }
    expect(flash).toBeUndefined();
    expect(target.gone).toBe(false);
    bed.step();
    model.tick(state, bed.events.splice(0));
  }
});
