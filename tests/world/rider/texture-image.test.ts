import { afterEach, expect, it, vi } from 'vitest';
import { RiderOutfit } from '../../../src/world/rider/outfit';
import { loadDrop } from '../../../src/world/rider/fall-weapon';
import { loadPlate } from '../../../src/world/rider/plates';

// A failed image should never reach the renderer or the world atlas.
vi.mock('pixi.js', () => ({}));
vi.mock('../../../src/world/index', () => ({}));
afterEach(() => { vi.unstubAllGlobals(); });

it('requests readable images before WebGL uploads or painting the fallen rider in a sandbox', () => {
  const requests: [string, string | null][] = [];
  vi.stubGlobal('Image', class {
    complete = true;
    naturalWidth = 0;
    crossOrigin: string | null = null;
    set src(path: string) { requests.push([path, this.crossOrigin]); }
  });
  const outfit = new RiderOutfit();
  outfit.warmItem('iron_bulwark');
  outfit.warmItem('iron_bulwark');
  loadDrop('greatsword');
  loadPlate('armour_gravewarden');
  expect(requests).toEqual([
    ['assets/items/iron_bulwark.webp', 'anonymous'],
    ['assets/items/greatsword.webp', 'anonymous'],
    ['assets/outfit/loadout/armour_gravewarden-helm.webp', 'anonymous'],
  ]);
  // A host denying access should leave the painted fallback available.
  expect(outfit.frame('rider/iron_bulwark', null)).toBeNull();
});
