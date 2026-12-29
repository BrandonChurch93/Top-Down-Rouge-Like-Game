import { readFileSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import { loadPack } from '../../../src/world/sheets/load';
import type { PackJson } from '../../../src/world/sheets/pack';

const picture = () => ({ source: { resource: { close: vi.fn() }, update: vi.fn() } });
const load = vi.fn<({ src }: { src: string }) => Promise<ReturnType<typeof picture>>>();
vi.mock('pixi.js', () => ({
  Assets: {
    load,
    unload: async () => {},
  },
  Rectangle: class {},
  Texture: class {
    constructor(args: { source: unknown }) { Object.assign(this, args); }
    destroy() {}
  },
}));

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

it('a cancelled add completing after retry leaves the carded replacement’s restoration in flight', async () => {
  const common: PackJson = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const group = 'fx-flail';
  const key = 'fx-flail/ball';
  const frame = common.frames[key]!;
  const manifest = { ...common, sheets: [common.sheets[frame.sheet]!], frames: { [key]: { ...frame, sheet: 0 } } };
  vi.stubGlobal('document', { createElement: () => ({ getContext: () => null }) });
  const fetch = vi.fn(async (_url: string) => ({ ok: true, blob: async () => new Blob() }));
  vi.stubGlobal('fetch', fetch);
  vi.stubGlobal('ImageData', class {});
  const blank = { close: vi.fn() };
  const returns: ((picture: typeof blank) => void)[] = [];
  vi.stubGlobal('createImageBitmap', async (input: unknown) => input instanceof ImageData
    ? blank : new Promise<typeof blank>(resolve => returns.push(resolve)));
  const pack = await loadPack('common', '/late/', false, () => [], null, null, Promise.resolve(manifest));
  let resolve!: (sheet: ReturnType<typeof picture>) => void;
  const shared = new Promise<ReturnType<typeof picture>>(done => { resolve = done; });
  load.mockImplementation(({ src }) => src.includes('?retry=') ? Promise.resolve(picture()) : shared);
  vi.useFakeTimers();
  try {
    // Pixi joins both requests at the original address; only the first wait expires.
    const original = pack.add(group).catch(error => error);
    pack.drop(group);
    await vi.advanceTimersByTimeAsync(1000);
    const cancelled = pack.add(group);
    pack.drop(group);
    await vi.advanceTimersToNextTimerAsync();
    expect(await original).toBeInstanceOf(Error);
    expect(await pack.add(group)).toBe(true);
    const second = pack.of(group)[0]!;
    pack.carded(second);
    const current = pack.again();
    await vi.advanceTimersByTimeAsync(0);
    expect(returns).toHaveLength(1);
    const stale = picture();
    resolve(stale);
    expect(await cancelled).toBe(false);
    expect(second.source.resource).toBe(blank);
    const joined = pack.again();
    await vi.advanceTimersByTimeAsync(0);
    expect(await Promise.race([joined, 'pending'])).toBe('pending');
    expect(returns).toHaveLength(1);
    const fresh = { close: vi.fn() };
    returns[0]!(fresh);
    await Promise.all([current, joined]);
    expect(second.source.resource).toBe(fresh);
    expect(fetch.mock.calls.map(([url]) => url)).toEqual(['/late/common/' + manifest.sheets[0]!.file + '?retry=1']);
    expect(second.source.update).toHaveBeenCalledOnce();
    expect(fresh.close).not.toHaveBeenCalled();
    expect(stale.source.resource.close).toHaveBeenCalledOnce();
  } finally { pack.release(); }
}, 60_000);
