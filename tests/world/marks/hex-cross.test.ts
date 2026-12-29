import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { hexCross } from '../../../src/world/marks/hex-cross';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { warning } from '../../../src/world/marks/paint';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder, sidesOf } from './raster';

it('crosses painted wands only on the accepted patch and opens the centre at cutoff', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const key = 'field-la2/enemy_la2_elder_briar_witch', frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const live = item('warning', { card: 'Crossed Hex-Wands, Elder Briar Witch',
    shape: 'circle', look: 'neutral', form: 'live', mark: 'patch.cross', x: 0, y: 0,
    size: .6, liveAt: 20, endAt: 80, t: 0 });
  const { sink, parts } = recorder(.01, 20);
  const twigs: number[][] = [];
  const draw: PictureSink = { ...sink,
    part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect(name).toBe(key);
      expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u - x) / sx)))).toEqual([89, 115]);
      expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v - y) / sy)))).toEqual([24, 47]);
      const d = Math.hypot(x, y), reach = Math.hypot(x1 - x, y1 - y);
      expect(d + reach).toBeLessThan(.81 * live.size);
      twigs.push([d - reach, rot, sx, sy, tint, alpha]);
    },
  };
  warning({ ...live, card: '' }, draw);
  const rim = parts.splice(0);
  expect(rim.length).toBeGreaterThan(0);
  hold(cut);
  try {
    hexCross({ ...live, kind: 'hazard', shape: 'capsule' }, draw);
    hexCross({ ...live, mark: 'patch' }, draw);
    expect(twigs).toEqual([]);
    warning(live, draw);
    expect(parts.splice(0)).toEqual(rim);
    const cross = twigs.splice(0);
    expect(cross).toHaveLength(4);
    expect(cross.every(([gap]) => gap! < 0)).toBe(true);
    const tell = { ...live, form: 'tell' };
    const pose = (t: number, flags = 0) => {
      hexCross({ ...tell, t, flags }, { ...draw, now: 10 });
      return twigs.splice(0);
    };
    const held = pose(.9);
    expect(pose(0, REDUCE_MOTION_BIT)).toEqual(held);
    expect(pose(0)[0]![2]).toBeLessThan(pose(.5)[0]![2]!);
    expect(held[0]![4]).not.toBe(cross[0]![4]);
    hexCross(live, cutSink(draw, keepOf([[1, 0, 0]]), .001));
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts.splice(0)) for (const edge of sidesOf(p).sides)
      expect(Math.max(edge.ax, edge.bx)).toBeLessThan(1e-7);
    hexCross(live, { ...draw, now: 80 });
    expect(twigs).toEqual([]);
    const spent = { ...live, keptUntil: 98 };
    warning(spent, { ...draw, now: 80 });
    expect(twigs).toHaveLength(4);
    expect(twigs.splice(0).every(([gap]) => gap! > 0)).toBe(true);
    hexCross(spent, { ...draw, now: 98 });
    expect(twigs).toEqual([]);
    expect(parts).toEqual([]);
  } finally { drop(cut); }
  hexCross(live, draw);
  expect(parts.some(p => p.shape === 'tri')).toBe(true);
});
