import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { bombardierOwn } from '../../src/sim/boss/bombardier';
import { hammerOf } from '../../src/sim/boss/bombardier-la6';
import { STEER_GRID } from '../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { drop, hold } from '../../src/world/sheets/pack';
import { StandRider } from '../sim/integration/bed';
import { recorder } from './marks/raster';

function ingotBowl() {
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  hold(pack);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA6.7', firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  const scene = new SceneModel(), rider = new StandRider();
  state.clock.wave = ctx.ticks(ctx.data.level('LA6.7').fights[0]!.atS) - 1;
  const step = (x = 0, y = 0) => scene.tick(state, sim.step(state.run.overlay ? rider.inputs(state) : [{
    type: 'steer', x: Math.round(x * STEER_GRID), y: Math.round(y * STEER_GRID),
  }]).events);
  for (let i = 0; i < 1500; i++) {
    if (state.boss?.stage === 'fight' && bombardierOwn(state.boss).attack === 'roll') break;
    step();
  }
  const fight = state.boss!, loop = bombardierOwn(fight), hammer = hammerOf(state, fight)!;
  expect([loop.attack, loop.phase]).toEqual(['roll', 'tell']);
  const { x0, x1, y0, y1 } = loop.roll;
  const angle = Math.atan2(y1 - y0, x1 - x0);
  return { sim, state, scene, step, fight, loop, hammer, angle, x0, x1 };
}

it('holds Hammer on the locked Ingot Bowl lane after the rider cuts behind him', () => {
  const { state, scene, step, fight, loop, hammer, angle, x0, x1 } = ingotBowl();
  const hp = state.rider.hp;
  const painted = new Set<string>();
  for (let i = 0; i < 300 && loop.phase !== 'recovery'; i++) {
    const rows = scene.list(state, .5);
    const body = rows.find(q => q.kind === 'enemy' && q.id === hammer.id)!;
    expect(rows.find(q => q.kind === 'enemy' && q.id === fight.enemyId)?.state).toBe('rest');
    const { sink } = recorder(0, state.clock.tick);
    sink.picture = (key, _x, _y, width) => {
      if (!key.includes('_hammer_')) return;
      expect(Math.sign(width)).toBe(Math.sign(x1 - x0));
      painted.add(body.state!);
    };
    layItem(body, sink, undefined, false, state);
    // Step perpendicular to the lock, then cross Hammer's back before release.
    if (i < 24) step(Math.sin(angle), -Math.cos(angle));
    else if (i < 65) step(1, 0);
    else step();
  }
  expect([...painted]).toEqual(['tell', 'strike']);
  expect(loop.phase).toBe('recovery');
  expect(state.rider.pos.x).toBeGreaterThan(hammer.pos.x);
  expect(state.rider.hp).toBe(hp);
});

it('keeps the Hammer drive on the shared lethal hit, without keeping its lane', () => {
  const { sim, state, scene, step, fight, loop, hammer, angle } = ingotBowl();
  for (let i = 0; i < 150 && loop.phase === 'tell'; i++) {
    if (i < 24) step(Math.sin(angle), -Math.cos(angle));
    else if (i < 65) step(1, 0);
    else step();
  }
  for (let i = 0; i < 12; i++) step();
  expect(loop.phase).toBe('strike');
  const sample = () => {
    const rows = scene.list(state, .5);
    const twins = rows.filter(q => q.kind === 'enemy' && (q.id === hammer.id || q.id === fight.enemyId));
    expect(twins).toHaveLength(2);
    const { sink } = recorder(.01, state.clock.tick);
    const pose: number[] = [];
    sink.picture = (key, _x, _y, w, h, rot, _tint, _alpha, _ax, _ay, add, _cut, bend) => {
      if (!add && key.endsWith('_hammer_strike')) pose.push(w, h, rot, bend?.dx ?? 0, bend?.dy ?? 0);
    };
    layItem(twins.find(q => q.id === hammer.id)!, sink, undefined, false, state);
    return { pose, lane: rows.some(q => q.kind === 'hazard' && q.card === 'Bo2') };
  };
  const live = sample();
  expect(live.lane).toBe(true);
  expect(live.pose).toHaveLength(5);
  sim.modules.enemies.damage(state, sim.ctx, { enemyId: hammer.id, amount: hammer.maxHp * 100, weapon: 'greatsword', crit: false });
  step();
  expect(sample()).toEqual({ pose: live.pose, lane: false });
  for (let i = 0; i < 4; i++) step();
  expect(sample().pose).toEqual(live.pose);
});
