import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, outside, recorder } from './raster';

it('stamps only the Juggernaut knuckles and fading sparks during the open G3 stop', () => {
  const strike = 'body-la6-giant-iron-juggernaut/breaker-strike-2';
  const packs = [['la6', strike], ['common', 'fx-steel/embers']].map(([land, key]) => {
    const pack = JSON.parse(readFileSync(`public/assets/${land}/pack.json`, 'utf8')) as PackJson;
    return { ...pack, frames: { [key!]: pack.frames[key!]! } };
  });
  const attack = item('hazard', { form: 'live', contactLand: 'LA6', card: 'G3', liveAt: 30, endAt: 36 });
  const stop = { kind: 'round', x: 0, y: 0, r: 1.6, hole: 0 } as const;
  const { sink, parts } = recorder(.01, 33);
  const crops: number[][] = [], heat: number[] = [];
  const draw: PictureSink = { ...sink,
    part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect(name).toBe(strike);
      crops.push([...[x0, x1].map(u => Math.round(214 * (ax! + (u - x) / sx))),
        ...[y0, y1].map(v => Math.round(150 * (ay! + (v - y) / sy)))]);
      sink.add('box', x, y, x1 - x0, y1 - y0, rot, tint, alpha);
    },
    picture(name, x, y, w, h, rot, tint, alpha) {
      expect(name).toBe('fx-steel/embers');
      heat.push(alpha);
      sink.add('box', x, y, w, h, rot, tint, alpha);
    },
  };
  for (const pack of packs) hold(pack);
  try {
    contact({ ...attack, form: 'tell' }, stop, draw);
    contact(attack, stop, { ...draw, now: 36 });
    expect(parts).toHaveLength(0);
    for (const now of [30, 33, 35]) {
      contact(attack, stop, { ...draw, now });
      expect(crops.splice(0)).toEqual([[102, 152, 122, 150], [161, 211, 122, 150]]);
    }
    expect(heat).toHaveLength(3);
    expect(heat[0]!).toBeGreaterThan(heat[2]!);
    for (const p of parts) for (const v of outline(p, 16)) expect(outside(stop, v.x, v.y)).toBeLessThan(1e-7);
    parts.length = 0;
    contact(attack, stop, cutSink(draw, lessOf([[1, 0, 0]]), .001));
    expect(parts.length).toBeGreaterThan(0);
  } finally { for (const pack of packs) drop(pack); }
  parts.length = 0;
  contact(attack, stop, draw);
  expect(parts.length).toBeGreaterThan(0);
  expect(crops).toHaveLength(0);
  expect(heat).toHaveLength(3);
});
