import { expect, it } from 'vitest';
import { hazardLook } from '../../../src/scenes/level/kinds';
import { hazard } from '../../../src/world/marks/paint';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { inPart, item, recorder } from './raster';

it('leaves First Light’s second pair open until the handover, including the over-body passes', () => {
  const n = paintNumbers();
  function draw(strikeBeat: number, t: number, form = 'tell') {
    const ring = item('hazard', { card: 'R6', look: hazardLook('sector', 'Crushing'), form,
      strikeBeat, mark: strikeBeat === 2 ? 'cone' : undefined, size: 9, size2: 1.5, arc: Math.PI / 4, t,
      paintCut: { ring: { x: 0, y: 0, r: 9 } } });
    const { sink, parts } = recorder();
    hazard(ring, sink);
    hazard({ ...ring, line: true }, sink);
    hazard({ ...ring, edges: true }, { ...sink, riderBox: () => null, coverBox: () => null });
    return parts;
  }
  const preview = draw(2, 0);
  expect(preview.some(p => p.colour === n.palette.fill)).toBe(false);
  expect(preview.some(p => inPart(p, 4, 0))).toBe(false);
  for (const colour of [n.edge, n.palette.bright]) {
    const dashes = preview.filter(p => p.shape === 'box' && p.colour === colour && p.rot > 0);
    expect(dashes.length).toBeGreaterThan(1);
    const [a, b] = dashes;
    expect(preview.some(p => inPart(p, (a!.x + b!.x) / 2, (a!.y + b!.y) / 2))).toBe(false);
  }
  for (const parts of [draw(1, 0), draw(2, 0.01), draw(2, 1, 'live')]) {
    expect(parts.some(p => inPart(p, 4, 0))).toBe(true);
    expect(parts.some(p => inPart(p, 0, 0))).toBe(false);
  }
});
