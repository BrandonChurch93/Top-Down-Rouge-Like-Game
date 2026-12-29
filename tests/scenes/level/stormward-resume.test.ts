import { expect, it } from 'vitest';
import pack from '../../../public/assets/common/pack.json';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { resumeRide } from '../../../src/sim/loop/sim';
import { weaponLines } from '../../../src/world/effects/index';
import { SNARE_FRAME, SNARES } from '../../../src/world/effects/snares';
import { recorder } from './run';

it('keeps Stormward jaws and bolt in Blackwood after resume with only resident art', () => {
  const look = 'stormward_snares';
  const run = createSim({ ...firstRideStart(), firstRun: false, level: 'LA2.3' }, 1, 'computer', buildModules());
  const { weapons } = run.modules;
  run.state.build.weapons = ['iron_snares', 'thunder_bell'].map(item => ({
    item, rank: run.data.number('rank_cap'), form: 'base', since: 0, own: {},
  }));
  weapons.rebuild(run.state, run.ctx);
  weapons.applyRecipe(run.state, run.ctx, weapons.readyRecipes(run.state, run.ctx).find(r => r.into === look)!);
  run.step([{ type: 'pause' }]);
  const sim = resumeRide(run.saved(), buildModules());
  sim.step([{ type: 'resume' }]);
  const scene = new SceneModel(), { state, ctx } = sim;
  const step = () => scene.tick(state, sim.step([]).events);
  let ready = false;
  const paint = weaponLines(k => {
    const f = pack.frames[k as keyof typeof pack.frames];
    return f?.sheet === 0 || ready ? f : null;
  }).find(l => l.look === look)!.painter;
  const draw = (phase: string) => {
    const rec = recorder();
    const item = scene.list(state, 1).find(i => i.look === look && (phase === 'bolt' ? i.what === phase :
      i.what === undefined && i.state === phase));
    if (item) paint(item, { ...rec.sink, now: state.clock.tick });
    return rec.pictures;
  };
  for (let i = 0; i < ctx.ticks(2) && !state.shapes.some(s => s.weapon === look && s.phase === 'armed'); i++) step();
  const open = draw('armed');
  expect(open).toHaveLength(2);
  const pos = { x: open[0]!.x, y: (open[0]!.y + open[1]!.y) / 2 };
  const foe = sim.modules.enemies.spawn(state, ctx, { body: 'enemy_la2_dire_wolf', form: 'regular',
    pos, hp: 500, hpMult: 1, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  foe.stunUntil = ctx.ticks(1);
  step();
  expect(draw('bolt')).toContainEqual(expect.objectContaining({ frame: 'fx-bell/strike', ...foe.pos }));
  for (let i = 0; i < ctx.ticks(1) && !draw('held').length; i++) step();
  expect(draw('held').map(p => p.sy)).toEqual(open.map(p => expect.closeTo(p.sy * SNARES.shut)));
  ready = true;
  expect(draw('held')).toMatchObject([{ frame: SNARE_FRAME, ...pos }]);
});
