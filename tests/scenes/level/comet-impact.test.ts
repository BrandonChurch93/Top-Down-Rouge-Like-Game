import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules } from '../../../src/sim/index';
import { makeFixture, STEER_GRID } from '../../../src/sim/contract/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { weaponLines } from '../../../src/world/effects/index';
import { COMET_BALL } from '../../../src/world/effects/comet';
import { FIREBALL_PART } from '../../../src/world/effects/open';
import { data, level } from '../../sim/integration/bed';

it('releases the fused lob at the orbiting head and keeps its landing fixed as the rider moves', () => {
  const { state, ctx, modules: { weapons, enemies, rider } } = makeFixture({ modules: buildModules() });
  const comet = 'comet_flail';
  state.build.weapons = ['spiked_flail', 'fireball'].map(item => ({
    item, rank: data.number('rank_cap'), form: 'base', since: 0, own: {},
  }));
  state.build.relics.push({ item: 'relic_fletching', rank: 1, form: 'base', since: 0, own: {} });
  weapons.rebuild(state, ctx);
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === comet)!);
  const frames = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
  const paint = weaponLines(name => frames[name]).find(l => l.look === comet)!.painter;
  const model = new SceneModel();
  const spawn = (x: number, y: number, elite = false) => enemies.spawn(state, ctx, {
    body: elite ? 'enemy_la1_ironclad_captain' : taughtBodies(data, level)[0]!.id,
    form: elite ? 'elite' : 'regular', pos: { x, y }, hpMult: 1, hp: 500, slot: -1,
  });
  const captain = spawn(2.8, 0, true);
  for (let i = 0; i < 5; i++) spawn(3.4, i * .52 - 1);
  const wall = { kind: 'capsule' as const, x: 0, y: 2.4, hx: 4, hy: 0, r: .25 };
  state.field.barriers = [{ id: 1, class: 'barrier', shape: wall, owner: 'field', until: ctx.ticks(3) }];
  let release = -1;
  let launch: { x: number; y: number } | undefined;
  let guarded = false, landed = false;
  const lob = ctx.ticks(data.number('w_fireball_lob_s') / state.build.derived.flightSpeedMult);
  for (let i = 0; i < ctx.ticks(2); i++) {
    state.clock.tick++;
    ctx.events.length = 0;
    if (i === 48) rider.steer(state, ctx, { type: 'steer', tick: state.run.gateTick, x: 0, y: STEER_GRID });
    rider.move(state, ctx);
    enemies.move(state, ctx);
    weapons.fire(state, ctx);
    enemies.cleanUp(state, ctx);
    model.tick(state, ctx.events);
    const pics = new Map<string, { x: number; y: number }>();
    const items = model.list(state, 1);
    for (const item of items) {
      if (item.kind !== 'shape' || item.look !== comet) continue;
      paint(item, { now: state.clock.tick, add() {}, picture(name, x, y) { pics.set(name, { x, y }); } });
    }
    for (const event of ctx.events) {
      if (event.type === 'enemyHit' && event.weapon === comet && event.id === captain.id && event.guarded) guarded = true;
      if (event.type !== 'weaponFired' || event.weapon !== comet) continue;
      if (event.beat === 'fire') release = event.tick + ctx.ticks(data.number('w_fireball_windup_s'));
      if (event.beat === 'land') {
        expect(event.tick).toBe(release + lob);
        expect(pics.get(FIREBALL_PART + '/blast')).toEqual(event.pos);
        expect(ctx.events.some(e => e.type === 'enemyHit' && e.weapon === comet && e.kind !== 'status'
          && !e.guarded && Math.hypot(e.pos.x - event.pos.x, e.pos.y - event.pos.y) <= data.number('f_comet_blast_radius_L'))).toBe(true);
        landed = true;
      }
    }
    if (release > 0 && state.clock.tick < release) expect(pics.has(FIREBALL_PART + '/ball')).toBe(false);
    if (state.clock.tick === release) {
      launch = pics.get(COMET_BALL);
      expect(launch).toBeDefined();
      expect(pics.get(FIREBALL_PART + '/ball')).toEqual(launch);
    }
    if (launch && !landed) {
      const tell = items.find(a => a.look === comet && a.state === 'tell')!;
      expect([tell.x2, tell.y2]).toEqual([launch.x, launch.y]);
    }
    if (landed) break;
  }
  expect(guarded).toBe(true);
  expect(landed).toBe(true);
  expect(state.rider.pos.y).toBeLessThan(wall.y - wall.r);
  expect(state.rider.pos.y).toBeCloseTo(state.rider.prev.y);
});
