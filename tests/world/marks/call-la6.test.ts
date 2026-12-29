import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { callLA6 } from '../../../src/world/marks/call-la6';
import { eliteCall } from '../../../src/world/marks/elite-calls';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('draws the ash inward and drops cinders without touching the neutral Muster rim', () => {
  const frame = (t: number) => {
    const { sink, parts } = recorder();
    callLA6(sink, 4, -3, .35, t);
    return parts;
  };
  const distance = (p: { x: number; y: number }) => Math.hypot(p.x - 4, p.y + 3);
  for (let tick = 0; tick <= 66; tick++) {
    const reach = frame(tick / 66).map(p =>
      distance(p) + Math.max(p.sx, p.sy) * (p.shape === 'diamond' ? .5 : 1));
    expect(Math.max(...reach)).toBeLessThan(.85 * .35);
  }
  const ash = (t: number) => frame(t).filter(p => p.shape === 'disc').map(distance);
  expect(Math.max(...ash(1))).toBeLessThan(Math.max(...ash(0)));
  const drops = (t: number) => frame(t).filter(p => p.shape === 'diamond' && p.alpha > 0);
  const falling = drops(.1);
  expect(falling.length).toBeGreaterThan(0);
  const later = drops(.15);
  expect(falling.every((p, i) => later[i]!.y > p.y)).toBe(true);
});

it('keeps only bone flecks on the soot curls, never a second Thrall or a filled target', () => {
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const key = 'field-la6/enemy_la6_ash_thrall';
  const frame = pack.frames[key]!;
  const sheet = { ...pack, frames: { [key]: frame } };
  const call = item('hazard', { card: 'Cinder Muster, Brimstone Warlock', form: 'tell', mark: 'spot', size: 1 });
  const { sink, parts } = recorder();
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u - x) / sx)))).toEqual([38, 66]);
    expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v - y) / sy)))).toEqual([39, 51]);
    const radius = Math.hypot(x1 - x, y1 - y);
    expect(Math.hypot(x, y) + radius).toBeLessThan(.85);
    expect(Math.hypot(x, y) - radius).toBeGreaterThan(.07);
    sink.add('box', x, y, x1 - x0, y1 - y0, rot, tint, alpha);
  } };
  const render = (t: number, flags = 0, into = draw) => {
    parts.length = 0;
    eliteCall({ ...call, t, flags }, into);
    return parts.slice();
  };
  const bare = render(.5);
  expect(bare.filter(p => p.colour === 0xd2c0ab)).toHaveLength(6);
  hold(sheet);
  try {
    for (const t of [0, .5, 1]) expect(render(t).filter(p => p.shape === 'box')).toHaveLength(6);
    expect(render(0, REDUCE_MOTION_BIT)).toEqual(render(.5));
    expect(render(.5).filter(p => p.shape === 'diamond')).toEqual(bare.filter(p => p.shape === 'diamond'));
    const clipped = render(.5, 0, cutSink(draw, lessOf([[1, 0, 0]]), .001));
    expect(clipped.some(p => p.colour === 0xd2c0ab)).toBe(true);
    parts.length = 0;
    eliteCall({ ...call, form: 'live' }, draw);
    expect(parts).toHaveLength(0);
  } finally { drop(sheet); }
});
