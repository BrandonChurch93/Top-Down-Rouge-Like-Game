import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumbers } from '../../../src/data/index';
import { isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { STEER_GRID } from '../../../src/sim/contract/index';
import { mutationLines } from '../../../src/world/effects/index';
import { riderPainter } from '../../../src/world/rider/index';
import { recorder } from '../../scenes/level/run';
import { start } from '../../sim/integration/bed';
import { firstOf, made, put, step } from '../../sim/weapons/made_loop';

it.each(['base', 'evolved'] as const)('launches only the first %s discharge from the White Hart crest through a turn', form => {
  const storm = 'mutation_storm';
  const run = made('LA1.5', { id: 'thunder_bell', rank: 3, form },
    { loadout: { ...start.loadout, mount: 'mount_ninth' } });
  const { state, ctx } = run.sim;
  const scene = new SceneModel();
  const period = ctx.ticks(settingNumbers('mutation_storm_stormcrest')[0]!);
  for (let i = 0; i < period; i++)
    scene.tick(state, step(run, i === period - 8 ? [{ type: 'steer', x: STEER_GRID, y: 0 }] : []));
  const { x, y } = state.rider.pos;
  const foes = [1.1, 2.1, 3.1].map(d => put(run, firstOf('Swarmer').body, { x: x - d, y }, 100));
  const events = step(run, [{ type: 'steer', x: -STEER_GRID, y: 0 }]);
  scene.tick(state, events);
  const hits = events.flatMap(e => e.type === 'enemyHit' && e.weapon === storm ? [e] : []);
  expect(hits.map(e => e.id)).toEqual(foes.slice(0, form === 'base' ? 1 : 3).map(e => e.id));
  const segments = state.shapes.flatMap(s => s.weapon === storm && s.shape.kind === 'capsule' ? [s.shape] : []);
  expect(segments).toHaveLength(hits.length);
  expect(segments[0]).toMatchObject({ x0: state.rider.pos.x, y0: state.rider.pos.y });
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const book = (key: string) => frames[key] ?? null;
  const rider = riderPainter(book);
  const arc = mutationLines(book).find(l => l.look === storm)!.painter;
  for (let age = 0; age < 2; age++) {
    if (age) scene.tick(state, step(run));
    const items = scene.list(state, 0);
    const rec = recorder(), sink = { ...rec.sink, flashing: 'off', now: state.clock.tick };
    rider(items.find(isKnight)!, sink);
    const crest = rec.pictures.find(p => p.frame.startsWith('mount-destrier/storm-' + (form === 'base' ? 2 : 3) + '-mane-'))!;
    for (const item of items) if (item.look === storm && item.shape === 'capsule') arc(item, sink);
    const bolts = rec.pictures.filter(p => p.frame === 'fx-bell/bolt' && !p.add);
    expect(bolts).toHaveLength(hits.length);
    hits.forEach((hit, i) => {
      const bolt = bolts.find(p => p.x === hit.pos.x && p.y === hit.pos.y)!;
      const origin = i === 0 ? crest : hits[i - 1]!.pos;
      expect(bolt.x + bolt.sy * Math.sin(bolt.rot)).toBeCloseTo(origin.x, 7);
      expect(bolt.y - bolt.sy * Math.cos(bolt.rot)).toBeCloseTo(origin.y, 7);
    });
  }
});
