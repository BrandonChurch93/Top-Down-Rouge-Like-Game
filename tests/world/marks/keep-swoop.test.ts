import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { asWorldItem } from '../../../src/scenes/level/kinds';
import type { PictureSink } from '../../../src/scenes/level/table';
import { skylordOwn } from '../../../src/sim/boss/skylord';
import { hazard } from '../../../src/world/marks/paint';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { bossFixture, enter, rideTo, until } from '../../sim/boss/helpers';
import { fightOf } from '../../sim/boss/role-helpers';
import { recorder } from './raster';

it('keeps the in-ring Gargoyle claw on the live Swoop as it reaches the Keep wall', () => {
  const where = fightOf('Skylord', false, 1);
  const f = bossFixture({ level: where.level, rider: true });
  enter(f, where.fight);
  const { state, ctx } = f;
  const ring = state.boss!.ring!, role = skylordOwn(state.boss!);
  until(f, () => role.attack === 'drop' && role.phase === 'tell', 'block lock');
  rideTo(f, { x: ring.x, y: ring.y - ring.r + ctx.data.number('rider_body_radius_L') });
  until(f, () => role.attack === 'swoop' && role.phase === 'strike' && state.clock.tick === role.until - 1, 'wall contact');
  const model = new SceneModel();
  model.tick(state, []);
  const ground = model.list(state, 1).find(i => i.kind === 'hazard' && i.id === role.hazard && !i.edges && !i.line)!;
  const box = ground.liveBox!;
  expect(Math.hypot(box.x + box.hx - ring.x, box.y + box.hy - ring.y)).toBeCloseTo(ring.r);
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  let claws = 0;
  const draw: PictureSink = { ...recorder(.008, state.clock.tick).sink,
    part(name, x, y, _sx, _sy, rot, _tint, _alpha, _ax, _ay, _add, l, t, r, b) {
      expect(name).toBe('body-la1-battlement-gargoyle/swoop-strike-1');
      const half = Math.hypot(box.hx, box.hy);
      for (const u of [l-x, r-x]) for (const v of [t-y, b-y]) {
        const px = x + u*Math.cos(rot) - v*Math.sin(rot);
        const py = y + u*Math.sin(rot) + v*Math.cos(rot);
        expect(Math.hypot(px-ring.x, py-ring.y)).toBeLessThan(ring.r);
        expect(Math.abs((px-box.x)*box.hx + (py-box.y)*box.hy)).toBeLessThan(half*half);
        expect(Math.abs((py-box.y)*box.hx - (px-box.x)*box.hy)).toBeLessThan(box.w*half);
      }
      claws++;
    } };
  hold(pack);
  try { hazard(asWorldItem(ground), draw); } finally { drop(pack); }
  const hp = state.rider.hp;
  ctx.modules.rider.takeHits(state, ctx);
  expect(state.rider.hp).toBeLessThan(hp);
  expect(claws).toBe(1);
});
