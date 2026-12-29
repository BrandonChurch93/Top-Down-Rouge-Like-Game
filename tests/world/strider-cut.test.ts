import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { runnerOwn } from '../../src/sim/boss/runner';
import { SAND_PLUNGE_BREACH, SAND_PLUNGE_COLLAPSE } from '../../src/sim/boss/runner-la4';
import { STEER_GRID } from '../../src/sim/contract/index';
import { hold } from '../../src/world/sheets/pack';
import { made, step } from '../sim/weapons/made_loop';
import { recorder } from './marks/raster';

// Start at Knife Flick and line up the dig down the middle of the ring.
function dig() {
  const run = made('LA4.5', null);
  const { state, ctx } = run.sim;
  state.due.bossWarning = 0;
  run.modules.boss.warning(state, ctx);
  for (let i = 0; i < ctx.ticks(7); i++) {
    step(run);
    const fight = state.boss;
    if (fight?.stage !== 'fight') continue;
    const role = runnerOwn(fight);
    const boss = state.enemies.find(e => e.id === fight.enemyId)!;
    if (role.phase === 'run') {
      role.step = 1;
      role.head = 0;
      boss.pos = { x: 2, y: 0 };
    }
    if (role.attack !== 'flick' || role.phase !== 'recovery' || state.clock.tick !== role.until - 1) continue;
    boss.pos = { x: 0, y: 0 };
    role.head = 0;
    state.rider.pos = { x: -2, y: 0 };
    step(run);
    expect(role.inter?.name).toBe(SAND_PLUNGE_COLLAPSE);
    return { run, state, ctx, fight, boss, role };
  }
  throw new Error('Strider never dug');
}

it('locks wake, breach damage and exposed Strider to the same free point beside a blocked landing', () => {
  for (const pack of ['common', 'la4']) hold(JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')));
  const { run, state, ctx, boss, role } = dig();
  run.modules.field.raise!(state, ctx, {
    shape: { kind: 'circle', x: 5, y: 0, r: .9 }, owner: 'field', until: state.clock.tick + ctx.ticks(4),
  });
  const scene = new SceneModel();
  const advance = () => scene.tick(state, step(run));
  const digEnd = role.until;
  while (state.clock.tick < digEnd) advance();
  expect(role.inter?.name).toBe(SAND_PLUNGE_BREACH);
  const breach = role.until;
  while (state.clock.tick < breach - 1) advance();
  const mark = state.hazards.find(h => h.attack === SAND_PLUNGE_BREACH)!;
  expect(mark.phase).toBe('tell');
  if (mark.shape.kind !== 'circle') throw new Error('Missing landing circle');
  const { x, y } = mark.shape;
  expect(Math.hypot(x - 5, y)).toBeGreaterThanOrEqual(.9 + boss.radius);
  const wake = scene.list(state, .95).find(q => q.look === 'burrowWake')!;
  expect(Math.hypot(wake.x - x, wake.y - y)).toBeLessThan(.01);
  expect(boss.targetable).toBe(false);
  advance();
  expect(mark).toMatchObject({ phase: 'live', shape: { x, y } });
  expect(boss.targetable).toBe(true);
  const rows = scene.list(state, .5);
  expect(rows.some(q => q.look === 'burrowWake')).toBe(false);
  const body = rows.find(q => q.kind === 'enemy' && q.id === boss.id)!;
  expect(body).toMatchObject({ x, y, sandPlunge: 'breach' });
  const frames: string[] = [];
  layItem(body, { ...recorder(1 / 24, breach + .5).sink, picture(key) { frames.push(key); } }, undefined, false, state);
  expect(frames).toContain('field-la4/enemy_la4_gold_thief_on_a_sand_strider_strike');
});

it('pays the mounted collapse on the last clock tick and a war chest for the catch', () => {
  const { run, state, ctx, fight, boss, role } = dig();
  role.lived = ctx.ticks(30) - 10;
  for (let i = 0; i < 10; i++) step(run, [{ type: 'steer', x: STEER_GRID, y: 0 }]);
  expect(role.leaving).toBe(true);
  expect(fight.open).toBe(true);
  expect(role.until - state.clock.tick).toBe(ctx.ticks(1.8));
  expect(state.field.coins).toHaveLength(5);
  run.modules.boss.damage(state, ctx, boss, { enemyId: boss.id, amount: boss.maxHp, weapon: null, crit: false });
  for (let i = 0; i < ctx.ticks(3) && !state.field.chests.length; i++) step(run);
  expect(state.field.chests.map(c => c.source)).toEqual(['war']);
});
