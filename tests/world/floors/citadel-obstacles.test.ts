import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { asWorldItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { firstRideStart, solidCircle } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { paintObstacles, STONE_FOOT } from '../../../src/world/floors/solids';
import * as world from '../../../src/world/index';
import { drop, hold, showSheet, type PackJson } from '../../../src/world/sheets/pack';

it('marks the Citadel blocker below warnings only until its prop sheet returns', () => {
  const sim = createSim({ ...firstRideStart(), level: 'LA6.1', firstRun: false }, 27, 'computer', buildModules());
  const scene = new SceneModel();
  const { events } = sim.step([]);
  sim.state.field.solids = [{ id: 1, class: 'medium', shape: solidCircle(2, -1, sim.data.number('prop_medium_radius_L')) }];
  scene.tick(sim.state, events);
  const solids = scene.list(sim.state, 1).filter(i => i.kind === 'solid' && !i.form);
  expect(solids.map(i => i.look)).toContain('medium');
  const stone = asWorldItem(solids.find(i => i.look === 'medium')!);
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  const key = 'props-la6/medium', sheet = pack.frames[key]!.sheet;
  const register = vi.spyOn(world, 'paint').mockImplementation(() => {});
  try {
    paintObstacles('la6');
    const painter = (form: string) => register.mock.calls.find(([, , look, f]) => look === stone.look && f === form)![4];
    const picture = vi.fn<WorldSink['picture']>(), add = vi.fn<WorldSink['add']>();
    const foot = painter(STONE_FOOT), body = painter(world.ANY);
    const sink = { picture, add };
    hold(pack);
    showSheet(pack, sheet, false);
    foot({ ...stone, form: STONE_FOOT }, sink);
    body(stone, sink);
    expect(add.mock.calls[0]?.slice(0, 5)).toEqual(['disc', stone.x, stone.y, stone.size, stone.size]);
    expect(picture.mock.calls.map(c => c[0])).toEqual(['arena-la6/rim_0']);
    expect(world.frameInfo(picture.mock.calls[0]![0])).toBeTruthy();
    picture.mockClear();
    add.mockClear();
    foot({ ...stone, form: STONE_FOOT, clearedAt: 1, t: .1 }, sink);
    expect(add).not.toHaveBeenCalled();
    showSheet(pack, sheet, true);
    foot({ ...stone, form: STONE_FOOT }, sink);
    body(stone, sink);
    expect(picture.mock.calls.map(c => c[0])).toEqual([key]);
  } finally {
    register.mockRestore();
    drop(pack);
  }
});
