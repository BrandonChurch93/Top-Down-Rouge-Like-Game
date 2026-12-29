import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { reave } from '../../../src/world/marks/reave';
import { reaveLA7 } from '../../../src/world/marks/reave-la7';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, recorder } from './raster';

it('keeps the whipping silk and ivory folds inside the supplied W3 impact disc', () => {
  function draw(t: number, angle: number, span: number) {
    const { sink, parts } = recorder();
    reaveLA7(sink, -1.4, 3.2, angle, span, t);
    return parts;
  }
  expect(draw(.25, 0, 1)).not.toEqual(draw(.75, 0, 1));
  expect(draw(0, 0, 0)).toEqual([]);
  for (const span of [.35, 1.2]) for (const t of [0, .125, .25, .5, .75, 1]) {
    const parts = draw(t, -2 + 5 * t, span);
    expect(parts.some(p => p.shape === 'box')).toBe(true);
    expect(parts.every(p => p.shape === 'box' || p.shape === 'disc')).toBe(true);
    const extent = parts.flatMap(p => outline(p)).map(p => Math.hypot(p.x + 1.4, p.y - 3.2));
    expect(Math.max(...extent)).toBeLessThan(span / 2);
  }
});

it('lays the Herald’s silk on the live hem bends only and leaves a wall-cut stroke to the shape painter', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const key = 'field-la7/enemy_la7_hollow_herald_strike';
  const art = { ...pack, frames: { [key]: pack.frames[key]! } };
  const wedge = { kind: 'wedge', x: 0, y: 0, dir: 0, half: 1, r: 2, hole: 0 } as const;
  function draw(now: number, flags = 0, clipped = false) {
    const { sink, parts } = recorder(.01, now);
    const bands: number[][] = [];
    const part: PictureSink['part'] = (frame, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) => {
      expect(frame).toBe(key);
      const left = (ax! + (x0-x)/sx)*147;
      expect(left).toBeGreaterThan(100);
      expect((ax! + (x1-x)/sx)*147).toBeLessThanOrEqual(147.001);
      expect((ay! + (y0-y)/sy)*320).toBeCloseTo(69 + 20*bands.length);
      bands.push([x, y, y1-y0, x1-x0, rot + Math.PI/2]);
    };
    const into = Object.assign(sink, { part });
    reave(item('hazard', { form: 'live', reaveLand: 'LA7', card: 'W3', liveAt: 10, endAt: 30, flags }),
      wedge, clipped ? cutSink(into, lessOf([[1, 0, 1.52]]), .001) : into, paintNumbers());
    return { bands, parts };
  }
  const cut = draw(20, 0, true);
  const hem = draw(20).parts.filter(p => p.shape === 'box').slice(0, 6);
  expect(hem).toHaveLength(6);
  hold(art);
  try {
    const middle = draw(20);
    expect(middle.bands).toHaveLength(6);
    middle.bands.forEach((band, i) => {
      const p = hem[i]!;
      [p.x, p.y, p.sx, p.sy, p.rot].forEach((v, j) => expect(band[j]).toBeCloseTo(v));
    });
    expect(draw(10).bands).not.toEqual(draw(29).bands);
    expect(draw(10, REDUCE_MOTION_BIT)).toEqual(middle);
    expect(draw(20, 0, true)).toEqual(cut);
    for (const tick of [9, 30]) expect(draw(tick).bands).toHaveLength(0);
  } finally { drop(art); }
});
