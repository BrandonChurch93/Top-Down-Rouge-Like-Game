import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { makeEliteBed, runOut, start } from '../../sim/enemies/elites/bed';
import { inPart, recorder } from './raster';

it('keeps the former staff entrance hot behind the veteran echo, not the opposite exit', () => {
  const bed = makeEliteBed('Chime Caller', false, true);
  bed.rider(3.6, 0);
  const card = start(bed, 'Resonant Chime-Staff, Chime Caller');
  const model = new SceneModel();
  let pulses = 0;
  runOut(bed, card, () => {
    const tick = bed.state.clock.tick;
    const h = bed.hazards().find(h => h.phase === 'live' && h.endAt === tick + 2);
    if (!h || h.shape.kind !== 'sector') return;
    const s = h.shape;
    model.tick(bed.state, []);
    const mark = model.list(bed.state, 0).find(i => i.kind === 'hazard' && i.id === h.id && !i.line && !i.edges)!;
    const { sink, parts } = recorder(1 / 96, tick);
    hazard(mark, sink);
    const core = parts.filter(p => p.colour === paintNumbers().palette.core);
    for (const side of [-1, 1]) {
      const p = { x: s.x + side * s.rOuter * .6, y: s.y };
      const danger = bed.touched(p);
      expect(danger).toBe(pulses === 0 ? side < 0 : side > 0);
      expect(core.some(q => inPart(q, p.x, p.y)), 'pulse ' + (pulses + 1)).toBe(danger);
      if (!danger) expect(parts.some(q => inPart(q, p.x, p.y))).toBe(false);
    }
    pulses++;
  });
  expect(pulses).toBe(2);
});
