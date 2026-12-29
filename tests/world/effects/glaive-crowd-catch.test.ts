import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { GLAIVE_FRAME, GLAIVE_LOOK } from '../../../src/world/effects/glaive';
import { weaponLines } from '../../../src/world/effects/index';
import { recorder } from '../../scenes/level/run';

it.each([false, true])('finishes the moving catch through a crowd (evolved: %s)', evolved => {
  const start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: [GLAIVE_LOOK],
    loadout: { ...start.loadout, starter: 'longbow' } }, 1, 'computer', buildModules());
  const { state, data, ctx } = sim;
  const { cards, weapons, enemies } = ctx.modules;
  for (let i = 0; i < (evolved ? data.number('rank_cap') : 1); i++) cards.grant(state, ctx, GLAIVE_LOOK);
  if (evolved) {
    const facts = factsOf(GLAIVE_LOOK)!;
    cards.grant(state, ctx, facts.relic);
    weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === facts.evolvedId)!);
  }
  const spawn = (x: number, y: number, hp: number) => {
    const foe = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
      pos: { x, y }, hpMult: 1, hp, slot: -1 });
    foe.stunUntil = 120;
    foe.spawnTick = foe.onScreenTick = -100;
    return foe.id;
  };
  spawn(2, 0, 1000);
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key]).find(line => line.look === GLAIVE_LOOK)!.painter;
  const sample = (id: number, alpha: number) => {
    const blade = scene.list(state, alpha).find(q => q.kind === 'shape' && q.id === id)!;
    const rec = recorder();
    paint(blade, { ...rec.sink, now: state.clock.tick + alpha });
    const ice = rec.pictures.find(p => p.frame === GLAIVE_FRAME)!;
    return { x: blade.x, y: blade.y, px: ice.x, py: ice.y, rot: ice.rot };
  };
  const prior = new Map<number, ReturnType<typeof sample>>();
  let count = 0;
  for (let tick = 0; tick < 100; tick++) {
    const { events } = sim.step([{ type: 'steer', x: tick > 26 ? -600 : 0, y: tick > 26 ? 800 : 0 }]);
    scene.tick(state, events);
    for (const s of state.shapes) {
      if (s.weapon !== GLAIVE_LOOK || !s.flight || s.shape.kind !== 'circle') continue;
      prior.set(s.id, sample(s.id, 1));
      const r = state.rider.pos;
      if (tick > 30 && Math.hypot(s.shape.x - r.x, s.shape.y - r.y) < .15) {
        spawn(r.x, r.y + .25, 1);
        spawn(r.x - .25, r.y, 1);
      }
    }
    if (!events.some(e => e.type === 'weaponFired' && e.weapon === GLAIVE_LOOK && e.beat === 'catch')) continue;
    const caught = scene.list(state, 1).filter(q => q.look === GLAIVE_LOOK && q.state === 'catch' && q.endAt === state.clock.tick - 1);
    for (const id of caught.map(q => q.id)) {
      const start = prior.get(id)!;
      const a = sample(id, 0), mid = sample(id, .5), b = sample(id, 1);
      expect(a.x).toBeCloseTo(start.x, 7);
      expect(a.y).toBeCloseTo(start.y, 7);
      expect(a.px).toBeCloseTo(start.px, 7);
      expect(a.py).toBeCloseTo(start.py, 7);
      expect(a.rot).toBeCloseTo(start.rot, 7);
      expect(mid.x).toBeCloseTo((a.x + b.x) / 2, 7);
      expect(mid.y).toBeCloseTo((a.y + b.y) / 2, 7);
      expect(b.x).toBeCloseTo(state.rider.pos.x, 7);
      expect(b.y).toBeCloseTo(state.rider.pos.y, 7);
      const kills = events.flatMap(e => e.type === 'enemyKilled' && e.weapon === GLAIVE_LOOK ? [e.id] : []);
      expect(kills).toHaveLength(2);
      const approach = Math.atan2(b.y - a.y, b.x - a.x);
      for (const e of events) {
        if (e.type === 'enemyHit' && kills.includes(e.id)) expect(e.arrowWay).toBeCloseTo(approach, 5);
      }
      expect(state.shapes.some(s => s.id === id)).toBe(false);
      count++;
    }
    if (count === (evolved ? 2 : 1)) {
      const { events: next } = sim.step([{ type: 'steer', x: -600, y: 800 }]);
      scene.tick(state, next);
      expect(next.some(e => e.type === 'enemyHit' && e.weapon === GLAIVE_LOOK)).toBe(false);
      for (const blade of scene.list(state, .5).filter(q => q.look === GLAIVE_LOOK && q.state === 'catch')) {
        expect(blade.x).toBeCloseTo((state.rider.prev.x + state.rider.pos.x) / 2);
        expect(blade.y).toBeCloseTo((state.rider.prev.y + state.rider.pos.y) / 2);
      }
      return;
    }
  }
  throw Error('Missing catch');
});
