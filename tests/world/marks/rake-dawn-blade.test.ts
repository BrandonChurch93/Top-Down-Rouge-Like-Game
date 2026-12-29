import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { holedSink } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { rakeDawn } from '../../../src/world/marks/rake-dawn';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { inPart, item, outside, recorder } from './raster';

it('mirrors the painted Acolyte edge with its striking hand inside each locked LA8 rake', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  const hit = item('hazard', { card: 'Raking Pair, elite Swarmer', contactLand: 'LA8',
    liveAt: 20, endAt: 26, form: 'live' });
  const draw = (dir: number, now: number, half = 55*Math.PI/360, flags = 0, cut = false) => {
    const fan = { kind: 'wedge' as const, dir, half, x: 1, y: -2, r: .75, hole: 0 };
    const { sink, parts } = recorder(.01, now);
    const faces: Parameters<WorldSink['picture']>[] = [];
    sink.picture = (...args) => { faces.push(args); };
    const target = cut ? holedSink(sink, { x: 1.51, y: -2, ux: 1, uy: 0, half: .01, wide: .01 }, .001) : sink;
    rakeDawn({ ...hit, flags }, fan, target);
    return { fan, parts, faces };
  };
  const bare = draw(0, 20);
  expect(bare.faces).toHaveLength(0);
  expect(bare.parts).toHaveLength(8);
  hold(pack);
  try {
    expect(draw(0, 20).parts).toEqual(bare.parts.slice(0, 2));
    for (const dir of [0, 3.08]) for (const half of [.16, 55*Math.PI/360]) {
      const start = draw(dir, 20, half).parts[0]!.rot;
      for (const now of [20, 22, 25.99]) {
        const { fan, parts, faces } = draw(dir, now, half);
        expect(faces).toHaveLength(1);
        const face = faces[0]!, [key,x,y,w,h,a] = face;
        expect(key).toBe('field-la8/enemy_la8_marble_acolyte_strike');
        expect(Math.sign(w)).toBe(Math.sign(start-dir));
        expect(a + Math.PI/2).toBeCloseTo(parts[0]!.rot);
        for (const { u,v,du,dv } of face[12]!.pins!.points) {
          const dx = (u+du-.5)*w, dy = (v+dv-.5)*h;
          const px = x + dx*Math.cos(a) - dy*Math.sin(a), py = y + dx*Math.sin(a) + dy*Math.cos(a);
          expect(parts.some(p => inPart(p, px, py))).toBe(true);
          expect(outside(fan, px, py)).toBeLessThan(1e-7);
        }
      }
      expect(draw(dir, 20, half, REDUCE_MOTION_BIT)).toEqual(draw(dir, 25, half, REDUCE_MOTION_BIT));
    }
    const wall = draw(0, 20, .48, REDUCE_MOTION_BIT, true);
    expect(wall.faces).toHaveLength(0);
    expect(wall.parts.some(p => p.colour === 0xffedbe)).toBe(true);
    for (const now of [19, 26]) expect(draw(0, now).faces).toHaveLength(0);
  } finally { drop(pack); }
});
