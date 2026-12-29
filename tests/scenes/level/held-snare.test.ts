import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { sharedStatus } from '../../../src/sim/contract/index';
import { weaponLines } from '../../../src/world/effects/index';
import { SNARE_CUT, SNARE_LOOK } from '../../../src/world/effects/snares';
import { recorder } from './run';

it('links only surviving held feet to the jaws while the flail sheet is missing', () => {
  const start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: SNARE_LOOK } },
    1, 'computer', buildModules());
  const { state, ctx } = sim;
  const scene = new SceneModel();
  const step = () => scene.tick(state, sim.step([]).events);
  const armed = () => state.shapes.find(s => s.weapon === SNARE_LOOK && s.phase === 'armed');
  for (let i = 0; i < ctx.ticks(1) && !armed(); i++) step();
  const trap = armed()!;
  if (trap.shape.kind !== 'circle') throw Error('Expected iron jaws');
  const { x, y } = trap.shape;
  const spawn = (dx: number, dy: number) => {
    const foe = ctx.modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
      pos: { x: x + dx, y: y + dy }, hp: 500, hpMult: 1, slot: -1 });
    foe.spawnTick = foe.onScreenTick = -100;
    return foe;
  };
  const near = spawn(0, -.5), far = spawn(-.6, .8);
  const iron = () => scene.list(state, 1).find(i => i.kind === 'shape' && i.id === trap.id);
  for (let i = 0; i < ctx.ticks(1) && iron()?.state !== 'held'; i++) step();
  expect(iron()?.state).toBe('held');
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const chain = 'fx-flail/chain';
  const draw = (loaded: boolean) => {
    const paint = weaponLines(k => !loaded && k === chain ? null : frames[k]).find(l => l.look === SNARE_LOOK)!.painter;
    const rec = recorder();
    paint(iron()!, { ...rec.sink, now: state.clock.tick });
    return rec;
  };
  const links = draw(true).pictures.filter(p => p.frame === chain);
  expect(links).toHaveLength(2);
  const fallback = () => draw(false).parts.filter(p => p.colour === SNARE_CUT.dark);
  expect(fallback()).toEqual(links.map(({ x, y, sx, sy, rot, alpha }) =>
    expect.objectContaining({ shape: 'box', x, y, sx, sy, rot, alpha })));
  near.gone = true;
  step();
  expect(fallback()).toMatchObject([{ x: (far.pos.x + x) / 2, y: (far.pos.y + y) / 2 }]);
  for (let i = 0; i < ctx.ticks(2) && sharedStatus(far).rootUntil; i++) step();
  expect(iron()).toBeUndefined();
});
