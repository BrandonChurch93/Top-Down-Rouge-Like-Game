import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { hazard } from '../../../src/world/marks/paint';
import { enter, hazards, lordFixture, ticks, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inPart, recorder } from './raster';

it('clears the wake of each R3 blade row independently of the casting Archon', () => {
  const f = lordFixture({ land: 8 });
  enter(f);
  toPhase(f, 2);
  untilStep(f, 'strike', 'R3');
  ticks(f, f.ctx.ticks(.75));
  const model = new SceneModel();
  model.tick(f.state, []);
  const rows = model.list(f.state, 0).filter(i => i.kind === 'hazard' && i.card === 'R3' && !i.line && !i.edges);
  expect(rows).toHaveLength(2);
  for (const row of rows) {
    const h = hazards(f).find(h => h.id === row.id)!;
    const head = h.shape;
    const lane = h.mark?.shape;
    if (head.kind !== 'box' || lane?.kind !== 'box') throw new Error('expected blade front and chord');
    const { sink, parts } = recorder(1 / 96, f.state.clock.tick);
    hazard(row, sink);
    // Both rows have passed the midpoints of their chords. The caster
    // still touches one strip, but the rider can cross behind either row.
    expect(parts.some(p => inPart(p, lane.x, lane.y))).toBe(false);
    expect(parts.some(p => inPart(p, head.x, head.y))).toBe(true);
    expect((row.x + row.x2) / 2 - row.size2 * Math.cos(row.angle)).toBeCloseTo(head.x - head.hx);
    expect((row.y + row.y2) / 2 - row.size2 * Math.sin(row.angle)).toBeCloseTo(head.y - head.hy);
  }
});
