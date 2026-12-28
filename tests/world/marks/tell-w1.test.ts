import { describe, expect, it } from 'vitest';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { antlerTell } from '../../../src/world/marks/tell-w1';
import { item, outline, recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 48, true, 1 / 96);
const angle = 2.26, ux = Math.cos(angle), uy = Math.sin(angle);

// Recreate the scene's square-ended cards, including coincident centres on
// short wall cuts. Measure output back in the frame of the whole charge.
function draw(side: number, t: number, length = side ? 1.25 : 3.25, flags = 0) {
  const { sink, parts } = recorder();
  const r = side ? .225 : .9;
  const reach = Math.min(length / 2, r);
  const across = side * .975;
  const x = 2 - uy*across, y = -3 + ux*across;
  const card = { kind: 'lane', square: true, r, reach, way: angle,
    x: x + ux*reach, y: y + uy*reach, x2: x + ux*(length-reach), y2: y + uy*(length-reach) } as const;
  const mark = item('hazard', { card: 'W1', mark: 'chevrons', form: 'tell', t, flags });
  expect(antlerTell(mark, card, sink, n, w)).toBe(true);
  return parts.flatMap(p => outline(p).map(pt => ({
    along: (pt.x-2)*ux + (pt.y+3)*uy,
    across: (pt.y+3)*ux - (pt.x-2)*uy,
    colour: p.colour,
  })));
}

describe('Antler Rush', () => {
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
