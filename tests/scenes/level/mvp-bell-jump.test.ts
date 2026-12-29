import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { makeFixture } from '../../../src/sim/contract/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { buildModules } from '../../../src/sim/index';
import { register, unregister } from '../../../src/world/index';
import { weaponLines } from '../../../src/world/effects/index';
import { data, level } from '../../sim/integration/bed';
import { made, put } from '../../sim/weapons/made_loop';
import { factsOf } from '../../../src/sim/weapons/recipes';

function collectDuringPeal(evolved: boolean) {
  const bell = 'thunder_bell', rank = settingNumber('rank_cap');
  const run = made('LA1.5', { id: bell, rank, form: evolved ? 'evolved' : 'base' });
  const { state, ctx } = run.sim;
  const facts = factsOf(bell)!;
  if (evolved) state.build.weapons.push({ item: 'iron_snares', rank, form: 'base', since: 0, own: {} });
  else run.modules.cards.grant(state, ctx, facts.relic);
  run.modules.weapons.rebuild(state, ctx);
  const choice = evolved ? 'stormward_snares' : facts.evolvedId;
  const target = put(run, 'enemy_la1_boar_raider', { x: 4, y: 0 }, 100);
  const scene = new SceneModel();
  scene.setDamageNumbers('big_hits');
  const step = (inputs: Parameters<typeof run.sim.step>[0] = []) => {
    const { events } = run.sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  const bolt = () => state.shapes.find(s => s.weapon === bell && s.phase === 'live');
  for (let i = 0; i < ctx.ticks(1) && !bolt(); i++) step();
  const old = bolt()!;
  run.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  step();
  for (let i = 0; i < ctx.ticks(5); i++) {
    const chest = state.run.overlay;
    if (chest?.kind !== 'chest') break;
    if (state.run.gateTick < chest.inputFrom) step();
    else if (chest.stage === 'reveal') step([{ type: 'skip' }]);
    else if (chest.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice }]);
    else step([{ type: 'prompt', prompt: 'chestCollect' }]);
  }
  expect(state.build.weapons[0]?.form).toBe(evolved ? 'fusion' : 'evolved');
  return { run, scene, target, step, old, bolt };
}

it('keeps a live base peal separate from the first Doom Bell after Collect', () => {
  const { run, scene, step, old, bolt } = collectDuringPeal(false);
  if (old.shape.kind !== 'circle') throw Error('No Bell strike');
  const late = put(run, 'enemy_la1_boar_raider', { x: old.shape.x, y: old.shape.y + .25 }, 100);
  const events = step();
  expect(bolt()).toMatchObject({ id: old.id, form: 'base', until: old.until });
  expect(scene.list(run.sim.state, 1)).toContainEqual(expect.objectContaining({
    kind: 'shape', id: old.id, look: old.weapon, form: 'base',
  }));
  const hits = events.filter(e => e.type === 'enemyHit' && e.id === late.id && e.weapon === old.weapon);
  expect(hits.length).toBeGreaterThan(0);
  for (const hit of hits) expect(hit).toMatchObject({ castForm: 'base' });
  for (let i = 0; i < run.sim.ctx.ticks(2); i++) {
    const next = step();
    if (bolt()?.form !== 'evolved') continue;
    expect(bolt()!.id).not.toBe(old.id);
    expect(next.some(e => e.type === 'enemyHit' && e.weapon === old.weapon && !e.castForm)).toBe(true);
    return;
  }
  throw Error('No fresh Doom Bell');
});

it.each([true, false])('keeps Doom Bell credit through Stormward Collect (return: %s)', returning => {
  const { run, old, target, step } = collectDuringPeal(true);
  const to = returning ? target : put(run, 'enemy_la1_boar_raider', { x: target.pos.x, y: 1.6 }, 100);
  for (let i = 0; i < run.sim.ctx.ticks(.3); i++) {
    const events = step();
    const jump = events.find(e => e.type === 'weaponFired' && e.weapon === old.weapon && e.beat === 'jump');
    if (jump?.type !== 'weaponFired') continue;
    expect(jump.form).toBe('evolved');
    expect(!!jump.returning).toBe(returning);
    const hits = events.filter(e => e.type === 'enemyHit' && e.weapon === old.weapon && e.id === to.id);
    expect(hits).toHaveLength(settingNumber('w_bell_count_evolved'));
    for (const hit of hits) expect(hit).toMatchObject({ castForm: 'evolved' });
    return;
  }
  throw Error('No carried jump');
});

it('lands Doom Bell vertically, then sparks along the arc from the moving first victim', () => {
  const { state, ctx, modules: { weapons, enemies } } = makeFixture({ modules: buildModules() });
  const bell = 'thunder_bell';
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  register('shape', bell, 'evolved', weaponLines(key => frames[key]).find(l => l.look === bell)!.painter);
  onTestFinished(() => unregister('shape', bell, 'evolved'));
  state.build.weapons = [{ item: bell, rank: settingNumber('rank_cap'), form: 'evolved', since: 0, own: {} }];
  weapons.rebuild(state, ctx);
  const spawn = (y: number) => enemies.spawn(state, ctx, {
    body: taughtBodies(data, level)[0]!.id, form: 'regular', pos: { x: 3, y },
    hpMult: 1, hp: 500, slot: -1,
  });
  const first = spawn(0), second = spawn(-1.5);
  const scene = new SceneModel();
  const step = () => {
    state.clock.tick++;
    weapons.fire(state, ctx);
    const events = ctx.takeEvents();
    scene.tick(state, events);
    return events;
  };
  for (let i = 0; i < ctx.ticks(1) && first.hp === 500; i++) step();
  const atSecond = () => scene.list(state, 1).filter(r => r.x === second.pos.x && r.y === second.pos.y);
  expect(atSecond().find(r => r.kind === 'spark')?.angle).toBeCloseTo(Math.PI / 2);
  first.pos.x += .5;
  for (let i = 0; i < ctx.ticks(1); i++) {
    if (step().some(e => e.type === 'weaponFired' && e.beat === 'jump')) break;
  }
  const impacts = atSecond();
  expect(impacts.find(r => r.kind === 'shape' && r.state === 'jump')?.from).toEqual(first.pos);
  const direction = Math.atan2(second.pos.y - first.pos.y, second.pos.x - first.pos.x);
  expect(impacts.some(r => r.kind === 'spark' && Math.abs(r.angle - direction) < 1e-6)).toBe(true);
});
