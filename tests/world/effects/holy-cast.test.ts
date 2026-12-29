import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, STEER_GRID } from '../../../src/sim/index';
import { partnerRelic } from '../../../src/sim/cards/pool';
import { weapons } from '../../../src/sim/weapons/index';
import { power } from '../../../src/sim/weapons/mutation';
import { mutationLines } from '../../../src/world/effects/index';
import { MUTATION_HOLY, PULSE_PART } from '../../../src/world/effects/mutations';
import { ridden, run, still, weaponFixture } from '../../sim/weapons/helper';

const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
const holy = mutationLines(k => frames[k] ?? null).find(l => l.look === MUTATION_HOLY)!.painter;
function paint(item: WorldItem, now: number, flashing: string) {
  const pics: Parameters<WorldSink['picture']>[] = [];
  holy(item, { now, flashing, add() {}, picture(...p) { pics.push(p); } });
  return pics;
}

function mounted() {
  const fx = weaponFixture('saints_ray', settingNumber('rank_cap'), 'evolved', { start: { level: 'LA6.3' } });
  weapons.rebuild(fx.state, fx.ctx);
  return fx;
}

it('keeps both Glory hits but only the surviving flank’s push as the War Bear turns', () => {
  const starter = 'knight_lance';
  const sim = createSim({ ...firstRideStart(), firstRun: false,
    loadout: { starter, mount: 'mount_war_bear' } }, 1, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  for (let i = 1; i < settingNumber('rank_cap'); i++) modules.cards.grant(state, ctx, starter);
  modules.cards.grant(state, ctx, partnerRelic(starter));
  modules.weapons.applyRecipe(state, ctx, modules.weapons.readyRecipes(state, ctx).find(r => r.kind === 'evolve')!);
  const scene = new SceneModel();
  const ride = (x: number) => scene.tick(state, sim.step([{ type: 'steer', x, y: 0 }]).events);
  for (let i = 0; i < ctx.ticks(.25); i++) ride(STEER_GRID);
  // Start at the shared beat of the six-second sweep and ten-second Glory.
  const clock = state.build.own[MUTATION_HOLY] as Record<string, number>;
  clock.wingsAt = clock.gloryAt = state.clock.tick + 1;
  const edge = settingNumber('rider_body_radius_L') + settingNumbers('mutation_holy_wings_of_light')[1]! * power(state).G;
  const spawn = (side: number, hp: number) => {
    const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la6_ash_thrall', form: 'regular',
      pos: { x: state.rider.pos.x, y: side * (edge - .05) }, hp, hpMult: 1, slot: -1 });
    foe.spawnTick = foe.onScreenTick = -100;
    return foe;
  };
  const killed = spawn(-1, 1), survivor = spawn(1, 500);
  ride(STEER_GRID);
  expect(state.enemies).not.toContain(killed);
  const contact = { ...survivor.pos };
  const castX = state.rider.pos.x;
  ride(-STEER_GRID);
  expect(survivor.pos.y).toBeGreaterThan(contact.y);
  const rows = scene.list(state, .5).filter(i => i.look === MUTATION_HOLY);
  const pictures = (shape: string) => rows.filter(i => i.shape === shape)
    .flatMap(i => paint(i, state.clock.tick + .5, 'on'));
  const wings = rows.filter(i => i.shape === 'box');
  expect(wings).toHaveLength(2);
  for (const wing of wings) {
    const arm = paint(wing, state.clock.tick + .5, 'on').find(p => p[0] === PULSE_PART + '/streak')!;
    expect(arm[1] - arm[3] * Math.cos(arm[5])).toBeCloseTo(castX);
    expect(arm[2] - arm[3] * Math.sin(arm[5])).toBeCloseTo(Math.sign(wing.y2) * edge);
  }
  expect(pictures('circle').map(p => p.slice(0, 3))).toEqual(expect.arrayContaining([
    ['fx-steel/glint', killed.pos.x, killed.pos.y], ['fx-steel/glint', contact.x, contact.y],
  ]));
  expect(pictures('capsule').map(p => p.slice(0, 3))).toEqual([[PULSE_PART + '/streak', contact.x, contact.y]]);
});

it('shows both full flank reaches on the actual push, including a one-tick box under reduced and off', () => {
  const fx = mounted();
  const { state, ctx } = fx;
  const [period, reach] = settingNumbers('mutation_holy_wings_of_light');
  run(fx, ctx.ticks(period!));
  ctx.takeEvents();
  const r = state.rider;
  ridden(fx, 1, 0);
  r.facing = 1;
  r.faceTold = -1;
  r.faceToldDir = { x: -.6, y: .8 };
  r.prev = { ...r.pos };
  r.pos.x += .08;
  const length = settingNumber('rider_body_radius_L') + reach!*power(state).G;
  const target = still(fx, -.8*(length - .01), -.6*(length - .01));
  target.hpClass = 'Light';
  target.body = 'enemy_la6_ash_thrall';
  weapons.fire(state, ctx);
  expect(target.status['push']).toBeDefined();
  const events = ctx.takeEvents();
  for (const flashing of ['on', 'off', 'reduced']) {
    const scene = new SceneModel();
    scene.setFlashing(flashing);
    scene.tick(state, events);
    const wings = scene.list(state, .25).filter(i => i.look === MUTATION_HOLY && i.shape === 'box');
    expect(wings).toHaveLength(2);
    for (const wing of wings) {
      const calls = paint(wing, state.clock.tick + .25, flashing);
      if (flashing !== 'on') expect(calls.some(p => p[10])).toBe(false);
      const arm = calls.find(p => p[0] === PULSE_PART + '/streak');
      expect(arm, flashing).toBeDefined();
      const [, x, y, w, , rot] = arm!;
      expect(x - w*Math.cos(rot)).toBeCloseTo(wing.x2, 8);
      expect(y - w*Math.sin(rot)).toBeCloseTo(wing.y2, 8);
    }
  }
});

it('marks only the bodies actually smitten by Glory, not a range circle around the mount', () => {
  const fx = mounted();
  const { state, ctx } = fx;
  const [period, count] = settingNumbers('mutation_holy_radiant_glory');
  run(fx, ctx.ticks(period!));
  ctx.takeEvents();
  for (let i = 0; i <= count!; i++) {
    const e = still(fx, i - 1, 2);
    e.body = 'enemy_la6_ash_thrall';
    e.hurtRadius = .31;
    e.hp = 1000 + i;
  }
  weapons.fire(state, ctx);
  const hit = fx.hits.filter(h => h.weapon === MUTATION_HOLY && h.tick === state.clock.tick);
  expect(hit).toHaveLength(count!);
  const scene = new SceneModel();
  scene.tick(state, ctx.takeEvents());
  const flashes = scene.list(state, .5).filter(i => i.look === MUTATION_HOLY && i.shape === 'circle');
  expect(flashes).toHaveLength(count!);
  const pics = flashes.flatMap(i => paint(i, state.clock.tick, 'off'));
  expect(pics).toHaveLength(count!);
  for (const h of hit) {
    const e = state.enemies.find(a => a.id === h.enemyId)!;
    const glint = pics.find(p => p[1] === e.pos.x && p[2] === e.pos.y)!;
    expect(glint[0]).toBe('fx-steel/glint');
    expect(glint[3]).toBeCloseTo(2*e.hurtRadius);
    expect(glint[7]).toBeGreaterThan(0);
    expect(glint[10]).toBeFalsy();
  }
});
