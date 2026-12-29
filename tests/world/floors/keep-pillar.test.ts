import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { solidsOf } from '../../../src/sim/contract/index';
import { lookFor } from '../../../src/world/index';
import { registerSolids, unregisterSolids } from '../../../src/world/floors/solids';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';

it('keeps a real Keep courtyard pillar visible when its cut or its sheet drops', () => {
  const sim = createSim({ ...firstRideStart(), level: 'LA1.3', firstRun: false }, 31, 'computer', buildModules());
  const scene = new SceneModel();
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  registerSolids();
  hold(pack);
  try {
    scene.tick(sim.state, sim.step([]).events);
    const item = scene.list(sim.state, 1).find(i => i.kind === 'solid' && i.look === 'pillar')!;
    const solid = solidsOf(sim.state).find(s => s.class === 'pillar' && s.id === item.id)!;
    if (solid.shape.kind !== 'circle') throw Error('expected a round pillar');
    const { x, y, r } = solid.shape;
    const paint = lookFor('solid', 'pillar', '')!;
    const picture = vi.fn<WorldSink['picture']>(), add = vi.fn<WorldSink['add']>();
    const draw = () => {
      picture.mockClear();
      add.mockClear();
      paint(item, { picture, add });
      return picture.mock.calls.map(c => c[0]);
    };
    const original = draw()[0]!;
    const frame = pack.frames[original]!;
    drop({ ...pack, frames: { [original]: frame } });
    const alternate = draw();
    expect(alternate).toEqual([expect.stringMatching(/^floor-la1\/solid_pillar_/)]);
    expect(alternate[0]).not.toBe(original);
    expect(picture.mock.calls[0]!.slice(1, 3)).toEqual([x, y]);
    drop({ ...pack, frames: Object.fromEntries(Object.entries(pack.frames).filter(([, f]) => f.sheet === frame.sheet)) });
    expect(draw()).toEqual([]);
    expect(add.mock.calls.some(([shape, px, py, w, h,,, alpha]) =>
      shape === 'disc' && px === x && py === y && w === r && h === r && alpha === 1)).toBe(true);
    hold(pack);
    expect(draw()).toEqual([original]);
    expect(add).not.toHaveBeenCalled();
  } finally {
    drop(pack);
    unregisterSolids();
  }
});
