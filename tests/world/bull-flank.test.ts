import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { warlordOwn } from '../../src/sim/boss/warlord';
import { STEER_GRID } from '../../src/sim/contract';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { StandRider } from '../sim/integration/bed';
import { paintCrewFlank } from '../../src/world/platform-crew';
import { recorder } from './marks/raster';

it('keeps the Bull’s blind side locked through the throw and pays a flank hit only in recovery', () => {
  const sim = createSim({ ...firstRideStart(), level: 'LA5.9', firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const scene = new SceneModel();
  state.clock.wave = ctx.ticks(ctx.data.level('LA5.9').fights[0]!.atS) - 1;
  const role = () => warlordOwn(state.boss!);
  const rider = new StandRider();
  const step = (x = 0, y = 0) => scene.tick(state, sim.step(state.run.overlay ? rider.inputs(state) : [{
    type: 'steer', x: Math.round(x * STEER_GRID), y: Math.round(y * STEER_GRID),
  }]).events);
  for (let i = 0; i < 1500; i++) {
    if (state.boss?.stage === 'fight' && role().inter?.part === 'tell') break;
    if (state.boss?.stage === 'fight' && role().phase === 'recovery') step(.96, .28);
    else step();
  }
  const fight = state.boss!;
  const bull = state.enemies.find(e => e.id === fight.enemyId)!;
  const item = () => scene.list(state, .5).find(i => i.kind === 'enemy' && i.id === bull.id)!;
  const { aim } = role();
  const studs = () => {
    const row = item(), { sink, parts } = recorder();
    paintCrewFlank(row, sink, 1);
    return parts.filter(p => p.colour !== 0x192839).map(p =>
      Math.acos(Math.cos(Math.atan2(p.y - row.y, p.x - row.x) - aim)));
  };
  const lock = state.clock.tick;
  while (item().platformCrew === 'tell' && state.clock.tick - lock < 120) {
    const angles = studs();
    expect(angles.length).toBeGreaterThan(0);
    expect(Math.min(...angles)).toBeGreaterThan(2 * Math.PI / 3);
    expect(item().facing).toBe(-1);
    const x = bull.pos.x + 1.4 - state.rider.pos.x;
    const y = bull.pos.y + (state.rider.pos.x < bull.pos.x ? 1.3 : 0) - state.rider.pos.y;
    const d = Math.hypot(x, y);
    step(x / d, y / d);
  }
  expect(state.clock.tick - lock).toBeGreaterThanOrEqual(ctx.ticks(.9));
  expect(state.rider.pos.x).toBeGreaterThan(bull.pos.x);
  expect(item().platformCrew).toBe('strike');
  step();
  expect(item().platformCrew).toBe('exposed');
  expect(item().facing).toBe(-1);
  const edge = Math.min(...studs());
  expect(edge).toBeGreaterThan(Math.PI / 4);
  expect(edge).toBeLessThan(Math.PI / 2);
  modules.boss.damage(state, ctx, bull, { enemyId: bull.id, amount: 1, weapon: null, crit: false });
  expect(fight.open).toBe(true);
  expect(item().platformCrew).toBe('silent');
  expect(item().facing).toBe(-1);
  expect(studs()).toEqual([]);
  expect(role().until - state.clock.tick).toBe(ctx.ticks(1.5));
  for (let i = 0; i < 900 && role().inter?.part !== 'tell'; i++) {
    state.rider.hp = state.rider.maxHp;
    step(i < 90 ? -1 : 0);
  }
  expect(role().inter?.part).toBe('tell');
  expect(item().platformCrew).toBe('silent');
  expect(studs()).toEqual([]);
});
