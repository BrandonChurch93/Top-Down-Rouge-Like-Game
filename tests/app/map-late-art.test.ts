import type { Texture } from 'pixi.js';
import { expect, it, vi } from 'vitest';

it('leaves pending World Map art behind on Ride Out after returning and reselecting', async () => {
  if (typeof navigator === 'undefined') vi.stubGlobal('navigator', { userAgent: '' });
  try {
    const { Texture } = await import('pixi.js');
    const { kitOf } = await import('../../src/ui/paint');
    const flag = 'assets/ui/world-map/flag.land2.webp';
    const ground = 'assets/ui/world-map/ground.land2.webp';
    const ride = 'assets/pictures/ride.webp';
    let page = 'world_map';
    const pending = new Map<string, (result: Texture) => void>();
    const kit = kitOf({ version: 1, parts: {}, fonts: {} }, {
      load: address => new Promise<Texture>(resolve => pending.set(address, resolve)),
      unload: async () => {},
    }, true, null, true, false, null, () => page);
    await kit.rest!();
    kit.ask!(flag);
    kit.ask!(ground);
    page = 'land_view';
    const settled = async (wait: Promise<void>) => Promise.race([
      wait.then(() => true), new Promise<boolean>(resolve => setTimeout(() => resolve(false), 0)),
    ]);
    expect(await settled(kit.hold!('menus'))).toBe(true);
    page = 'world_map';
    kit.ask!(flag);
    page = 'loadout';
    kit.ask!(ride);
    const launch = kit.asked!('launch');
    expect(await settled(launch)).toBe(false);
    pending.get(ride)!(Texture.EMPTY);
    expect(await settled(launch)).toBe(true);
    expect(kit.texture(flag)).toBeUndefined();
    expect(kit.texture(ground)).toBeUndefined();
    pending.get(flag)!(Texture.EMPTY);
    pending.get(ground)!(Texture.EMPTY);
    await kit.asked!();
    expect(kit.texture(flag)).toBe(Texture.EMPTY);
  } finally { vi.unstubAllGlobals(); }
});
