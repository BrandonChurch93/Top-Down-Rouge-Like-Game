import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { enemies } from '../../src/sim/enemies';
import { bodyId } from '../../src/sim/enemies/bodies';
import { ticksOf } from '../../src/sim/contract/index';
import { regularClipTable } from '../../src/world/bodies/plan';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { broodBirth } from '../../src/world/brood-birth';
import { splitFadeTicks, splitRiseTicks } from '../../src/world/split-source';
import { hold, drop, type PackJson } from '../../src/world/sheets/pack';
import { makeBed, VIEW_OF_ONE } from '../sim/enemies/driver';
import { recorder } from '../scenes/level/run';

it.each(['settle', 'clear'])('keeps just one pod husk until the brood can %s', end => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
  hold(pack);
  onTestFinished(() => drop(pack));
  const bed = makeBed(1, VIEW_OF_ONE, 'LA2.3');
  const { state, ctx } = bed;
  const model = new SceneModel();
  const tick = () => model.tick(state, bed.events.splice(0));
  const pod = bed.put(bodyId(ctx.data, 'LA2', 'Bramble Pod'), 'regular', { x: state.rider.pos.x + 3, y: state.rider.pos.y });
  bed.step(1, tick);
  enemies.kill(state, ctx, pod.id, null);
  model.tick(state, ctx.takeEvents());
  const births = state.hazards.filter(h => h.ownerId === pod.id && h.own['hand'] === 'splitter.birth');
  expect(births).toHaveLength(3);
  const liveAt = births[0]!.liveAt;
  const husks = () => model.list(state, .5).filter(i => i.kind === 'enemy' && i.id === pod.id);
  bed.step(liveAt - state.clock.tick - 1, tick);
  const held = husks();
  expect(held).toHaveLength(1);
  expect(held[0]!.splitSource).toMatchObject({ id: pod.id, liveAt, x: pod.pos.x, y: pod.pos.y });
  bed.step(1, tick);
  expect(state.enemies.filter(e => e.parent === pod.id)).toHaveLength(3);
  expect(husks()).toHaveLength(1);
  if (end === 'clear') {
    ctx.emit({ type: 'fieldCleared', left: 0, removed: 0 });
    model.tick(state, ctx.takeEvents());
  } else {
    bed.step(splitRiseTicks + splitFadeTicks - 1, tick);
    expect(husks()).toHaveLength(1);
    bed.step(1, tick);
  }
  expect(husks()).toHaveLength(0);
});

it('keeps a first-step Briarling small after cleanup instead of drawing the adult pod fall', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
  hold(pack);
  onTestFinished(() => drop(pack));
  const bed = makeBed(1, VIEW_OF_ONE, 'LA2.3');
  const { state, ctx } = bed;
  const model = new SceneModel();
  const tick = () => model.tick(state, bed.events.splice(0));
  const pod = bed.put(bodyId(ctx.data, 'LA2', 'Bramble Pod'), 'regular', { x: state.rider.pos.x + 3, y: state.rider.pos.y });
  bed.step(1, tick);
  enemies.kill(state, ctx, pod.id, null);
  const birth = state.hazards.find(h => h.own['hand'] === 'splitter.birth')!;
  bed.step(birth.liveAt - state.clock.tick, tick);
  const child = state.enemies.find(e => e.parent === pod.id)!;
  const alive = { ...model.list(state, .5).find(i => i.kind === 'enemy' && i.id === child.id)! };
  const first = recorder();
  expect(broodBirth(alive, first.sink, state)).toBe(true);
  enemies.kill(state, ctx, child.id, null);
  bed.step(1, tick);
  expect(state.enemies.some(e => e.id === child.id)).toBe(false);
  const dead = model.list(state, .5).find(i => i.kind === 'enemy' && i.id === child.id)!;
  expect(dead.deadAt).toBeDefined();
  expect(dead.splitterAge).toBe(0);
  const life = ticksOf(regularClipTable().deathS);
  const paint = (age: number) => {
    const rec = recorder(), sink = { ...rec.sink, now: dead.deadAt! + age };
    if (!broodBirth(dead, sink, state)) fieldPainter(dead.look)!(dead, sink);
    return rec;
  };
  const height = (rec: ReturnType<typeof recorder>) => Math.max(...rec.parts.map(p => p.sy));
  const fall = paint(.75 * life);
  expect(fall.pictures.map(p => p.frame)).toEqual([]);
  expect(height(paint(0))).toBeCloseTo(height(first));
  expect(height(fall)).toBeGreaterThan(0);
  expect(height(fall)).toBeLessThan(height(first));
  expect(paint(life).order).toEqual([]);
});
