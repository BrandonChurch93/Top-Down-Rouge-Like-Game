import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { levelLooks } from '../../../src/scenes/level/level-looks';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { frame, frameInfo, install, leave, SHARED } from '../../../src/world';
import { framesOfGroup, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../../scenes/level/run';

const load = vi.fn<(ask: { src: string }) => Promise<{ source: { label: string } }>>();
vi.mock('pixi.js', () => ({
  Assets: { load, unload: async () => {} },
  Rectangle: class {},
  Texture: class {
    constructor(args: object) { Object.assign(this, args); }
    destroy() {}
  },
}));

it('cold LA1.10 paints the Warchief call before native sheets answer and leaves Vane staged', async ({ onTestFinished }) => {
  const read = (pack: string): PackJson => JSON.parse(readFileSync(`public/assets/${pack}/pack.json`, 'utf8'));
  const common = read(SHARED), land = read('la1'), level = 'LA1.10';
  const chief = 'body-la1-skull-banner-warchief', vane = 'body-la1-castellan-vane';
  const tell = chief + '/call-tell-3', command = 'command-la1/' + tell;
  const file = (i: number) => '/test/la1/' + land.sheets[i]!.file;
  const native = land.groups![chief]!.sheets.map(file);
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  load.mockImplementation(async ({ src }) => {
    if (native.some(url => src.startsWith(url))) await held;
    return { source: { label: src } };
  });
  vi.stubGlobal('document', { createElement: () => ({ getContext: () => null }) });
  vi.stubGlobal('createImageBitmap', undefined);
  vi.stubGlobal('fetch', async (url: string) => ({
    ok: true, json: async () => url.includes('/common/') ? common : land,
    blob: async () => new Blob(['packed']),
  }));
  onTestFinished(async () => {
    release();
    await vi.dynamicImportSettled();
    leave('la1'); leave(SHARED); vi.unstubAllGlobals();
  });

  const start = { ...firstRideStart(), level, firstRun: false };
  const door = install('/test/', [SHARED, 'la1']);
  const shown = levelLooks(level);
  const ride = door.enter(level, shown, null, false, start);
  await vi.dynamicImportSettled();
  expect(await Promise.race([ride, 'blocked'])).toBe(true);
  expect(frame(command)?.source.label).toBe(file(land.frames[command]!.sheet));
  // Vane's compressed bytes can be prefetched, but no late texture should stand.
  expect(framesOfGroup(land, vane).some(key => frameInfo(key) !== null)).toBe(false);

  const modules = buildModules(), sim = createSim(start, 1, 'computer', modules);
  const { state, ctx } = sim, scene = new SceneModel();
  const begin = door.enter(level, shown, state);
  await vi.dynamicImportSettled();
  expect(await Promise.race([begin, 'blocked'])).toBe(true);
  for (const url of native) expect(load.mock.calls.filter(([ask]) => ask.src.startsWith(url))).toHaveLength(1);
  for (const sheet of door.sheets(level)) door.carded(sheet);
  state.due.bossWarning = 0;
  modules.boss.warning(state, ctx);
  for (let i = 0; i < ctx.ticks(10); i++) {
    scene.tick(state, sim.step([]).events);
    const body = scene.list(state, 1).find(row => row.kind === 'enemy' && row.id === state.boss?.enemyId);
    if (body?.card !== 'W1' || body.state !== 'tell') continue;
    const rec = recorder();
    layItem(body, { ...rec.sink, now: state.clock.tick });
    expect(frameInfo(tell)).toBeNull();
    expect(rec.pictures.some(p => p.frame === command && p.alpha > 0)).toBe(true);
    release();
    await vi.dynamicImportSettled();
    expect(frame(tell)?.source.label).toBe(file(land.frames[tell]!.sheet));
    expect(door.tend!(level, state).map(sheet => sheet.source.label).sort()).toEqual([...native].sort());
    expect(door.tend!(level, state)).toEqual([]);
    expect(framesOfGroup(land, vane).some(key => frameInfo(key) !== null)).toBe(false);
    return;
  }
  throw Error('Warchief did not reach his first Call warning');
});
