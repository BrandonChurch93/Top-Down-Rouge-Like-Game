import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { settingNumber, views } from '../../../src/data/index';
import { shotPainter } from '../../../src/world/effects/shots';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from '../marks/raster';

const card = 'Tri-Orb Barrage, Brimstone Warlock';
const size = views.eliteAttacks.cards[card].numbers.shot_L! / 2;
const key = 'field-la6/enemy_la6_brimstone_warlock_tell';

it.each([false, true])('keeps one palm gem under the full shot edge, at endpoint=%s', stopped => {
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const sheet = { ...pack, frames: { [key]: frame } };
  const shot = item('shot', { card, form: 'live', x: 3, y: 4, size, angle: Math.atan2(4, 3),
    from: { x: 0, y: 0 }, flown: 5, lineEnd: stopped ? { x: 3, y: 4 } : undefined });
  const paint = shotPainter();
  const { sink, parts } = recorder(1 / 64);
  const centers: number[][] = [];
  const out: typeof sink & Pick<PictureSink, 'part'> = { ...sink,
    part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect([name, rot, tint, alpha]).toEqual([key, 0, 0xffffff, 1]);
      expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u-x)/sx)))).toEqual([274, 314]);
      expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v-y)/sy)))).toEqual([33, 73]);
      expect(Math.hypot(x1-x, y1-y)).toBeLessThan(size);
      expect(x).toBeCloseTo(3 - (stopped ? .6 * size : 0));
      expect(y).toBeCloseTo(4 - settingNumber('shot_flight_height_L') - (stopped ? .8 * size : 0));
      centers.push([x, y]);
    },
  };
  paint(shot, out);
  expect(centers).toHaveLength(0);
  const fallback = parts.splice(0);
  expect(fallback.at(-1)?.colour).toBe(0xfff2df);
  hold(sheet);
  try {
    paint(shot, sink);
    expect(parts.splice(0)).toEqual(fallback);
    paint(shot, out);
    const ink = parts.at(-1)!;
    expect(ink).toMatchObject({ shape: 'disc', sx: size, sy: size, colour: 0x210e20 });
    expect(centers).toEqual([[ink.x, ink.y]]);
    expect(parts).toEqual(fallback.slice(0, -6));
    paint({ ...shot, form: 'tell' }, out);
    expect(centers).toHaveLength(1);
  } finally { drop(sheet); }
});
