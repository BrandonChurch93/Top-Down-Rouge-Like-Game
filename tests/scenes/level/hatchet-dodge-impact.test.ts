import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';

it.each([false, true])('keeps impact cues on the thrown fan while dodging (Wildfire: %s)', evolved => {
  const look = 'cinder_hatchets', start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, level: 'LA1.3', poolUnlocks: [look],
    loadout: { ...start.loadout, starter: 'longbow' } }, 1, 'computer', buildModules());
  const { state, ctx, data } = sim;
  const { cards, weapons, enemies } = ctx.modules;
  for (let i = 0; i < (evolved ? data.number('rank_cap') : 1); i++) cards.grant(state, ctx, look);
  if (evolved) {
    const facts = factsOf(look)!;
    cards.grant(state, ctx, facts.relic);
    weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === facts.evolvedId)!);
  }
  state.rider.pos = { x: state.field.bounds!.x1! - 4.5, y: 0 };
  state.rider.prev = { ...state.rider.pos };
  const spawn = (x: number, y: number, hp: number) => {
    const foe = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
      pos: { x, y }, hpMult: 1, hp, slot: -1 });
    foe.onScreenTick = foe.spawnTick = -100;
    foe.stunUntil = 100;
    return foe;
  };
  const scene = new SceneModel();
  let target: ReturnType<typeof spawn> | undefined, splash: ReturnType<typeof spawn> | undefined;
  let angle = 0, landed = false;
  for (let i = 0; i < 48; i++) {
    const side = target ? -1 : 1;
    const { events } = sim.step([{ type: 'steer', x: 0, y: -1000 }, { type: 'face', side, x: side * 1000, y: 0 }]);
    scene.tick(state, events);
    if (!target) {
      const fan = state.shapes.flatMap(s => s.weapon === look && s.shape.kind === 'capsule' ? [s.shape] : []);
      if (!fan.length) continue;
      const outer = fan.sort((a, b) => b.y1 - a.y1)[0]!;
      angle = Math.atan2(outer.y1 - outer.y0, outer.x1 - outer.x0);
      const c = Math.cos(angle), s = Math.sin(angle);
      target = spawn(outer.x0 + 4 * c, outer.y0 + 4 * s, evolved ? 500 : 1);
      if (evolved) splash = spawn(target.pos.x - .76 * s, target.pos.y + .76 * c, 1);
      continue;
    }
    const rows = scene.list(state, 1);
    for (const e of events) {
      if (e.type !== 'enemyHit' || e.weapon !== look || e.kind === 'status') continue;
      const direct = e.id === target.id;
      const direction = direct ? angle : angle + Math.PI / 2;
      const sparks = rows.filter(r => r.kind === 'spark' && r.x === e.pos.x && r.y === e.pos.y);
      expect(sparks.length).toBeGreaterThan(0);
      for (const spark of sparks) expect(spark.angle).toBeCloseTo(direction, 6);
      expect(e.arrowWay).toBeCloseTo(direction, 6);
      if (direct) landed = true;
      if (!evolved || !direct) {
        expect(landed).toBe(true);
        if (evolved) {
          expect(e.id).toBe(splash!.id);
          expect(events.some(b => b.type === 'weaponFired' && b.weapon === look && b.beat === 'burst' &&
            b.pos.x === target!.pos.x && b.pos.y === target!.pos.y)).toBe(true);
        }
        const death = rows.find(r => r.kind === 'burst' && r.x === e.pos.x && r.y === e.pos.y);
        expect(death?.angle).toBeCloseTo(direction, 6);
        return;
      }
    }
  }
  throw Error('No lethal Hatchet impact');
});
