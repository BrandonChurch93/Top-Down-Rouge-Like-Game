import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { dustTell } from '../../../src/world/marks/tell-dust';
import { item, recorder } from './raster';

it('gathers loaded sand under the entry arrows, leaving the flanks, cuts and rider clear', () => {
  const n = paintNumbers(), wind = 'floor-la4/wind_1';
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const sheet = { ...pack, frames: { [wind]: pack.frames[wind]! } };
  function draw(dir: number, t: number, mode = '') {
    const { sink, parts } = recorder(1 / 64);
    const bank = { kind: 'lane', square: true, x: 0, y: -6.8 * dir, x2: 0, y2: .8 * dir, r: 1.2 } as const;
    const stamps: number[][] = [];
    sink.picture = (key, x, y, sx, sy, rot) => {
      expect(parts).toHaveLength(0);
      expect(key).toBe(wind);
      expect(Math.cos(rot)).toBeCloseTo(-dir);
      expect(Math.abs(x) + sx / 2).toBeLessThan(bank.r);
      expect(y * dir - sy / 2).toBeGreaterThan(-6.8 - bank.r);
      expect(y * dir + sy / 2).toBeLessThan(-6.8 + bank.r);
      stamps.push([x, y, sx, sy, rot]);
    };
    if (mode === 'rider') sink.riderBox = () => ({ x0: -.2, x1: .2, y0: bank.y - .2, y1: bank.y + .2 });
    const into = mode === 'cut' ? cutSink(sink, lessOf([[1, 0, 0]]), .001) : sink;
    const mark = item('hazard', { lordMark: true, card: 'D2', form: 'tell', mark: 'stampede', t,
      flags: mode === 'still' ? REDUCE_MOTION_BIT : 0 });
    expect(dustTell(mark, bank, into, n, widths(n, sink.pointL))).toBe(true);
    expect(parts.some(p => p.colour === n.palette.bright)).toBe(true);
    return stamps;
  }
  expect(draw(1, 0)).toEqual([]);
  hold(sheet);
  try {
    for (const dir of [-1, 1]) {
      const entry = draw(dir, 0);
      expect(entry).toHaveLength(1);
      expect(draw(dir, 1, 'still')).toEqual(entry);
      expect(draw(dir, .5, 'rider')).toEqual([]);
      expect(draw(dir, .5, 'cut')).toEqual([]);
    }
  } finally { drop(sheet); }
});

it('D2 sends lit arrowheads from either rim through centre without marking the exits', () => {
  const n = paintNumbers();
  for (const dir of [-1, 1]) {
    const arrows = (t: number, flags = 0) => {
      const { sink, parts } = recorder(1 / 64);
      const mark = item('hazard', { lordMark: true, card: 'D2', form: 'tell', mark: 'stampede', t, flags });
      const bank = { kind: 'lane', x: 0, y: -6.8 * dir, x2: 0, y2: 0.8 * dir, square: true, r: 1.2 } as const;
      expect(dustTell(mark, bank, sink, n, widths(n, sink.pointL))).toBe(true);
      const lit = parts.filter(p => p.colour === n.palette.bright);
      expect(lit.length).toBeGreaterThan(0);
      expect(lit.every(p => Math.abs(p.x) < bank.r)).toBe(true);
      return Math.max(...lit.map(p => p.y * dir));
    };
    expect(arrows(0)).toBeLessThan(-5);
    expect(arrows(1)).toBeGreaterThan(1);
    expect(arrows(0.01, REDUCE_MOTION_BIT)).toBe(arrows(0.02, REDUCE_MOTION_BIT));
  }
});
