import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import { hazard } from '../../../src/world/marks/paint';
import { reaveArtists } from '../../../src/world/marks/reave';
import { at, hazardById, rideTo, untilPhase } from '../../sim/boss/role-helpers';
import { landFixture } from '../../sim/boss/signs-b-helpers';
import { recorder } from './raster';

it('sweeps one contact inside the full Warlord sector, stationary under Reduce Motion', () => {
  const f = landFixture(warlord, 2, 'Warlord');
  rideTo(f, at(f.body.pos, Math.PI, f.kit.reave.withinL / 2));
  untilPhase(f, 'tell', 'reave');
  const h = hazardById(f, warlordOwn(f.fight).hazards[0]!);
  const scene = new SceneModel();
  scene.tick(f.state, []);
  const marks = () => scene.list(f.state, 1).filter(i => i.kind === 'hazard' && i.id === h.id);
  expect(marks().find(i => !i.edges && !i.line)).toMatchObject({ form: 'tell' });
  expect(marks().some(i => i.reaveLand)).toBe(false);
  untilPhase(f, 'strike', 'reave');
  scene.tick(f.state, []);
  const shape = h.shape;
  if (shape.kind !== 'sector') throw new Error('Reave must be a sector');
  const previous = reaveArtists.LA2;
  const angles: number[] = [];
  const progress: number[] = [];
  try {
    reaveArtists.LA2 = (_sink, x, y, angle, span, t) => {
      angles.push(angle);
      progress.push(t);
      const distance = Math.hypot(x - shape.x, y - shape.y);
      expect(distance).toBeCloseTo(.76 * shape.rOuter);
      expect(span).toBeCloseTo(.38 * shape.rOuter);
      expect(x).toBeCloseTo(shape.x + Math.cos(angle)*distance);
      expect(y).toBeCloseTo(shape.y + Math.sin(angle)*distance);
      expect(Math.abs(angle-shape.dir) + Math.asin(span/(2*distance))).toBeLessThan(shape.halfAngle);
    };
    for (const quiet of [false, true]) {
      scene.setReduceMotion(quiet);
      const items = marks();
      const ground = items.find(i => !i.edges && !i.line)!;
      expect(ground.reaveLand).toBe('LA2');
      expect(ground.card).toBe('W3');
      angles.length = 0;
      progress.length = 0;
      for (const now of [h.liveAt-1, h.liveAt, (h.liveAt+h.endAt)/2, h.endAt-1, h.endAt]) {
        const { sink } = recorder(.01, now);
        for (const item of items) hazard(item, sink);
      }
      expect(angles).toHaveLength(3);
      const duration = h.endAt - h.liveAt;
      expect(progress).toEqual(quiet ? [.5, .5, .5] : [0, .5, (duration - 1) / duration]);
      expect(angles[1]).toBeCloseTo(shape.dir);
      if (quiet) expect(new Set(angles).size).toBe(1);
      else {
        expect(angles[0]).toBeLessThan(shape.dir);
        expect(angles[2]).toBeGreaterThan(shape.dir);
      }
    }
  } finally {
    reaveArtists.LA2 = previous;
  }
});
