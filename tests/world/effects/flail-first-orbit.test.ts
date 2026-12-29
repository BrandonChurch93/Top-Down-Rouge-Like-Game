import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { asWorldItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { flailPainter } from '../../../src/world/effects';
import { flailHand } from '../../../src/world/rider';
import { drop, frameInfo, hold, holdGroup, type PackJson } from '../../../src/world/sheets/pack';

it('joins the first live flail to the glove before its sheet arrives and swaps in place', ({ onTestFinished }) => {
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  hold(pack, []);
  onTestFinished(() => drop(pack));
  const start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: 'spiked_flail' } },
    5, 'computer', buildModules());
  const scene = new SceneModel(), paint = flailPainter(frameInfo);
  for (let i = 0; i < sim.ctx.ticks(2); i++) {
    scene.tick(sim.state, sim.step([]).events);
    const row = scene.list(sim.state, 1).find(q => q.look === 'spiked_flail' && q.state === 'live');
    if (!row) continue;
    const head = asWorldItem(row);
    const pics: Parameters<WorldSink['picture']>[] = [], shapes: Parameters<WorldSink['add']>[] = [];
    const sink: WorldSink = { now: sim.state.clock.tick, picture(...p) { pics.push(p); }, add(...p) { shapes.push(p); } };
    const grip = flailHand(head.flailRider!, sink, frameInfo('rider/knight-spiked_flail')!)!;
    expect(frameInfo('fx-flail/ball')).toBeNull();
    paint(head, sink);
    const link = pics[0]!;
    expect(link).toBeDefined();
    expect(link[1] - Math.cos(link[5])*link[3]/2).toBeCloseTo(grip.x, 6);
    expect(link[2] - Math.sin(link[5])*link[3]/2).toBeCloseTo(grip.y, 6);
    expect(pics.every(([key]) => !!frameInfo(key))).toBe(true);
    expect(shapes.some(([kind,x,y,r]) => kind === 'disc' && x === head.x && y === head.y && r >= .75*head.size)).toBe(true);
    holdGroup(pack, 'fx-flail');
    pics.length = shapes.length = 0;
    paint(head, sink);
    expect(pics.at(-1)?.slice(0, 3)).toEqual(['fx-flail/ball', head.x, head.y]);
    expect(pics.every(([key]) => key.startsWith('fx-flail/'))).toBe(true);
    expect(shapes).toHaveLength(0);
    return;
  }
  throw Error('No live flail orbit');
});
