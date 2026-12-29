import { expect, it } from 'vitest';
import pack from '../../../public/assets/common/pack.json';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, resumeRide } from '../../../src/sim';
import { loanAt } from '../../../src/sim/cards';
import { weaponLines } from '../../../src/world/effects';
import { MAW_FRAME, SNARE_FRAME, SNARE_LOOK, SNARES } from '../../../src/world/effects/snares';
import { recorder } from './run';

it.each([false, true])('shows the Blackwood trap from landing to release without Flail (Maw: %s)', maw => {
  const level = 'LA2.3';
  const run = createSim({ ...firstRideStart(), level, firstRun: false, loan: loanAt(level, []) }, 1, 'computer', buildModules());
  const { cards, weapons } = run.modules;
  cards.grant(run.state, run.ctx, SNARE_LOOK);
  if (maw) {
    for (let rank = 1; rank < run.data.number('rank_cap'); rank++) cards.grant(run.state, run.ctx, SNARE_LOOK);
    cards.grant(run.state, run.ctx, 'relic_reliquary');
    const recipe = weapons.readyRecipes(run.state, run.ctx).find(r => r.into === 'evolved_maw_of_the_pit')!;
    weapons.applyRecipe(run.state, run.ctx, recipe);
  }
  run.step([{ type: 'pause' }]);
  const sim = resumeRide(run.saved(), buildModules()), { state, ctx } = sim;
  const scene = new SceneModel();
  scene.tick(state, sim.step([{ type: 'resume' }]).events);
  let loaded = false;
  const paint = weaponLines(k => {
    const f = pack.frames[k as keyof typeof pack.frames];
    return f?.sheet === 0 || loaded ? f : null;
  }).find(l => l.look === SNARE_LOOK)!.painter;
  const step = () => scene.tick(state, sim.step([]).events);
  const trap = () => state.shapes.find(s => s.weapon === SNARE_LOOK && s.phase === 'tell');
  for (let i = 0; i < ctx.ticks(4) && !trap(); i++) step();
  const { id, shape } = trap()!;
  if (shape.kind !== 'circle') throw Error('No jaw circle');
  const jaw = () => scene.list(state, 1).find(i => i.kind === 'shape' && i.id === id);
  function draw(phase: string) {
    for (let i = 0; i < ctx.ticks(2) && jaw()?.state !== phase; i++) step();
    const row = jaw()!;
    expect(row.state).toBe(phase);
    const rec = recorder();
    paint(row, { ...rec.sink, now: state.clock.tick });
    return rec.pictures;
  }
  const landing = draw('tell');
  expect(landing).toHaveLength(2);
  const open = draw('armed');
  expect(open.map(p => p.frame)).toEqual(['fx-knife/knife', 'fx-knife/knife']);
  expect(open[0]!.alpha).toBeGreaterThan(landing[0]!.alpha);
  expect((open[0]!.y + open[1]!.y)/2).toBeCloseTo(shape.y);
  const foe = sim.modules.enemies.spawn(state, ctx, { body: 'enemy_la2_dire_wolf', form: 'regular',
    pos: { x: shape.x, y: shape.y }, hp: 500, hpMult: 1, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  for (const phase of ['live', 'held']) {
    expect(draw(phase).map(p => p.sy)).toEqual(open.map(p => expect.closeTo(p.sy * SNARES.shut)));
  }
  loaded = true;
  expect(draw('held')).toMatchObject([{ frame: maw ? MAW_FRAME : SNARE_FRAME, x: shape.x, y: shape.y }]);
  for (let i = 0; i < ctx.ticks(3) && jaw(); i++) step();
  expect(jaw()).toBeUndefined();
});
