import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from './raster';

it('launches the regular Iron Juggernaut with the painted furnace and stripe on the same advancing edge', () => {
  const sim = createSim({ ...firstRideStart(), level: 'LA6.3', firstRun: false }, 4, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  const ram = ctx.modules.enemies.spawn(state, ctx, { body: 'enemy_la6_iron_juggernaut', form: 'regular',
    pos: { x: state.rider.pos.x - 3, y: state.rider.pos.y }, hpMult: 1, hp: 10000, slot: -1 });
  for (let i = 0; i < ctx.ticks(5) && ram.act?.state !== 'strike'; i++) scene.tick(state, sim.step([]).events);
  const lane = state.hazards.find(h => h.ownerId === ram.id && h.phase === 'live' && h.attack === 'Ram')!;
  const row = scene.list(state, .5).find(q => q.kind === 'hazard' && q.id === lane.id && !q.line && !q.edges)!;
  const box = row.liveBox!;
  expect(box.hy).toBeGreaterThan(box.w); // long axis runs across the lane at launch
  expect(box.x + box.w).toBeCloseTo(ram.pos.x);
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const { sink, parts } = recorder(1 / 96, state.clock.tick + .5);
  const cuts: string[] = [];
  const draw: PictureSink = { ...sink, part(key, _x, _y, _sx, _sy, turn, _t, _a, _ax, _ay, _add, x0, y0, x1, y1) {
    cuts.push(key);
    expect(turn).toBeCloseTo(0);
    expect(x0).toBeGreaterThan(box.x - box.w);
    expect(x1).toBeCloseTo(ram.pos.x, 2);
    expect(y0).toBeGreaterThan(box.y - box.hy);
    expect(y1).toBeLessThan(box.y + box.hy);
  } };
  hold(pack);
  try { hazard(row, draw); } finally { drop(pack); }
  expect(cuts).toEqual(['field-la6/enemy_la6_iron_juggernaut_strike']);
  const crest = parts.find(p => p.shape === 'box' && p.colour === paintNumbers().palette.bright &&
    Math.abs(p.sy - 2 * box.hy) < 1e-6 && Math.abs(p.rot) < 1e-6)!;
  expect(crest.x + crest.sx / 2).toBeCloseTo(ram.pos.x);
});
