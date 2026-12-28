import { expect, it } from 'vitest';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { truthTell } from '../../../src/world/marks/tell-truth';
import { item, recorder, sidesOf, type Part } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 64, true, 1 / 96);
const disk = { kind: 'round', x: 3, y: -4, r: 1.1, hole: 0 } as const;
const radius = (p: Part) => Math.hypot(p.x - disk.x, p.y - disk.y);

function draw(card: string, t: number, flags = 0) {
  const { sink, parts } = recorder();
  const row = item('hazard', { form: 'tell', card, t, flags });
  const target = { ...disk, r: card === 'G5' ? 1.15 : 1.1 };
  expect(truthTell(row, target, sink, n, w)).toBe(true);
  expect(parts.some(p => p.colour === n.edge)).toBe(true);
  for (const p of parts) {
    if (p.shape === 'disc') expect(radius(p) + p.sx).toBeLessThanOrEqual(target.r + 1e-8);
    else for (const s of sidesOf(p).sides) {
      expect(Math.hypot(s.ax - target.x, s.ay - target.y)).toBeLessThanOrEqual(target.r + 1e-8);
    }
  }
  return parts.filter(p => p.colour === n.palette.bright);
}

it('G5 thorns turn and contract around the true landing, holding reduced-motion steps', () => {
  const tip = (t: number) => draw('G5', t).find(p => p.shape === 'tri')!;
  const a = tip(0), b = tip(.25), c = tip(1);
  expect(radius(a)).toBeGreaterThan(radius(b));
  expect(radius(b)).toBeGreaterThan(radius(c));
  expect(Math.abs((a.x - disk.x) * (b.y - disk.y) - (a.y - disk.y) * (b.x - disk.x))).toBeGreaterThan(.1);
  expect(draw('G5', .8, REDUCE_MOTION_BIT)).toEqual(draw('G5', .5));
});

it('G7 ticks converge along fixed bearings, not toward a moving body', () => {
  const start = draw('G7', 0);
  const end = draw('G7', 1);
  expect(end).toHaveLength(3);
  end.forEach((tick, i) => {
    const from = start[i]!;
    expect(radius(tick)).toBeLessThan(radius(from) / 2);
    expect((tick.x - disk.x) / radius(tick)).toBeCloseTo((from.x - disk.x) / radius(from));
    expect((tick.y - disk.y) / radius(tick)).toBeCloseTo((from.y - disk.y) / radius(from));
  });
});

it('does not mark reflected figures, spent or live disks, or unrelated attacks', () => {
  const { sink, parts } = recorder();
  for (const row of [
    item('prop', { card: 'G5', form: 'tell' }),
    item('prop', { card: 'G7', form: 'tell' }),
    item('hazard', { card: 'G5', form: 'tell', seen: 'spent' }),
    item('hazard', { card: 'G7', form: 'live' }),
    item('hazard', { card: 'G3', form: 'tell' }),
  ]) expect(truthTell(row, disk, sink, n, w)).toBe(false);
  expect(parts).toEqual([]);
});
