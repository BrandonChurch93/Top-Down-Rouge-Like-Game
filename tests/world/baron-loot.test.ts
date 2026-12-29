import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { lordWon } from '../../src/app/settle';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { lordOwn } from '../../src/sim/boss/lords/index';
import { STEER_GRID } from '../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { SHADOW_FRAME } from '../../src/world/bodies/regular';
import { recorder } from '../scenes/level/run';
import { StandRider } from '../sim/integration/bed';

it('breaks the returning Toll into the Baron’s six death cuts and pays the mounted clear once', ({ onTestFinished }) => {
  for (const name of ['common', 'la3']) {
    const pack = JSON.parse(readFileSync('public/assets/' + name + '/pack.json', 'utf8')) as PackJson;
    hold(pack);
    onTestFinished(() => drop(pack));
  }
  const level = 'LA3.10', start = firstRideStart(), modules = buildModules();
  let breach = false;
  const sim = createSim({ ...start, level, firstRun: false, loadout: { ...start.loadout, mount: 'mount_war_wolf' } },
    20261204, 'computer', { ...modules, weapons: { ...modules.weapons, fire(state, ctx) {
      const f = state.boss;
      if (f?.stage !== 'fight') return;
      const own = lordOwn(f);
      if (own.step !== 'strike' || (own.phase === 3 && !breach)) return;
      const boss = state.enemies.find(e => e.id === f.enemyId)!;
      ctx.modules.enemies.damage(state, ctx, { enemyId: boss.id, amount: boss.maxHp * 2, weapon: start.loadout.starter, crit: false });
    } } });
  const { state, ctx } = sim;
  const scene = new SceneModel(), rider = new StandRider();
  const fights = ctx.data.level(level).fights;
  state.fightsDone = fights.slice(0, -1).map((_, i) => i);
  state.clock.wave = ctx.ticks(fights.at(-1)!.atS) - 1;
  const key = ctx.ticks(ctx.data.number('lord_death_key_every_s'));
  const bubbles: number[] = [];
  let dx = 0, dy = 0, victory = -1, paid = 0, swept = false, lull = false;
  for (let i = 0; i < ctx.ticks(60) && !state.run.end; i++) {
    const d = Math.hypot(dx, dy) || 1;
    const events = sim.step(state.run.overlay ? rider.inputs(state) : [
      { type: 'steer', x: Math.round(dx / d * STEER_GRID), y: Math.round(dy / d * STEER_GRID) },
    ]).events;
    scene.tick(state, events);
    const now = state.clock.tick, f = state.boss;
    if (!f?.ring) continue;
    const rows = scene.list(state, .5);
    const tide = rows.find(q => q.kind === 'hazard' && q.card === 'B5' && !q.edges && !q.line);
    if (events.some(e => e.type === 'lordKilled')) victory = now;
    if (victory < 0) {
      const axis = tide ? tide.angle + Math.PI : now * .025;
      dx = f.ring.x + 2.5 * Math.cos(axis) - state.rider.pos.x;
      dy = f.ring.y + 2.5 * Math.sin(axis) - state.rider.pos.y;
      if (tide && lordOwn(f).step === 'strike') {
        if (tide.form === 'tell') lull = true;
        else if (lull && tide.form === 'live' && tide.seen !== 'spent') breach = true;
      }
      continue;
    }
    expect(events.some(e => e.type === 'riderHit')).toBe(false);
    expect(rows.some(q => q.kind === 'hazard' && q.card === 'B5')).toBe(false);
    paid += events.filter(e => e.type === 'xpGained' && e.source === 'boss').length;
    if (f.stage === 'dying') {
      const rec = recorder();
      const body = rows.find(q => q.id === f.enemyId && q.kind === 'enemy')!;
      layItem(body, { ...rec.sink, now }, undefined, false, state);
      const cut = rec.pictures.find(p => p.frame.includes('drowned_baron'))!;
      const pose = 1 + Math.floor((now - victory) / key);
      expect(cut.frame).toBe('finale-la3/enemy_la3_the_drowned_baron_k' + pose);
      if (pose === 6) {
        expect(rec.pictures.some(p => p.frame === SHADOW_FRAME)).toBe(false);
        bubbles.push(cut.alpha);
      }
    } else {
      const rec = recorder();
      for (const q of rows) if (q.look === 'enemy_la3_the_drowned_baron' && q.kind === 'enemy')
        layItem(q, { ...rec.sink, now }, undefined, false, state);
      expect(rec.pictures.some(p => p.frame.includes('drowned_baron'))).toBe(false);
    }
    if (events.some(e => e.type === 'ringFell')) expect(now - victory).toBe(key * 6);
    if (state.run.phase === 'settling' && rows.some(q => q.kind === 'gem' && q.id < 0)) swept = true;
  }
  expect(breach && swept).toBe(true);
  expect(paid).toBe(1);
  expect(lordWon(state, state.run.end!)).toEqual({ mount: 'mount_aurochs', land: 'LA4' });
  expect(bubbles).toHaveLength(key);
  expect(bubbles[0]).toBe(1);
  expect(bubbles.at(-1)).toBeLessThan(.05);
});
