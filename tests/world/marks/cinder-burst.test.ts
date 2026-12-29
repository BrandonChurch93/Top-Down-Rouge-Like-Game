import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { eliteNumber } from '../../../src/sim/enemies/elites/index';
import { cinderBurst } from '../../../src/world/marks/cinder-burst';
import { cardOf, hazard } from '../../../src/world/marks/paint';
import { makeEliteBed, runOut, start } from '../../sim/enemies/elites/bed';
import { recorder } from './raster';

it('fits the separately warned Graze disk where the veteran’s third orb stops', () => {
  const heading = 'Tri-Orb Barrage, Brimstone Warlock';
  const bed = makeEliteBed('Brimstone Warlock', false, true);
  const d = (eliteNumber(heading, 'rangeFrom_L') + eliteNumber(heading, 'range_L')) / 2;
  bed.rider(d, 0);
  const model = new SceneModel();
  const draws = new Set<number>();
  const warningKeys = new Set<number>();
  runOut(bed, start(bed, heading), () => {
    if (bed.bag().act === 2) bed.rider(0, d);
    const h = bed.hazards().find(h => h.card === heading && h.shape.kind === 'circle');
    if (!h) return;
    const row = model.list(bed.state, .5).find(it => it.kind === 'hazard' && it.id === h.id && !it.line)!;
    if (h.phase === 'spent') { expect(row).toBeUndefined(); return; }
    expect(row).toMatchObject({ card: heading, look: 'circle.Graze', form: h.phase, liveAt: h.liveAt, endAt: h.endAt });
    if (h.phase === 'tell') {
      const { sink, parts } = recorder(0, bed.state.clock.tick);
      hazard(row, sink);
      const points = parts.filter(p => p.shape === 'tri');
      expect(new Set(points.map(p => p.rot)).size).toBe(8);
      warningKeys.add(points[0]!.sx);
      return;
    }
    expect(warningKeys.size).toBe(3);
    const card = cardOf(row);
    if (card.kind !== 'round' || h.shape.kind !== 'circle') throw Error('Expected the Orb 3 disk');
    expect(card.hole).toBe(0);
    expect(card.x).toBeCloseTo(eliteNumber(heading, 'travel_L'));
    expect(card.r).toBe(h.shape.r);
    const { x, y, r } = card;
    const { sink, parts } = recorder();
    cinderBurst(sink, x, y, r, (bed.state.clock.tick - h.liveAt) / (h.endAt - h.liveAt));
    expect(new Set(parts.filter(p => p.shape === 'tri').map(p => p.rot)).size).toBe(8);
    for (const p of parts) {
      const reach = p.shape === 'disc' ? p.sx : Math.hypot(p.sx, p.sy)/2;
      expect(Math.hypot(p.x-x, p.y-y) + reach).toBeLessThan(.82*r);
    }
    draws.add(h.id);
  });
  expect(draws.size).toBe(1);
  const { sink, parts } = recorder();
  cinderBurst(sink, 0, 0, 1, 1);
  expect(parts).toHaveLength(0);
});
