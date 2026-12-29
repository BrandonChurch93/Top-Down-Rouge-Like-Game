import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { spill } from '../../../src/world/marks/spill';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder, sidesOf } from './raster';

it('settles a painted ice caltrop inside the original four-second striped patch', () => {
  const key = 'body-ice/pane-2';
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const hit = item('hazard', { form: 'live', look: 'circle.Graze', card: 'R1', mark: 'patch',
    spillLand: 'LA5', size: .6, t: 1, liveAt: 30, endAt: 270 });
  const circle = { kind: 'round', x: 0, y: 0, r: .6, hole: 0 } as const;
  const paint = (now: number, flags = 0) => {
    const { sink, parts } = recorder(.01, now);
    const turns: number[] = [];
    sink.picture = (name, x, y, sx, sy, rot, _tint, _alpha, ax, ay) => {
      expect(name).toBe(key);
      expect([ax, ay]).toEqual([.5, .5]);
      expect(Math.hypot(x,y) + Math.hypot(sx,sy)/2).toBeLessThan(.6 * circle.r);
      turns.push(rot);
    };
    hazard({ ...hit, flags }, sink);
    const plain = recorder(.01, now);
    hazard({ ...hit, flags, spillLand: undefined }, plain.sink);
    expect(plain.parts.some(p => p.shape === 'box')).toBe(true);
    expect(parts).toEqual(plain.parts);
    return turns;
  };
  const absent = recorder(.01, 30);
  spill(hit, circle, absent.sink, 0);
  expect(absent.parts.length).toBeGreaterThan(0);
  hold(cut);
  try {
    expect(paint(29)).toHaveLength(0);
    const landing = paint(30), settled = paint(45);
    expect(landing).toHaveLength(4);
    expect(landing).not.toEqual(settled);
    expect(paint(30, REDUCE_MOTION_BIT)).toEqual(settled);
    expect(paint(269)).toEqual(settled);
    expect(paint(270)).toHaveLength(0);
    const wall = recorder(.01, 30);
    spill(hit, circle, cutSink(wall.sink, lessOf([[1,0,0]]), .001), 0);
    expect(wall.parts.length).toBeGreaterThan(0);
    for (const p of wall.parts) for (const edge of sidesOf(p).sides) {
      expect(Math.min(edge.ax, edge.bx)).toBeGreaterThanOrEqual(-1e-7);
    }
  } finally { drop(cut); }
});
