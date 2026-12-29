import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { eliteContact } from '../../../src/world/marks/elite';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outside, recorder } from './raster';

it.each(['LA1', 'LA2'])('%s paints only the locked elite rake, inside the sector on either facing', contactLand => {
  const boar = contactLand === 'LA1';
  const key = boar ? 'body-la1-boar-raider-elite/strike-1' : 'field-la2-tough/enemy_la2_briar_thrall_strike';
  const pack = JSON.parse(readFileSync('public/assets/' + contactLand.toLowerCase() + '/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  function draw(now: number, dir: number, flags = 0, clip = false) {
    const fan = { kind: 'wedge', x: 2, y: 1, dir, r: .75, half: 55 * Math.PI / 360, hole: 0 } as const;
    const { sink, parts } = recorder(.01, now);
    const blades: number[][] = [];
    const into: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, l, t, r, b) {
      expect(name).toBe(key);
      expect([frame.w * (ax! + (l - x) / sx), frame.h * (ay! + (t - y) / sy),
        frame.w * (ax! + (r - x) / sx), frame.h * (ay! + (b - y) / sy)].map(Math.round))
        .toEqual(boar ? [81, 0, 103, 34] : [151, 111, 181, 142]);
      for (const u of [l - x, r - x]) for (const v of [t - y, b - y]) {
        expect(outside(fan, x + u * Math.cos(rot) - v * Math.sin(rot),
          y + u * Math.sin(rot) + v * Math.cos(rot))).toBeLessThan(1e-7);
      }
      blades.push([x, y, rot]);
    } };
    eliteContact(item('hazard', { card: 'Raking Pair, elite Swarmer', contactLand, form: 'live',
      liveAt: 30, endAt: 36, flags }), fan, clip ? cutSink(into, lessOf([[0, 1, 1]]), .001) : into);
    return { blades, parts };
  }
  hold(cut);
  try {
    for (const dir of [0, Math.PI]) {
      expect(draw(29, dir).blades).toHaveLength(0);
      expect(draw(36, dir).blades).toHaveLength(0);
      for (let now = 30; now < 36; now++) {
        const { blades, parts } = draw(now, dir);
        expect(blades).toHaveLength(boar ? 1 : 2);
        expect(parts.some(p => p.shape === 'tri')).toBe(false);
      }
      expect(draw(30, dir).blades).not.toEqual(draw(35, dir).blades);
      expect(draw(30, dir, REDUCE_MOTION_BIT)).toEqual(draw(35, dir, REDUCE_MOTION_BIT));
    }
    const clipped = draw(32, 0, 0, true);
    expect(clipped.blades).toHaveLength(0);
    expect(clipped.parts.length).toBeGreaterThan(0);
  } finally { drop(cut); }
  expect(draw(32, 0).parts.some(p => p.shape === 'tri')).toBe(true);
});
