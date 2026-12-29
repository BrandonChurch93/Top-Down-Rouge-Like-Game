import { expect, it, vi } from 'vitest';
import { install, leave, SHARED } from '../../../src/world/index';
import { holdSide } from '../../../src/world/sheets/load';
import { PACKER } from '../../../src/world/sheets/pack';

// Distinct decoded sheets make a late replacement observable through the door.
vi.mock('pixi.js', () => ({
  Assets: { load: async ({ src }: { src: string }) => ({ src, source: {} }), unload: async () => {} },
  Texture: class {}, Rectangle: class {},
}));

it('re-enters cold Blackwood without waiting for the cancelled list or accepting its late sheet', async () => {
  const base = '/cancel-land/', level = 'LA2.1';
  const list = (pack: string, file?: string) => Response.json({
    packer: PACKER, pack, frames: {}, parts: {}, looks: [], memoryBytes: file ? 256 : 0,
    sheets: file ? [{ file, width: 8, height: 8, bytes: 100, sha256: '' }] : [],
  });
  let release!: (reply: Response) => void;
  const silent = new Promise<Response>(resolve => { release = resolve; });
  const requests: string[] = [];
  const manifest = base + 'la2/pack.json';
  vi.stubGlobal('document', {});
  holdSide(8);
  vi.stubGlobal('fetch', (url: string) => {
    if (url === base + SHARED + '/pack.json') return Promise.resolve(list(SHARED));
    requests.push(url);
    if (url === manifest) return silent;
    if (url === manifest + '?retry=1') return Promise.resolve(list('la2', 'new.webp'));
    throw new Error('Unexpected request: ' + url);
  });
  const door = install(base, [SHARED, 'la2']);
  try {
    await door.ready;
    const old = door.enter(level);
    expect(requests).toEqual([manifest]);
    door.cancelPending?.(level);
    const retry = door.enter(level);
    expect(requests).toEqual([manifest, manifest + '?retry=1']);
    expect(await retry).toBe(true);
    expect(await old).toBe(false);
    const [active] = door.sheets(level);
    expect(active).toMatchObject({ src: expect.stringContaining('new.webp') });
    release(list('la2', 'old.webp'));
    await Promise.resolve();
    expect(door.faults()).toEqual([]);
    expect(door.missing(level)).toEqual([]);
    expect(door.sheets(level)[0]).toBe(active);
  } finally {
    release(list('la2', 'old.webp'));
    door.leave(level);
    leave(SHARED);
    vi.unstubAllGlobals();
  }
});
