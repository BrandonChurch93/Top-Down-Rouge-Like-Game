import { expect, it } from 'vitest';
import type { LaidBox, WorldItem } from '../../../src/contracts/world';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { shardsStrike } from '../../../src/world/marks/strike-shards';
import { faultsTell } from '../../../src/world/marks/tell-f5';
import { item, outline, recorder, sidesOf, type Part } from './raster';

const n = paintNumbers(), w = widths(n, 1 / 24, true, 1 / 48);
const disk = item('hazard', { card: 'F2', lordMark: true, form: 'live', look: 'circle.Hit', size: .85, x: 2, y: -1 });
function strike(mark: WorldItem, box: LaidBox | null = null) {
  const { sink, parts } = recorder();
  shardsStrike(mark, cardOf(mark), { ...sink, riderBox: () => box }, n, w);
  return parts;
}
function vertices(p: Part) {
  return p.shape === 'disc' ? outline(p) : sidesOf(p).sides.map(s => ({ x: s.ax, y: s.ay }));
}

it('grounds the dark pointed shafts at the actual F2 impact, inside its rim', () => {
  const parts = strike(disk);
  const shadows = parts.filter(p => p.shape === 'disc' && p.sx > p.sy && p.alpha < 1);
  const shafts = parts.filter(p => p.shape === 'tri' && p.colour === n.edge && p.rot === Math.PI / 2);
  expect(shafts.length).toBeGreaterThan(1);
  for (const shaft of shafts) {
    const tip = vertices(shaft)[0]!;
    expect(shadows.some(p => p.x === shaft.x && Math.abs(p.y - tip.y) < p.sy)).toBe(true);
  }
  const limit = Math.min(disk.size, disk.size + n.outsetL - w.dark - w.pale);
  for (const p of parts.flatMap(vertices)) expect(Math.hypot(p.x - disk.x, p.y - disk.y)).toBeLessThan(limit);
  expect(strike(disk, { x0: 1, x1: 3, y0: -2, y1: 0 })).toEqual([]);
});

it('keeps the broken F5 skyline inside both rotated arms and short of the live dot surrounds', () => {
  for (const sign of [1, -1] as const) {
    const angle = .41 + sign * Math.PI / 2, u = Math.cos(angle), v = Math.sin(angle);
    const arm = item('hazard', { card: 'F5', mark: 'boltLine', lordMark: true, form: 'live',
      look: 'capsule.Crushing', x2: 2 * u, y2: 2 * v, angle, size: .45, size2: 1.45, faultSide: sign });
    const dots = recorder();
    faultsTell(arm, cardOf(arm), dots.sink, n, w);
    const edge = Math.min(...dots.parts.map(p => sign * (p.y * u - p.x * v) - p.sx));
    expect(edge).toBeLessThan(arm.size);
    const parts = strike(arm);
    expect(new Set(parts.filter(p => p.colour === n.edge).map(p => p.sx)).size).toBeGreaterThan(1);
    for (const p of parts.flatMap(vertices)) {
      expect(Math.abs(p.y * u - p.x * v)).toBeLessThan(edge);
      expect(p.x * u + p.y * v).toBeGreaterThanOrEqual(-1e-8);
      expect(p.x * u + p.y * v).toBeLessThanOrEqual(2 + 1e-8);
    }
  }
});

it('does not add ice to tells, spent strikes, unrelated cards or non-lord marks', () => {
  expect(strike({ ...disk, form: 'tell' })).toEqual([]);
  expect(strike({ ...disk, seen: 'spent' })).toEqual([]);
  expect(strike({ ...disk, card: 'F3' })).toEqual([]);
  expect(strike({ ...disk, lordMark: undefined })).toEqual([]);
});
