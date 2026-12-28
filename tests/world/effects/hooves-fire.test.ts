import { expect, it } from 'vitest';
import pack from '../../../public/assets/common/pack.json';
import { settingNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { cards } from '../../../src/sim/cards/index';
import { rider } from '../../../src/sim/rider/index';
import { weapons } from '../../../src/sim/weapons/index';
import { mutationLines, trailBandL } from '../../../src/world/effects/index';
import { recorder } from '../../scenes/level/run';
import { rideStraight, still, weaponFixture } from '../../sim/weapons/helper';
import { watch } from '../../sim/weapons/wall_bed';
import { item } from '../marks/raster';

it('keeps the age and endpoints of burning hoofprints through a turn into Scorched Earth', () => {
  const fx = weaponFixture('fireball', 2, 'base', { start: { level: 'LA4.3' }, modules: { rider, cards } });
  const { state, ctx } = fx;
  cards.grant(state, ctx, 'fireball');
  expect(Object.values(state.build.mutation)).toEqual([2]);
  still(fx, -.5, 0).body = 'enemy_la5_glacial_ram';
  const scene = new SceneModel();
  const stamps = () => state.shapes!.filter(s => s.weapon === 'mutation_fire');
  function ride(x: number, y: number, ticks: number) {
    rider.steer(state, ctx, { type: 'steer', x, y, tick: state.clock.tick });
    for (let i = 0; i < ticks; i++) {
      state.clock.tick++;
      rider.move(state, ctx);
      weapons.fire(state, ctx);
      scene.tick(state, ctx.takeEvents());
    }
  }
  ride(1, 0, ctx.ticks(.6));
  const old = stamps().at(-1)!;
  expect(old.shape.kind).toBe('capsule');
  const paint = mutationLines(k => pack.frames[k as keyof typeof pack.frames]).find(l => l.look === 'mutation_fire')!.painter;
  const painted = (id: number) => {
    const rec = recorder();
    for (const q of scene.list(state, 1)) {
      if (q.look !== 'mutation_fire') continue;
      const start = rec.pictures.length;
      paint(q, rec.sink);
      if (q.id === id) return rec.pictures.slice(start).find(p => !p.add && p.alpha > 0);
    }
    return undefined;
  };
  const before = painted(old.id);
  expect(before?.frame).toMatch(/^fx-trail\//);
  for (let rank = fx.slot.rank; rank < settingNumber('rank_cap'); rank++) cards.grant(state, ctx, 'fireball');
  cards.grant(state, ctx, 'relic_grimoire');
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.kind === 'evolve')!);
  expect(Object.values(state.build.mutation)).toEqual([3]);
  ride(0, 1, ctx.ticks(.45));
  expect(stamps().find(s => s.id === old.id)).toEqual(old);
  const newest = stamps().at(-1)!;
  expect(painted(old.id)?.alpha).toEqual(before!.alpha);
  expect(painted(newest.id)?.frame).toMatch(/^fx-trail\//);
  expect(fx.hits.some(h => h.weapon === 'mutation_fire')).toBe(true);
  const shown = () => scene.list(state, 1).filter(q => q.look === 'mutation_fire' && q.endAt === undefined);
  for (const stamp of [old, newest]) {
    const c = stamp.shape;
    if (c.kind !== 'capsule') throw new Error('missing trail');
    expect(shown().find(q => q.id === stamp.id)).toMatchObject({ stateSince: stamp.from, until: stamp.until,
      x: c.x0, y: c.y0, x2: c.x1, y2: c.y1, size: c.r });
  }
  ride(0, 0, old.until + 1 - state.clock.tick);
  expect(painted(old.id)).toBeUndefined();
  expect(shown().some(q => q.id === old.id)).toBe(false);
  expect(shown().some(q => q.id === newest.id)).toBe(true);
});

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
