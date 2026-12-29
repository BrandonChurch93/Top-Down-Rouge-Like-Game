import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { weaponLines } from '../../../src/world/effects/index';
import { BULWARK_PART_SETTING } from '../../../src/world/effects/open';
import { recorder } from '../../scenes/level/run';

it('rides the launched Charge rim into a foe after Area and Damage upgrades and an aim reversal', () => {
  const start = firstRideStart(), charge = 'unbroken_charge';
  const sim = createSim({ ...start, firstRun: false, level: 'LA1.3',
    loadout: { ...start.loadout, starter: 'knight_lance' } }, 1, 'computer', buildModules());
  const { state, ctx } = sim, { weapons, cards, enemies } = ctx.modules;
  for (let i = 0; i < ctx.data.number('rank_cap'); i++) {
    if (i) cards.grant(state, ctx, 'knight_lance');
    cards.grant(state, ctx, 'iron_bulwark');
  }
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === charge)!);
  const spawn = (x: number, y: number) => {
    const e = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
      pos: { x, y }, hp: 200, hpMult: 1, slot: -1 });
    e.stunUntil = 100;
    return e;
  };
  spawn(1.5, 0);
  const radius = ctx.data.number('f_unbroken_wave_radius_L'), damage = ctx.data.number('f_unbroken_wave_damage');
  const target = spawn(0, radius + .36);
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key]).find(line => line.look === charge)!.painter;
  let launched = false, hits = 0;
  for (let i = 0; i < 40; i++) {
    const { events } = sim.step(launched ? [{ type: 'steer', x: 0, y: 1000 },
      { type: 'face', side: -1, x: -1000, y: 0 }] : []);
    scene.tick(state, events);
    const wave = scene.list(state, 1).find(q => q.look === charge && q.shape === 'circle' &&
      q.state === 'live' && q.endAt === undefined);
    if (!wave) continue;
    const rec = recorder();
    paint(wave, { ...rec.sink, now: state.clock.tick });
    const rim = rec.pictures.find(p => p.frame === 'fx-bulwark/wave' && p.tint === 0xffffff)!;
    expect(rim.sy).toBeCloseTo(frames[rim.frame].hL * radius / ctx.data.number(BULWARK_PART_SETTING), 6);
    expect(rim.y).toBeCloseTo(state.rider.pos.y, 6);
    if (!launched) {
      cards.grant(state, ctx, 'relic_grimoire');
      cards.grant(state, ctx, 'relic_whetstone');
      expect(state.build.derived.areaMult).toBeGreaterThan(1);
      expect(state.build.derived.damageMult).toBeGreaterThan(1);
      launched = true;
    }
    for (const e of events) if (e.type === 'enemyHit' && e.weapon === charge && e.id === target.id) {
      expect(target.pos.y - rim.y).toBeLessThanOrEqual(radius + target.hurtRadius);
      expect(e.amount).toBe(damage);
      expect(target.status['push']).toMatchObject({ x: 0, y: ctx.data.number('f_unbroken_wave_push_L') });
      hits++;
    }
  }
  expect(hits).toBe(1);
});
