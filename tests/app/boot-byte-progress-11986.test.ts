// coming-bytes.test.ts holds the loader's count; press-taken.test.ts holds made file counts.
// Join them at the RIDE press. A list and a single sheet keep the file counts fixed as bytes arrive.
import '../ui/fit/limit-files';
import { afterEach, expect, it, vi } from 'vitest';
import { WorldBoot } from '../../src/app/world';
import { RIDE } from '../../src/ui/binders/title';
import { pressTaken } from '../../src/ui/press-taken';
import { install, leave, SHARED } from '../../src/world/index';
import { holdSide } from '../../src/world/sheets/load';

function gate() {
  let open!: () => void;
  const reached = new Promise<void>((resolve) => { open = resolve; });
  return { open, reached };
}

// No renderer. Hold the external decoder until after the sheet's last byte.
let decoding: ReturnType<typeof gate>;
let decoded: ReturnType<typeof gate>;
vi.mock('pixi.js', () => ({
  Assets: {
    async load({ src }: { src: string }) {
      if (src.endsWith('/la1/land.webp')) {
        decoding.open();
        await decoded.reached;
      }
      return { source: { autoGarbageCollect: true } };
    },
    unload: async () => {},
  },
  Rectangle: class {},
  Texture: class { destroy(): void {} },
}));

afterEach(() => {
  decoded.open();
  leave('la1');
  leave(SHARED);
  holdSide(null);
  vi.unstubAllGlobals();
});

it.each(['known', 'unknown', 'retry'])('RIDE tracks a streaming land sheet: %s', async (mode) => {
  decoding = gate();
  decoded = gate();
  const level = 'LA1.1';
  const base = '/ride-' + mode + '/';
  const known = mode !== 'unknown';
  const stream = new TransformStream<Uint8Array, Uint8Array>();
  const net = stream.writable.getWriter();
  let lists = 0;
  let sheets = 0;
  vi.stubGlobal('document', {});
  holdSide(8);
  vi.stubGlobal('fetch', async (url: string) => {
    if (url === base + 'la1/land.webp') {
      sheets++;
      return new Response(stream.readable);
    }
    const shared = url === base + SHARED + '/pack.json';
    if (!shared && url !== base + 'la1/pack.json') throw new Error(url);
    // The warming's list succeeds. Only the first enter fails; WorldBoot.ask retries it.
    if (!shared && ++lists === 2 && mode === 'retry') return new Response(null, { status: 503 });
    const sheet = { file: shared ? 'common.webp' : 'land.webp', width: 8, height: 8, sha256: '',
      ...(shared || known ? { bytes: 100 } : {}) };
    return Response.json({ packer: 1, pack: shared ? SHARED : 'la1', sheets: [sheet],
      frames: {}, parts: {}, looks: [], memoryBytes: 256 });
  });

  const door = install(base, [SHARED, 'la1']);
  const world = new WorldBoot(() => door);
  await expect(door.ready).resolves.toBe(true);
  world.warm(level);
  // The writer gets backpressure from the loader's reader. Drain that turn before sampling.
  const send = async (n: number) => {
    await net.write(new Uint8Array(n));
    await new Promise<void>((resolve) => setImmediate(resolve));
  };
  await send(10);
  expect(door.coming!(level)).toMatchObject({ askedBytes: known ? 100 : null, comeBytes: known ? 10 : null });
  const mark = pressTaken(RIDE);
  const entered = world.ask(level);
  await decoding.reached;
  expect(lists).toBe(mode === 'retry' ? 3 : 2);
  expect(sheets).toBe(1);

  // Other waits are fixed and already answered, as in game.ts takenParts. No weight is prescribed.
  const sample = () => mark.count([{ asked: 1, come: 1 }, world.landParts(level)]);
  const partial: number[] = [];
  for (const bytes of [10, 35, 60]) {
    if (bytes !== 10) await send(25);
    expect(door.coming!(level)).toEqual({ asked: 2, come: 1,
      askedBytes: known ? 100 : null, comeBytes: known ? bytes : null });
    partial.push(sample());
  }
  await send(40);
  await net.close();
  const received = sample();
  decoded.open();
  await expect(entered).resolves.toBe(true);
  expect(sample()).toBe(1);
  world.end();

  expect(partial.every((share) => share >= 0 && share < 1)).toBe(true);
  expect(received).toBeGreaterThanOrEqual(partial[2]!);
  if (!known) {
    expect([...partial, received]).toEqual([2 / 3, 2 / 3, 2 / 3, 2 / 3]);
    return;
  }
  expect(partial[0]! < partial[1]! && partial[1]! < partial[2]!,
    '10, 35, 60 of 100 bytes arrived; RIDE showed ' + JSON.stringify(partial)).toBe(true);
});
