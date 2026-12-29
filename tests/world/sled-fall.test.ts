import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { STEER_GRID } from '../../src/sim/contract';
import { buildModules, createSim, firstRideStart } from '../../src/sim';
import { register, unregister } from '../../src/world';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { StandRider } from '../sim/integration/bed';
import { recorder } from './marks/raster';

it('keeps released Stalkers off the fallen sled through the mounted war chest pickup', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
  hold(pack);
  const look = 'enemy_la5_draugr_sled_robber', paint = fieldPainter(look)!;
  register('enemy', look, 'boss', paint);
  onTestFinished(() => { unregister('enemy', look, 'boss'); drop(pack); });
  const start = firstRideStart(), level = 'LA5.3', modules = buildModules();
  let hit = false, stalled = false, fallen = false, chest = -1;
  const sim = createSim({ ...start, level, firstRun: false }, 20261204, 'computer',
    { ...modules, weapons: { ...modules.weapons, fire(state, ctx) {
      const f = state.boss;
      if (f?.stage !== 'fight' || (hit && !stalled)) return;
      const boss = state.enemies.find(e => e.id === f.enemyId)!;
      expect(boss.targetable).toBe(true);
      if (!hit && Math.hypot(boss.pos.x-state.rider.pos.x, boss.pos.y-state.rider.pos.y) > 4) return;
      ctx.modules.enemies.damage(state, ctx, { enemyId: boss.id, amount: Math.ceil(boss.maxHp * (hit ? 2 : .58)),
        weapon: start.loadout.starter, crit: false });
      hit = true;
    } } });
  const { state, ctx } = sim, scene = new SceneModel(), rider = new StandRider();
  const fights = ctx.data.level(level).fights, index = fights.findIndex(f => f.row.role === 'Runner');
  state.fightsDone = fights.slice(0, index).map((_, i) => i);
  state.clock.wave = ctx.ticks(fights[index]!.atS) - 1;
  for (let i = 0; i < ctx.ticks(35); i++) {
    const goal = state.field.chests.find(c => c.id === chest)?.pos ??
      state.enemies.find(e => e.id === state.boss?.enemyId)?.pos;
    const angle = goal && Math.atan2(goal.y - state.rider.pos.y, goal.x - state.rider.pos.x);
    const events = sim.step(state.run.overlay || angle === undefined ? rider.inputs(state) : [
      { type: 'steer', x: Math.round(STEER_GRID*Math.cos(angle)), y: Math.round(STEER_GRID*Math.sin(angle)) },
    ]).events;
    scene.tick(state, events);
    for (const e of events) {
      if (e.type === 'chestDropped' && e.source === 'war') chest = e.id;
      if (e.type === 'chestCollected' && e.id === chest) {
        expect(fallen).toBe(true);
        return;
      }
    }
    const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.look === look);
    if (row?.cutLoose?.phase === 'stall') stalled = true;
    if (row?.deadAt === undefined) continue;
    const { sink } = recorder(.01, state.clock.tick);
    const clipped = { ...sink, picture(key: string) { expect(key).not.toContain(look); },
      part(key: string) { if (key.endsWith(look + '_fall')) fallen = true; } };
    paint(row, clipped);
  }
  throw Error('Missing war chest pickup: ' + JSON.stringify({ hit, stalled, fallen, chest, stage:state.boss?.stage, sled:state.boss?.own['runner.la5'],hp:state.enemies.find(e=>e.form==='boss')?.hp }));
});
