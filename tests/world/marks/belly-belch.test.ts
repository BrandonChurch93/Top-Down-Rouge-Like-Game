import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { eliteContact } from '../../../src/world/marks/elite';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('sweeps the painted waist mist inside the live ring and keeps wall cuts on clipped geometry', () => {
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const a = 'fx-steel/puff-2', b = 'fx-steel/puff-4';
  const cut = { ...pack, frames: { [a]: pack.frames[a]!, [b]: pack.frames[b]! } };
  function paint(now: number, clip = false, flags = 0) {
    const { sink, parts } = recorder(.01, now);
    const clouds: { key: string; distance: number; height: number; alpha: number }[] = [];
    sink.picture = (key, x, y, w, h, turn, _tint, alpha, ax, ay) => {
      expect([ax, ay]).toEqual([.5, .5]);
      for (const u of [-w/2, w/2]) for (const v of [-h/2, h/2]) {
        expect(Math.hypot(x + u*Math.cos(turn) - v*Math.sin(turn),
          y + u*Math.sin(turn) + v*Math.cos(turn))).toBeLessThanOrEqual(2);
      }
      clouds.push({ key, distance: Math.hypot(x, y), height: h, alpha });
    };
    const row = item('hazard', { form: 'live', liveAt: 30, endAt: 50, flags, card: 'Belly Belch, Bile-Belly Troll' });
    eliteContact(row, { kind: 'round', x: 0, y: 0, r: 2, hole: 0 },
      clip ? cutSink(sink, lessOf([[1, 0, 0]]), .001) : sink);
    return { clouds, parts };
  }
  const wall = paint(39, true);
  expect(wall.parts.length).toBeGreaterThan(0);
  hold(cut);
  try {
    const start = paint(30), rim = paint(39), recoil = paint(48);
    expect(start.parts).toHaveLength(0);
    expect(start.clouds.map(c => c.key)).toEqual(Array(3).fill([a, a, b, b]).flat());
    expect(rim.clouds[1]!.distance).toBeGreaterThan(start.clouds[1]!.distance);
    expect(rim.clouds[1]!.height).toBeLessThan(start.clouds[1]!.height);
    expect(recoil.clouds[1]!.distance).toBeLessThan(rim.clouds[1]!.distance);
    expect(recoil.clouds[3]!.alpha).toBeLessThan(recoil.clouds[1]!.alpha);
    expect(paint(39, true)).toEqual(wall);
    expect(paint(30, false, REDUCE_MOTION_BIT)).toEqual(paint(40));
    expect(paint(50)).toEqual({ clouds: [], parts: [] });
  } finally { drop(cut); }
  expect(paint(39).parts).toHaveLength(18);
});
