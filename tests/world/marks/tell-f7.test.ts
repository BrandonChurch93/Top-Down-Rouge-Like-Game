import { describe, expect, it } from 'vitest';
import { REDUCE_MOTION_BIT, paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { rimeTell } from '../../../src/world/marks/tell-f7';
import { item, recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 48);
const inner = { kind: 'wedge', x: -2, y: 7, r: 4.05, hole: 1.8, dir: 2.8, half: 285 * Math.PI / 360 } as const;
const outer = { ...inner, hole: 4.05, r: 6.25 };

function draw(beat: number, t: number, flags = 0, card: Card = beat === 1 ? outer : inner) {
  const { sink, parts } = recorder();
  const mark = item('hazard', { form: 'tell', t, strikeBeat: beat, flags });
  const replaced = rimeTell(mark, card, sink, n, w);
  return { replaced, parts, heads: parts.filter(p => p.shape === 'tri') };
}

describe('F7 Crown of Rime', () => {
  it('runs the outer band first and holds each idle band in place', () => {
    const distance = (beat: number, t: number) => {
      const head = draw(beat, t).heads[0]!;
      return Math.hypot(head.x - inner.x, head.y - inner.y);
    };
    expect(distance(1, 0)).toBeGreaterThan(distance(1, .25));
    expect(distance(1, .25)).toBeGreaterThan(distance(1, .5));
    expect(distance(1, .5)).toBe(distance(1, 1));
    expect(distance(2, 0)).toBe(distance(2, .5));
    expect(distance(2, .5)).toBeGreaterThan(distance(2, .75));
    expect(distance(2, .75)).toBeGreaterThan(distance(2, 1));
  });

  it.each([1, 2])('keeps all inward points and dark corner discs inside band %i', beat => {
    const card = beat === 1 ? outer : inner;
    for (const t of [0, .25, .5, .75, 1]) {
      const { replaced, parts, heads } = draw(beat, t);
      expect(replaced).toBe(true);
      expect(heads.length).toBeGreaterThan(0);
      const corners = parts.filter(p => p.shape === 'disc');
      expect(corners.length).toBe(3 * heads.length);
      for (const head of heads) {
        const a = Math.atan2(head.y - card.y, head.x - card.x);
        expect(Math.cos(head.rot - a)).toBeCloseTo(-1);
        expect(head.colour).toBe(n.palette.bright);
      }
      for (const point of corners) {
        const x = point.x - card.x;
        const y = point.y - card.y;
        const d = Math.hypot(x, y);
        const angle = Math.atan2(y, x) - card.dir;
        expect(point.colour).toBe(n.edge);
        expect(d - point.sx).toBeGreaterThanOrEqual(card.hole);
        expect(d + point.sx).toBeLessThanOrEqual(card.r + 1e-10);
        expect(Math.acos(Math.cos(angle)) + Math.asin(point.sx / d)).toBeLessThan(card.half);
      }
    }
  });

  it.each([1, 2])('steps the active run for reduced motion on beat %i', beat => {
    const start = (beat - 1) / 2;
    const reduced = (t: number) => draw(beat, start + t, REDUCE_MOTION_BIT).heads;
    expect(reduced(.01)).toEqual(reduced(.02));
    expect(reduced(.5)).toEqual(draw(beat, start + .5).heads);
    expect(reduced(.01)).not.toEqual(reduced(.5));
  });

  it('leaves no partial marks when the standard front must take over', () => {
    for (const result of [draw(0, .2), draw(3, .7), draw(1, 0, 0, { ...outer, r: 4.1 }),
      draw(2, 0, 0, { ...inner, kind: 'round' }), draw(2, 0, 0, { ...inner, half: .001 })]) {
      expect(result.replaced).toBe(false);
      expect(result.parts).toEqual([]);
    }
  });
});
