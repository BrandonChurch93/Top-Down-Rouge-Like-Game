import { afterEach, expect, it, vi } from 'vitest';
import { addressOf, readRegister } from '../../src/ui/kit-register';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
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
  finishRide();
  await ready;
  expect(kit.texture(ride)).toBeTruthy();
  expect(requests).toEqual([title, ride]);
});
