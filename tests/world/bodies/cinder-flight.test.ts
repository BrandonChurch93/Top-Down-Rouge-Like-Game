import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { CINDER, shotPainter } from '../../../src/world/effects/shots';
import type { PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../../scenes/level/run';
import { made, put, standOutStart, step } from '../../sim/weapons/made_loop';

it('keeps the visible cinder on its damage path after the Acolyte falls, through one rider hit', () => {
  const run = made('LA6.2', null);
  standOutStart(run);
  const { state, ctx } = run.sim, scene = new SceneModel();
  const shooter = put(run, 'enemy_la6_cinder_acolyte', { x: state.rider.pos.x + 3.6, y: state.rider.pos.y });
  const pack: PackJson = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = shotPainter(key => pack.frames[key]);
  const flight = () => state.hazards.find(h => h.ownerId === shooter.id && h.own['hand'] === 'skirmisher.shot');
  for (let i = 0; i < ctx.ticks(4) && !flight(); i++) scene.tick(state, step(run));
  const bolt = flight()!;
  const row = () => scene.list(state, 1).find(q => q.kind === 'shot' && q.id === bolt.id);
  function checkFlight() {
    if (bolt.shape.kind !== 'capsule') throw Error('Expected a swept cinder');
    const shot = row();
    expect(shot).toMatchObject({ by: shooter.body, x: bolt.shape.x1, y: bolt.shape.y1 });
    const { sink, pictures } = recorder();
    paint(shot!, { ...sink, now: state.clock.tick });
    expect(pictures.some(p => p.frame === CINDER && p.alpha > 0)).toBe(true);
  }
  checkFlight();
  scene.tick(state, step(run));
  run.modules.enemies.kill(state, ctx, shooter.id, null);
  scene.tick(state, ctx.takeEvents());
  let hits = 0, visible = 0;
  for (let i = 0; i < ctx.ticks(1); i++) {
    const events = step(run);
    scene.tick(state, events);
    hits += events.filter(e => e.type === 'riderHit' && e.from === shooter.id && e.attack === bolt.attack).length;
    if (hits) expect(row()).toBeUndefined();
    else {
      checkFlight();
      visible++;
    }
  }
  expect(visible).toBeGreaterThan(0);
  expect(hits).toBe(1);
});
