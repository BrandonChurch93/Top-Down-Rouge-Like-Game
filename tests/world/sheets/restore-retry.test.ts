import { readFileSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import { loadPack } from '../../../src/world/sheets/load';
import type { PackJson } from '../../../src/world/sheets/pack';

vi.mock('pixi.js', () => ({
  Assets: { load: vi.fn(), unload: async () => {} },
  Rectangle: class {},
  ImageSource: class {
    constructor(args: object) { Object.assign(this, args); }
    update = vi.fn();
  },
  Texture: class {
    constructor(args: object) { Object.assign(this, args); }
    destroy() {}
  },
}));

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

it('keeps a recovered Keep floor through context loss and changes URL only for unreadable bytes', async () => {
  const keep: PackJson = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const key = 'floor-la1/base';
  const floor = keep.frames[key]!;
  const floorSheet = keep.sheets[floor.sheet]!;
  const manifest = Promise.resolve({ ...keep, sheets: [floorSheet, keep.sheets[0]!],
    frames: { [key]: { ...floor, sheet: 0 } }, groups: {} });
  const url = '/restore/la1/' + floorSheet.file;
  const healthy = '/restore/la1/' + keep.sheets[0]!.file;
  const retry = url + '?retry=1', fresh = url + '?retry=2';
  const corrupt = new Set([url]);
  const asked: string[] = [];
  vi.stubEnv('LOCAL_PLAY', '1');
  vi.stubGlobal('location', { hostname: 'play.example' });
  vi.stubGlobal('document', {});
  vi.stubGlobal('ImageData', class {});
  vi.stubGlobal('fetch', async (src: string) => {
    asked.push(src);
    return new Response(corrupt.has(src) ? 'corrupt' : src);
  });
  vi.stubGlobal('createImageBitmap', async (input: Blob | ImageData) => {
    const name = input instanceof Blob ? await input.text() : 'blank';
    if (name === 'corrupt') throw new Error('Unreadable bitmap');
    return { name, close: vi.fn() };
  });
  vi.stubGlobal('Image', class { async decode() { throw new Error('Unreadable image'); } });
  const enter = () => loadPack('la1', '/restore/', false, null, null, null, manifest, true);
  await expect(enter()).rejects.toThrow('Unreadable bitmap');
  const pack = await enter();
  try {
    const [ground, other] = pack.sheets;
    expect(ground!.source.resource).toMatchObject({ name: retry });
    pack.carded(ground!);
    asked.length = 0;
    await pack.again();
    expect(asked).toEqual([retry]);
    expect(ground!.source.resource).toMatchObject({ name: retry });

    // Another loss. Both decoders now reject even the first replacement.
    corrupt.add(retry);
    pack.carded(ground!);
    pack.carded(other!);
    const visible: boolean[] = [];
    const visibility = (i: number, missing: ReadonlySet<number>) => visible.push(!missing.has(i));
    await expect(pack.again(undefined, visibility)).rejects.toThrow('Unreadable image');
    expect(asked).toEqual([retry, retry, healthy]);
    pack.carded(other!);
    const upload = vi.fn();
    await Promise.all([pack.again(upload, visibility), pack.again(upload, visibility)]);
    expect(upload).toHaveBeenCalledExactlyOnceWith(ground);
    expect(ground!.source.resource).toMatchObject({ name: fresh });
    expect(visible).toEqual([false, true]);
    pack.carded(ground!);
    await pack.again(upload, visibility);
    expect(asked).toEqual([retry, retry, healthy, fresh]);
  } finally { pack.release(); }
});
