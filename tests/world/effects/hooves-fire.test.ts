import { expect, it } from 'vitest';
import pack from '../../../public/assets/common/pack.json';
import { settingNumber } from '../../../src/data/index';
import { weapons } from '../../../src/sim/weapons/index';
import { mutationLines, trailBandL } from '../../../src/world/effects/index';
import { rideStraight, still, weaponFixture } from '../../sim/weapons/helper';
import { watch } from '../../sim/weapons/wall_bed';
import { item } from '../marks/raster';

it('shows a damaging Blazing Hooves print even when the mount stops before a second stamp', () => {
  const fx = weaponFixture('fireball', Math.ceil(settingNumber('rank_cap') / 2), 'base', { start: { level: 'LA4.3' } });
  weapons.rebuild(fx.state, fx.ctx);
  expect(Object.values(fx.state.build.mutation)).toEqual([2]);
  still(fx, 0, 0);
  rideStraight(fx);
  const rider = fx.state.rider;
  const start = fx.state.clock.tick;
  const { shapes } = watch(fx, fx.ctx.ticks(1), () => {
    if (fx.state.clock.tick > start) rider.prev = { ...rider.pos };
  });
  const hit = fx.hits.find(h => h.weapon === 'mutation_fire')!;
  const prints = shapes[hit.tick - start]!.filter(s => s.weapon === hit.weapon);
  expect(prints).toHaveLength(1);
  const sh = prints[0]!, c = sh.shape;
  if (c.kind !== 'capsule') throw new Error('missing hoof capsule');
  expect([c.x0, c.y0]).toEqual([c.x1, c.y1]);
  const frames = pack.frames;
  const paint = mutationLines(k => frames[k as keyof typeof frames]).find(l => l.look === sh.weapon)!.painter;
  const stamp = item('shape', { id: sh.id, look: sh.weapon, state: sh.phase, stateSince: sh.from,
    until: sh.until, shape: c.kind, x: c.x0, y: c.y0, x2: c.x1, y2: c.y1, size: c.r });
  const draw = (now: number, ended = false) => {
    const widths: number[] = [];
    paint(ended ? { ...stamp, endAt: sh.until } : stamp, { now, add() {},
      picture(key, x, y, w, h, _rot, _rgb, alpha, _ax, _ay, glow) {
        if (glow || !alpha) return;
        expect(key).toBe('fx-trail/soft-ab');
        expect([x, y]).toEqual([c.x0, c.y0]);
        expect(h * trailBandL() / frames['fx-trail/soft-ab'].hL).toBeCloseTo(2 * c.r);
        widths.push(w);
      } });
    return widths;
  };
  expect(draw(hit.tick)).toEqual([2 * c.r]);
  expect(draw(sh.until + 1, true)).toEqual([]);
});
