import type { WorldSink } from '../../../src/contracts/world';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { SceneModel } from '../../../src/scenes/level/model';
import { asWorldItem } from '../../../src/scenes/level/kinds';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { lookFor } from '../../../src/world/index';
import { registerSolids, unregisterSolids } from '../../../src/world/floors/solids';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';

it('keeps the opening field blocked visibly when the Keep stone sheet drops and returns', () => {
  const sim = createSim(firstRideStart(), 31, 'computer', buildModules());
  const scene = new SceneModel();
  scene.tick(sim.state, sim.step([]).events);
  const stone = asWorldItem(scene.list(sim.state, 1).find(i =>
    i.kind === 'solid' && !i.form && i.look === 'medium')!);
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const sink = { picture: vi.fn<WorldSink['picture']>(), add: vi.fn<WorldSink['add']>(),
    part: vi.fn<NonNullable<PictureSink['part']>>() };
  registerSolids();
  hold(pack);
  try {
    const paint = lookFor('solid', stone.look, '')!;
    paint(stone, sink);
    const original = sink.picture.mock.calls[0]![0];
    const sheet = pack.frames[original]!.sheet;
    drop({ ...pack, frames: Object.fromEntries(Object.entries(pack.frames).filter(([, f]) => f.sheet === sheet)) });
    const { x, y, size: r } = stone;
    paint(stone, sink);
    expect(sink.add.mock.calls[0]?.slice(0, 5)).toEqual(['disc', x, y, r, r]);
    expect(sink.part.mock.calls[0]?.[0]).toBe('walls-la1/run_low_0');
    expect(sink.part.mock.calls[0]?.slice(11, 15)).toEqual([x - .8*r, y - .6*r, x + .8*r, y + .6*r]);
    sink.add.mockClear();
    paint({ ...stone, clearedAt: 1 }, sink);
    hold(pack);
    paint(stone, sink);
    expect(sink.picture.mock.calls.map(([key]) => key)).toEqual([original, original]);
    expect(sink.part).toHaveBeenCalledTimes(1);
    expect(sink.add).not.toHaveBeenCalled();
  } finally {
    drop(pack);
    unregisterSolids();
  }
});
