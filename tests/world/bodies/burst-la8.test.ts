import { expect, it } from 'vitest';
import { burstLA8 } from '../../../src/world/bodies/burst-la8';
import { recorder } from '../marks/raster';

function debris(t: number, fade: number, tough: boolean) {
  const { sink, parts } = recorder();
  burstLA8(sink, 2, -3, 1.25, t, fade, tough);
  return parts;
}

it.each([false, true])('keeps all Censer fragments within .7 standing heights (tough: %s)', tough => {
  for (let i = 0; i <= 24; i++) {
    const parts = debris(i/24, 1, tough);
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts) {
      const bound = p.shape === 'sector' ? p.sx : Math.hypot(p.sx, p.sy)/2;
      expect(Math.hypot(p.x - 2, p.y + 3) + bound).toBeLessThan(.7*1.25);
    }
  }
  const spent = debris(1, 1, tough);
  expect(spent).not.toEqual(debris(0, 1, tough));
  expect(spent.some(p => p.colour === (tough ? 0xffefd5 : 0xe6ac58))).toBe(true);
  expect(debris(1, .4, tough)).toEqual(spent.map(p => ({ ...p, alpha: .4 })));
  expect(debris(1, 0, tough)).toEqual([]);
});
