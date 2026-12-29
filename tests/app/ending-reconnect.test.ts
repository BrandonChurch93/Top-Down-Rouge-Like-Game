import { Texture } from 'pixi.js';
import { expect, it } from 'vitest';
import { addressOf, COMMITTED } from '../../src/ui/kit-register';
import { kitOf } from '../../src/ui/paint';

it('keeps the Highdawn reveal, Credits and return to the map interactive while the paintings stream', async () => {
  const ending = addressOf(COMMITTED.parts['art.ending.sideways_phone']!.file);
  const gryphon = addressOf(COMMITTED.parts['picture.mount_gryphon']!.file);
  const ground = 'assets/ui/world-map/ground.land8.webp';
  const held = [ending, gryphon, ground];
  const asked = new Set<string>();
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  let screen = 'victory';
  const kit = kitOf(COMMITTED, {
    async load(address) {
      if (held.includes(address)) { asked.add(address); await pending; }
      return Texture.WHITE;
    },
    async unload() {},
  }, false, () => 'sideways_phone', true, true, null, () => screen);
  const free = async (wait: Promise<void>) => {
    expect(await Promise.race([wait.then(() => true), new Promise(resolve => setTimeout(() => resolve(false), 0))]), screen).toBe(true);
  };
  try {
    await free(kit.take!([ending]));
    screen = 'mount_won';
    kit.rewardMount!('mount_gryphon');
    expect(kit.takePicture!(ground)).toBeUndefined();
    await free(kit.rest!());
    for (screen of ['campaign_ending', 'credits', 'world_map']) {
      await free(kit.hold!(screen === 'world_map' ? 'menus' : 'over'));
      expect(kit.lacks!([ending, gryphon])).toEqual([]);
    }
    expect(asked).toEqual(new Set(held));
    release();
    await kit.retryEnding!(held);
    expect(kit.texture(gryphon)).toBe(Texture.WHITE);
    expect(kit.texture(ending)).toBe(Texture.WHITE);
  } finally { release(); }
});

it('recovers the Gryphon, its land and the Credits painting without retrying other screens', async () => {
  const file = (part: string) => addressOf(COMMITTED.parts[part]!.file);
  const gryphon = file('picture.mount_gryphon');
  const ground = 'assets/ui/world-map/ground.land8.webp';
  const ending = file('art.ending.computer');
  let online = false;
  const recovered: string[] = [];
  const kit = kitOf(COMMITTED, {
    async load(address) {
      if (!online) throw new Error('offline');
      recovered.push(address);
      return Texture.WHITE;
    },
    async unload() {},
  }, false, () => 'computer', true);
  let redraws = 0;
  kit.watch!(() => { redraws++; });
  await kit.take!([gryphon, ending]);
  // This single picture is outside the register. Online can arrive before
  // the original download's rejection has reached the kit.
  const request = kit.takePicture!(ground);
  const visible = [ground, gryphon];
  online = true;
  await Promise.all([request, kit.retryEnding!(visible), kit.retryEnding!(visible)]);
  expect(recovered.sort()).toEqual([...visible].sort());
  expect(kit.faults()).toEqual([ending]);
  expect(kit.texture(ground)).toBe(Texture.WHITE);
  expect(kit.texture(gryphon)).toBe(Texture.WHITE);
  expect(redraws).toBeGreaterThan(0);
  const before = redraws;
  await kit.retryEnding!([gryphon, ending]);
  expect(kit.texture(ending)).toBe(Texture.WHITE);
  expect(kit.faults()).toEqual([]);
  expect(recovered).toHaveLength(3);
  expect(redraws).toBeGreaterThan(before);
});
