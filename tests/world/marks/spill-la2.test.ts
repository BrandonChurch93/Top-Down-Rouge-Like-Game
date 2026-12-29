import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { spill } from '../../../src/world/marks/spill';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('opens Blackwood thorns inside the stripe and clips a shared patch like the unpainted burr', () => {
  const card = { kind: 'round', x: 0, y: 0, r: 1.6, hole: 0 } as const;
  function draw(now: number, flags = 0, cut = false) {
    const row = item('hazard', { form: 'live', liveAt: 30, endAt: 50, card: 'R1', spillLand: 'LA2', flags });
    const { sink, parts } = recorder(.01, now);
    const forks: number[][] = [];
    sink.picture = (key, x, y, w, h, rot, _tint, _alpha, ax, ay) => {
      expect(key).toBe('arena-la2/rim_4');
      expect([ax, ay]).toEqual([.5, .5]);
      for (const u of [-w/2, w/2]) for (const v of [-h/2, h/2]) {
        expect(Math.hypot(x + u*Math.cos(rot) - v*Math.sin(rot),
          y + u*Math.sin(rot) + v*Math.cos(rot))).toBeLessThan(.57 * card.r);
      }
      forks.push([x, y, rot]);
    };
    spill(row, card, cut ? cutSink(sink, lessOf([[1, 0, -.3]]), .001) : sink, (now - 30) / 20);
    return { forks, parts };
  }
  const clipped = draw(34, 0, true);
  expect(clipped.parts.some(p => p.shape === 'tri')).toBe(true);
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const key = 'arena-la2/rim_4';
  const art = { ...pack, frames: { [key]: pack.frames[key]! } };
  hold(art);
  try {
    const open = draw(34);
    expect(open.forks).toHaveLength(3);
    expect(draw(30).forks).not.toEqual(open.forks);
    expect(draw(30, REDUCE_MOTION_BIT)).toEqual(open);
    expect(draw(34, 0, true)).toEqual(clipped);
    for (const tick of [29, 50]) expect(draw(tick)).toEqual({ forks: [], parts: [] });
  } finally { drop(art); }
});
