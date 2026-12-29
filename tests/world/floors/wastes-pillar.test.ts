import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { asWorldItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { solidGap } from '../../../src/sim/contract/index';
import * as world from '../../../src/world/index';
import { paintObstacles } from '../../../src/world/floors/solids';
import { drop, hold, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../marks/raster';

it('shows the LA4.3 blocking pillar but not the adjoining gate during props recovery', () => {
  const sim = createSim({ ...firstRideStart(), level: 'LA4.3', firstRun: false }, 27, 'computer', buildModules());
  const scene = new SceneModel();
  scene.tick(sim.state, sim.step([]).events);
  const solid = sim.state.field.solids!.find(s => s.class === 'pillar')!;
  const { x, y } = solid.shape;
  sim.state.view.x = x;
  sim.state.view.y = y;
  const stone = asWorldItem(scene.list(sim.state, 1).find(i => i.kind === 'solid' && i.look === 'pillar' && i.x === x && i.y === y)!);
  const r = stone.size;
  expect(solidGap(solid.shape, x + r, y, 0)).toBeCloseTo(0);
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8'));
  const sheet = pack.frames['props-la4/pillar']!.sheet;
  const register = vi.spyOn(world, 'paint').mockImplementation(() => {});
  try {
    paintObstacles('la4');
    const draw = register.mock.calls.find(([, , look, form]) => look === 'pillar' && form === world.ANY)![4];
    const { sink, parts } = recorder();
    const cuts: Parameters<NonNullable<PictureSink['part']>>[] = [];
    const pics: string[] = [];
    const out = { ...sink, picture(key: string) { pics.push(key); },
      part(...args: Parameters<NonNullable<PictureSink['part']>>) { cuts.push(args); } };
    hold(pack);
    showSheet(pack, sheet, false);
    draw(stone, out);
    expect(parts[0]).toMatchObject({ shape: 'disc', x, y, sx: r, sy: r });
    expect(cuts[0]![0]).toBe('walls-la4/gate');
    expect(cuts[0]![11]).toBeCloseTo(x - r);
    expect(cuts[0]![13]).toBeCloseTo(x + r);
    expect(cuts[0]![3] * 88 / pack.frames['walls-la4/gate']!.w).toBeCloseTo(2*r);
    draw({ ...stone, clearedAt: 1 }, out);
    showSheet(pack, sheet, true);
    draw(stone, out);
    expect(cuts).toHaveLength(1);
    expect(pics).toEqual(['props-la4/pillar']);
  } finally {
    register.mockRestore();
    drop(pack);
  }
});
