import { expect, it } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart, STEER_GRID } from '../../../src/sim/index';
import { solidsOf } from '../../../src/sim/contract';
import { runnerOwn } from '../../../src/sim/boss/runner';

it('rests after Rise Again on the Tithe-Rider’s escape leg, then exits through the same gate before the next fight', () => {
  const data = buildData();
  const start = firstRideStart(data);
  const sim = createSim({ ...start, level: 'LA6.5', firstRun: false,
    purchases: { ...start.purchases, revive: true } }, 3, 'computer', buildModules());
  const { state: s, ctx } = sim;
  const fights = data.level(s.meta.start.level).fights;
  const at = fights.findIndex(f => f.row.role === 'Runner');
  s.fightsDone = fights.slice(0, at).map((_, i) => i);
  s.clock.wave = ctx.ticks(fights[at]!.atS) - 1;
  sim.step([{ type: 'steer', x: 0, y: -STEER_GRID }]);
  sim.step([{ type: 'steer', x: 0, y: 0 }]);
  for (let i = 0; i < ctx.ticks(10) && s.boss?.stage !== 'fight'; i++) sim.step();
  const fight = s.boss!;
  const role = runnerOwn(fight);
  const body = s.enemies.find(e => e.id === fight.enemyId)!;
  role.lived = ctx.ticks(data.number('runner.escape_s')) - 1;
  for (let i = 0; i < ctx.ticks(10) && role.phase !== 'gate'; i++) sim.step();
  expect(role.phase).toBe('gate');
  const gate = { ...role.gate! };
  expect(solidsOf(s).some(({ shape }) => shape.kind === 'circle' &&
    Math.hypot(shape.x - fight.ring!.x, shape.y - fight.ring!.y) < fight.ring!.r)).toBe(true);
  s.rider.hp = 0;
  sim.step();
  const prompt = s.run.overlay!;
  if (prompt.kind !== 'revive') throw new Error('Expected Rise Again');
  const lived = role.lived;
  while (s.run.gateTick < prompt.inputFrom) sim.step();
  expect(role.lived).toBe(lived);
  const until = s.clock.tick + ctx.ticks(data.number('revive_boss_rest_s'));
  const stopped = { ...body.pos };
  sim.step([{ type: 'prompt', prompt: 'revive', rise: true }]);
  expect(role.phase).toBe('rest');
  while (s.clock.tick + 1 < until) {
    sim.step();
    expect(role.phase).toBe('rest');
    expect(body.pos).toEqual(stopped);
  }
  sim.step();
  expect(role.phase).toBe('gate');
  expect(role.gate).toEqual(gate);
  let escaped = false;
  for (let i = 0; i < ctx.ticks(20) && s.boss; i++) {
    expect(role.phase).toBe('gate');
    escaped = sim.step().events.some(e => e.type === 'bossEscaped');
  }
  expect(escaped).toBe(true);
  expect(s.boss).toBeNull();
  const wave = s.clock.wave;
  sim.step();
  expect(s.clock.wave).toBeGreaterThan(wave);
  s.clock.wave = ctx.ticks(fights[at + 1]!.atS) - 1;
  sim.step();
  expect(s.boss?.fight).toBe(at + 1);
});
