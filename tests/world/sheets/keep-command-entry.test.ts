import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { buildModules, createSim, firstRideStart, type RunStart } from '../../../src/sim';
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

it('starts LA1.2 without waiting for either sheet, then replaces the command cut with the full Quarrelmaster', async ({ onTestFinished }) => {
  const read = (pack: string): PackJson => JSON.parse(readFileSync(`public/assets/${pack}/pack.json`, 'utf8'));
  const common = read(SHARED), land = read('la1'), level = 'LA1.2';
  const part = 'body-la1-brigand-quarrelmaster', prefix = 'command-la1/' + part + '/';
  const keys = framesOfGroup(land, 'keep-command').filter(key => key.startsWith(prefix));
  expect(keys).toContain(prefix + 'rest-1');
  const file = (key: string) => '/test/la1/' + land.sheets[land.frames[key]!.sheet]!.file;
  const body = part + '/rest-1', full = file(body), command = file(prefix + 'rest-1');
  const requests = (url: string) => load.mock.calls.filter(([ask]) => ask.src.startsWith(url));
  let showCommand!: () => void, showFull!: () => void;
  const pendingCommand = new Promise<void>(resolve => { showCommand = resolve; });
  const pendingFull = new Promise<void>(resolve => { showFull = resolve; });
  load.mockImplementation(async ({ src }) => {
    if (src.startsWith(command)) await pendingCommand;
    if (src.startsWith(full)) await pendingFull;
    return { source: { label: src } };
  });
  vi.stubGlobal('document', { createElement: () => ({ getContext: () => null }) });
  vi.stubGlobal('createImageBitmap', undefined);
  vi.stubGlobal('fetch', async (url: string) => ({
    ok: true, json: async () => url.includes('/common/') ? common : land,
  }));
  onTestFinished(async () => {
    showCommand(); showFull();
    await vi.dynamicImportSettled();
    leave('la1'); leave(SHARED); vi.unstubAllGlobals();
  });

  const door = install('/test/', [SHARED, 'la1']);
  const start: RunStart = { ...firstRideStart(), level, firstRun: false };
  const sim = createSim(start, 1, 'computer', buildModules());
  const ready = async (entry: Promise<boolean>) => {
    await vi.dynamicImportSettled();
    expect(await Promise.race([entry, 'blocked'])).toBe(true);
    expect(door.missing(level)).toEqual([]);
  };
  await ready(door.enter(level, undefined, null, false, start));
  await ready(door.enter(level, undefined, sim.state));
  expect(requests(command)).toHaveLength(1);
  expect(requests(full)).toHaveLength(1);
  for (const key of [...keys, body]) expect(frameInfo(key)).toBeNull();

  const look = 'enemy_la1_brigand_quarrelmaster', form = 'boss';
  const boss = item('enemy', { look, form, state: 'rest', stateSince: 0, speed: 0, size: 1 });
  const draw = () => {
    const drawn: string[] = [];
    lookFor('enemy', look, form)!(boss, {
      now: 1, add() {}, picture(key, _x, _y, _sx, _sy, _rot, _tint, alpha) {
        if (alpha > 0) drawn.push(key);
      },
    });
    return drawn;
  };
  showCommand();
  await vi.dynamicImportSettled();
  const fallback = draw().find(key => key.startsWith(prefix));
  expect(keys).toContain(fallback);
  expect(frame(fallback!)?.source.label).toBe(command);
  expect(frame(body)).toBeNull();
  showFull();
  await vi.dynamicImportSettled();
  const real = draw();
  expect(real.some(key => key.startsWith(part + '/rest-'))).toBe(true);
  expect(real.some(key => key.startsWith(prefix))).toBe(false);
  expect(frame(body)?.source.label).toBe(full);
  door.leave(level);
  expect(entered('la1')).toBe(false);
  for (const url of [command, full]) {
    expect(requests(url)).toHaveLength(1);
    expect(unload.mock.calls.some(([src]) => src.startsWith(url))).toBe(true);
  }
  for (const key of [...keys, body]) {
    expect(frameInfo(key)).toBeNull();
    expect(frame(key)).toBeNull();
  }
}, 60_000);
