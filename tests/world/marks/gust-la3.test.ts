import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { gustLA3 } from '../../../src/world/marks/gust-la3';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { hold, drop, type PackJson } from '../../../src/world/sheets/pack';
import { outline, recorder } from './raster';

it('carries Mire mist and reed chaff inside the Bank-Turn puff through the last fade', () => {
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const mist = 'floor-la3/pool_2', reeds = 'floor-la3/rush_2';
  const cut = { ...pack, frames: { [mist]: pack.frames[mist]!, [reeds]: pack.frames[reeds]! } };
  const angle = -2.3, span = .24;
  function puff(seed: number, alpha: number, wall = false) {
    const { sink, parts } = recorder();
    const keys: string[] = [];
    sink.picture = (key, x, y, w, h, rot, tint, opacity, ax, ay) => {
      keys.push(key);
      expect([ax, ay]).toEqual([.5, .5]);
      if (key === mist) {
        expect(w).toBeLessThan(0);
        expect(rot).toBe(angle);
      }
      sink.add('box', x, y, Math.abs(w), Math.abs(h), rot, tint, opacity);
    };
    gustLA3(wall ? cutSink(sink, lessOf([[1, 0, 0]]), .001) : sink, 0, 0, angle, span, alpha, seed);
    return { keys, parts };
  }
  hold(cut);
  try {
    for (const seed of [0, 3, 4, 7]) {
      const { keys, parts } = puff(seed, 1);
      expect(keys).toEqual(seed & 4 ? [mist, reeds] : [mist]);
      for (const p of parts) for (const v of outline(p, 32)) expect(Math.hypot(v.x, v.y)).toBeLessThan(span / 2);
      const lip = parts.find(p => p.shape === 'disc')!;
      expect(lip.x * Math.cos(angle) + lip.y * Math.sin(angle)).toBeGreaterThan(0);
      expect(puff(seed, .25).parts).toEqual(parts.map(p => ({ ...p, alpha: p.alpha * .25 })));
      expect(puff(seed, 0).parts).toHaveLength(0);
    }
    const clipped = puff(7, 1, true);
    expect(clipped.keys).toHaveLength(0);
    expect(clipped.parts.length).toBeGreaterThan(0);
  } finally { drop(cut); }
  expect(puff(7, 1).parts.map(p => p.shape)).toEqual(['disc', 'disc', 'box']);
});
