import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { entered, frame, frameInfo, install, leave, lookFor, SHARED } from '../../../src/world';
import { framesOfGroup, type PackJson } from '../../../src/world/sheets/pack';
import { item } from '../marks/raster';

const load = vi.fn<(ask: { src: string }) => Promise<{ source: { label: string } }>>();
const unload = vi.fn(async (_src: string) => {});
vi.mock('pixi.js', () => ({
  Assets: { load, unload },
  Rectangle: class {},
  Texture: class {
    constructor(args: object) { Object.assign(this, args); }
    destroy() {}
  },
}));

it('enters the Keep without waiting for rescue art, then hands the Hound to its own sheet', async ({ onTestFinished }) => {
  const read = (pack: string): PackJson => JSON.parse(readFileSync(`public/assets/${pack}/pack.json`, 'utf8'));
  const common = read(SHARED), land = read('la1'), level = 'LA1.1';
  const keys = framesOfGroup(land, 'keep-rescue');
  const hound = 'body-la1-gargoyle-hound/move-1', fallback = 'rescue-la1/' + hound;
  expect(keys).toHaveLength(16);
  expect(keys).toEqual(expect.arrayContaining([fallback, 'rescue-la1/body-la1-ironclad-captain/idle-1',
    'rescue-la1/body-la1-siege-breaker-ogre/rest-1']));
  const slot = land.frames[fallback]!.sheet;
  const file = (index: number) => '/test/la1/' + land.sheets[index]!.file;
  const rescue = file(slot), full = file(land.frames[hound]!.sheet);
  const requests = (url: string) => load.mock.calls.filter(([ask]) => ask.src.startsWith(url));
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  load.mockImplementation(async ({ src }) => {
    if (src.startsWith(rescue)) await pending;
    return { source: { label: src } };
  });
  vi.stubGlobal('document', { createElement: () => ({ getContext: () => null }) });
  vi.stubGlobal('createImageBitmap', undefined);
  vi.stubGlobal('fetch', async (url: string) => ({
    ok: true, json: async () => url.includes('/common/') ? common : land,
  }));
  onTestFinished(async () => {
    release();
    await vi.dynamicImportSettled();
    leave('la1'); leave(SHARED); vi.unstubAllGlobals();
  });

  const door = install('/test/', [SHARED, 'la1']);
  const sim = createSim(firstRideStart(), 1, 'computer', buildModules());
  const ride = door.enter(level, undefined, null, true);
  await vi.dynamicImportSettled();
  expect(await Promise.race([ride, 'blocked'])).toBe(true);
  expect(requests(rescue)).toHaveLength(1);
  const begin = door.enter(level, undefined, sim.state);
  await vi.dynamicImportSettled();
  expect(await Promise.race([begin, 'blocked'])).toBe(true);
  for (const key of keys) {
    expect(frameInfo(key)).toBeNull();
    expect(frame(key)).toBeNull();
  }
  release();
  await vi.dynamicImportSettled();
  for (const key of keys) {
    expect(frameInfo(key)?.sheet).toBe(slot);
    expect(frame(key)?.source.label).toBe(rescue);
  }
  const draw = () => {
    const look = 'enemy_la1_gargoyle_hound', form = 'regular', drawn: string[] = [];
    lookFor('enemy', look, form)!(item('enemy', { look, form, state: 'move', speed: 1, size: .3 }),
      { now: 1, add() {}, picture: key => { drawn.push(key); } });
    return drawn;
  };
  door.tend!(level, sim.state);
  expect(draw()).toContain(fallback);
  expect(requests(full)).toHaveLength(0);
  sim.step([]);
  door.tend!(level, sim.state);
  await vi.dynamicImportSettled();
  expect(requests(full)).toHaveLength(1);
  const real = draw();
  expect(real.some(key => key.startsWith('body-la1-gargoyle-hound/move-'))).toBe(true);
  expect(real).not.toContain(fallback);
  expect(frame(hound)?.source.label).toBe(full);
  expect(await door.enter('LA1.3')).toBe(true);
  expect(requests(rescue)).toHaveLength(1);
  door.leave('LA1.3');
  expect(entered('la1')).toBe(false);
  expect(unload.mock.calls.some(([url]) => url.startsWith(rescue))).toBe(true);
  for (const key of [...keys, hound]) {
    expect(frameInfo(key)).toBeNull();
    expect(frame(key)).toBeNull();
  }
}, 60_000);
