import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, outside, recorder } from './raster';

it('swings the packed Hart shrine inside R4 and keeps the hide when the chest is clipped', () => {
  const key = 'field-loot/chest_boss';
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const strike = item('hazard', { form: 'live', swingLand: 'LA2', card: 'R4', liveAt: 30, endAt: 50 });
  const cone = { kind: 'wedge', x: 0, y: 0, r: 2, hole: 0, dir: Math.PI, half: Math.PI / 3 } as const;
  const turns: number[] = [];
  function strikeAt(now: number, clip = false) {
    const { sink, parts } = recorder(.01, now);
    sink.picture = (name, x, y, w, h, rot, tint, alpha, ax, ay) => {
      expect([name, ax, ay]).toEqual([key, .5, .5]);
      turns.push(rot);
      sink.add('box', x, y, w, h, rot, tint, alpha);
    };
    contact(strike, cone, clip ? cutSink(sink, lessOf([[1, 0, -1.5]]), .001) : sink);
    return parts;
  }
  hold(cut);
  try {
    for (const tick of [30, 40, 49.99]) {
      const parts = strikeAt(tick);
      expect(parts.some(p => p.colour === 0x96512c)).toBe(true);
      for (const p of parts.flatMap(part => outline(part, 4))) expect(outside(cone, p.x, p.y)).toBeLessThan(1e-7);
    }
    expect(turns).toHaveLength(3);
    expect(turns[0]!).toBeLessThan(turns[1]!);
    expect(turns[1]!).toBeLessThan(turns[2]!);
    const clipped = strikeAt(40, true);
    expect(clipped.length).toBeGreaterThan(3);
    expect(turns).toHaveLength(3);
  } finally { drop(cut); }
  expect(strikeAt(40).length).toBeGreaterThan(3);
  expect(turns).toHaveLength(3);
});
