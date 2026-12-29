import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { lookFor } from '../../../src/world/index';
import { SHADOW_FRAME } from '../../../src/world/bodies/regular';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { StandRider } from '../../sim/integration/bed';
import { TEST_WEAPON } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';

it('plants the regular Wyvern on its targetable shadow at bridge touchdown even with reduced motion', () => {
  const sim = createSim({ ...firstRideStart(), level: 'LA5.5', firstRun: false }, 4, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  const rider = new StandRider({ type: 'steer', x: 0, y: 1 });
  const rail = ctx.data.number('bridge_width_L') / 2;
  state.rider.pos.y = rail - ctx.data.number('rider_body_radius_L');
  const hits: number[] = [];
  const step = () => {
    const { events } = sim.step(rider.inputs(state));
    for (const e of events) if (e.type === 'riderHit' && e.attack === 'Dive') hits.push(state.clock.tick);
    scene.tick(state, events);
  };
  step();
  const bird = ctx.modules.enemies.spawn(state, ctx, { body: 'enemy_la5_crag_wyvern', form: 'regular',
    pos: { x: state.rider.pos.x, y: state.rider.pos.y - 2.4 }, hpMult: 1, hp: 10000, slot: -1 });
  const packs: PackJson[] = ['common', 'la5'].map(p => JSON.parse(readFileSync('public/assets/' + p + '/pack.json', 'utf8')));
  packs.forEach(p => hold(p));
  try {
    for (let i = 0; i < 300 && !bird.act; i++) step();
    const ring = state.hazards.find(h => h.ownerId === bird.id && h.mark?.kind === 'dive');
    if (ring?.shape.kind !== 'circle') throw Error('missing bridge dive');
    expect(ring.shape.y + ring.shape.r).toBeGreaterThan(rail);
    const draw = (quiet: boolean) => {
      scene.setReduceMotion(quiet);
      const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === bird.id)!;
      const pics: Parameters<WorldSink['picture']>[] = [];
      const { sink } = recorder(1/64, state.clock.tick);
      sink.picture = (...args) => pics.push(args);
      lookFor(row.kind, row.look, row.form)!(row, sink);
      expect(bird.targetable).toBe(true);
      expect(bird.contact).toBe(false);
      expect(pics.find(p => p[0] === SHADOW_FRAME)![2]).toBeCloseTo(bird.pos.y);
      return pics;
    };
    while (state.clock.tick < ring.liveAt - 1) step();
    const descent = draw(true);
    expect(descent.some(p => p[0] === 'body-ice/chunk')).toBe(false);
    expect(descent.find(p => p[0].endsWith('crag_wyvern_strike'))![12]?.pins).toBeUndefined();
    expect(bird.pose).toBe('air');
    step();
    expect(bird.pos.y).toBeCloseTo(ring.shape.y);
    for (const quiet of [false, true]) {
      const pics = draw(quiet);
      expect(pics.some(p => p[0] === 'body-ice/chunk')).toBe(true);
      const body = pics.find(p => p[0] === 'field-la5/' + bird.body + '_strike')!;
      const toe = body[12]?.pins?.points.find(p => p.u === 61/192 && p.v === 78/108);
      const dx = (61/192 + (toe?.du ?? 0) - .5) * body[3];
      const dy = (78/108 + (toe?.dv ?? 0) - 1) * body[4];
      expect(body[2] + dx * Math.sin(body[5]) + dy * Math.cos(body[5])).toBeCloseTo(ring.shape.y);
    }
    while (state.clock.tick < ring.endAt) step();
    expect(bird.act?.state).toBe('recover');
    expect(draw(true).some(p => p[0] === 'body-ice/chunk')).toBe(false);
    expect(hits).toEqual([ring.liveAt]);
    expect(ctx.modules.enemies.damage(state, ctx, { enemyId: bird.id, amount: 1, weapon: TEST_WEAPON, crit: false }).dealt).toBeGreaterThan(0);
  } finally { packs.forEach(p => drop(p)); }
});
