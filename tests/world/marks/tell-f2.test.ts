import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { needlesTell } from '../../../src/world/marks/tell-f2';
import { item, recorder } from './raster';

const n = paintNumbers();
const landing = { kind: 'round', x: 8, y: -3, r: .85, hole: 0 } as const;

function draw(t: number, more: Partial<WorldItem> = {}, card: Card = landing, point = 1 / 48) {
  const { sink, parts } = recorder(point);
  const mark = item('hazard', { form: 'tell', card: 'F2', t, ...more });
  const replaced = needlesTell(mark, card, sink, n, widths(n, point, true, point));
  return { replaced, parts };
}

describe('F2 Needles in the Snow', () => {
  it.each([-2.2, 0, 2.2])('only paints the supplied landing at offset %s, not omitted neighbours', dx => {
    const card = { ...landing, x: landing.x + dx };
    for (const t of [0, .5, 1]) {
      const { replaced, parts } = draw(t, {}, card, 1 / 32);
      expect(replaced).toBe(true);
      expect(parts.filter(p => p.shape === 'tri')).toHaveLength(4);
      expect(parts.filter(p => p.shape === 'disc')).toHaveLength(12);
      for (const p of parts) {
        expect([n.edge, n.palette.bright]).toContain(p.colour);
        const x = p.x - card.x;
        const y = p.y - card.y;
        if (p.shape === 'disc' || p.shape === 'annulus') {
          expect(Math.hypot(x, y) + p.sx).toBeLessThanOrEqual(card.r + 1e-10);
        } else if (p.shape === 'tri') {
          expect(p.colour).toBe(n.palette.bright);
          expect(Math.cos(p.rot - Math.atan2(y, x))).toBeCloseTo(-1);
        }
      }
    }
  });

  it('closes the interior ring and all spokes together, then holds until live', () => {
    const radii = (t: number) => draw(t).parts.filter(p => p.colour === n.palette.bright)
      .map(p => p.shape === 'annulus' ? p.sx : Math.hypot(p.x - landing.x, p.y - landing.y));
    const start = radii(0);
    const middle = radii(.5);
    const end = radii(1);
    expect(start).toHaveLength(5);
    start.forEach((r, i) => {
      expect(r).toBeGreaterThan(middle[i]!);
      expect(middle[i]!).toBeGreaterThan(end[i]!);
    });
    expect(radii(2)).toEqual(end);
    expect(radii(NaN)).toEqual(start);
  });

  it('uses stationary reduced-motion steps with the same final sight', () => {
    const reduced = (t: number) => draw(t, { flags: REDUCE_MOTION_BIT });
    expect(reduced(.01)).toEqual(reduced(.02));
    expect(reduced(.01)).not.toEqual(reduced(1));
    expect(reduced(1)).toEqual(draw(1));
  });

  it('does not touch live, spent, holed, non-circular or undersized marks', () => {
    for (const result of [draw(1, { form: 'live' }), draw(.9, { seen: 'spent' }),
      draw(.4, {}, { ...landing, hole: .2 }), draw(.4, {}, { ...landing, r: .15 }),
      draw(.4, {}, { ...landing, kind: 'wedge', dir: 0, half: 1 })]) {
      expect(result).toEqual({ replaced: false, parts: [] });
    }
  });
});
