import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { warning } from '../../../src/world/marks/paint';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('opens five Blackwood sprigs between the empty centre and unchanged broken placement rim', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const seed = item('warning', { id: -3, x: 3, y: -2, size: .6, look: 'solid',
    shape: 'circle', form: 'tell', card: 'Bramble Cutoff' });
  function draw(t: number) {
    const { sink, parts } = recorder(.01);
    const distances: number[] = [];
    sink.picture = (frame, x, y, w, h, _turn, _tint, _alpha, ax, ay) => {
      expect(frame).toMatch(/^arena-la2\/rim_[0-7]$/);
      expect(pack.frames[frame]).toBeDefined();
      expect([ax, ay]).toEqual([.5, .5]);
      const d = Math.hypot(x - seed.x, y - seed.y);
      const bound = Math.hypot(w, h) / 2;
      expect(d - bound).toBeGreaterThan(.08 * seed.size);
      expect(d + bound).toBeLessThan(.76 * seed.size);
      distances.push(d);
    };
    warning({ ...seed, t }, sink);
    return { parts, distances };
  }
  const bare = [draw(0), draw(1)];
  hold(pack);
  try {
    const keys = [draw(0), draw(1)];
    keys.forEach(({ parts, distances }, i) => {
      expect(distances).toHaveLength(5);
      expect(parts.length).toBeGreaterThan(0);
      expect(parts).toEqual(bare[i]!.parts.slice(10));
    });
    expect(Math.min(...keys[1]!.distances)).toBeGreaterThan(Math.max(...keys[0]!.distances));
  } finally { drop(pack); }
});
