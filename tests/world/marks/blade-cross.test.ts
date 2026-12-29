import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { hazard } from '../../../src/world/marks/paint';
import { enter, hazards, lordFixture, ticks, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { recorder } from './raster';

it('keeps both Procession rows visible inside their moving fronts through the last live frame', () => {
  const f = lordFixture({ land: 8 });
  enter(f);
  toPhase(f, 2);
  untilStep(f, 'strike', 'R3');
  const model = new SceneModel();
  const end = hazards(f)[0]!.endAt;
  const start = f.state.clock.tick;
  function rows(alpha: number) {
    model.tick(f.state, []);
    return model.list(f.state, alpha).filter(i => i.kind === 'hazard' && i.card === 'R3' && !i.edges && !i.line);
  }
  for (const tick of [start, Math.floor((start + end) / 2), end - 1]) {
    ticks(f, tick - f.state.clock.tick);
    const pair = rows(1);
    expect(pair).toHaveLength(2);
    for (const row of pair) {
      const head = hazards(f).find(h => h.id === row.id)!.shape;
      if (head.kind !== 'box') throw new Error('expected blade front');
      const { sink, parts } = recorder(1 / 96, tick + 1);
      hazard(row, sink);
      const half = Math.hypot(head.hx, head.hy);
      const u = head.hx / half, v = head.hy / half;
      const blades = new Set<number>();
      for (const tip of parts.filter(p => p.colour === 0xf1e7cf && p.alpha > 0)) {
        const dx = tip.x - head.x, dy = tip.y - head.y;
        const across = dy * u - dx * v;
        expect(Math.abs(dx * u + dy * v)).toBeLessThan(half);
        expect(Math.abs(across)).toBeLessThan(head.w);
        blades.add(Math.round(across / (2 * head.w / 3)));
      }
      expect(blades.size, 'live tick ' + (tick - start)).toBe(3);
    }
  }
  ticks(f, 1);
  expect(rows(0)).toHaveLength(0);
});
