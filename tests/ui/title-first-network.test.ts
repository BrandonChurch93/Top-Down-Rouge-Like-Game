import { afterEach, expect, it, vi } from 'vitest';
import { addressOf, COMMITTED, readRegister } from '../../src/ui/kit-register';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it.each([true, false])('starts only selected Title layers before layout and joins them on composition (fresh=%s)', async fresh => {
  vi.stubEnv('LOCAL_PLAY', 'true');
  vi.stubGlobal('location', { hostname: 'play.example' });
  if (typeof navigator === 'undefined') vi.stubGlobal('navigator', { userAgent: '' });
  const { Texture } = await import('pixi.js');
  const { kitOf } = await import('../../src/ui/paint');
  const { startTitleArt } = await import('../../src/app/title-art');
  const requests: string[] = [];
  let finish!: () => void;
  const pending = new Promise<void>(resolve => { finish = resolve; });
  const kit = kitOf(COMMITTED, {
    async load(address) { requests.push(address); await pending; return Texture.WHITE; },
    async unload() {},
  }, true, () => 'computer', true, false, null, () => 'title');
  const layers = ['art.title.computer', 'art.title.lettering.computer'];
  if (fresh) layers.push('art.title.rider');
  const expected = layers.map(name => addressOf(COMMITTED.parts[name]!.file)).sort();
  startTitleArt(kit, 'computer', fresh);
  expect([...requests].sort()).toEqual(expected);
  // Join in flight without announcing the full layout yet.
  const joined = kit.take!(expected, 'before-layout');
  finish();
  await joined;
  expect([...requests].sort()).toEqual(expected);
  await kit.take!(expected);
  expect([...requests].sort()).toEqual(expected);
  kit.warmRide!();
  expect(requests.filter(a => expected.includes(a)).sort()).toEqual(expected);
  expect(requests.length).toBeGreaterThan(expected.length);
});

async function opening(hostname: string) {
  vi.stubEnv('LOCAL_PLAY', 'true');
  if (typeof navigator === 'undefined') vi.stubGlobal('navigator', { userAgent: '' });
  const { Texture } = await import('pixi.js');
  const { kitOf } = await import('../../src/ui/paint');
  vi.stubGlobal('location', { hostname });
  const title = addressOf('title.webp'), ride = addressOf('ride.webp');
  const { register } = readRegister({ version: 1, fonts: {}, parts: {
    title: { file: 'title.webp', size: [8, 8], kind: 'piece', hold: 'menus' },
    ride: { file: 'ride.webp', size: [8, 8], kind: 'piece', hold: 'run' },
  } });
  const requests: string[] = [];
  let finishTitle!: () => void, finishRide!: () => void;
  const titleGate = new Promise<void>(done => { finishTitle = done; });
  const rideGate = new Promise<void>(done => { finishRide = done; });
  const kit = kitOf(register, {
    async load(address) {
      requests.push(address);
      await (address === title ? titleGate : rideGate);
      return Texture.WHITE;
    },
    async unload() {},
  }, true, null, true, false, null, () => 'title');
  const taken = kit.take!([title]);
  return { title, ride, requests, kit, taken, finishTitle, finishRide };
}

it.each(['play.example', '127.0.0.1'])('orders speculative Ride art behind Title only over the network (%s)', async host => {
  const { title, ride, requests, kit, taken, finishTitle, finishRide } = await opening(host);
  expect(requests).toEqual(host === 'play.example' ? [title] : [title, ride]);
  finishTitle();
  await taken;
  expect(requests).toEqual(host === 'play.example' ? [title] : [title, ride]);
  if (host === 'play.example') kit.warmRide!();
  expect(requests).toEqual([title, ride]);
  const ready = kit.short!();
  finishRide();
  await ready;
  expect(kit.texture(ride)).toBeTruthy();
  expect(requests).toEqual([title, ride]);
});

it('a rapid Ride takes over while network Title is pending, without a second request', async () => {
  const { title, ride, requests, kit, taken, finishTitle, finishRide } = await opening('play.example');
  expect(requests).toEqual([title]);
  const ready = kit.short!();
  expect(requests).toEqual([title, ride]);
  finishTitle();
  await taken;
  kit.warmRide!();
  finishRide();
  await ready;
  expect(kit.texture(ride)).toBeTruthy();
  expect(requests).toEqual([title, ride]);
});

it('starts selected and common manifests ahead of UI and joins both on immediate entry', async () => {
  const { title, ride, requests, kit, taken, finishTitle, finishRide } = await opening('play.example');
  const { install } = await import('../../src/world');
  vi.stubGlobal('document', {});
  const land = '/art/la3/pack.json', common = '/art/common/pack.json';
  const priorities: (string | undefined)[] = [];
  vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
    requests.push(url);
    priorities.push(options.priority);
    return Response.json({ pack: url.split('/')[2], packer: 1, format: 'webp', pxPerL: 1,
      sheets: [], parts: {}, frames: {}, looks: [], sources: {}, originals: {}, memoryBytes: 0 });
  });
  const world = install('/art/');
  finishTitle();
  await taken;
  world.warm!('LA3.1');
  void world.common!();
  kit.warmRide!();
  expect(requests).toEqual([title, land, common, ride]);
  finishRide();
  const entered = await world.enter('LA3.1');
  expect(world.faults()).toEqual([]);
  expect(entered).toBe(true);
  expect(requests).toEqual([title, land, common, ride]);
  expect(priorities).toEqual(['high', 'high']);
});

it.each(['play.example', '127.0.0.1'])('prioritizes only remote lists, never their warmed sheets (%s)', async hostname => {
  vi.stubEnv('LOCAL_PLAY', 'true');
  vi.stubGlobal('location', { hostname });
  vi.stubGlobal('document', {});
  const { warmPack } = await import('../../src/world/sheets/load');
  const requests: [string, string | undefined][] = [];
  vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
    requests.push([url, options.priority]);
    return Response.json({ sheets: [{ file: 'field.webp' }] });
  });
  const once = new Set<string>(), lists = new Map();
  warmPack('la3', () => null, '/art/', once, lists);
  warmPack('la3', () => null, '/art/', once, lists);
  await lists.get('/art/la3/');
  expect(requests).toEqual([
    ['/art/la3/pack.json', hostname === 'play.example' ? 'high' : undefined],
    ['/art/la3/field.webp', undefined],
  ]);
});
