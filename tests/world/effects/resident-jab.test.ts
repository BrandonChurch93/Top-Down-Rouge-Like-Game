import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { weaponLines } from '../../../src/world/effects';

it('keeps the first diagonal jab on the hit cap while fx-lance retries, then replaces the resident point', () => {
  const start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: 'knight_lance' } },
    1, 'computer', buildModules());
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  let ready = false;
  const paint = weaponLines(name => !ready && name.startsWith('fx-lance/') ? null : frames[name])
    .find(line => line.look === 'knight_lance')!.painter;
  for (let n = 0; n < sim.data.stepHz; n++) {
    const { events } = sim.step([{ type: 'face', side: -1, x: -800, y: 600 }]);
    scene.tick(sim.state, events);
    const lane = scene.list(sim.state, 1).find(i => i.look === 'knight_lance' && i.state === 'live' && i.shape === 'capsule');
    if (!lane) continue;
    expect(lane.lanceRider).toBeDefined();
    const cuts: Parameters<NonNullable<PictureSink['part']>>[] = [];
    const layers: Parameters<PictureSink['picture']>[] = [];
    const sink = { now: sim.state.clock.tick, add() {},
      part(...args: Parameters<NonNullable<PictureSink['part']>>) { cuts.push(args); },
      picture(...args: Parameters<PictureSink['picture']>) { layers.push(args); } };
    paint(lane, sink);
    expect(cuts.map(c => c[0])).toEqual(['rider/knight', 'rider/knight']);
    const [, x, y] = cuts[1]!;
    expect((x - lane.x2) * -.8 + (y - lane.y2) * .6).toBeCloseTo(lane.size, 4);
    ready = true;
    paint(lane, sink);
    expect(cuts).toHaveLength(2);
    const tip = layers.find(l => l[0] === 'fx-lance/thrust-tip')!;
    expect(tip[1]).toBeCloseTo(x);
    expect(tip[2]).toBeCloseTo(y);
    return;
  }
  throw new Error('Missing live jab');
});
