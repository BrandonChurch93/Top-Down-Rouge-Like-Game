import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { WorldBoot } from '../../src/app/world';
import { buildModules, createSim, firstRideStart, type RunStart } from '../../src/sim';
import { frame, install, leave, SHARED } from '../../src/world';
import { stagesOf } from '../../src/world/sheets/levels';
import type { PackJson } from '../../src/world/sheets/pack';
import { blankItem } from '../../src/scenes/level/kinds';
import { layItem } from '../../src/scenes/level/table';

const load = vi.fn<(ask: { src: string }) => Promise<{ source: { label: string } }>>();
vi.mock('pixi.js', () => ({
  Assets: { load, unload: async () => {} },
  Rectangle: class {},
  Texture: class {
    constructor(args: object) { Object.assign(this, args); }
    destroy() {}
  },
  ImageSource: class {
    constructor(args: object) { Object.assign(this, args); }
    update() {}
  },
}));

it('opens Resume before the standard arrives, shows Vane, then paints the planted target on Retry', async ({ onTestFinished }) => {
  const read = (pack: string): PackJson => JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8'));
  const common = read(SHARED), land = read('la1'), level = 'LA1.10';
  const standard = 'body-la1-warchief-standard/stand-1';
  const url = '/test/la1/' + land.sheets[land.frames[standard]!.sheet]!.file;
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  const wait = (src: string) => src.startsWith(url) ? pending : undefined;
  load.mockImplementation(async ({ src }) => {
    await wait(src);
    return { source: { label: src } };
  });
  vi.stubGlobal('document', { createElement: () => ({ getContext: () => null }) });
  vi.stubGlobal('ImageData', class {});
  vi.stubGlobal('createImageBitmap', async () => ({ close() {} }));
  vi.stubGlobal('fetch', async (src: string) => {
    await wait(src);
    return { ok: true, status: 200, json: async () => src.includes('/common/') ? common : land,
      blob: async () => new Blob() };
  });
  onTestFinished(async () => {
    release();
    await vi.dynamicImportSettled();
    leave('la1'); leave(SHARED); vi.unstubAllGlobals();
  });

  const boot = new WorldBoot(() => install('/test/', [SHARED, 'la1']));
  boot.card(() => {}, true);
  const start: RunStart = { ...firstRideStart(), level, firstRun: false };
  // At the press the page has only the loadout. The saved fights arrive at begin.
  const press = boot.ask(level, undefined, false, start);
  await vi.dynamicImportSettled();
  expect(await Promise.race([press, 'blocked'])).toBe(true);
  const begin = async (done: number) => {
    const state = createSim(start, 1, 'computer', buildModules()).state;
    state.fightsDone = Array.from({ length: done }, (_, i) => i);
    expect(await boot.begin(level, state)).toBe(true);
    await vi.dynamicImportSettled();
    boot.pictured();
    expect(boot.renewing()).toBe(false);
    boot.tend(state, false);
  };
  const draw = (look: string, form: string, state: string) => {
    const keys: string[] = [];
    layItem(Object.assign(blankItem(), { kind: 'enemy' as const, look, form, size: 1,
      picture: 1, state, stateSince: 0, until: 100 }),
      { now: 99, add() {}, picture: key => { keys.push(key); } });
    return keys;
  };
  const vane = 'body-la1-castellan-vane/entry-1';
  await begin(stagesOf(land, level)!.last);
  expect(draw('enemy_la1_castellan_vane', 'boss', 'entry')).toContain(vane);
  await begin(0);
  expect(frame(vane)).toBeNull();
  expect(frame(standard)).toBeNull();
  expect(draw('enemy_la1_skull_banner_warchief', 'part', 'stand')).toContain('first-la1/' + standard);
});
