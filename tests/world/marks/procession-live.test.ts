import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { enter, hazards, lordFixture, ticks, untilStep } from '../../sim/boss/lords/helpers';
import { inPart, recorder } from './raster';

it('keeps both R3 live cores on the moving blades, not the wake or far end', () => {
  const f = lordFixture({ land: 8 });
  enter(f);
  untilStep(f, 'strike', 'R3');
  ticks(f, f.ctx.ticks(.5));
  const model = new SceneModel();
  model.tick(f.state, []);
  const rows = model.list(f.state, 0).filter(i => i.kind === 'hazard' && i.card === 'R3' && !i.line && !i.edges);
  expect(rows).toHaveLength(2);
  const samples = hazards(f).map(h => {
    const head = h.shape, lane = h.mark?.shape;
    if (head.kind !== 'box' || lane?.kind !== 'box') throw new Error('Expected R3 head and chord');
    const row = rows.find(i => i.id === h.id)!;
    expect(row.form).toBe('live');
    const { sink, parts } = recorder();
    hazard(row, sink);
    const core = parts.filter(p => p.colour === paintNumbers().palette.core);
    const hot = (x: number, y: number) => core.some(p => inPart(p, x, y));
    return {
      center: hot(head.x, head.y),
      behind: hot(head.x - 4 * head.hx, head.y - 4 * head.hy),
      far: hot(lane.x + .9 * lane.hx, lane.y + .9 * lane.hy),
    };
  });
  const headOnly = { center: true, behind: false, far: false };
  expect(samples).toEqual([headOnly, headOnly]);
});
