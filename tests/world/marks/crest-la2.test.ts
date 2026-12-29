import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, outside, recorder } from './raster';

it('keeps the broken Blackwood root on its bearing while the fork opens and the wave advances', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const key = 'props-la2/long';
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const band = { kind: 'wedge', x: 0, y: 0, dir: -2.89, half: .75 * Math.PI, hole: 1.1, r: 1.7 } as const;
  const attack = item('hazard', { form: 'live', crestLand: 'LA2', card: 'G4', liveAt: 30, endAt: 50 });
  function wave(now: number, flags = 0, hole = 1.1, r = 1.7, wall = false) {
    const { sink, parts } = recorder(.01, now);
    sink.picture = (name, x, y, w, h, rot, tint, alpha, ax, ay) => {
      expect(name).toBe(key);
      expect([ax, ay]).toEqual([.5, .5]);
      expect(w).toBeLessThan(0);
      expect(Math.hypot(x, y)).toBeCloseTo((hole + r) / 2);
      sink.add('box', x, y, -w, h, rot, tint, alpha);
    };
    contact({ ...attack, flags }, { ...band, hole, r }, wall ? cutSink(sink, lessOf([[1, 0, 0]]), .001) : sink);
    const wood = parts.filter(p => p.shape === 'box');
    for (const p of wood) for (const v of outline(p, 16)) {
      expect(outside({ ...band, hole, r }, v.x, v.y)).toBeLessThan(1e-7);
      if (wall) expect(v.x).toBeGreaterThanOrEqual(0);
    }
    return { wood, forks: parts.filter(p => p.shape === 'tri').map(p => p.rot) };
  }
  hold(cut);
  try {
    const first = wave(30), late = wave(49);
    expect(first.wood).toHaveLength(6);
    expect(first.wood).toEqual(late.wood);
    expect(first.forks).not.toEqual(late.forks);
    const still = wave(30, REDUCE_MOTION_BIT, 0, .04);
    const far = wave(49, REDUCE_MOTION_BIT, 4.2, 4.33);
    expect(still.forks).toEqual(far.forks);
    expect(still.wood.map(p => p.rot)).toEqual(first.wood.map(p => p.rot));
    expect(far.wood.map(p => p.rot)).toEqual(first.wood.map(p => p.rot));
    expect(wave(40, 0, 1.1, 1.7, true).wood.length).toBeLessThan(first.wood.length);
  } finally { drop(cut); }
  const fallback = wave(40);
  expect(fallback.wood).toHaveLength(0);
  expect(fallback.forks.length).toBeGreaterThan(0);
});
