import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { antlerTell } from '../../../src/world/marks/tell-w1';
import { item, outline, recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 48, true, 1 / 96);
const angle = 2.26, ux = Math.cos(angle), uy = Math.sin(angle);

// Recreate the scene's square-ended cards, including coincident centres on
// short wall cuts. Measure output back in the frame of the whole charge.
function draw(side: number, t: number, length = side ? 1.25 : 3.25, flags = 0, part?: PictureSink['part'], wall = false) {
  const { sink, parts } = recorder();
  const r = side ? .225 : .9;
  const reach = Math.min(length / 2, r);
  const across = side * .975;
  const x = 2 - uy*across, y = -3 + ux*across;
  const card = { kind: 'lane', square: true, r, reach, way: angle,
    x: x + ux*reach, y: y + uy*reach, x2: x + ux*(length-reach), y2: y + uy*(length-reach) } as const;
  const mark = item('hazard', { card: 'W1', mark: 'chevrons', form: 'tell', t, flags });
  const into = part ? Object.assign(sink, { part }) : sink;
  expect(antlerTell(mark, card, wall ? cutSink(into, lessOf([[1, 0, x + ux*length/2]]), .001) : into, n, w)).toBe(true);
  // Wall clipping triangulates the strokes; check the remaining pieces by centre.
  return parts.flatMap(p => (wall ? [p] : outline(p)).map(pt => ({
    along: (pt.x-2)*ux + (pt.y+3)*uy,
    across: (pt.y+3)*ux - (pt.x-2)*uy,
    colour: p.colour,
  })));
}

describe('Antler Rush', () => {
  it('mirrors the live fork only on the travelling stem and keeps cut or short heads drawable', () => {
    const key = 'field-la2/enemy_la2_the_horned_warden_strike';
    const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
    const art = { ...pack, frames: { [key]: pack.frames[key]! } };
    function paint(t: number, flags = 0, side = 0, length = 3.25, wall = false) {
      const forks: { along: number; across: number }[] = [];
      const strokes = draw(side, t, length, flags, (frame, x, y, sx, sy, turn, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) => {
        expect(frame).toBe(key);
        expect(turn).toBeCloseTo(angle + Math.PI/2);
        expect(ax! * 320).toBeCloseTo(144.5);
        expect(ay! * 234).toBeCloseTo(42.5);
        expect((x1-x0)*320/Math.abs(sx)).toBeCloseTo(57);
        expect((y1-y0)*234/sy).toBeCloseTo(49);
        const along = (x-2)*ux + (y+3)*uy, across = (y+3)*ux - (x-2)*uy;
        expect(along - (y1-y0)/2).toBeGreaterThan(0);
        expect(along + (y1-y0)/2).toBeLessThan(length);
        expect(Math.abs(across) + (x1-x0)/2).toBeLessThan(.9);
        expect(across*sx).toBeLessThan(0);
        forks.push({ along, across });
      }, wall);
      return { forks, strokes };
    }
    const plain = paint(.5);
    expect(plain.strokes.length).toBeGreaterThan(0);
    expect(plain.forks).toHaveLength(0);
    hold(art);
    try {
      const mid = paint(.5);
      expect(mid.strokes).toHaveLength(0);
      expect(mid.forks).toHaveLength(2);
      const [a, b] = mid.forks;
      expect(a!.across).toBeCloseTo(-b!.across);
      expect(a!.along).toBeCloseTo(b!.along);
      expect(paint(0).forks[0]!.along).toBeLessThan(a!.along);
      expect(paint(1).forks[0]!.along).toBeGreaterThan(a!.along);
      expect(paint(.81, REDUCE_MOTION_BIT)).toEqual(mid);
      for (const side of [-1, 0, 1]) {
        expect(paint(.5, 0, side, .29)).toEqual({ forks: [], strokes: draw(side, .5, .29) });
      }
      const clipped = paint(.5, 0, 0, 3.25, true);
      expect(clipped.forks).toHaveLength(0);
      expect(clipped.strokes.length).toBeGreaterThan(0);
      for (const p of clipped.strokes) expect(ux*p.along - uy*p.across).toBeGreaterThanOrEqual(ux*3.25/2 - 1e-6);
    } finally { drop(art); }
  });

  it('advances two linked points together along the locked bearing', () => {
    const fronts = [0, .5, 1].map(t => {
      const bright = draw(0, t).filter(p => p.colour === n.palette.bright);
      const far = (side: number) => Math.max(...bright.filter(p => p.across*side > .3).map(p => p.along));
      expect(far(-1)).toBeCloseTo(far(1));
      expect(far(1)).toBeGreaterThan(Math.max(...bright.filter(p => Math.abs(p.across) < .03).map(p => p.along)));
      return far(1);
    });
    expect(fronts[0]!).toBeLessThan(fronts[1]!);
    expect(fronts[1]!).toBeLessThan(fronts[2]!);
    expect(fronts[2]!).toBeLessThan(3.25);
  });

  it('keeps both stationary tips and dark surrounds out of the notch, even with only a clipped fork', () => {
    for (const length of [1.25, .29]) {
      for (const side of [-1, 1]) {
        for (const t of [0, .5, 1]) {
          const pts = draw(side, t, length);
          expect(pts.some(p => p.colour === n.edge)).toBe(true);
          expect(Math.min(...pts.map(p => side*p.across))).toBeGreaterThanOrEqual(.75 - 1e-8);
          expect(Math.max(...pts.map(p => side*p.across))).toBeLessThanOrEqual(1.2 + 1e-8);
          expect(Math.min(...pts.map(p => p.along))).toBeGreaterThanOrEqual(-1e-8);
          expect(Math.max(...pts.map(p => p.along))).toBeCloseTo(length);
        }
      }
    }
  });

  it('holds the same reduced-motion steps on stem and tips', () => {
    for (const side of [0, -1, 1]) {
      expect(draw(side, .81, undefined, REDUCE_MOTION_BIT)).toEqual(draw(side, .5));
      expect(draw(side, 1, undefined, REDUCE_MOTION_BIT)).toEqual(draw(side, 1));
    }
  });

  it('leaves spent and other charge fronts to the shared painter', () => {
    const { sink, parts } = recorder();
    const lane = { kind: 'lane', square: true, x: 0, y: 0, x2: 2, y2: 0, r: .9 } as const;
    for (const override of [{ card: 'W2' }, { seen: 'spent' }] as const) {
      const mark = item('hazard', { card: 'W1', form: 'tell', mark: 'chevrons', ...override });
      expect(antlerTell(mark, lane, sink, n, w)).toBe(false);
    }
    expect(parts).toHaveLength(0);
  });
});
