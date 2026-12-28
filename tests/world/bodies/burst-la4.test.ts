import { expect, it } from 'vitest';
import { burstLA4 } from '../../../src/world/bodies/burst-la4';
import { recorder } from '../marks/raster';

it('keeps Scarab debris compact through flight, then fades the landed pieces in place', () => {
  const h = .81;
  function draw(t: number, fade: number, tough: boolean) {
    const { sink, parts } = recorder();
    burstLA4(sink, 3, -2, h, t, fade, tough);
    return parts;
  }
  for (const tough of [false, true]) {
    const landed = draw(1, 1, tough);
    expect(landed.some(p => p.colour === (tough ? 0xffffff : 0xff9a24))).toBe(true);
    expect(draw(0, 1, tough)).not.toEqual(landed);
    for (let i = 0; i <= 16; i++) {
      for (const p of draw(i/16, 1, tough)) {
        const radius = p.shape === 'disc' ? Math.max(p.sx, p.sy) : Math.hypot(p.sx, p.sy)/2;
        expect(Math.hypot(p.x - 3, p.y + 2) + radius).toBeLessThan(.7*h);
      }
    }
    expect(draw(1, .35, tough)).toEqual(landed.map(p => ({ ...p, alpha: .35 })));
    expect(draw(1, 0, tough)).toHaveLength(0);
  }
});
