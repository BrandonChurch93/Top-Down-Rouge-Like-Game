import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { rakeDawn } from '../../../src/world/marks/rake-dawn';
import { item, outside, recorder, sidesOf } from './raster';

const fan = { kind: 'wedge', x: 1, y: -2, dir: 3.08, half: 55*Math.PI/360, r: .75, hole: 0 } as const;

function draw(contactLand: string, now: number, extra: Partial<WorldItem> = {}, dir: number = fan.dir) {
  const { sink, parts } = recorder(.01, now);
  rakeDawn(item('hazard', { card: 'Raking Pair, elite Swarmer', contactLand, liveAt: 20,
    endAt: 26, form: 'live', ...extra }), { ...fan, dir }, sink);
  return parts;
}

it.each(['LA7', 'LA8'])('keeps the %s blade inside each locked fan and holds its quiet pose', land => {
  for (const dir of [fan.dir, fan.dir + 35*Math.PI/180, 0]) {
    for (const now of [20, 21, 22, 23, 24, 25.99]) {
      const parts = draw(land, now, {}, dir);
      expect(parts.length).toBeGreaterThan(0);
      const check = (x: number, y: number) => expect(outside({ ...fan, dir }, x, y)).toBeLessThan(1e-7);
      for (const part of parts) {
        const { sides, arcs } = sidesOf(part);
        for (const edge of sides) {
          check(edge.ax, edge.ay);
          check(edge.bx, edge.by);
        }
        for (const arc of arcs) for (let i = 0; i <= 32; i++) {
          const a = arc.from + (arc.to - arc.from)*i/32;
          check(arc.x + arc.r*Math.cos(a), arc.y + arc.r*Math.sin(a));
        }
      }
    }
  }
  expect(draw(land, 20)).not.toEqual(draw(land, 25));
  const still = { flags: REDUCE_MOTION_BIT };
  expect(draw(land, 20, still)).toEqual(draw(land, 25, still));
  expect(draw(land, 19)).toEqual([]);
  expect(draw(land, 26)).toEqual([]);
  expect(draw(land, 21, { seen: 'spent' })).toEqual([]);
  expect(draw(land, 21, { edges: true })).toEqual([]);
  expect(draw(land, 21, { card: 'Hook, Swarmer' })).toEqual([]);
});

it('reserves the sickle and sword for their own lands', () => {
  expect(draw('LA6', 21)).toEqual([]);
  expect(draw('LA7', 21)).not.toEqual(draw('LA8', 21));
});
