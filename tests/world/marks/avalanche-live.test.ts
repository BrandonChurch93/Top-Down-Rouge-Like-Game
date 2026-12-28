import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { at, enter, hazards, lordFixture, rideTo, ticks, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { toTell } from '../../sim/boss/lords/lord-suite';
import { inPart, recorder } from './raster';

it('keeps the F6 core on both inward snow banks and leaves the gate open', () => {
  const f = lordFixture({ land: 5 });
  enter(f);
  toPhase(f, 2);
  const ring = f.state.boss!.ring!;
  toTell(f, 'F4', () => rideTo(f, ring));
  // East lock with the Sovereign to the north puts the 36-degree gate just north of east.
  toTell(f, 'F6', () => rideTo(f, at(ring, 0, 4.6)));
  untilStep(f, 'strike', 'F6');
  ticks(f, f.ctx.ticks(.85));
  const model = new SceneModel();
  model.tick(f.state, []);
  const rows = model.list(f.state, 0).filter(i => i.kind === 'hazard' && i.card === 'F6' && !i.line && !i.edges);
  expect(rows).toHaveLength(2);
  const samples = hazards(f).map(h => {
    const s = h.shape;
    if (s.kind !== 'sector') throw new Error('Expected an Avalanche Gate bank');
    const row = rows.find(i => i.id === h.id)!;
    expect(row.form).toBe('live');
    const { sink, parts } = recorder();
    hazard(row, sink);
    const core = parts.filter(p => p.colour === paintNumbers().palette.core);
    const hot = (r: number, angle = s.dir) => {
      const point = at(s, angle, r);
      return core.some(p => inPart(p, point.x, point.y));
    };
    const mid = (s.rInner + s.rOuter) / 2;
    return { snow: hot(mid), ahead: hot(s.rInner - .6), wake: hot(s.rOuter + .6), gate: hot(mid, -Math.PI / 10) };
  });
  const bank = { snow: true, ahead: false, wake: false, gate: false };
  expect(samples).toEqual([bank, bank]);
});
