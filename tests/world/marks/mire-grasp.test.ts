import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { eliteContact } from '../../../src/world/marks/elite';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('raises and closes only the Witch’s hands on each live disk, with a cuttable fallback', () => {
  const key = 'field-la3/enemy_la3_coven_mire_witch';
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const sheet = { ...pack, frames: { [key]: pack.frames[key]! } };
  const disk = { kind: 'round' as const, x: 2, y: -1, r: .8, hole: 0 };
  const row = item('hazard', { card: 'Mire Grasp, Coven Mire-Witch', form: 'live', liveAt: 10, endAt: 30 });
  const draw = (now: number, flags = 0, wall = false) => {
    const { sink, parts } = recorder(0, now);
    const crops: number[][] = [];
    const paint: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, add, l, t, r, b) {
      expect([name, rot, tint, alpha, add]).toEqual([key, 0, 0xffffff, 1, false]);
      expect(Math.sign(sx)).toBe(Math.sign(disk.x-x));
      for (const u of [l, r]) for (const v of [t, b]) {
        expect(Math.hypot(u-disk.x, v-disk.y)).toBeLessThan(.9*disk.r);
        if (wall) expect(u).toBeGreaterThan(disk.x-.31*disk.r);
      }
      const bounds = [l,r].map(u => Math.round(280*(ax!+(u-x)/sx))).sort((a,b) => a-b);
      crops.push([...bounds, Math.round(320*(ay!+(t-y)/sy)), x, y]);
    } };
    eliteContact({ ...row, flags }, disk, wall ? cutSink(paint, lessOf([[1, 0, disk.x-.31*disk.r]]), .001) : paint);
    return { crops, parts };
  };
  const bare = draw(15);
  expect(bare.parts.some(p => p.colour === 0xd6ddc5)).toBe(true);
  hold(sheet);
  try {
    for (const [now, lift] of [[10,.17], [15,.52], [20,.43], [25,.09]] as const) {
      const { crops, parts } = draw(now);
      expect(crops).toHaveLength(4);
      expect(parts).toEqual(bare.parts.filter(p => p.colour === 0x544b32 || p.colour === 0x9c985b ||
        (p.colour === 0x111917 && p.sx > .24*disk.r)));
      for (const i of [0, 2]) {
        const arm = crops[i]!, hand = crops[i+1]!;
        expect(arm.slice(0,3)).toEqual([35,47,100]);
        expect(hand.slice(0,3)).toEqual(now < 20 ? [27,59,60] : [29,55,78]);
        expect(arm[4]! - hand[4]!).toBeCloseTo(lift*disk.r*(i ? .86 : 1));
      }
    }
    expect(draw(10, REDUCE_MOTION_BIT)).toEqual(draw(20));
    expect(draw(9)).toEqual({ crops: [], parts: [] });
    expect(draw(30)).toEqual({ crops: [], parts: [] });
    const clipped = draw(15, 0, true);
    expect(clipped.crops).toHaveLength(2);
    expect(clipped.parts.some(p => p.colour === 0xd6ddc5)).toBe(true);
  } finally { drop(sheet); }
});
