import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { arenaBandL } from '../../src/scenes/level/kinds';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { runnerOwn } from '../../src/sim/boss/runner';
import { hold } from '../../src/world/sheets/pack';
import { made, step } from '../sim/weapons/made_loop';
import { recorder } from './marks/raster';

it('keeps the escaped Tithe-Rider bounding until the mount clears the outer gate face', () => {
  for (const pack of ['common', 'la6']) hold(JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')));
  const run = made('LA6.7', null);
  const { state, ctx } = run.sim;
  const scene = new SceneModel();
  state.due.bossWarning = 1;
  run.modules.boss.warning(state, ctx);
  let escaped = false, gone = false, clear = -Infinity;
  const bends = new Set<number>();
  for (let i = 0; i < ctx.ticks(15); i++) {
    const events = step(run);
    scene.tick(state, events);
    if (state.boss?.stage === 'fight') {
      const role = runnerOwn(state.boss);
      if (role.phase === 'run') role.lived = ctx.ticks(30) - 1;
    }
    if (events.some(e => e.type === 'bossEscaped')) escaped = true;
    if (!escaped) continue;
    const list = scene.list(state, .5);
    const body = list.find(q => q.kind === 'enemy' && q.look === 'enemy_la6_ashen_tithe_rider');
    if (!body) { gone = true; break; }
    const wall = list.find(q => q.kind === 'arenaWall')!;
    const gate = wall.gates!.find(g => g.open)!;
    const x = body.x - wall.x, y = body.y - wall.y;
    expect(x * Math.sin(gate.dir) - y * Math.cos(gate.dir)).toBeCloseTo(0, 1);
    clear = x * Math.cos(gate.dir) + y * Math.sin(gate.dir) - wall.size - arenaBandL();
    const { sink } = recorder(1 / 23, state.clock.tick + .5);
    layItem(body, { ...sink, picture(key, ...args) {
      if (key.endsWith('/enemy_la6_ashen_tithe_rider') && args[11]) bends.add(args[11].dx);
    } }, undefined, false, state);
    if (bends.size === 1) {
      scene.setReduceMotion(true);
      const still = scene.list(state, .5).find(q => q.kind === 'enemy' && q.look === body.look)!;
      layItem(still, { ...sink, picture(_key, ...args) { expect(args[11]).toBeUndefined(); } }, undefined, false, state);
      scene.setReduceMotion(false);
    }
  }
  expect(gone).toBe(true);
  expect(clear).toBeGreaterThan(.5);
  expect(bends.size).toBeGreaterThan(1);
});
