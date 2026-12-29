import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { sharedStatus, STEER_GRID } from '../../../src/sim/contract/index';
import { weaponLines } from '../../../src/world/effects/index';
import { MAW_FRAME, SNARE_CUT, SNARE_FRAME, SNARE_LOOK, SNARES } from '../../../src/world/effects/snares';
import { recorder } from './run';
import { partnerRelic } from '../../../src/sim/cards/pool';
import { settingNumber } from '../../../src/data/index';

it('links a late third-bite survivor to the planted Maw until release as the rider leaves', () => {
  const sim = createSim({ ...firstRideStart(), firstRun: false, poolUnlocks: [SNARE_LOOK] }, 1, 'computer', buildModules());
  const { state, modules, ctx } = sim;
  for (let i = 0; i < settingNumber('rank_cap'); i++) modules.cards.grant(state, ctx, SNARE_LOOK);
  modules.cards.grant(state, ctx, partnerRelic(SNARE_LOOK));
  modules.weapons.applyRecipe(state, ctx, modules.weapons.readyRecipes(state, ctx).find(r => r.kind === 'evolve')!);
  const scene = new SceneModel();
  const step = () => {
    const { events } = sim.step([{ type: 'steer', x: STEER_GRID, y: 0 }]);
    scene.tick(state, events);
    return events;
  };
  const armed = () => state.shapes.find(s => s.weapon === SNARE_LOOK && s.phase === 'armed' &&
    s.shape.kind === 'circle' && s.shape.x < state.rider.pos.x);
  for (let i = 0; i < ctx.ticks(1) && !armed(); i++) step();
  const trap = armed()!;
  if (trap.shape.kind !== 'circle') throw Error('Expected a planted Maw');
  const { x, y } = trap.shape;
  const spawn = (dx: number, hp: number) => {
    const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
      pos: { x: x + dx, y }, hp, hpMult: 1, slot: -1 });
    foe.spawnTick = foe.onScreenTick = -100;
    return foe;
  };
  spawn(0, 1);
  // After the pull, the final bite can root a new arrival beyond the shut iron.
  for (let i = 0; i < 2 * ctx.ticks(settingNumber('w_snares_bite_gap_s_evolved')); i++) step();
  const foe = spawn(-.72, 500);
  expect(step().some(e => e.type === 'enemyHit' && e.weapon === SNARE_LOOK && e.id === foe.id)).toBe(true);
  const jaw = () => scene.list(state, 1).find(i => i.kind === 'shape' && i.id === trap.id);
  for (let i = 0; i < ctx.ticks(.2) && jaw()?.state !== 'held'; i++) step();
  expect(jaw()).toMatchObject({ state: 'held', x, y });
  expect(sharedStatus(foe).rootUntil).toBeGreaterThan(state.clock.tick);
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const rec = recorder();
  weaponLines(k => frames[k]).find(l => l.look === SNARE_LOOK)!.painter(jaw()!, { ...rec.sink, now: state.clock.tick });
  expect(rec.pictures.filter(p => p.frame === 'fx-flail/chain')).toMatchObject([
    { x: (x + foe.pos.x) / 2, y: (y + foe.pos.y) / 2, sx: Math.hypot(foe.pos.x - x, foe.pos.y - y) },
  ]);
  for (let i = 0; i < ctx.ticks(2) && sharedStatus(foe).rootUntil; i++) step();
  expect(jaw()).toBeUndefined();
});

it('keeps first-cast jaws and surviving catches visible across missing snare and chain sheets', () => {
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
  const iron = () => scene.list(state, 1).find(i => i.kind === 'shape' && i.id === trap.id);
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const chain = 'fx-flail/chain';
  const draw = (...missing: string[]) => {
    const paint = weaponLines(k => missing.includes(k) ? null : frames[k]).find(l => l.look === SNARE_LOOK)!.painter;
    const rec = recorder();
    paint(iron()!, { ...rec.sink, now: state.clock.tick });
    return rec;
  };
  expect(draw().pictures[0]?.frame).toBe(SNARE_FRAME);
  const open = draw(SNARE_FRAME).pictures[0]!;
  expect(open).toMatchObject({ frame: MAW_FRAME, x, y });
  expect(Math.max(Math.abs(open.sx), open.sy)).toBeLessThanOrEqual(2 * iron()!.size);
  const rails = draw(SNARE_FRAME, MAW_FRAME).pictures;
  expect(rails.map(p => p.frame)).toEqual([chain, chain]);
  const near = spawn(0, -.5), far = spawn(-.6, .8);
  step();
  expect(iron()?.state).toBe('live');
  expect(draw(SNARE_FRAME).pictures[0]?.sy).toBeCloseTo(open.sy * SNARES.shut);
  for (let i = 0; i < ctx.ticks(1) && iron()?.state !== 'held'; i++) step();
  expect(iron()?.state).toBe('held');
  const links = draw().pictures.filter(p => p.frame === chain);
  expect(links).toHaveLength(2);
  const held = draw(SNARE_FRAME).pictures;
  expect(held.slice(0, 2)).toEqual(links);
  expect(held.at(-1)).toMatchObject({ frame: MAW_FRAME, x, y });
  expect(held.at(-1)!.sy).toBeCloseTo(open.sy * SNARES.shut);
  const closed = draw(SNARE_FRAME, MAW_FRAME).pictures;
  expect(closed.slice(0, 2)).toEqual(links);
  expect(closed).toHaveLength(4);
  expect(Math.abs(closed[2]!.y - y)).toBeLessThan(Math.abs(rails[0]!.y - y));
  const fallback = () => draw(chain).parts.filter(p => p.colour === SNARE_CUT.dark);
  expect(fallback()).toEqual(links.map(({ x, y, sx, sy, rot, alpha }) =>
    expect.objectContaining({ shape: 'box', x, y, sx, sy, rot, alpha })));
  near.gone = true;
  step();
  expect(fallback()).toMatchObject([{ x: (far.pos.x + x) / 2, y: (far.pos.y + y) / 2 }]);
  for (let i = 0; i < ctx.ticks(2) && sharedStatus(far).rootUntil; i++) step();
  expect(iron()).toBeUndefined();
});
