import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumbers } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { isKnight } from '../../../src/scenes/level/kinds';
import { STEER_GRID, type InputBody } from '../../../src/sim/contract/index';
import { xpNeed } from '../../../src/sim/cards/xp';
import { pushed } from '../../../src/sim/weapons/frame';
import { mutationLines } from '../../../src/world/effects/index';
import { riderPainter } from '../../../src/world/rider/index';
import { recorder } from '../../scenes/level/run';
import { start } from '../../sim/integration/bed';
import { firstOf, made, put, step } from '../../sim/weapons/made_loop';

it('keeps both Wings of Light on the War Bear during a turn on the push tick', () => {
  const ray = 'saints_ray';
  const run = made('LA1.5', { id: ray, rank: 2, form: 'base' },
    { loadout: { ...start.loadout, mount: 'mount_war_bear' }, poolUnlocks: [ray] });
  const { state, ctx } = run.sim;
  const scene = new SceneModel();
  const ride = (...inputs: InputBody[]) => {
    const events = step(run, inputs);
    scene.tick(state, events);
    return events;
  };
  state.xp.held = ray;
  ctx.modules.field.place(state, ctx, { kind: 'gem', pos: { ...state.rider.pos }, xp: xpNeed(1) });
  for (let n = 0; !state.run.overlay && n < 10; n++) ride();
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw Error('no hand');
  const position = hand.cards.findIndex(c => c.item === ray);
  expect(position).toBeGreaterThanOrEqual(0);
  while (state.run.gateTick < hand.inputFrom) ride();
  ride({ type: 'pick', position });
  expect(state.build.mutation['Holy']).toBe(2);
  const [period, reach] = settingNumbers('mutation_holy_wings_of_light');
  for (let n = 1; n < ctx.ticks(period!); n++) ride();
  const { x, y } = state.rider.pos;
  const flankers = [-1, 1].map(side => put(run, firstOf('Swarmer').body, { x, y: y + side * reach! }, 100));
  const events = ride({ type: 'steer', x: -STEER_GRID, y: 0 });
  expect(events.some(e => e.type === 'enemyHit' && e.weapon === 'mutation_holy')).toBe(false);
  const items = scene.list(state, 0);
  const bear = items.find(isKnight)!;
  expect(bear.sweepAt).toBe(state.clock.tick);
  const boxes = items.filter(q => q.look === 'mutation_holy' && q.shape === 'box');
  expect(boxes).toHaveLength(2);
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const book = (key: string) => frames[key] ?? null;
  const paint = mutationLines(book).find(l => l.look === 'mutation_holy')!.painter;
  const rec = recorder(), sink = { ...rec.sink, now: state.clock.tick };
  riderPainter(book)(bear, sink);
  expect(rec.pictures.some(p => p.frame.startsWith('ride-mount_war_bear/'))).toBe(true);
  const wing = rec.pictures.find(p => p.frame.startsWith('mount-destrier/wing-opening-'))!;
  for (const [i, foe] of flankers.entries()) {
    const side = i ? 1 : -1;
    expect(pushed({ now: state.clock.tick }, foe)!.y * side).toBeGreaterThan(0);
    const box = boxes.find(q => (q.y2 - y) * side > 0)!;
    const start = rec.pictures.length;
    paint(box, sink);
    const arm = rec.pictures.slice(start).find(p => p.frame === 'fx-pulse/streak' && p.alpha > 0)!;
    expect(arm.x - arm.sx * Math.cos(arm.rot)).toBeCloseTo(box.x2);
    expect(arm.y - arm.sx * Math.sin(arm.rot)).toBeCloseTo(box.y2);
    expect(arm.x).toBeCloseTo(wing.x + (.5 - wing.ax!) * wing.sx);
    expect(arm.y).toBeCloseTo(wing.y + (.5 - wing.ay!) * wing.sy);
  }
  const before = flankers.map(foe => foe.pos.y);
  ride();
  flankers.forEach((foe, i) => expect((foe.pos.y - before[i]!) * (i ? 1 : -1)).toBeGreaterThan(0));
});
