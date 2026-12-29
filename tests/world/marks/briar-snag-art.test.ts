import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { briarSnag } from '../../../src/world/marks/briar-snag';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder, sidesOf } from './raster';

it('holds the painted Blackwood hooks inside the rim and releases them on the first harmless tick', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const key = 'field-la2/enemy_la2_root_creeper_strike';
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const snag = item('warning', { card: 'Briar Snags, LA2 Swarmer, Skirmisher and Splitter',
    shape: 'circle', look: 'neutral', form: 'tell', mark: 'patch', t: .8, x: 0, y: 0, size: .45, liveAt: 20, endAt: 80 });
  const { sink, parts } = recorder(.01, 20);
  const hooks: number[][] = [];
  const draw: PictureSink = { ...sink,
    part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect(name).toBe(key);
      const xs = [x0, x1].map(u => Math.round(frame.w * (ax! + (u-x)/sx))).sort((a,b) => a-b);
      const ys = [y0, y1].map(v => Math.round(frame.h * (ay! + (v-y)/sy))).sort((a,b) => a-b);
      expect([...xs, ...ys]).toEqual([126, 186, 65, 111]);
      expect(Math.hypot(x, y) + Math.hypot(x1-x, y1-y)).toBeLessThan(.72 * snag.size);
      hooks.push([x, y, sx, sy, rot]);
    },
  };
  hold(cut);
  try {
    briarSnag({ ...snag, t: .4 }, draw);
    expect(hooks).toHaveLength(0);
    parts.length = 0;
    briarSnag(snag, draw);
    const held = hooks.splice(0);
    expect(held).toHaveLength(4);
    expect(parts).toHaveLength(0);
    briarSnag({ ...snag, t: 0, flags: REDUCE_MOTION_BIT }, draw);
    expect(hooks.splice(0)).toEqual(held);
    const live = { ...snag, form: 'live' };
    briarSnag({ ...live, card: 'Triple Briar Lunge, Alpha Dire Wolf' }, draw);
    expect(hooks.splice(0)).toEqual(held);
    expect(parts.some(p => p.shape === 'diamond')).toBe(true);
    parts.length = 0;
    briarSnag(live, { ...draw, now: 80 });
    expect(parts).toHaveLength(0);
    briarSnag(live, draw, 0);
    expect(parts.every(p => Math.hypot(p.x, p.y) > .5 * snag.size)).toBe(true);
    parts.length = 0;
    briarSnag(live, cutSink(draw, keepOf([[1, 0, 0]]), .001));
    expect(hooks).toHaveLength(0);
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts) for (const edge of sidesOf(p).sides) expect(Math.max(edge.ax, edge.bx)).toBeLessThan(1e-7);
  } finally { drop(cut); }
  parts.length = 0;
  briarSnag(snag, draw);
  expect(parts.some(p => p.shape === 'tri')).toBe(true);
});
