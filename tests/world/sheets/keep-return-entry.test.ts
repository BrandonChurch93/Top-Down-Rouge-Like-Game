import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { levelLooks } from '../../../src/scenes/level/level-looks';
import { buildModules, createSim, firstRideStart, resumeSim } from '../../../src/sim';
import { frame, frameInfo, install, leave, lookFor, SHARED } from '../../../src/world';
import type { PackJson } from '../../../src/world/sheets/pack';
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

it('returns to a non-first LA1.1 ride before the Ogre and Captain arrive, then prefers their full sheets', async ({ onTestFinished }) => {
  const read = (pack: string): PackJson => JSON.parse(readFileSync(`public/assets/${pack}/pack.json`, 'utf8'));
  const common = read(SHARED), land = read('la1'), level = 'LA1.1';
  const actors = [
    ['enemy_la1_siege_breaker_ogre', 'boss', 'body-la1-siege-breaker-ogre/rest-1'],
    ['enemy_la1_ironclad_captain', 'namedElite', 'body-la1-ironclad-captain/idle-1'],
  ] as const;
  const file = (sheet: number) => '/test/la1/' + land.sheets[sheet]!.file;
  const full = actors.map(([, , key]) => file(land.frames[key]!.sheet));
  const command = land.groups!['keep-command']!.sheets.map(file);
  const asked = (url: string) => load.mock.calls.some(([ask]) => ask.src.startsWith(url));
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  load.mockImplementation(async ({ src }) => {
    if (full.some(url => src.startsWith(url))) await pending;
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

  const sim = createSim({ ...firstRideStart(), firstRun: false }, 1, 'computer', buildModules());
  sim.step([]);
  const stored = structuredClone(sim.state);
  const door = install('/test/', [SHARED, 'la1']), shown = levelLooks(level);
  const ride = door.enter(level, shown, null, false, stored.meta.start);
  await vi.dynamicImportSettled();
  expect(await Promise.race([ride, 'blocked'])).toBe(true);
  const { state } = resumeSim(stored, buildModules());
  expect(state.clock.tick).toBeGreaterThan(0);
  const begin = door.enter(level, shown, state);
  await vi.dynamicImportSettled();
  expect(await Promise.race([begin, 'blocked'])).toBe(true);
  door.tend!(level, state);
  const draw = (look: string, form: string) => {
    const drawn: string[] = [];
    lookFor('enemy', look, form)!(item('enemy', { look, form, size: .5 }),
      { now: state.clock.tick, add() {}, picture: key => { drawn.push(key); } });
    return drawn;
  };
  for (const [look, form, key] of actors) {
    expect(frameInfo(key)).toBeNull();
    expect(draw(look, form)).toContain('rescue-la1/' + key);
  }
  await vi.dynamicImportSettled();
  expect(full.every(asked)).toBe(true);
  expect(command.some(asked)).toBe(false);
  release();
  await vi.dynamicImportSettled();
  for (const [look, form, key] of actors) {
    const drawn = draw(look, form);
    const part = key.slice(0, key.indexOf('/') + 1);
    const body = drawn.find(name => name.startsWith(part) && !/\/(edge|rim|flash)-/.test(name));
    expect(body, drawn.join(', ')).toBeDefined();
    expect(drawn).not.toContain('rescue-la1/' + key);
    expect(frame(body!)?.source.label).toBe(file(land.frames[key]!.sheet));
  }
  expect(command.some(asked)).toBe(false);
}, 60_000);
