import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyId, hostOf } from '../../../src/sim/enemies/index';
import { RIDGE_CARRIERS, ridgeSolid, ridges } from '../../../src/sim/enemies/ridges';
import { comingRidge } from '../../../src/world/marks/coming-ridge';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from './raster';

it('packs inward from the actual oblique Cut-in ridge tips and hands off before collision', () => {
  const bed = makeBed();
  const { state, ctx } = bed;
  const { x, y } = state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA4', RIDGE_CARRIERS[0]!), 'regular', { x: x - state.view.w * 4, y });
  ridges.ended!(state, ctx, hostOf(state, ctx), e, {
    at: { x: x + 3, y }, dir: { x: .6, y: .8 }, card: 'Cut-in, Pack Flanker', blocked: false,
  });
  const h = state.hazards.find(v => v.effect === 'solid')!;
  const s = ridgeSolid(h);
  if (s.kind !== 'capsule') throw new Error('expected a ridge capsule');
  const scene = new SceneModel();
  scene.tick(state, []);
  const mark = scene.list(state, 0).find(v => v.kind === 'warning' && v.id === h.id)!;
  const draw = (t: number, flags = 0, form = mark.form) => {
    const { parts, sink } = recorder();
    comingRidge({ ...mark, t, flags, form }, sink);
    return parts;
  };
  const half = Math.hypot(s.hx, s.hy);
  const early = draw(0), heaps = draw(.55), late = draw(.98);
  for (const side of [-1, 1]) {
    const distance = (p: typeof early[number]) => Math.hypot(p.x - s.x - side * s.hx, p.y - s.y - side * s.hy);
    expect(Math.min(...early.map(distance))).toBeLessThan(.05);
    expect(Math.min(...late.map(distance))).toBeGreaterThan(.15);
  }
  expect(Math.max(...late.map(p => p.sx))).toBeGreaterThan(Math.max(...heaps.map(p => p.sx)));
  for (const p of [...early, ...heaps, ...late]) {
    const dx = p.x - s.x, dy = p.y - s.y;
    expect(Math.abs(dx * s.hy - dy * s.hx) / half + p.sy / 2).toBeLessThan(s.r);
    expect(Math.abs(dx * s.hx + dy * s.hy) / half + p.sx / 2).toBeLessThan(half + s.r);
    expect(p.rot).toBeCloseTo(Math.atan2(s.hy, s.hx));
  }
  expect(draw(.4, REDUCE_MOTION_BIT)).toEqual(draw(.6, REDUCE_MOTION_BIT));
  expect(draw(1, 0, 'live')).toEqual([]);
});
