import { readFileSync } from 'node:fs';
import { setImmediate } from 'node:timers/promises';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { frameInfo, install, leave, type PackJson } from '../../../src/world/index';

vi.mock('pixi.js', () => ({
  Assets: { load: () => { throw new Error('unexpected second loader'); }, unload: async () => {} },
  Rectangle: class {},
  ImageSource: class { constructor(args: object) { Object.assign(this, args); } },
  Texture: class {
    constructor(args: object) { Object.assign(this, args); }
    destroy() {}
  },
}));

const level = 'LA5.1';
const frost: PackJson = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
const floor = frost.sheets[frost.frames['floor-la5/base']!.sheet]!;

beforeEach(() => {
  vi.stubEnv('LOCAL_PLAY', '1');
  vi.stubGlobal('document', {});
  vi.stubGlobal('location', { hostname: 'play.example' });
  vi.stubGlobal('ImageData', undefined);
});
afterEach(() => {
  leave('la5');
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it.each(['complete', 'short', 'interrupted'])('takes the %s Frostpeak preload into the ride without fetching good sheets twice', async kind => {
  const base = '/' + kind + '/';
  const dir = base + 'la5/';
  const requests: string[] = [];
  const decode = vi.fn(async (_blob: Blob) => ({ close() {} }));
  vi.stubGlobal('createImageBitmap', decode);
  vi.stubGlobal('fetch', async (url: string) => {
    requests.push(url);
    if (url === dir + 'pack.json') return Response.json(frost);
    const sheet = frost.sheets.find(s => dir + s.file === url.split('?')[0])!;
    if (url === dir + floor.file) {
      if (kind === 'interrupted') throw new TypeError('Network interrupted');
      if (kind === 'short') return new Response(new Uint8Array(sheet.bytes - 1));
    }
    return new Response(new Uint8Array(sheet.bytes));
  });
  const door = install(base, ['la5']);
  door.warm!(level);
  await vi.waitFor(() => expect(door.coming!(level).askedBytes).toBeGreaterThan(0));
  const warm = [...requests];
  expect(warm).toContain(dir + floor.file);
  expect(new Set(warm).size).toBe(warm.length);
  expect(decode).not.toHaveBeenCalled();
  expect(await door.enter(level, undefined, null)).toBe(true);
  expect(door.faults()).toEqual([]);
  expect(frameInfo('floor-la5/base')).not.toBeNull();
  expect(requests.slice(warm.length)).toEqual(kind === 'complete' ? [] : [dir + floor.file + '?retry=1']);
  expect(door.sheets(level)).toHaveLength(warm.length - 1);
  expect(decode).toHaveBeenCalledTimes(warm.length - 1);
  expect(decode.mock.calls.map(([blob]) => blob.size)).toContain(floor.bytes);
});

it('does not start a discarded land’s downloads when its list arrives late', async () => {
  const requests: string[] = [];
  const door = install('/choose/', ['la5', 'la8']);
  vi.stubGlobal('createImageBitmap', vi.fn());
  vi.stubGlobal('fetch', async (url: string) => {
    requests.push(url);
    return url.includes('la5/') ? Response.json(frost) : Response.error();
  });
  door.warm!(level);
  door.warm!('LA8.1');
  await setImmediate();
  expect(requests).toEqual(['/choose/la5/pack.json', '/choose/la8/pack.json']);
});
