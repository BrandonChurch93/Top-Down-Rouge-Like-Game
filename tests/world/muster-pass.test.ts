import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { buildModules, createSim, firstRideStart, STEER_GRID } from '../../src/sim/index';
import { warlordOwn } from '../../src/sim/boss/warlord';
import { frameInfo, register, unregister } from '../../src/world/index';
import { installBodies } from '../../src/world/bodies';
import { drop, hold } from '../../src/world/sheets/pack';
import { recorder } from '../scenes/level/run';
import { StandRider } from '../sim/integration/bed';

it('forms the Keep guards on the wall, then marches them past the mounted rider at release', ({ onTestFinished }) => {
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  hold(pack);
  onTestFinished(() => drop(pack));
  installBodies({ frameInfo, paint(name, kind, look, form, painter) {
    if (name !== 'la1' || form !== 'regular') return;
    register(kind, look, form, painter);
    onTestFinished(() => unregister(kind, look, form));
  } });
  const level = 'LA1.10', rider = new StandRider(), scene = new SceneModel();
  const sim = createSim({ ...firstRideStart(), level, firstRun: false, keptAlive: true }, 20261202, 'computer', buildModules());
  const { state, ctx } = sim;
  state.clock.wave = ctx.ticks(ctx.data.level(level).fights[0]!.atS) - 1;
  const formed = new Set<string>(), marching = new Set<string>();
  let hit = false, passed = false;
  for (let i = 0; i < ctx.ticks(30); i++) {
    const f = state.boss, inputs = rider.inputs(state);
    if (f?.stage === 'fight' && f.ring && !state.run.overlay) {
      const o = warlordOwn(f), u = Math.cos(o.aim), v = Math.sin(o.aim);
      const dx = state.rider.pos.x - f.ring.x, dy = state.rider.pos.y - f.ring.y;
      // Ride across to the aisle, then against the march while aiming at a real guard.
      const step = o.gap - (dx * v - dy * u);
      const forward = o.phase === 'strike' && dx * u + dy * v > -2 ? -1 : 0;
      const scale = o.attack === 'muster' ? STEER_GRID / Math.max(1, Math.hypot(step, forward)) : 0;
      inputs.push({ type: 'steer', x: Math.round((step * v + forward * u) * scale), y: Math.round((-step * u + forward * v) * scale) });
      const guard = state.enemies.find(e => e.form === 'helper') ?? state.enemies.find(e => e.id === f.enemyId);
      if (guard) {
        const x = guard.pos.x - state.rider.pos.x, y = guard.pos.y - state.rider.pos.y;
        inputs.push({ type: 'face', x: Math.round(x * 100), y: Math.round(y * 100), side: x > 0 ? 1 : -1 });
      }
      if (o.attack === 'muster' && o.phase === 'recovery') {
        passed = Math.abs(step) < .1;
        break;
      }
    }
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    if (state.boss?.stage !== 'fight' || warlordOwn(state.boss).attack !== 'muster') continue;
    if (events.some(e => e.type === 'enemyHit' && e.weapon === 'greatsword')) hit = true;
    for (const q of scene.list(state, 1)) {
      if (q.pale === undefined || q.kind !== 'enemy') continue;
      const rec = recorder();
      layItem(q, { ...rec.sink, now: state.clock.tick }, undefined, false, state);
      const frame = rec.pictures.find(p => p.frame.includes('/move-'))!.frame;
      if (warlordOwn(state.boss).phase === 'tell') {
        expect(frame).toMatch(/\/move-1$/);
        formed.add(q.look);
      } else if (frame.endsWith('/move-2')) marching.add(q.look);
    }
  }
  expect(formed.size).toBe(3);
  expect(marching).toEqual(formed);
  expect(hit && passed).toBe(true);
});
