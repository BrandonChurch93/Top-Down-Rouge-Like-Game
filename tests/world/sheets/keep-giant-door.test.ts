import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { STEER_GRID } from '../../../src/sim/contract';
import { frameInfo, install, leave, SHARED } from '../../../src/world';
import type { PackJson } from '../../../src/world/sheets/pack';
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

it('hands the first Keep Hook from resident Boar to Giant without advancing the strike', async ({ onTestFinished }) => {
  const read = (pack: string): PackJson => JSON.parse(readFileSync(`public/assets/${pack}/pack.json`, 'utf8'));
  const common = read(SHARED), land = read('la1');
  const regular = 'body-la1-boar-raider/strike-1';
  const giant = 'body-la1-giant-boar-raider/hook-strike-1';
  const file = '/test/la1/' + land.sheets[land.frames[giant]!.sheet]!.file;
  vi.stubGlobal('document', { createElement: () => ({ getContext: () => null }) });
  vi.stubGlobal('createImageBitmap', undefined);
  vi.stubGlobal('fetch', async (url: string) => ({
    ok: true, json: async () => url.includes('/common/') ? common : land,
  }));
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  load.mockImplementation(async ({ src }) => {
    if (src.startsWith(file)) await pending;
    return { source: { label: src } };
  });
  onTestFinished(async () => {
    release();
    await vi.dynamicImportSettled();
    leave('la1'); leave(SHARED); vi.unstubAllGlobals();
  });
  const door = install('/test/', [SHARED, 'la1']);
  const modules = buildModules(), sim = createSim(firstRideStart(), 1, 'computer', modules);
  const { state, ctx } = sim, scene = new SceneModel(), level = 'LA1.1';
  expect(await door.enter(level, undefined, null, true)).toBe(true);
  expect(await door.enter(level, undefined, state)).toBe(true);
  const step = (x = 0) => scene.tick(state, sim.step([{ type: 'steer', x, y: 0 }]).events);
  step(STEER_GRID);
  door.tend!(level, state);
  await vi.dynamicImportSettled();
  for (let i = 0; i < ctx.ticks(2); i++) step();
  state.due.bossWarning = 0;
  modules.boss.warning(state, ctx);
  for (let i = 0; i < ctx.ticks(20); i++) {
    step();
    if (state.hazards.some(h => h.attack === 'Giant Hook' && h.phase === 'live')) break;
  }
  const row = scene.list(state, 1).find(r => r.kind === 'enemy' && r.form === 'giant')!;
  expect(row).toMatchObject({ look: 'enemy_la1_giant_boar_raider', state: 'strike' });
  const draw = () => {
    const { sink, pictures } = recorder();
    layItem(row, { ...sink, now: state.clock.tick }, undefined, false, state);
    return pictures.map(p => p.frame);
  };
  expect(frameInfo(giant)).toBeNull();
  expect(frameInfo(regular)).not.toBeNull();
  const borrowed = draw();
  expect(load.mock.calls.some(([ask]) => ask.src.startsWith(file))).toBe(true);
  release();
  await vi.dynamicImportSettled();
  const restored = draw();
  expect(restored).toContain(giant);
  expect(restored).not.toContain(regular);
  expect(borrowed).toContain(regular);
}, 60_000);
