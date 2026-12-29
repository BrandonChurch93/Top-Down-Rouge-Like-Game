import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, type InputBody } from '../../../src/sim/index';
import { weaponLines } from '../../../src/world/effects/index';
import { BED_SEEDS, data, start } from '../../sim/integration/bed';

it('reserves reversed aim for Unbroken Charge instead of redirecting the unfinished parent jab', () => {
  const item = 'knight_lance';
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: item } },
    BED_SEEDS[0], 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const charge = 'unbroken_charge';
  for (let i = 1; i < data.number('rank_cap'); i++) modules.cards.grant(state, ctx, item);
  for (let i = 0; i < data.number('rank_cap'); i++) modules.cards.grant(state, ctx, 'iron_bulwark');
  const scene = new SceneModel();

  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(k => frames[k]).find(l => l.look === charge)!.painter;
  const step = (inputs: InputBody[] = []) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  const lane = () => state.shapes.find(s => s.weapon === item && s.phase === 'live' && s.shape.kind === 'capsule');
  for (let i = 0; i < data.stepHz && !lane(); i++) step();
  const old = lane()!;
  modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  step();
  for (let i = 0; i < ctx.ticks(5); i++) {
    const o = state.run.overlay;
    if (o?.kind !== 'chest') break;
    if (state.run.gateTick < o.inputFrom) step();
    else if (o.stage === 'reveal') step([{ type: 'skip' }]);
    else if (o.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: charge }]);
    else step([{ type: 'prompt', prompt: 'chestCollect' }]);
  }
  expect(state.build.weapons.map(w => w.item)).toEqual([charge]);
  const spawn = (dx: number) => {
    const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
      pos: { x: state.rider.pos.x + dx, y: state.rider.pos.y }, hpMult: 1, hp: 500, slot: -1 });
    foe.spawnTick = foe.onScreenTick = -100;
    foe.stunUntil = state.clock.tick + ctx.ticks(2);
    return foe.id;
  };
  const ahead = spawn(1.7), behind = spawn(-1.7);
  const events = step([{ type: 'steer', x: 1000, y: 0 }, { type: 'face', side: -1, x: -1000, y: 0 }]);
  expect(lane()).toMatchObject({ id: old.id, form: 'base' });
  expect(events.flatMap(e => e.type === 'enemyHit' && e.weapon === item ? [e.id] : [])).toEqual([ahead]);
  let target: number | undefined, pushed = false;
  for (let i = 0; i < ctx.ticks(2); i++) {
    const hits = step();
    if (hits.some(e => e.type === 'enemyHit' && e.weapon === 'iron_bulwark' && e.id === behind)) pushed = true;
    // The carried wave can push the original foe out of reach. Test a fresh target in the new lane.
    if (target === undefined && state.shapes.some(s => s.weapon === charge && s.phase === 'tell' && s.shape.kind === 'capsule')) {
      target = spawn(-1.7);
    }
    const sh = state.shapes.find(s => s.weapon === charge && s.phase === 'live' && s.shape.kind === 'capsule');
    if (!sh) continue;
    expect(state.rider.vel.x).toBeGreaterThan(0);
    expect(pushed).toBe(true);
    expect(hits.find(e => e.type === 'enemyHit' && e.id === target && e.weapon === charge))
      .toMatchObject({ arrowWay: Math.PI });
    const cut = scene.list(state, 1).find(q => q.kind === 'shape' && q.id === sh.id && q.state === 'live')!;
    const tips: number[] = [];
    paint(cut, { now: state.clock.tick, add() {}, picture(key, x) {
      if (key === 'fx-lance/thrust-tip') tips.push(x);
    } });
    expect(tips[0]).toBeLessThan(state.rider.pos.x);
    return;
  }
  throw Error('No new Unbroken Charge thrust after Collect');
});
