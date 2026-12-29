import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { loadPack, warmPack } from '../../../src/world/sheets/load';
import type { PackJson } from '../../../src/world/sheets/pack';

const assets = vi.hoisted(() => ({
  load: vi.fn(async (_: { src: string }) => ({ source: {} })),
  unload: vi.fn(async (_: string) => {}),
}));
vi.mock('pixi.js', () => ({ Assets: assets, Texture: class { destroy() {} }, Rectangle: class {} }));
beforeEach(() => { vi.stubGlobal('document', {}); });
afterEach(() => { vi.unstubAllGlobals(); vi.resetAllMocks(); });

const land = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
const field = land.sheets.find(sheet => sheet.file === 'field-la2.webp')!;
const manifest = { ...land, sheets: [field], frames: {}, groups: {} };

it.each(['cold', 'warm'])('resumes past a cancelled %s LA2 list without joining the old fetch', async mode => {
  const base = '/' + mode + '/';
  const dir = base + 'la2/';
  const first = new AbortController();
  const lists = new Map<string, Promise<PackJson | null>>();
  let finish!: (response: Response) => void;
  const stalled = new Promise<Response>(resolve => { finish = resolve; });
  const fetch = vi.fn((url: string, _: RequestInit) =>
    url === dir + 'pack.json' ? stalled : Promise.resolve(Response.json(manifest)));
  vi.stubGlobal('fetch', fetch);
  if (mode === 'warm') warmPack('la2', () => [], base, new Set(), lists, false, false, first.signal);
  const attempt = (controller: AbortController) =>
    loadPack('la2', base, false, () => [], null, null, lists.get(dir), false, controller.signal);
  const original = attempt(first);
  first.abort();
  lists.clear();
  const resumed = attempt(new AbortController());
  expect(fetch.mock.calls[0]![1].signal?.aborted).toBe(true);
  expect(fetch.mock.calls.map(([url]) => url)).toEqual([dir + 'pack.json', dir + 'pack.json?retry=1']);
  await expect(original).rejects.toMatchObject({ name: 'AbortError' });
  const pack = await resumed;
  finish(Response.json(manifest));
  expect(pack.sheets).toHaveLength(1);
  expect(assets.load).toHaveBeenCalledOnce();
  pack.release();
});

it('releases acquired sheets on Back and isolates a delayed Pixi key from Resume', async () => {
  const first = new AbortController();
  const second = new AbortController();
  const other = land.sheets.find(s => !s.group && s.file !== field.file)!;
  const list = Promise.resolve({ ...manifest, sheets: [other, field] });
  const enter = (c: AbortController) => loadPack('la2', '/ride/', false, null, null, null, list, false, c.signal);
  const old = '/ride/la2/' + field.file;
  let finish!: () => void, started!: () => void;
  const stalled = new Promise<void>(resolve => { finish = resolve; });
  const pending = new Promise<void>(resolve => { started = resolve; });
  assets.load.mockImplementation(async ({ src }) => {
    if (src === old) { started(); await stalled; }
    return { source: {} };
  });
  const original = enter(first);
  await pending;
  await Promise.resolve();
  first.abort();
  await expect(original).rejects.toMatchObject({ name: 'AbortError' });
  expect(assets.unload).toHaveBeenCalledWith('/ride/la2/' + other.file);
  const resumed = await enter(second);
  expect(assets.load).toHaveBeenCalledWith(expect.objectContaining({ src: old + '?retry=1' }));
  second.abort();
  finish();
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(assets.unload).toHaveBeenCalledWith(old);
  expect(assets.unload).not.toHaveBeenCalledWith(old + '?retry=1');
  expect(resumed.sheets).toHaveLength(2);
  resumed.release();
  expect(assets.unload).toHaveBeenCalledWith(old + '?retry=1');
});
