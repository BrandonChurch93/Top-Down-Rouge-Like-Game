import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart, type InputBody } from '../../../src/sim/index';
import { marksmanOwn } from '../../../src/sim/boss/marksman';
import { SceneModel } from '../../../src/scenes/level/model';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from './run';

it('gives a close Frostbow revive the full clear rest before a fresh fan', () => {
  const data = buildData(), start = firstRideStart(data);
  const sim = createSim({ ...start, firstRun: false, level: 'LA5.1',
    purchases: { ...start.purchases, revive: true } }, 1, 'computer', buildModules());
  const { state, ctx } = sim;
  const scene = new SceneModel();
  const pack = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  const look = 'enemy_la5_frostbow_draugr';
  const paint = fieldPainter(look)!;
  const step = (...inputs: InputBody[]) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
  };
  step({ type: 'steer', x: 1000, y: 0 });
  step({ type: 'steer', x: 0, y: 0 });
  state.due.bossWarning = 1;
  ctx.modules.boss.warning(state, ctx);
  const bow = () => scene.list(state, 1).find(item => item.look === look && item.form === 'boss');
  const painted = () => {
    const rec = recorder();
    paint(bow()!, { ...rec.sink, now: state.clock.tick });
    return rec.pictures.map(p => p.frame);
  };
  for (let i = 0; i < ctx.ticks(20) && bow()?.state !== 'tell'; i++) step();
  expect(bow()?.card).toBe('M1');
  expect(painted()).toContain('field-la5/' + look + '_tell');
  const fight = state.boss!, archer = state.enemies.find(e => e.id === fight.enemyId)!;
  const old = state.hazards.filter(h => h.owner === 'boss' && h.phase === 'tell').map(h => h.id);
  expect(old).toHaveLength(5);
  // Fall on the close side of the archer, inside Hoarfrost Vault range.
  const dx = state.rider.pos.x - archer.pos.x, dy = state.rider.pos.y - archer.pos.y;
  const scale = 1.5 / Math.hypot(dx, dy);
  state.rider.pos = { x: archer.pos.x + dx * scale, y: archer.pos.y + dy * scale };
  const hit = { class: 'Hit' as const, raw: state.rider.maxHp * 2, attack: 'contact',
    from: archer.id, contact: true, pos: { ...archer.pos } };
  expect(ctx.modules.rider.hurt(state, ctx, hit).landed).toBe(true);
  step();
  const prompt = state.run.overlay;
  if (prompt?.kind !== 'revive') throw Error('Missing earned Revive');
  while (state.run.gateTick < prompt.inputFrom) step();
  const held = state.clock.tick;
  step({ type: 'prompt', prompt: 'revive', rise: true });
  const end = held + ctx.ticks(data.number('revive_boss_rest_s'));
  expect(state.rider.reviveLeft).toBe(0);
  expect(ctx.modules.rider.hurt(state, ctx, hit).landed).toBe(false);
  for (let i = 0; i < ctx.ticks(data.number('revive_boss_rest_s')) && state.clock.tick < end; i++) {
    expect(marksmanOwn(fight).phase, 'tick ' + (state.clock.tick - held)).toBe('rest');
    expect(bow()?.state).toBe('rest');
    expect(painted()).toContain('field-la5/' + look);
    expect(state.rider.hp).toBeCloseTo(state.rider.maxHp * data.number('revive_health'));
    expect(scene.list(state, 1).some(q => (q.kind === 'hazard' || q.kind === 'shot') && old.includes(q.id))).toBe(false);
    step();
  }
  expect(bow()?.card).toBe('M1');
  expect(bow()?.state).toBe('tell');
  expect(painted()).toContain('field-la5/' + look + '_tell');
  expect(state.hazards.filter(h => h.owner === 'boss' && h.phase === 'tell' && !old.includes(h.id))).toHaveLength(5);
});
