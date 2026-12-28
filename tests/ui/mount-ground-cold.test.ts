import { Texture } from 'pixi.js';
import { expect, it } from 'vitest';
import { kitOf } from '../../src/ui/paint';

const ground = 'assets/ui/world-map/ground.land5.webp';

it('waits for the cold award ground alone, sharing its request and releasing the gate on arrival', async () => {
  let finish!: (texture: Texture) => void;
  const requests: string[] = [];
  const kit = kitOf({ version: 1, parts: {}, fonts: {} }, {
    load: address => {
      requests.push(address);
      return new Promise<Texture>(resolve => { if (address === ground) finish = resolve; });
    },
    unload: async () => {},
  });
  kit.ask!('other.webp');
  const wait = kit.takePicture!(ground);
  expect(wait).toBeDefined();
  expect(kit.takePicture!(ground)).toBe(wait);
  expect(requests).toEqual(['other.webp', ground]);
  finish(Texture.EMPTY);
  await wait;
  expect(kit.texture(ground)).toBe(Texture.EMPTY);
  expect(kit.takePicture!(ground)).toBeUndefined();
});

it('does not hold the reward screen in a retry loop after a missing ground', async () => {
  const kit = kitOf({ version: 1, parts: {}, fonts: {} }, {
    load: async () => { throw new Error('offline'); },
    unload: async () => {},
  });
  await kit.takePicture!(ground);
  expect(kit.faults()).toContain(ground);
  expect(kit.takePicture!(ground)).toBeUndefined();
});
