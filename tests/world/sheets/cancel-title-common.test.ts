import { expect, it, vi } from 'vitest';
import { install, leave, SHARED } from '../../../src/world/index';
import { holdSide } from '../../../src/world/sheets/load';
import { PACKER } from '../../../src/world/sheets/pack';

vi.mock('pixi.js', () => ({ Assets: {}, Texture: class {}, Rectangle: class {} }));

it('lets the first Resume after Back replace a silent Title common list', async () => {
  const base = '/title-common/', level = 'LA1.1', manifest = base + SHARED + '/pack.json';
  const list = (pack: string) => Response.json({
    packer: PACKER, pack, frames: {}, parts: {}, looks: [], memoryBytes: 0, sheets: [],
  });
  const requests: string[] = [];
  vi.stubGlobal('document', {});
  holdSide(8);
  vi.stubGlobal('fetch', (url: string) => {
    if (url.startsWith(base + 'la1/pack.json')) return Promise.resolve(list('la1'));
    requests.push(url);
    // The old server never answers, even when the browser detaches.
    if (requests.length === 1) return new Promise<Response>(() => {});
    return Promise.resolve(list(SHARED));
  });
  const door = install(base, [SHARED, 'la1']);
  try {
    const title = door.common!(true);
    expect(requests).toEqual([manifest]);
    const first = door.enter(level);
    expect(requests).toEqual([manifest]);
    door.cancelPending!(level);
    const resumed = door.enter(level);
    expect(requests).toEqual([manifest, manifest + '?retry=1']);
    expect(await resumed, door.faults().join('; ')).toBe(true);
    expect(await Promise.all([title, first])).toEqual([false, false]);
    expect(door.missing(level)).toEqual([]);
  } finally {
    door.leave(level);
    leave(SHARED);
    vi.unstubAllGlobals();
  }
});
