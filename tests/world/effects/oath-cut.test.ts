import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { InputBody } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { weaponLines } from '../../../src/world/effects/index';
import { recorder } from '../../scenes/level/run';

it('finishes the two committed cuts through Collect, then paints and lands the first earned Oath circle', () => {
  const start = firstRideStart(), id = 'greatsword', sword = factsOf(id)!;
  const sim = createSim({ ...start, firstRun: false, level: 'LA1.3',
    loadout: { ...start.loadout, starter: id } }, 1, 'computer', buildModules());
  const { state, ctx } = sim, { cards, chests, enemies } = ctx.modules;
  const scene = new SceneModel();
  const step = (inputs: InputBody[] = []) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  for (let i = 1; i < ctx.data.number('rank_cap'); i++) cards.grant(state, ctx, id);
  cards.grant(state, ctx, sword.relic);
  const spawn = (x: number) => {
    const e = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
      pos: { x, y: 0 }, hp: 500, hpMult: 1, slot: -1 });
    e.stunUntil = 300;
    return e.id;
  };
  const front = spawn(1.6), rear = spawn(-1.6), outside = spawn(-3);
  const aim: InputBody = { type: 'face', side: 1, x: 1000, y: 0 };
  step([aim]);
  chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  for (let i = 0; i < 60 && !state.run.overlay; i++) step([aim]);
  const chest = state.run.overlay;
  if (chest?.kind !== 'chest') throw Error('Expected the evolution chest');
  const press = (input: InputBody) => {
    while (state.run.gateTick < chest.inputFrom) step();
    return step([input]);
  };
  const shape = () => state.shapes?.find(s => s.weapon === id && s.shape.kind === 'sector');
  const tell = shape()!;
  expect(tell.phase).toBe('tell');
  if (chest.stage === 'reveal') press({ type: 'skip' });
  press({ type: 'prompt', prompt: 'chestChoice', choice: sword.evolvedId });
  expect(press({ type: 'prompt', prompt: 'chestCollect' })).toContainEqual(
    expect.objectContaining({ type: 'evolved', into: sword.evolvedId }));
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key]).find(line => line.look === id)!.painter;
  const cuts: number[] = [], rearHits: number[] = [];
  const own = state.build.weapons[0]!.own;
  for (let i = 0; i < 180; i++) {
    const events = step([aim]);
    if (own['attackNo'] === 3) break;
    const cut = shape();
    const hits = events.filter(e => e.type === 'enemyHit' && e.weapon === id && e.kind !== 'status');
    for (const hit of hits) if (hit.type === 'enemyHit') {
      expect(hit.id).not.toBe(outside);
      if (hit.id === rear) rearHits.push(state.clock.tick);
    }
    if (!cut || cut.phase !== 'live' || cut.from !== state.clock.tick || cut.shape.kind !== 'sector') continue;
    const lane = scene.list(state, 1).find(q => q.look === id && q.state === 'live' && q.endAt === undefined)!;
    expect(cut.form).toBe(own['attackNo'] === 1 ? 'base' : 'evolved');
    const rec = recorder();
    paint(lane, { ...rec.sink, now: state.clock.tick });
    const art = rec.pictures.find(p => p.frame.startsWith('fx-greatsword/cut-'))!;
    expect(art.x).toBeCloseTo(cut.shape.x);
    expect(art.y).toBeCloseTo(cut.shape.y);
    expect(lane.size).toBe(cut.shape.rOuter);
    expect(lane.arc).toBeCloseTo(cut.shape.halfAngle);
    cuts.push(Number(own['attackNo']));
    if (cuts.length === 1) {
      expect(cut.from).toBe(tell.until + 1);
      expect(cut.shape).toEqual(tell.shape);
      expect(hits).toContainEqual(expect.objectContaining({ id: front }));
    }
    if (lane.arc >= Math.PI - 1e-6) {
      expect(own['attackNo']).toBe(2);
      expect(rearHits).toEqual([cut.from]);
      expect(lane.firstAngle).toBeCloseTo(Math.PI);
    } else expect(art.rot).toBeCloseTo(cut.shape.dir);
  }
  expect(cuts).toEqual([1, 1, 2, 2, 2]);
  expect(rearHits).toHaveLength(1);
});
