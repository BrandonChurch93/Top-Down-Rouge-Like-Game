import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { firstRideStart } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { asWorldItem } from '../../../src/scenes/level/kinds';
import type { PictureSink } from '../../../src/scenes/level/table';
import * as world from '../../../src/world/index';
import { paintObstacles } from '../../../src/world/floors/solids';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';

it('keeps the LA8.10 blocker visible within its lane when the props sheet drops and returns', () => {
  const sim = createSim({ ...firstRideStart(), level: 'LA8.10', firstRun: false }, 27, 'computer', buildModules());
  const scene = new SceneModel();
  scene.tick(sim.state, sim.step([]).events);
  const stone = asWorldItem(scene.list(sim.state, 1).find(i => i.kind === 'solid' && i.look === 'medium' && !i.form)!);
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  const sheet = pack.frames['props-la8/medium']!.sheet;
  const register = vi.spyOn(world, 'paint').mockImplementation(() => {});
  try {
    paintObstacles('la8');
    const painter = register.mock.calls.find(([, , look, form]) => look === stone.look && form === world.ANY)![4];
    const pictures: Parameters<PictureSink['picture']>[] = [];
    const cuts: Parameters<NonNullable<PictureSink['part']>>[] = [];
    const sink = { add() {}, picture(...args: Parameters<PictureSink['picture']>) { pictures.push(args); },
      part(...args: Parameters<NonNullable<PictureSink['part']>>) { cuts.push(args); } };
    hold({ ...pack, frames: Object.fromEntries(Object.entries(pack.frames).filter(([, f]) => f.sheet !== sheet)) });
    painter(stone, sink);
    expect(cuts).toHaveLength(1);
    const { x, y, size: r } = stone;
    expect(cuts[0]![0]).toBe('walls-la8/gate');
    expect(cuts[0]!.slice(11, 15)).toEqual([x - r, y - r, x + r, y + r]);
    painter({ ...stone, clearedAt: 1 }, sink);
    const long = register.mock.calls.find(([, , look, form]) => look === 'long' && form === world.ANY)![4];
    long({ ...stone, look: 'long', size: .5, x2: .48, y2: .64 }, sink);
    expect(pictures[0]!.slice(0, 6)).toEqual(['walls-la8/gate', x, y, 2.6, 1, Math.atan2(.64, .48)]);
    hold(pack);
    painter(stone, sink);
    expect(cuts).toHaveLength(1);
    expect(pictures.map(([key]) => key)).toEqual(['walls-la8/gate', 'props-la8/medium']);
  } finally {
    register.mockRestore();
    drop(pack);
  }
});
