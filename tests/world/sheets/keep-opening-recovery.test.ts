import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { loadPack, QUIET_MS, warmPack } from '../../../src/world/sheets/load';
import type { PackJson } from '../../../src/world/sheets/pack';

vi.mock('pixi.js', () => ({
  Assets: { load: () => new Promise(() => {}), unload: async () => {} },
  Rectangle: class {},
  ImageSource: class { constructor(args: object) { Object.assign(this, args); } },
  Texture: class {
    constructor(args: object) { Object.assign(this, args); }
    destroy() {}
  },
}));

function keep(base: string, group?: string) {
  const json: PackJson = {
    pack: 'la1', packer: 1, format: 'webp', pxPerL: 1, memoryBytes: 4,
    sheets: [{ file: 'keep.webp', width: 1, height: 1, bytes: 4, sha256: '', ...(group ? { group } : {}) }],
    frames: { keep: { sheet: 0, x: 0, y: 0, w: 1, h: 1, wL: 1, hL: 1, ax: 0, ay: 0 } },
    parts: {}, looks: [], sources: {}, originals: {},
  };
  const list = Promise.resolve(json);
  const fetch = vi.fn(async (_url: string, _options: RequestInit) => new Response('keep'));
  const decode = vi.fn(async (_blob: Blob) => ({ close: vi.fn() }));
  vi.stubGlobal('fetch', fetch);
  vi.stubGlobal('createImageBitmap', decode);
  return {
    fetch, decode,
    warm: () => warmPack('la1', () => null, base, new Set(), new Map([[base + 'la1/', list]]), true, true),
    enter: () => loadPack('la1', base, false, null, null, null, list, true),
  };
}

beforeEach(async () => {
  vi.stubEnv('LOCAL_PLAY', '1');
  vi.stubGlobal('location', { hostname: 'play.example' });
  vi.stubGlobal('document', {});
  vi.stubGlobal('ImageData', undefined);
  await import('pixi.js');
  vi.useFakeTimers();
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

it('hands a complete title download straight to the first Keep ride once', async () => {
  const { fetch, decode, warm, enter } = keep('/ready/');
  warm();
  const pack = await enter();
  expect(fetch).toHaveBeenCalledOnce();
  expect(decode).toHaveBeenCalledOnce();
  expect(await decode.mock.calls[0]![0].text()).toBe('keep');
  expect(pack.textures.has('keep')).toBe(true);
  pack.release();
});

it('aborts a silent cold floor and opens the next attempt on a fresh URL', async () => {
  const { fetch, enter } = keep('/cold/');
  fetch.mockImplementationOnce(() => new Promise(() => {}));
  const entry = enter().catch(error => error);
  await vi.advanceTimersByTimeAsync(QUIET_MS);
  expect(await Promise.race([entry, 'still blocked'])).toBeInstanceOf(Error);
  expect(fetch.mock.calls[0]![1].signal?.aborted).toBe(true);
  const pack = await enter();
  expect(fetch.mock.calls[1]![0]).toBe('/cold/la1/keep.webp?retry=1');
  expect(pack.textures.has('keep')).toBe(true);
  pack.release();
});

it.each(['short', 'failed'])('bounds the selected foe fallback after a %s warm', async reason => {
  const group = 'body-la1-boar-raider';
  const { fetch, decode, warm, enter } = keep('/' + reason + '/', group);
  fetch.mockResolvedValueOnce(reason === 'short' ? new Response('ke') : Response.error())
    .mockImplementationOnce(() => new Promise(() => {}));
  warm();
  const entry = enter();
  await vi.advanceTimersByTimeAsync(QUIET_MS);
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(fetch.mock.calls[1]![0]).toContain('?retry=1');
  expect(fetch.mock.calls[1]![1].signal?.aborted).toBe(true);
  expect(decode).not.toHaveBeenCalled();
  const pack = await entry;
  expect(pack.failed[0]).toContain(group);
  expect(await pack.add(group)).toBe(true);
  expect(fetch.mock.calls[2]![0]).toContain('?retry=2');
  expect(pack.textures.has('keep')).toBe(true);
  pack.release();
});

it('closes a late warm bitmap without disturbing the recovered ride', async () => {
  const { fetch, decode, warm, enter } = keep('/late/');
  const late = { close: vi.fn() };
  let finish!: () => void;
  decode.mockImplementationOnce(() => new Promise(resolve => { finish = () => resolve(late); }));
  warm();
  const entry = enter().catch(error => error);
  await vi.advanceTimersByTimeAsync(QUIET_MS);
  expect(decode).toHaveBeenCalledOnce();
  expect(await Promise.race([entry, 'still decoding'])).toBeInstanceOf(Error);
  const pack = await enter();
  expect(fetch.mock.calls[1]![0]).toBe('/late/la1/keep.webp?retry=1');
  const restored = pack.textures.get('keep');
  expect(restored).toBeDefined();
  finish();
  await vi.advanceTimersByTimeAsync(0);
  expect(late.close).toHaveBeenCalledOnce();
  expect(pack.textures.get('keep')).toBe(restored);
  pack.release();
});

it('keeps a slow opening download alive while new bytes keep arriving', async () => {
  const { fetch, enter } = keep('/slow/');
  let stream!: ReadableStreamDefaultController<Uint8Array>;
  fetch.mockResolvedValueOnce(new Response(new ReadableStream({ start(controller) { stream = controller; } })));
  const entry = enter();
  await vi.advanceTimersByTimeAsync(QUIET_MS - 1);
  stream.enqueue(new Uint8Array([1, 2]));
  await vi.advanceTimersByTimeAsync(QUIET_MS - 1);
  expect(fetch.mock.calls[0]![1].signal?.aborted).toBe(false);
  stream.enqueue(new Uint8Array([3, 4]));
  stream.close();
  const pack = await entry;
  expect(pack.textures.has('keep')).toBe(true);
  pack.release();
});
