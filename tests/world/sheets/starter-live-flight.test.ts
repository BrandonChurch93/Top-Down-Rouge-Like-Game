import { readFileSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import { firstRideStart } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { frameInfo, install, leave, SHARED } from '../../../src/world/index';
import type { PackJson } from '../../../src/world/sheets/pack';

const load = vi.fn<(ask: { src: string }) => Promise<{ source: { label: string } }>>();
vi.mock('pixi.js', () => ({
  Assets: { load, unload: async () => {} },
  Rectangle: class {
    constructor(readonly x: number, readonly y: number, readonly width: number, readonly height: number) {}
  },
  Texture: class {
    constructor(args: { source: unknown; frame?: unknown }) { Object.assign(this, args); }
    destroy() {}
  },
}));

afterEach(() => { leave('la1'); leave(SHARED); vi.unstubAllGlobals(); });

it('gives control with the first flail sheet still silent and uploads its single flight once', async () => {
  const read = (pack: string): PackJson => JSON.parse(readFileSync(`public/assets/${pack}/pack.json`, 'utf8'));
  const common = read(SHARED), land = read('la1');
  const file = '/test/common/' + common.sheets.find(s => s.group === 'fx-flail')!.file;
  vi.stubGlobal('document', { createElement: () => ({ getContext: () => null }) });
  vi.stubGlobal('createImageBitmap', undefined);
  vi.stubGlobal('fetch', async (url: string) => ({
    ok: true, json: async () => url.includes('/common/') ? common : land,
  }));
  let resume!: () => void;
  const silent = new Promise<void>(resolve => { resume = resolve; });
  load.mockImplementation(async ({ src }) => {
    if (src.startsWith(file)) await silent;
    return { source: { label: src } };
  });
  const requests = () => load.mock.calls.filter(([ask]) => ask.src.startsWith(file));
  const door = install('/test/', [SHARED, 'la1']);
  const { state } = createSim(firstRideStart(), 5, 'computer', buildModules());
  const level = 'LA1.1';
  const opening = door.enter(level, undefined, null, true).then(ok => ok && door.enter(level, undefined, state));
  const uploads: string[] = [];
  const tick = () => {
    state.clock.tick++;
    for (const sheet of door.tend!(level, state)) uploads.push((sheet as { source: { label: string } }).source.label);
  };
  try {
    await vi.dynamicImportSettled();
    expect(requests()).toHaveLength(1);
    expect(await Promise.race([opening, 'blocked'])).toBe(true);
    tick();
    tick();
    expect(frameInfo('fx-flail/ball')).toBeNull();
    expect(uploads).not.toContain(file);
  } finally {
    resume();
    await opening;
  }
  await vi.dynamicImportSettled();
  expect(frameInfo('fx-flail/ball')).not.toBeNull();
  expect(frameInfo('fx-flail/chain')).not.toBeNull();
  for (let i = 0; i <= common.sheets.length; i++) tick();
  expect(uploads.filter(src => src === file)).toHaveLength(1);
  expect(requests()).toHaveLength(1);
}, 60_000);
