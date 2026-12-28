import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { hazard } from '../../../src/world/marks/paint';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { at, enter, hazards, lordFixture, rideTo, toPhase, until, untilStep, view } from '../../sim/boss/lords/helpers';
import { inPart, recorder } from './raster';

it('marks only the locked R8 sector that persists into Hinge Line, then clears it', () => {
  const f = lordFixture({ land: 8 });
  enter(f);
  const ring = f.state.boss!.ring!;
  const axis = view(f).gate + Math.PI / 2;
  rideTo(f, at(ring, axis, 5));
  toPhase(f, 3);
  untilStep(f, 'tell', 'R8');
  const kept = hazards(f).find(h => h.own['dotted'] === true)!;
  const model = new SceneModel();
  const connector = at(ring, axis + Math.PI / 2, 5);
  function sectors() {
    model.tick(f.state, []);
    return model.list(f.state, 0).filter(i => i.kind === 'hazard' && i.card === 'R8' && !i.line && !i.edges)
      .map(i => {
        const { sink, parts } = recorder();
        hazard(i, sink);
        expect(parts.some(p => inPart(p, connector.x, connector.y))).toBe(false);
        const dots = parts.filter(p => p.shape === 'disc' && p.colour === paintNumbers().palette.bright);
        expect(dots.length > 0).toBe(i.id === kept.id);
        return i.id;
      });
  }
  expect(sectors()).toHaveLength(2);
  rideTo(f, connector);
  untilStep(f, 'strike', 'R8');
  expect(sectors()).toHaveLength(2);
  untilStep(f, 'tell', 'R7');
  expect(sectors()).toEqual([kept.id]);
  until(f, () => f.state.clock.tick >= kept.endAt, 'R8 cutoff');
  expect(sectors()).toEqual([]);
});
