import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { hold, drop, type PackJson } from '../../../src/world/sheets/pack';
import { holedSink } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { terraceTell } from '../../../src/world/marks/tell-r8';
import { item, recorder } from './raster';

const n = paintNumbers(), w = widths(n, 1 / 96);
const sector = { kind: 'wedge' as const, x: -2, y: 3, half: 37.5 * Math.PI / 180, hole: 2.1, r: 7.8 };

function draw(dir: number, t: number, flags = 0, form = 'tell') {
  const { sink, parts } = recorder();
  const mark = item('hazard', { lordMark: true, card: 'R8', form, shape: 'sector', t, flags,
    lingeringSector: dir > 0 ? true : undefined });
  terraceTell(mark, { ...sector, dir }, sink, n, w);
  return parts;
}

it('shows both crescents at lock and advances them together outside the hollow and clear of the connectors', () => {
  let previous = sector.hole;
  for (const t of [0, 0.5, 1]) {
    let radius = 0;
    for (const dir of [-Math.PI / 4, 3 * Math.PI / 4]) {
      const parts = draw(dir, t);
      expect(parts.some(p => p.colour === n.palette.bright)).toBe(true);
      for (const p of parts) {
        const x = p.x - sector.x, y = p.y - sector.y;
        radius ||= Math.hypot(x, y);
        expect(Math.hypot(x, y)).toBeCloseTo(radius);
        for (const u of [-p.sx / 2, p.sx / 2]) for (const v of [-p.sy / 2, p.sy / 2]) {
          const a = x + u * Math.cos(p.rot) - v * Math.sin(p.rot);
          const b = y + u * Math.sin(p.rot) + v * Math.cos(p.rot);
          expect(Math.hypot(a, b)).toBeGreaterThan(sector.hole);
          expect(Math.hypot(a, b)).toBeLessThan(sector.r);
          expect(Math.cos(Math.atan2(b, a) - dir)).toBeGreaterThan(Math.cos(sector.half));
        }
      }
    }
    expect(radius).toBeGreaterThan(previous);
    previous = radius;
  }
  expect(draw(1, 0, REDUCE_MOTION_BIT)).toEqual(draw(1, 0.01, REDUCE_MOTION_BIT));
  expect(draw(1, 1, 0, 'live')).toEqual([]);
});

it('keeps packed primaries behind both original fronts, outside the aisle and off the rider', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  function paint(dir: number, t: number, flags = 0, block = '', form = 'tell') {
    const { sink, parts } = recorder();
    const part = vi.fn();
    const out = { ...sink, part, riderBox: () => block === 'rider' ? { x0:-12, y0:-12, x1:12, y1:12 } : null };
    const target = block === 'cut' ? holedSink(out, { x:0, y:0, ux:1, uy:0, half:12, wide:12 }, .001) : out;
    terraceTell(item('hazard', { lordMark:true, card:'R8', form, t, flags, lingeringSector:dir > 0 || undefined }),
      { ...sector, dir }, target, n, w);
    return { parts, feathers: part.mock.calls };
  }
  const bare = paint(1, .5);
  expect(bare.feathers).toHaveLength(0);
  hold(pack);
  try {
    for (const dir of [-Math.PI / 4, 3 * Math.PI / 4]) for (const t of [0, .5, 1]) {
      const { parts, feathers } = paint(dir, t);
      expect(parts).toEqual(draw(dir, t));
      expect(feathers).toHaveLength(5);
      const front = Math.hypot(parts[0]!.x - sector.x, parts[0]!.y - sector.y);
      for (const [key,x,y,sx,sy,rot,,,ax,ay,,left,top,right,bottom] of feathers) {
        expect(key).toBe('field-la8/enemy_la8_the_dawn_archon_phase3');
        expect([ax * 397, ay * 261]).toEqual([366, 161.5]);
        expect((right - left) * 397 / sx).toBeCloseTo(42);
        expect((bottom - top) * 261 / sy).toBeCloseTo(21);
        const pad = Math.hypot(right - left, bottom - top) / 2;
        const r = Math.hypot(x - sector.x, y - sector.y);
        expect(r - pad).toBeGreaterThan(sector.hole);
        expect(r + pad).toBeLessThan(front - w.pale / 2);
        expect(Math.cos(Math.atan2(y - sector.y, x - sector.x) - rot)).toBeCloseTo(1);
        expect(Math.abs(rot - dir) + Math.asin(pad / r)).toBeLessThan(sector.half - n.coneSideRad);
      }
    }
    expect(paint(1, 0, REDUCE_MOTION_BIT)).toEqual(paint(1, .01, REDUCE_MOTION_BIT));
    expect(paint(1, .5, 0, 'rider')).toEqual(bare);
    expect(paint(1, .5, 0, 'cut').feathers).toHaveLength(0);
    expect(paint(1, 1, 0, '', 'live').feathers).toHaveLength(0);
  } finally { drop(pack); }
});
