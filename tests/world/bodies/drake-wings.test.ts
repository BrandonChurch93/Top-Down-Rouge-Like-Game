import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyId } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { diveBendLA6 } from '../../../src/world/bodies/dive-la6';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('rows the Ash Drake wings only between recovery and the next Dive on each tier', () => {
  for (const level of ['LA6.4', 'LA6.6'] as const) {
    const bed = makeBed(undefined, undefined, level);
    const { state } = bed;
    const p = state.rider.pos;
    const range = (num('Dive, Flier', 'rangeFrom_L') + num('Dive, Flier', 'range_L'))/2;
    const e = bed.put(bodyId(bed.data, 'LA6', 'Ash Drake'), 'regular', { x: p.x - range, y: p.y });
    const model = new SceneModel();
    const lifts: number[] = [];
    let recovered = false, next = false;
    for (let i = 0; i < bed.ctx.ticks(10); i++) {
      bed.step();
      model.tick(state, bed.ctx.takeEvents());
      if (e.act?.state === 'recover') recovered = true;
      if (!recovered) continue;
      const row = model.list(state, .5).find(r => r.kind === 'enemy' && r.id === e.id)!;
      const { sink } = recorder(0, state.clock.tick + .5);
      const base = (level === 'LA6.6' ? 'field-la6-tough/' : 'field-la6/') + row.look;
      const draw = (actor = row, w = 192, key = base) => diveBendLA6(actor, sink, key, 0, 0, w, 107, 0);
      if (e.act) {
        expect(draw()).toBeUndefined();
        if (e.act.state === 'tell') { next = true; break; }
        continue;
      }
      expect(e.pose).toBe('air');
      const high = draw()!;
      expect(high).toBeDefined();
      expect(high.dy).toBeLessThan(0);
      expect(draw(row, -192, base + '_stride')!.dx).toBeCloseTo(-high.dx);
      expect(draw({ ...row, flags: FLAG.stunned })).toBeUndefined();
      expect(draw({ ...row, flags: FLAG.reduceMotion })).toBeUndefined();
      lifts.push(high.dy);
    }
    expect(next).toBe(true);
    expect(Math.max(...lifts) - Math.min(...lifts)).toBeGreaterThan(10);
  }
});
