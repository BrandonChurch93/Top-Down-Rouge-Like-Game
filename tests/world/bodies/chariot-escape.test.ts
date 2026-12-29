import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { arenaBandL } from '../../../src/scenes/level/kinds';
import { start } from '../../sim/integration/bed';
import { STEER_GRID } from '../../../src/sim/contract';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { hold } from '../../../src/world/sheets/pack';
import { made, step } from '../../sim/weapons/made_loop';
import { item } from '../marks/raster';
import { settingNumber } from '../../../src/data/settings';
import { ticksOf } from '../../../src/sim/contract/ticks';

it('spits gold above the lid on a rail hit without pointing to a closed gate', () => {
  for (const pack of ['common', 'la8']) hold(JSON.parse(readFileSync('public/assets/'+pack+'/pack.json','utf8')));
  const cart = item('enemy', { form: 'boss', look: 'enemy_la8_treasury_chariot', size: .8,
    state: 'run', stateSince: 10, flinchAt: 10 });
  const count = (progress: number) => {
    let coins = 0;
    fieldPainter(cart.look)!(cart, {
      now: 10 + progress * ticksOf(settingNumber('boss_flinch_s')),
      add(shape, _x, _y, _w, _h, _angle, colour) {
        if (shape === 'box') expect(colour).not.toBe(0xffdf88);
      },
      picture(key, x, y) {
        if (key !== 'field-loot/coin') return;
        expect(x).toBeLessThan(cart.x);
        expect(y).toBeLessThan(cart.y);
        coins++;
      },
    });
    return coins;
  };
  expect(count(0)).toBe(0);
  expect(count(.75)).toBe(3);
  expect(count(1)).toBe(0);
});

it('rides the Treasury Chariot through its open gate and releases the arena for the gem payout', () => {
  for (const pack of ['common', 'la8']) hold(JSON.parse(readFileSync('public/assets/'+pack+'/pack.json','utf8')));
  const run = made('LA8.7', null, { loadout: { ...start.loadout, mount: 'mount_gryphon' } });
  const { state, ctx } = run.sim;
  const scene = new SceneModel();
  state.due.bossWarning = 1;
  run.modules.boss.warning(state, ctx);
  let gate = false;
  let east = 0;
  let escaped = false;
  let outer = 0;
  const spill: number[] = [];
  for (let i = 0; i < ctx.ticks(ctx.data.number('runner.escape_s') + 20); i++) {
    const events = step(run);
    scene.tick(state, events);
    if (state.boss?.pose !== 'gate' && state.boss) continue;
    const rows = scene.list(state, 1);
    const chariot = rows.find(row => row.kind === 'enemy' && row.look === 'enemy_la8_treasury_chariot');
    if (chariot && state.boss && !gate && chariot.speed) {
      expect(state.boss.escapeLeft).toBe(0);
      const arena = rows.find(row => row.kind === 'arena')!;
      expect(arena.gates?.filter(g => g.open)).toHaveLength(1);
      east = arena.x + arena.size;
      outer = arena.size + arenaBandL();
      const exit = arena.gates!.find(g => g.open)!;
      const dx = arena.x + arena.size*Math.cos(exit.dir) - chariot.x;
      const dy = arena.y + arena.size*Math.sin(exit.dir) - chariot.y;
      let pointed = false;
      fieldPainter(chariot.look)!(chariot, {
        now: state.clock.tick,
        add(shape, _x, _y, _w, _h, angle, colour) {
          if (shape !== 'box' || colour !== 0xffdf88) return;
          expect(Math.cos(angle)*dx + Math.sin(angle)*dy).toBeCloseTo(Math.hypot(dx, dy));
          pointed = true;
        },
        picture(key, ...args) {
          if (key === 'field-la8-dread/enemy_la8_treasury_chariot' && args[11]) gate = true;
        },
      });
      expect(pointed).toBe(true);
      const boss = state.enemies.find(e => e.id === chariot.id)!;
      run.modules.enemies.damage(state, ctx, { enemyId: boss.id, amount: boss.maxHp * .21,
        weapon: state.meta.start.loadout.starter, crit: false });
      spill.push(...state.field.coins.slice(-6).map(c => c.id));
      expect(spill).toHaveLength(6);
    }
    if (!state.boss) {
      escaped = events.some(e => e.type === 'bossEscaped');
      expect(events.filter(e => e.type === 'ringFell')).toHaveLength(1);
      expect(rows.find(row => row.kind === 'arena')?.form).toBe('dead');
      break;
    }
  }
  expect(gate).toBe(true);
  expect(escaped).toBe(true);
  expect(state.clock.held).toBe('none');
  expect(state.field.gems).toHaveLength(ctx.data.number('runner.escape_gem_count'));
  expect(state.field.chests).toHaveLength(0);
  const bends = new Set<number>();
  let clearance = -Infinity;
  for (let i = 0; i < ctx.ticks(4); i++) {
    scene.tick(state, step(run, i ? [] : [{ type: 'steer', x: STEER_GRID, y: 0 }]));
    const rows = scene.list(state, .5);
    const cart = rows.find(r => r.kind === 'enemy' && r.look === 'enemy_la8_treasury_chariot');
    if (!cart) continue;
    const wall = rows.find(r => r.kind === 'arenaWall')!;
    clearance = Math.hypot(cart.x-wall.x, cart.y-wall.y) - outer;
    fieldPainter(cart.look)!(cart, { now: state.clock.tick + .5, add() {},
      picture(key, ...args) {
        if (key === 'field-la8-dread/enemy_la8_treasury_chariot' && args[11]) bends.add(args[11].dx);
      } });
    if (!i) for (const id of spill) expect(rows.some(r => r.kind === 'coin' && r.id === id)).toBe(true);
  }
  expect(bends.size).toBeGreaterThan(1);
  expect(clearance).toBeGreaterThan(.5);
  expect(state.rider.pos.x).toBeGreaterThan(east);
  expect(scene.list(state, 1).some(row => row.kind === 'arena')).toBe(false);
});
