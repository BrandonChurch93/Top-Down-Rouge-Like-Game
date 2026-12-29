import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { reave } from '../../../src/world/marks/reave';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outside, outline, recorder } from './raster';

it('rakes Frostpeak snow inside the single live Iron-Tusk cone and leaves cuttable snow at walls', () => {
  const pack = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8')) as PackJson;
  const key = 'floor-la5/drift';
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const attack = item('hazard', { form: 'live', card: 'W3', reaveLand: 'LA5', liveAt: 30, endAt: 42 });
  const fan = { kind: 'wedge', x: 0, y: 0, dir: Math.PI, r: 2.5, hole: 0, half: Math.PI * 65 / 180 } as const;
  const n = paintNumbers();
  function paint(now: number, flags = 0, clip = false) {
    const { sink, parts } = recorder(.01, now);
    sink.picture = (name, x, y, sx, sy, rot, tint, alpha, ax, ay) => {
      expect(name).toBe(key);
      expect([ax, ay]).toEqual([.5, .5]);
      sink.add('box', x, y, sx, sy, rot, tint, alpha);
    };
    reave({ ...attack, flags }, fan, clip ? cutSink(sink, lessOf([[0, 1, 0]]), .001) : sink, n);
    return parts;
  }
  hold(cut);
  try {
    expect(paint(29)).toHaveLength(0);
    expect(paint(42)).toHaveLength(0);
    for (const now of [30, 36, 41.99]) {
      const parts = paint(now);
      expect(parts.map(p => p.shape)).toEqual(['sector', 'sector', 'box', 'box', 'box', 'box']);
      const snow = parts.slice(2);
      for (const part of snow) for (const p of outline(part, 4)) {
        expect(outside(fan, p.x, p.y)).toBeLessThan(1e-7);
        expect(Math.hypot(p.x - snow[0]!.x, p.y - snow[0]!.y)).toBeLessThan(.19 * fan.r);
      }
    }
    expect(paint(30)[2]!.y).toBeGreaterThan(paint(41)[2]!.y);
    expect(paint(30, REDUCE_MOTION_BIT)).toEqual(paint(36));
    expect(paint(41, REDUCE_MOTION_BIT)).toEqual(paint(36));
    const clipped = paint(36, 0, true);
    expect(clipped.some(p => p.shape === 'tri')).toBe(true);
    expect(clipped.some(p => p.shape === 'box' && p.colour === 0xffffff)).toBe(false);
  } finally { drop(cut); }
  expect(paint(36).filter(p => p.shape === 'disc')).toHaveLength(3);
});
