import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { weaponLines } from '../../../src/world/effects/index';
import { recorder } from '../../scenes/level/run';

it('carries a spent Bulwark into the gallop, flashes once on contact and lowers at a stop', () => {
  const start = firstRideStart(), charge = 'unbroken_charge';
  const sim = createSim({ ...start, firstRun: false, level: 'LA1.3',
    loadout: { ...start.loadout, starter: 'knight_lance' } }, 1, 'computer', buildModules());
  const { state, ctx } = sim, { weapons, rider } = ctx.modules;
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key]).find(line => line.look === charge)!.painter;
  const rank = ctx.data.number('rank_cap');
  state.build.weapons[0]!.rank = rank;
  state.build.weapons.push({ item: 'iron_bulwark', rank, form: 'base', since: 0, own: {} });
  weapons.rebuild(state, ctx);
  const contact = () => rider.hurt(state, ctx, { class: 'Hit', raw: 5, attack: 'contact', from: 1, contact: true });
  const ride = (x = 1000) => {
    const { events } = sim.step([{ type: 'steer', x, y: 0 }]);
    scene.tick(state, events);
    return events;
  };
  const shield = () => {
    const rows = scene.list(state, .5);
    const items = rows.filter(q => q.look === charge && q.shape === 'sector');
    expect(items.length).toBeLessThanOrEqual(1);
    const s = items[0];
    if (!s) return undefined;
    const rec = recorder();
    paint(s, { ...rec.sink, now: state.clock.tick });
    expect(rec.pictures.some(p => p.frame === 'fx-pulse/crescent-1')).toBe(true);
    expect(s.x).toBeCloseTo(rows.find(q => q.kind === 'rider')!.x, 6);
    return s.state;
  };
  for (let i = 0; i < 10; i++) ride();
  expect(contact().blocked).toBe(true);
  const spent = state.clock.tick, wait = ctx.ticks(ctx.data.number('f_unbroken_block_every_s'));
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === charge)!);
  while (state.clock.tick < spent + ctx.ticks(ctx.data.number('f_unbroken_couch_s')) + 1) ride();
  expect(contact().landed).toBe(true);
  while (state.clock.tick < spent + wait) {
    expect(shield()).toBeUndefined();
    ride();
  }
  expect(shield()).toBe('armed');
  const hp = state.rider.hp;
  const foe = ctx.modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: state.rider.pos.x, y: state.rider.pos.y + .22 }, hp: 200, hpMult: 1, slot: -1 });
  foe.spawnTick = foe.onScreenTick = 0;
  expect(ride().filter(e => e.type === 'weaponFired' && e.weapon === charge && e.beat === 'block')).toHaveLength(1);
  expect(state.rider.hp).toBe(hp);
  expect(shield()).toBe('block');
  for (let i = 0; i < wait; i++) ride();
  expect(shield()).toBe('armed');
  for (let i = 0; i < 8; i++) ride(0);
  expect(shield()).toBeUndefined();
  expect(contact().landed).toBe(true);
});
