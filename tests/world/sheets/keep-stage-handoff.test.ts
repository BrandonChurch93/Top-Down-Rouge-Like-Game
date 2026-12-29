import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { buildModules, createSim, firstRideStart, type RunStart } from '../../../src/sim';
import { frame, install, leave, SHARED } from '../../../src/world';
import { stagesOf } from '../../../src/world/sheets/levels';
import type { PackJson } from '../../../src/world/sheets/pack';
import { blankItem } from '../../../src/scenes/level/kinds';
import { layItem } from '../../../src/scenes/level/table';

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

it('enters the staged Keep from LA1.9 and paints Vane without waiting for the old Warchief download', async ({ onTestFinished }) => {
  const read = (pack: string): PackJson => JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8'));
  const common = read(SHARED), land = read('la1'), level = 'LA1.10';
  const plan = stagesOf(land, level)!;
  const chief = 'body-la1-skull-banner-warchief', vane = 'body-la1-castellan-vane/entry-1';
  const files = land.groups![chief]!.sheets.map(i => '/test/la1/' + land.sheets[i]!.file);
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  let held = false;
  load.mockImplementation(async ({ src }) => {
    if (!held && src.startsWith(files[0]!)) { held = true; await pending; }
    return { source: { label: src } };
  });
  const packed = new Map<string, Blob>();
  const decoded = new Set<Blob>();
  vi.stubGlobal('document', { createElement: () => ({ getContext: () => null }) });
  vi.stubGlobal('ImageData', class {});
  vi.stubGlobal('createImageBitmap', async (bytes: Blob) => {
    decoded.add(bytes);
    return { close() {} };
  });
  vi.stubGlobal('fetch', async (url: string) => ({
    ok: true, status: 200, json: async () => url.includes('/common/') ? common : land,
    blob: async () => { const bytes = new Blob(); packed.set(url, bytes); return bytes; },
  }));
  onTestFinished(async () => {
    release();
    await vi.dynamicImportSettled();
    leave('la1'); leave(SHARED); vi.unstubAllGlobals();
  });

  const door = install('/test/', [SHARED, 'la1']);
  const enter = async (id: RunStart['level']) => {
    const start: RunStart = { ...firstRideStart(), level: id, firstRun: false };
    const state = createSim(start, 1, 'computer', buildModules()).state;
    const press = door.enter(id, undefined, null, false, start);
    await vi.dynamicImportSettled();
    if (id === level) for (const file of files) expect(packed.has(file), file).toBe(true);
    expect(await Promise.race([press, 'blocked']), id + ' press').toBe(true);
    const ride = door.enter(id, undefined, state);
    await vi.dynamicImportSettled();
    expect(await Promise.race([ride, 'blocked']), id + ' ride').toBe(true);
    for (const sheet of door.sheets(id)) door.carded(sheet);
    for (const sheet of door.tend!(id, state, false)) door.carded(sheet);
    return state;
  };
  await enter('LA1.9');
  expect(held).toBe(true);
  packed.clear();
  const state = await enter(level);
  for (const file of files) expect(decoded.has(packed.get(file)!), file).toBe(true);
  expect(frame(chief + '/rest-1')).not.toBeNull();
  expect(frame(vane)).toBeNull();

  // Leave the early fights under the chest summary, then draw the lord.
  state.fightsDone = Array.from({ length: plan.last }, (_, i) => i);
  state.run.overlay = { kind: 'chest', chestId: 1, stage: 'summary', count: 1,
    choices: [], places: [], redraws: 0, inputFrom: state.clock.tick };
  for (let i = 0; i < 3; i++) {
    for (const sheet of door.tend!(level, state, true)) door.carded(sheet);
    await vi.dynamicImportSettled();
  }
  expect(frame(chief + '/rest-1')).toBeNull();
  expect(frame(vane)).not.toBeNull();
  release();
  await vi.dynamicImportSettled();
  expect(frame(chief + '/rest-1')).toBeNull();
  const drawn: string[] = [];
  layItem(Object.assign(blankItem(), { kind: 'enemy' as const, look: 'enemy_la1_castellan_vane',
    form: 'boss', size: 1, picture: 1, state: 'entry', stateSince: 0, until: 100 }),
    { now: 99, add() {}, picture: key => { drawn.push(key); } });
  expect(drawn).toContain(vane);
});

it('resumes at Vane without waiting for the defeated Ogre, retaining the standard for Retry', async ({ onTestFinished }) => {
  const read = (pack: string): PackJson => JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8'));
  const common = read(SHARED), land = read('la1'), level = 'LA1.10';
  const plan = stagesOf(land, level)!;
  const ogre = 'body-la1-siege-breaker-ogre';
  const files = land.groups![ogre]!.sheets.map(i => '/test/la1/' + land.sheets[i]!.file);
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  const wait = async (url: string) => { if (files.some(file => url.startsWith(file))) await pending; };
  load.mockImplementation(async ({ src }) => {
    await wait(src);
    return { source: { label: src } };
  });
  vi.stubGlobal('document', { createElement: () => ({ getContext: () => null }) });
  vi.stubGlobal('ImageData', class {});
  vi.stubGlobal('createImageBitmap', async () => ({ close() {} }));
  vi.stubGlobal('fetch', async (url: string) => {
    await wait(url);
    return { ok: true, status: 200, json: async () => url.includes('/common/') ? common : land,
      blob: async () => new Blob() };
  });
  onTestFinished(async () => {
    release();
    await vi.dynamicImportSettled();
    leave('la1'); leave(SHARED); vi.unstubAllGlobals();
  });
  const door = install('/test/', [SHARED, 'la1']);
  const start: RunStart = { ...firstRideStart(), level, firstRun: false };
  const state = createSim(start, 1, 'computer', buildModules()).state;
  state.fightsDone = Array.from({ length: plan.last }, (_, i) => i);
  const resume = door.enter(level, undefined, state);
  await vi.dynamicImportSettled();
  expect(await Promise.race([resume, 'blocked'])).toBe(true);
  const draw = (look: string, form: string, pose: string) => {
    const drawn: string[] = [];
    layItem(Object.assign(blankItem(), { kind: 'enemy' as const, look, form, size: 1,
      picture: 1, state: pose, stateSince: 0, until: 100 }),
      { now: 99, add() {}, picture: key => { drawn.push(key); } });
    return drawn;
  };
  const vane = 'body-la1-castellan-vane/entry-1', standard = 'body-la1-warchief-standard/stand-1';
  expect(draw('enemy_la1_castellan_vane', 'boss', 'entry')).toContain(vane);
  expect(frame(standard)).toBeNull();

  release();
  await vi.dynamicImportSettled();
  state.fightsDone = [];
  expect(await door.enter(level, undefined, state)).toBe(true);
  expect(frame(vane)).toBeNull();
  expect(draw('enemy_la1_skull_banner_warchief', 'part', 'stand')).toContain('first-la1/' + standard);
  await vi.dynamicImportSettled();
  expect(frame(standard)).not.toBeNull();
  expect(draw('enemy_la1_skull_banner_warchief', 'part', 'stand').some(k => k.startsWith('body-la1-warchief-standard/stand-'))).toBe(true);
});
