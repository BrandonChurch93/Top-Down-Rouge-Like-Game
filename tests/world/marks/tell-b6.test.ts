import { describe, expect, it } from 'vitest';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { basinTell } from '../../../src/world/marks/tell-b6';
import { item, recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 64, true, 1 / 96);
type Arm = 'stem' | 'back' | 'forth';
// The sim stores the back segment from its tip to the join, unlike the forth arm.
const lanes = {
  stem: { kind: 'lane', x: 0.5, y: 0, x2: 4.5, y2: 0, r: .5, square: true },
  back: { kind: 'lane', x: 5, y: -2.5, x2: 5, y2: -.5, r: .5, square: true },
  forth: { kind: 'lane', x: 5, y: .5, x2: 5, y2: 2.5, r: .5, square: true },
} as const;

function draw(arm: Arm | undefined, t: number, flags = 0, card: Card = lanes[arm ?? 'stem']) {
  const { sink, parts } = recorder();
  const row = { ...item('hazard', { form: 'tell', card: 'B6', flags, t }), basinArm: arm };
  const replaced = basinTell(row, card, sink, n, w);
  return { replaced, parts };
}

describe('B6 Empty Basin', () => {
  it('runs to the T first, then splits away from the join in opposite directions', () => {
    const lead = (arm: Arm, t: number) => {
      const { parts, replaced } = draw(arm, t);
      expect(replaced).toBe(true);
      const heads = parts.filter(p => p.shape === 'tri' && p.colour === n.palette.bright);
      expect(heads.length).toBeGreaterThan(0);
      return Math.max(...heads.map(p => arm === 'stem' ? p.x : arm === 'back' ? -p.y : p.y));
    };
    expect(lead('stem', .5)).toBeGreaterThan(lead('stem', .1));
    expect(lead('stem', 1)).toBeCloseTo(lead('stem', .7));
    for (const arm of ['back', 'forth'] as const) {
      expect(lead(arm, .5)).toBeCloseTo(lead(arm, 0));
      expect(lead(arm, .9)).toBeGreaterThan(lead(arm, .7));
      expect(lead(arm, 1)).toBeGreaterThan(2.5);
    }
  });

  it('holds the reduced-motion steps, but reaches the normal endpoint at release', () => {
    const step = (t: number) => draw('forth', t, REDUCE_MOTION_BIT).parts;
    expect(step(.7)).toEqual(step(.89));
    expect(step(.9)).not.toEqual(step(.89));
    expect(step(1)).toEqual(draw('forth', 1).parts);
  });

  it('keeps even the dark surrounds inside a shortened oblique arm', () => {
    const card = { kind: 'lane', x: 2, y: 3, x2: 2.6, y2: 3.8, r: .5 } as const;
    for (const t of [0, .8, 1]) {
      const { replaced, parts } = draw('back', t, 0, card);
      expect(replaced).toBe(true);
      expect(parts.some(p => p.colour === n.edge)).toBe(true);
      for (const p of parts) {
        const along = .6 * (p.x - 2) + .8 * (p.y - 3);
        const cross = .8 * (p.x - 2) - .6 * (p.y - 3);
        expect(along - p.sx / 2).toBeGreaterThanOrEqual(-1e-8);
        expect(along + p.sx / 2).toBeLessThanOrEqual(1 + 1e-8);
        expect(Math.abs(cross) + p.sy / 2).toBeLessThan(.5);
        expect(Math.sin(p.rot)).toBeCloseTo(-.8);
        expect(Math.cos(p.rot)).toBeCloseTo(-.6);
      }
    }
  });

  it('leaves the standard front intact without an arm or enough room', () => {
    const fallback = { replaced: false, parts: [] };
    expect(draw(undefined, .5)).toEqual(fallback);
    expect(draw('stem', .5, 0, { ...lanes.stem, reach: 0, x2: .51 })).toEqual(fallback);
    expect(draw('stem', .5, 0, { ...lanes.stem, r: .01 })).toEqual(fallback);
  });
});
