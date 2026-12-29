import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { faceBearing, faceTold } from '../../../src/app/inputs/face';
import type { WorldSink } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { lanceThrust } from '../../../src/world/effects/starters';
import { unbrokenLance, unbrokenWave } from '../../../src/world/effects/unbroken';
import { BULWARK_PART_SETTING } from '../../../src/world/effects/open';

it('carries the last mouse bearing into Charge and centres its wave at the wall', () => {
  const start = firstRideStart();
  const sim = createSim({ ...start, level: 'LA1.3', firstRun: false,
    loadout: { ...start.loadout, starter: 'knight_lance' } }, 1, 'computer', buildModules());
  const { state, ctx, data } = sim;
  const { cards, weapons, enemies } = ctx.modules;
  const look = 'unbroken_charge';
  for (const id of ['knight_lance', 'iron_bulwark']) {
    for (let i = id === 'knight_lance' ? 1 : 0; i < data.number('rank_cap'); i++) cards.grant(state, ctx, id);
  }
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === look)!);
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const book = (name: string) => frames[name];
  const settings = () => ({ brightness: 1, blood: true });
  const thrust = unbrokenLance(lanceThrust(book, settings, data.number('w_lance_lane_width_L')));
  const wave = unbrokenWave(book, settings, data.number(BULWARK_PART_SETTING), 0);
  const scene = new SceneModel();
  const wall = state.field.bounds!.y0! + data.number('rider_body_radius_L');
  state.rider.pos = { x: 0, y: wall + .65 };
  state.rider.prev = { ...state.rider.pos };
  const target = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: 0, y: wall + 3.1 }, hpMult: 1, hp: null, slot: -1 });
  target.stunUntil = 60;
  target.onScreenTick = -100;
  target.spawnTick = -100;
  const near = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: 2.5, y: wall + .5 }, hpMult: 1, hp: null, slot: -1 });
  near.stunUntil = 60;
  near.onScreenTick = near.spawnTick = -100;
  const pointer = { x: 0, y: state.rider.pos.y - .21 };
  let jab = false, pulse = false;
  for (let i = 0; i < 20; i++) {
    const mount = state.rider.pos;
    const facts = { mount, facing: state.rider.facing, stickOn: false, aim: null, mouseOn: true,
      pointer };
    const { events } = sim.step([{ type: 'steer', x: 0, y: -1000 },
      { type: 'face', side: faceTold(facts)!, ...faceBearing(facts)! }]);
    scene.tick(state, events);
    const rows = scene.list(state, .5);
    const layers: Parameters<WorldSink['picture']>[] = [];
    const sink: WorldSink = { now: state.clock.tick, add() {}, picture(...args) { layers.push(args); } };
    for (const q of rows) {
      if (q.look !== look || q.state !== 'live' || q.endAt !== undefined) continue;
      (q.shape === 'capsule' ? thrust : wave)(q, sink);
      const hit = (id: number) => events.some(e => e.type === 'enemyHit' && e.id === id && e.weapon === look);
      if (q.shape === 'capsule' && hit(target.id)) {
        expect(target.pos.y).toBeGreaterThan(q.y2 + q.size);
        expect(q.y2).toBeGreaterThan(q.y);
        const tip = layers.find(p => p[0] === 'fx-lance/thrust-tip')!;
        expect(tip[5]).toBeCloseTo(Math.PI / 2);
        expect(tip[2]).toBeCloseTo(q.y2 + q.size);
        jab = true;
      }
      if (q.shape === 'circle' && hit(near.id)) {
        const rim = layers.find(p => p[0] === 'fx-bulwark/wave')!;
        expect(rim[1]).toBeCloseTo(state.rider.pos.x);
        expect(rim[2]).toBeCloseTo(wall);
        expect(rim[3]).toBeCloseTo(book('fx-bulwark/wave').wL * q.size / data.number(BULWARK_PART_SETTING));
        pulse = true;
      }
    }
  }
  expect({ jab, pulse }).toEqual({ jab: true, pulse: true });
});
