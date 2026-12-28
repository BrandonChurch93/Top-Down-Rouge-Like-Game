import { expect, it } from 'vitest';
import { rakeSouth } from '../../../src/world/marks/rake-south';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { item, outline, outside, recorder, type Part } from './raster';

function rim(p: Part) {
  if (p.shape === 'box' || p.shape === 'disc') return outline(p);
  const at = (u: number, v: number) => ({
    x: p.x + u*p.sx*Math.cos(p.rot) - v*p.sy*Math.sin(p.rot),
    y: p.y + u*p.sx*Math.sin(p.rot) + v*p.sy*Math.cos(p.rot),
  });
  if (p.shape === 'tri') return [at(.5, 0), at(-.5, -.5), at(-.5, .5)];
  return Array.from({ length: 33 }, (_, i) => {
    const a = (i / 16 - 1) * p.p0;
    return at(Math.cos(a), Math.sin(a));
  });
}

it('keeps the hook and pincers inside each newly locked Raking Pair fan', () => {
  for (const contactLand of ['LA3', 'LA4']) for (const lock of [0, 1]) {
    const liveAt = 30 + lock * 71;
    const fan = { kind: 'wedge', x: 3, y: -4, dir: 2.9 + lock * 35*Math.PI/180,
      r: .75, hole: 0, half: 55*Math.PI/360 } as const;
    function draw(age: number, flags = 0) {
      const { sink, parts } = recorder(.01, liveAt + age);
      rakeSouth(item('hazard', { card: 'Raking Pair, elite Swarmer', form: 'live',
        contactLand, liveAt, endAt: liveAt + 6, flags }), fan, sink);
      return parts;
    }
    expect(draw(-1)).toEqual([]);
    expect(draw(6)).toEqual([]);
    expect(draw(0)).not.toEqual(draw(5));
    expect(draw(0, REDUCE_MOTION_BIT)).toEqual(draw(5, REDUCE_MOTION_BIT));
    for (let tick = 0; tick < 6; tick++) {
      const parts = draw(tick);
      expect(parts.some(p => p.shape === (contactLand === 'LA3' ? 'sector' : 'tri'))).toBe(true);
      expect(Math.max(...parts.flatMap(rim).map(p => outside(fan, p.x, p.y)))).toBeLessThan(1e-7);
    }
  }
});
