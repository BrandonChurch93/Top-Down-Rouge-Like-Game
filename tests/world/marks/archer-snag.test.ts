import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { slowShare } from '../../../src/sim/rider/words';
import { warning } from '../../../src/world/marks/paint';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from './raster';

it('opens painted barbs at a Thorn Archer bolt terminal only while the disk slows', () => {
  const sim = createSim({ ...firstRideStart(), level: 'LA2.1', firstRun: false }, 4, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  const step = (y = 0) => scene.tick(state, sim.step([{ type: 'steer', x: 0, y }]).events);
  step(1);
  const archer = ctx.modules.enemies.spawn(state, ctx, { body: 'enemy_la2_thorn_archer', form: 'regular',
    pos: { x: state.rider.pos.x + 3, y: state.rider.pos.y }, hpMult: 1, hp: 10000, slot: -1 });
  const patch = () => state.hazards.find(h => h.ownerId === archer.id && h.effect === 'slow');
  for (let i = 0; i < ctx.ticks(8) && !patch(); i++) step();
  const h = patch();
  if (h?.shape.kind !== 'circle') throw Error('Missing bolt terminal');
  const { x, y, r } = h.shape;
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const draw = () => {
    const row = scene.list(state, 1).find(q => q.kind === 'warning' && q.id === h.id)!;
    expect(row.look).toBe('neutral');
    const { sink } = recorder(.01, state.clock.tick);
    const barbs: number[] = [];
    const out: PictureSink = { ...sink, part(name, px, py, _sx, _sy, _rot, _tint, _alpha, _ax, _ay, _add, x0, y0) {
      const d = Math.hypot(px - x, py - y);
      if (name.endsWith('root_creeper_strike') && d > .5 * r) barbs.push(d + Math.hypot(px - x0, py - y0));
    } };
    warning(row, out);
    return barbs;
  };
  hold(pack);
  try {
    while (state.clock.tick < h.liveAt - 1) step();
    expect(draw()).toEqual([]);
    step();
    expect(slowShare(state.hazards, { x, y })).toBe(ctx.data.number('BriarSpeedShare'));
    const barbs = draw();
    expect(barbs).toHaveLength(3);
    expect(Math.max(...barbs)).toBeLessThan(r);
    while (state.clock.tick < h.endAt) step();
    expect(draw()).toEqual([]);
  } finally { drop(pack); }
});
