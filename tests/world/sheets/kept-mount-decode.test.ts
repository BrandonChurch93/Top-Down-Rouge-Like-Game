import { readFileSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import { EARNED_MOUNTS, loadPack } from '../../../src/world/sheets/load';
import type { PackJson } from '../../../src/world/sheets/pack';

vi.mock('pixi.js', () => ({
  Assets: {
    load: async ({ src }: { src: string }) => ({ source: { resource: { src } } }),
    unload: async () => {},
  },
  ImageSource: class {},
  Rectangle: class {
    constructor(readonly x: number, readonly y: number, readonly width: number, readonly height: number) {}
  },
  Texture: class {
    constructor(args: { source: unknown; frame?: unknown }) { Object.assign(this, args); }
    destroy() {}
  },
}));

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

it.each(['success', 'failure'])('isolates a cancelled mount keep from its replacement on late %s', async result => {
  const common: PackJson = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const name = 'ride-mount_giant_boar/gallop-1';
  const frame = common.frames[name]!;
  const sheet = common.sheets[frame.sheet]!;
  const manifest = { ...common, sheets: [sheet], frames: { [name]: { ...frame, sheet: 0 } } };
  const base = '/cancel-' + result + '/';
  const address = base + 'common/' + sheet.file;
  vi.stubGlobal('document', { createElement: () => ({ getContext: () => null }) });
  let finish!: (response: Response) => void;
  const stalled = new Promise<Response>(resolve => { finish = resolve; });
  const fetch = vi.fn((url: string, _options: RequestInit) =>
    url === address ? stalled : Promise.resolve(new Response('replacement')));
  vi.stubGlobal('fetch', fetch);
  const decoded: string[] = [];
  vi.stubGlobal('createImageBitmap', async (blob: Blob) => {
    decoded.push(await blob.text());
    return { close() {} };
  });
  const pack = await loadPack('common', base, false, null, null, null, Promise.resolve(manifest), true);
  try {
    const first = pack.keep(EARNED_MOUNTS);
    pack.forget(EARNED_MOUNTS);
    expect(fetch.mock.calls[0]![1].signal?.aborted).toBe(true);
    const second = pack.keep(EARNED_MOUNTS);
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([address, address + '?retry=1']);
    expect(await second).toBe(true);
    finish(new Response('stale', { status: result === 'success' ? 200 : 503 }));
    expect(await first).toBe(false);
    expect(pack.keeps(EARNED_MOUNTS)).toBe(true);
    expect(await pack.add(EARNED_MOUNTS)).toBe(true);
    expect(decoded).toEqual(['replacement']);
    expect(fetch).toHaveBeenCalledTimes(2);
  } finally { finish(new Response('cleanup')); pack.release(); }
});

it('unblocks the earned mount retry and closes a late kept bitmap without replacing the new ride', async () => {
  const common: PackJson = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const name = 'ride-mount_giant_boar/gallop-1';
  const frame = common.frames[name]!;
  const sheet = common.sheets[frame.sheet]!;
  const manifest = { ...common, sheets: [sheet], frames: { [name]: { ...frame, sheet: 0 } } };
  vi.stubGlobal('document', { createElement: () => ({ getContext: () => null }) });
  vi.stubGlobal('fetch', async () => new Response(new Blob(['mount'])));
  vi.stubGlobal('ImageData', undefined);
  let finish!: (picture: { close(): void }) => void;
  const late = new Promise<{ close(): void }>(resolve => { finish = resolve; });
  const decode = vi.fn(() => late);
  vi.stubGlobal('createImageBitmap', decode);
  const pack = await loadPack('common', '/test/', false, null, null, null, Promise.resolve(manifest), true);
  try {
    expect(await pack.keep(EARNED_MOUNTS)).toBe(true);
    vi.useFakeTimers();
    const first = pack.add(EARNED_MOUNTS).catch(error => error);
    await vi.advanceTimersByTimeAsync(0);
    expect(decode).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(30_000);
    expect(await Promise.race([first, 'still decoding'])).toBeInstanceOf(Error);
    expect(pack.has(EARNED_MOUNTS)).toBe(false);
    // The common entry handler discards the failed warm before retrying.
    pack.forget(EARNED_MOUNTS);
    expect(await pack.add(EARNED_MOUNTS)).toBe(true);
    const recovered = pack.textures.get(name);
    expect(recovered).toBeDefined();
    const close = vi.fn();
    finish({ close });
    await vi.advanceTimersByTimeAsync(0);
    expect(close).toHaveBeenCalledOnce();
    expect(pack.textures.get(name)).toBe(recovered);
    expect(pack.of(EARNED_MOUNTS)).toHaveLength(1);
  } finally { pack.release(); }
}, 60_000);
