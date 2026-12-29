import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { forkTrail } from '../../../src/world/marks/fork-trail';
import { landDust, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('replaces only tan lobes on both fork arms at exactly their original positions and strengths', () => {
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const key = 'floor-la4/wind_0', dust = landDust('LA4');
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  function draw(side: number, tick: number, flags: number) {
    const { sink, parts } = recorder(.01, tick);
    const ripples = recorder();
    sink.picture = (name, x, y, w, h, rot, tint, alpha, ax, ay) => {
      expect([name, tint, ax, ay]).toEqual([key, 0xffffff, .5, .5]);
      ripples.sink.add('disc', x, y, w/2, h/2, rot, dust.dust, alpha);
    };
    forkTrail(item('warning', { look: 'forkTrail', x: side*9, y: -7, x2: side*4, y2: 0,
      since: 10, until: 106, flags }), sink);
    return { parts, sand: ripples.parts };
  }
  const cases = [-1, 1].flatMap(side => [[9, 0], [51, 0], [51, REDUCE_MOTION_BIT], [106, 0]]
    .map(([tick, flags]) => {
      const paint = () => draw(side, tick!, flags!);
      return { paint, before: paint().parts };
    }));
  hold(cut);
  try {
    for (const { paint, before } of cases) {
      const { parts, sand } = paint();
      expect(sand).toEqual(before.filter(p => p.colour === dust.dust));
      expect(parts).toEqual(before.filter(p => p.colour === dust.light));
    }
    expect(draw(1, 106, 0).sand.length).toBeGreaterThan(draw(1, 51, 0).sand.length);
  } finally { drop(cut); }
});
