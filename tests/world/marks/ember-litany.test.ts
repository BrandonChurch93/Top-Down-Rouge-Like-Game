import { expect, it } from 'vitest';
import { hazardLook } from '../../../src/scenes/level/kinds';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { item, recorder } from './raster';

it('distinguishes the two Ember Litany landing groups from lock until each goes live', () => {
  function draw(strikeBeat?: number, t = 0, form = 'tell', card = 'A5') {
    const { sink, parts } = recorder();
    hazard(item('hazard', { look: hazardLook('circle', 'Crushing'), size: 0.95, card, form, t, strikeBeat }), sink);
    return parts;
  }
  const bright = paintNumbers().palette.bright;
  for (const t of [0, 0.5, 1]) {
    const dashes = (beat?: number) => draw(beat, t).filter(p =>
      p.shape === 'sector' && p.colour === bright && p.alpha === 1 && p.p0 < Math.PI / 2);
    expect(dashes()).toHaveLength(0);
    expect(dashes(1)).toHaveLength(1);
    expect(dashes(2)).toHaveLength(2);
  }
  expect(draw(1, 1, 'live')).toEqual(draw(2, 1, 'live'));
  expect(draw(2, 0, 'tell', 'A6')).toEqual(draw());
});
