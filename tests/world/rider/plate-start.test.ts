import { afterEach, expect, it, vi } from 'vitest';
import { loadPlate, preparePlate } from '../../../src/world/rider/plates';
import { WorldBoot } from '../../../src/app/world';

class Picture {
  static requests: Picture[] = [];
  src = '';
  complete = false;
  naturalWidth = 0;
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor() { Picture.requests.push(this); }
  settle(width: number) {
    this.complete = true;
    this.naturalWidth = width;
    (width ? this.onload : this.onerror)?.();
  }
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  Picture.requests.length = 0;
});

it('neither the stock helm, an unknown look nor a headless ride asks for an image', () => {
  vi.stubGlobal('Image', undefined);
  expect(preparePlate('armour_gravewarden')).toBeNull();
  vi.stubGlobal('Image', Picture);
  for (const id of [undefined, '', 'armour_default', 'constructor', 'unknown']) {
    expect(preparePlate(id)).toBeNull();
  }
  expect(Picture.requests).toHaveLength(0);
});

it('waits for one equipped image and reuses its actual pixels on the first draw and resume', async () => {
  vi.stubGlobal('Image', Picture);
  const id = 'armour_crowned_marshal';
  const ready = preparePlate(id);
  const helm = loadPlate(id)!;
  expect(ready).toBeInstanceOf(Promise);
  expect(helm.ready).toBe(ready);
  expect(preparePlate(id)).toBe(ready);
  const [picture] = Picture.requests;
  expect(picture!.src).toBe('assets/outfit/loadout/armour_crowned_marshal-helm.webp');
  picture!.settle(240);
  await ready;
  expect(preparePlate(id)).toBeNull();
  expect(loadPlate(id)?.image).toBe(picture);
  expect(Picture.requests).toHaveLength(1);
});

it('a direct start still holds the first picture until the actual helm arrives', async () => {
  vi.stubGlobal('Image', Picture);
  const world = new WorldBoot(() => ({
    ready: Promise.resolve(true), enter: async () => true, leave: () => {}, faults: () => [],
  }), () => []);
  const entered = world.begin('LA1.1', null, loadPlate('armour_frostpeak_pass')!.ready);
  await Promise.resolve();
  await Promise.resolve();
  expect(world.entering()).toBe(true);
  Picture.requests[0]!.settle(240);
  expect(await entered).toBe(true);
  expect(world.entering()).toBe(false);
});

it.each(['error', 'timeout'])('releases a cosmetic %s and retries only on a new ride', async failure => {
  vi.stubGlobal('Image', Picture);
  vi.useFakeTimers();
  const id = failure === 'error' ? 'armour_gravewarden' : 'armour_winged_helm';
  const ready = preparePlate(id);
  if (failure === 'error') Picture.requests[0]!.settle(0);
  else await vi.advanceTimersByTimeAsync(1200);
  await ready;
  expect(loadPlate(id)?.ready).toBeNull();
  expect(loadPlate(id)?.image).toBe(Picture.requests[0]);
  expect(Picture.requests).toHaveLength(1);
  const retry = preparePlate(id);
  expect(retry).toBeInstanceOf(Promise);
  Picture.requests[1]!.settle(240);
  await retry;
  expect(loadPlate(id)?.image).toBe(Picture.requests[1]);
  expect(Picture.requests).toHaveLength(2);
});
