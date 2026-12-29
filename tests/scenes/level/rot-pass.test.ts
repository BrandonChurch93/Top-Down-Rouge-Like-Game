import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { deathPainter } from '../../../src/world/effects/index';
import { recorder } from './run';

it('carries Curse from a fallen enemy to the next kill, but not the warning clear', () => {
  const curse = 'blight_curse';
  const sim = createSim({ ...firstRideStart(), firstRun: false, poolUnlocks: [curse] }, 1, 'computer', buildModules());
  const { state, ctx, data } = sim;
  const { cards, enemies, boss } = ctx.modules;
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = deathPainter(key => frames[key]);
  const step = () => {
    const { events } = sim.step([]);
    scene.tick(state, events);
    return events;
  };
  state.due.bossWarning = 0;
  boss.warning(state, ctx);
  const clear = Number(state.boss!.own['clearAt']);
  const gap = ctx.ticks(data.number('w_curse_jump_gap_s'));
  const windup = ctx.ticks(data.number('w_curse_windup_s'));
  for (let i = 0; i < clear - windup - gap - 3; i++) step();
  cards.grant(state, ctx, curse);
  const spawn = (x: number) => {
    const e = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
      pos: { x, y: 0 }, hp: 1, hpMult: 1, slot: -1 });
    e.spawnTick = e.onScreenTick = -100;
    e.stunUntil = clear + gap;
    return e;
  };
  const first = spawn(-3), second = spawn(-4.3), removed = spawn(-5.6);
  const killed: number[] = [];
  const rot = new Set<number>(), steel = new Set<number>();
  let cleared = false;
  for (let i = 0; i < windup + gap * 3; i++) {
    const events = step();
    const items = scene.list(state, 1);
    const links = items.filter(i => i.look === curse && i.stateSince === state.clock.tick);
    if (events.some(e => e.type === 'fieldCleared')) {
      cleared = true;
      expect(state.departed.some(d => d.enemyId === removed.id && !d.credit)).toBe(true);
    }
    for (const e of events) {
      if (e.type !== 'enemyKilled' || e.weapon !== curse) continue;
      killed.push(e.id);
      if (e.id === second.id) expect(links).toContainEqual(expect.objectContaining({
        x: first.pos.x, y: first.pos.y, x2: e.pos.x, y2: e.pos.y,
      }));
    }
    expect(links.some(i => i.x2 === removed.pos.x)).toBe(false);
    for (const item of items.filter(i => i.kind === 'burst')) {
      expect(item.x).not.toBe(removed.pos.x);
      const rec = recorder();
      paint(item, { ...rec.sink, now: state.clock.tick });
      for (const p of rec.pictures) {
        if (p.alpha > 0 && p.frame.startsWith('fx-rot/')) rot.add(item.x);
        if (p.alpha > 0 && p.frame.startsWith('fx-steel/')) steel.add(item.x);
      }
    }
  }
  expect(cleared).toBe(true);
  expect(killed).toEqual([first.id, second.id]);
  expect(rot).toEqual(new Set([first.pos.x, second.pos.x]));
  expect(steel.size).toBe(0);
});
