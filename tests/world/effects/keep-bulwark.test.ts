import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { STEER_GRID } from '../../../src/sim/contract/index';
import { ANY, register, unregister } from '../../../src/world';
import { bulwarkPainter } from '../../../src/world/effects';
import type { PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../../scenes/level/run';
import { made, put, standOutStart, step } from '../../sim/weapons/made_loop';

it('braces once on a visible rear quarrel after the Keep Crossbowman falls', ({ onTestFinished }) => {
  const look = 'iron_bulwark';
  const pack: PackJson = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = bulwarkPainter(key => pack.frames[key]);
  register('shape', look, ANY, paint);
  onTestFinished(() => unregister('shape', look, ANY));
  const run = made('LA1.3', { id: look, rank: 1, form: 'base' });
  standOutStart(run);
  const { state, ctx } = run.sim, scene = new SceneModel();
  const { x, y } = state.rider.pos;
  const shooter = put(run, 'enemy_la1_brigand_crossbowman', { x: x - 4, y });
  const active = () => state.hazards.find(h => h.ownerId === shooter.id && h.attack === 'Single Bolt' && h.phase === 'live');
  for (let i = 0; i < ctx.ticks(4) && !active(); i++) scene.tick(state, step(run));
  const bolt = active()!;
  expect(scene.list(state, 1).some(q => q.kind === 'shot' && q.id === bolt.id)).toBe(true);
  scene.tick(state, step(run));
  run.modules.enemies.kill(state, ctx, shooter.id, null);
  scene.tick(state, ctx.takeEvents());
  let blocks = 0, riding = false;
  const hp = state.rider.hp;
  for (let i = 0; i < ctx.ticks(1); i++) {
    if (bolt.shape.kind === 'capsule' && bolt.shape.x1 > x - 1.5) riding = true;
    const { events } = run.sim.step([{ type: 'steer', x: riding ? STEER_GRID : 0, y: 0 }]);
    scene.tick(state, events);
    expect(events.some(e => e.type === 'riderHit')).toBe(false);
    const rows = scene.list(state, 1);
    if (events.some(e => e.type === 'weaponFired' && e.weapon === look && e.beat === 'block')) {
      blocks++;
      expect(state.rider.pos.x).toBeGreaterThan(x);
      expect(events.some(e => e.type === 'weaponFired' && e.weapon === look && e.beat === 'fire')).toBe(true);
      const brace = rows.find(r => r.look === look && r.state === 'block')!;
      const { sink, pictures } = recorder();
      paint(brace, { ...sink, now: state.clock.tick });
      const shield = pictures.find(p => p.frame === 'rider/iron_bulwark')!;
      expect(shield.x).toBeLessThan(brace.x2);
      expect(pictures.some(p => p.frame === 'fx-steel/guard-1' && p.x < shield.x)).toBe(true);
    }
    expect(rows.some(q => q.kind === 'shot' && q.id === bolt.id)).toBe(blocks === 0);
  }
  expect(blocks).toBe(1);
  expect(state.rider.hp).toBe(hp);
  expect(run.slot!.own['charges']).toBe(0);
});
