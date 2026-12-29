import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, outside, recorder, sidesOf } from './raster';

it('splits the Frostpeak crest inside the moving ring without crossing the gap or wall', () => {
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const small = 'fx-frost/fall-45', large = 'fx-frost/fall-55';
  const cut = { ...pack, frames: { [small]: pack.frames[small]!, [large]: pack.frames[large]! } };
  function paint(now: number, inner: number, outer: number, flags = 0, wall = false, ring = false) {
    const dir = wall ? 0 : -2.89, half = wall ? .32 : .75 * Math.PI;
    const card = { kind: 'wedge', x: 0, y: 0, dir, half, hole: inner, r: outer } as const;
    const band = ring ? { ...card, kind: 'round' as const } : card;
    const attack = item('hazard', { form: 'live', liveAt: 30, endAt: 50, flags, crestLand: 'LA5',
      card: ring ? 'G1' : 'G4', part: ring ? undefined : { inner, outer, angle: dir, arc: half } });
    const { sink, parts } = recorder(.01, now);
    const keys: string[] = [];
    sink.picture = (key, x, y, sx, sy, rot, tint, alpha, ax, ay) => {
      keys.push(key);
      expect([ax, ay]).toEqual([.5, .5]);
      sink.add('box', x, y, sx, sy, rot, tint, alpha);
    };
    contact(attack, ring ? band : { ...card, hole: 0, r: 5 }, wall ? cutSink(sink, lessOf([[1, 0, 1.4]]), .001) : sink);
    for (const p of parts) if (p.shape === 'box') {
      for (const v of outline(p, 4)) expect(outside(band, v.x, v.y)).toBeLessThan(1e-7);
    }
    return { keys, parts };
  }
  const absent = paint(30, 1.1, 1.7);
  expect(absent.keys).toHaveLength(0);
  expect(absent.parts.length).toBeGreaterThan(0);
  hold(cut);
  try {
    const start = paint(30, 1.1, 1.7), end = paint(49, 1.1, 1.7);
    expect(start.keys).toEqual(Array(6).fill([small, large]).flat());
    expect(start.parts).toHaveLength(12);
    expect(start.parts[0]).not.toEqual(end.parts[0]);
    expect(start.parts[1]).toEqual(end.parts[1]);
    expect(paint(30, 1.1, 1.7, REDUCE_MOTION_BIT)).toEqual(paint(40, 1.1, 1.7));
    expect(paint(30, 0, .04, 0, false, true).keys).toHaveLength(16);
    expect(paint(49, 4.2, 4.33, REDUCE_MOTION_BIT).keys).toHaveLength(12);
    expect(paint(50, 1.1, 1.7).parts).toHaveLength(0);
    const clipped = paint(40, 1.1, 1.7, 0, true);
    expect(clipped.keys).toHaveLength(0);
    expect(clipped.parts.length).toBeGreaterThan(0);
    for (const p of clipped.parts) for (const edge of sidesOf(p).sides) {
      expect(Math.min(edge.ax, edge.bx)).toBeGreaterThanOrEqual(1.4 - 1e-7);
    }
  } finally { drop(cut); }
});
