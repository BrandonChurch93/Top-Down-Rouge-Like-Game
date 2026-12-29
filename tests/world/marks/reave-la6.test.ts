import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { reave } from '../../../src/world/marks/reave';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outside, recorder } from './raster';

it('keeps the hot bevel on the Marshal’s notched edge throughout the live W3 sector', () => {
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const key = 'field-la6/enemy_la6_marshal_of_ruin_strike', frame = pack.frames[key]!;
  const art = { ...pack, frames: { [key]: frame } };
  const hit = item('hazard', { form: 'live', reaveLand: 'LA6', card: 'W3', liveAt: 10, endAt: 20 });
  const cone = { kind: 'wedge', x: 0, y: 0, r: 2.5, hole: 0, dir: 0, half: 65*Math.PI/180 } as const;
  const { sink, parts } = recorder(.01, 15);
  const n = paintNumbers();
  const layers: { x: number; y: number; rot: number; add: boolean }[] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    expect([x0, x1].map(u => Math.round(frame.w*(ax! + (u-x)/sx)))).toEqual([119, 209]);
    expect([y0, y1].map(v => Math.round(frame.h*(ay! + (v-y)/sy)))).toEqual([add ? 177 : 164, 184]);
    for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
      const c = Math.cos(rot), s = Math.sin(rot);
      expect(Math.hypot(u, v)).toBeLessThan(.19*cone.r);
      expect(outside(cone, x+u*c-v*s, y+u*s+v*c)).toBeLessThan(1e-7);
    }
    layers.push({ x, y, rot, add });
  } };
  reave(hit, cone, draw, n);
  expect(parts.some(p => p.shape === 'disc')).toBe(true);
  hold(art);
  try {
    const pose = (now: number, flags = 0) => {
      layers.length = parts.length = 0;
      reave({ ...hit, flags }, cone, { ...draw, now }, n);
      expect(layers.map(p => p.add)).toEqual([false, true]);
      expect(layers[1]).toEqual({ ...layers[0], add: true });
      expect(parts.some(p => p.shape === 'disc')).toBe(false);
      return layers[0]!;
    };
    expect(pose(10).y).toBeLessThan(0);
    expect(pose(19).y).toBeGreaterThan(0);
    const mid = pose(15);
    expect(pose(10, REDUCE_MOTION_BIT)).toEqual(mid);
    layers.length = parts.length = 0;
    reave(hit, cone, { ...draw, now: 20 }, n);
    expect(parts).toHaveLength(0);
    reave(hit, cone, cutSink(draw, lessOf([[-1, 0, -1.95]]), .001), n);
    expect(layers).toHaveLength(0);
    expect(parts.some(p => p.colour === 0xe97532)).toBe(true);
  } finally { drop(art); }
});
