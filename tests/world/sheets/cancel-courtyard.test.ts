import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { frame, install, leave, SHARED } from '../../../src/world/index';
import type { PackJson } from '../../../src/world/sheets/pack';

const assets = vi.hoisted(() => ({
  load: vi.fn(async ({ src }: { src: string }) => ({ source: { src } })),
  unload: vi.fn(async (_: string) => {}),
}));
vi.mock('pixi.js', () => ({
  Assets: assets, Rectangle: class {},
  Texture: class { destroy() {} },
}));

it('backs out of a stalled courtyard wall on the standing Keep and retries without joining the old Pixi URL', async () => {
  const keep: PackJson = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const common = { packer: keep.packer, pack: SHARED, frames: {}, parts: {}, looks: [], memoryBytes: 256,
    sheets: [{ file: 'common.webp', width: 8, height: 8, bytes: 1, sha256: '' }] };
  const base = '/courtyard/';
  const key = 'walls-la1/run_left_0';
  const wall = base + 'la1/' + keep.sheets[keep.frames[key]!.sheet]!.file;
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', async (url: string) => Response.json(url.includes('/la1/') ? keep : common));
  let release!: () => void;
  const silent = new Promise<void>(resolve => { release = resolve; });
  const requests: string[] = [];
  assets.load.mockImplementation(async ({ src }) => {
    if (src.startsWith(wall)) requests.push(src);
    if (src === wall) await silent;
    return { source: { src } };
  });
  const door = install(base, [SHARED, 'la1']);
  try {
    expect(await door.enter('LA1.1', undefined, null, true)).toBe(true);
    const floor = frame('floor-la1/base');
    expect(floor).not.toBeNull();
    expect(frame(key)).toBeNull();
    const old = door.enter('LA1.3', undefined, null);
    expect(requests).toEqual([wall]);
    door.cancelPending!('LA1.3');
    const retry = door.enter('LA1.3', undefined, null);
    expect(requests).toEqual([wall, wall + '?retry=1']);
    expect(await retry).toBe(true);
    expect(await old).toBe(false);
    const active = frame(key);
    expect(active).not.toBeNull();
    expect(frame('floor-la1/base')).toBe(floor);
    release();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(assets.unload).toHaveBeenCalledWith(wall);
    expect(frame(key)).toBe(active);
    expect(door.missing('LA1.3')).toEqual([]);
    expect(door.faults()).toEqual([]);
  } finally { release(); door.leave('LA1.3'); leave(SHARED); vi.unstubAllGlobals(); }
});
