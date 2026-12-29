import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { resumeRide } from '../../../src/sim/loop/sim';
import { recorder } from './run';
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
  const spawn = (dx: number, { modules, state, ctx } = sim) => {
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
  let resumed: typeof sim | undefined;
  const returned = new SceneModel();
  for (let i = 0; i < ctx.ticks(2); i++) {
    const hits = step();
    if (hits.some(e => e.type === 'enemyHit' && e.weapon === 'iron_bulwark' && e.id === behind)) pushed = true;
    // The carried wave can push the original foe out of reach. Test a fresh target in the new lane.
    if (target === undefined && state.shapes.some(s => s.weapon === charge && s.phase === 'tell' && s.shape.kind === 'capsule')) {
      target = spawn(-1.7);
      resumed = resumeRide(structuredClone(state), buildModules());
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
    // Resume clears the old wind-up. Wait for the first fresh jab, not the old shape ID.
    if (!resumed) throw Error('Missing wind-up');
    const saved = resumed.state;
    let fresh: number | undefined;
    for (let n = 0; n < ctx.ticks(3); n++) {
      const replay = resumed.step([{ type: 'steer', x: 0, y: 0 }, { type: 'face', side: -1, x: -1000, y: 0 }]);
      returned.tick(saved, replay.events);
      if (fresh === undefined && saved.shapes.some(s => s.weapon === charge && s.phase === 'tell' && s.shape.kind === 'capsule')) {
        fresh = spawn(-1.7, resumed);
      }
      if (saved.shapes.some(s => s.weapon === charge && s.phase === 'live' && s.shape.kind === 'capsule')) {
        expect(replay.events.some(e => e.type === 'enemyHit' && e.id === fresh && e.weapon === charge && e.arrowWay === Math.PI)).toBe(true);
        break;
      }
    }
    let loaded = false;
    const draw = weaponLines(k => !loaded && k.startsWith('fx-lance/') ? null : frames[k]).find(l => l.look === charge)!.painter;
    const restored = returned.list(saved, 1).find(q => q.look === charge && q.shape === 'capsule' && q.state === 'live')!;
    expect(restored).toBeDefined();
    for (const lane of [cut, restored]) {
      const rec = recorder();
      const steel: number[] = [];
      const sink: PictureSink = { ...rec.sink, now: lane === cut ? state.clock.tick : saved.clock.tick, part(key, x) {
        if (key === 'rider/knight') steel.push(x);
      } };
      loaded = false;
      draw(lane, sink);
      expect(steel).toHaveLength(2);
      expect(steel[1]).toBeCloseTo(lane.x2 - lane.size);
      expect(rec.parts.some(p => p.alpha > 0 && Math.abs(p.x - (lane.x + lane.x2) / 2) < .001 &&
        Math.abs(p.sx - Math.abs(lane.x2 - lane.x)) < .001 && Math.abs(p.sy - 2 * lane.size) < .001)).toBe(true);
      loaded = true;
      draw(lane, sink);
      expect(steel).toHaveLength(2);
      expect(rec.pictures.find(p => p.frame === 'fx-lance/thrust-tip')?.x).toBeCloseTo(steel[1]!);
    }
    return;
  }
  throw Error('No new Unbroken Charge thrust after Collect');
});
