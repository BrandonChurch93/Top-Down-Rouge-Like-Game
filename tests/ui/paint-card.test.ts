// The card's copy of the pictures a going ride never draws (the lead's ruling of Dec 4, 2026, 5:04 PM MT: "at
// the ride's telling the loader frees the card's copy of the kit's rows of over and of every single picture, by
// the library's own call (the kit keeps the picture; it is laid again in the frame it is drawn); nothing a
// going or a standing ride draws is touched"; "NOT the rows of run"; "the freeing hangs on ONE named word (a
// switch, on by default)"). The library's own call is the picture's source's `unload`: it tells of itself by
// the source's event of that name, which is what this file counts. The register and the pictures of this file
// are made up; no number of the game, no screen's name.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { addressOf, heldIn, readRegister, type Hold } from '../../src/ui/kit-register';
import type { Kit, KitIo } from '../../src/ui/paint';

const [RUN, OVER, MENUS]: Hold[] = ['run', 'over', 'menus'];
const row = (file: string, hold?: string): Record<string, unknown> => ({ file: `kit/${file}.webp`, size: [8, 8], kind: 'piece', ...(hold !== undefined ? { hold } : {}) });
const RAW = {
  version: 1,
  fonts: {},
  over_screens: ['made_up_one'],
  parts: {
    in_run: row('in_run', RUN),
    no_word: row('no_word'),
    in_over: row('in_over', OVER),
    in_over_too: row('in_over_too', OVER),
    in_menus: row('in_menus', MENUS),
    // A picture a ride's row reads too is a ride's.
    over_reads_run: row('in_run', OVER),
  },
};
const { register: MADE_UP } = readRegister(RAW);
const at = (name: string): string => addressOf(`kit/${name}.webp`);
const ONLY_OVER = [at('in_over'), at('in_over_too')].sort();
const single = (name: string): string => `made_up/singles/${name}.webp`;
const [ONE, TWO, THREE] = [single('one'), single('two'), single('three')];

describe('the card\'s copy of what a going ride never draws is freed at the ride\'s telling', () => {
  let pixi: typeof import('pixi.js');
  let paint: typeof import('../../src/ui/paint');

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
  });

  /** A loader of which every picture is a texture of its own; `freed` takes the address of each whose source the library's own call unloads. */
  const ioOf = (freed: string[]): KitIo => ({
    load: (address) => {
      const source = new pixi.TextureSource({ width: 8, height: 8 });
      source.on('unload', () => { freed.push(address); });
      return Promise.resolve(new pixi.Texture({ source }));
    },
    unload: () => Promise.resolve(),
  });
  const kitOf = async (freed: string[], frees?: boolean): Promise<Kit> => {
    const kit = frees === undefined ? paint.kitOf(MADE_UP, ioOf(freed)) : paint.kitOf(MADE_UP, ioOf(freed), frees);
    await kit.ready;
    return kit;
  };
  const sorted = (list: readonly string[]): string[] => [...list].sort();

  it('the switch has a name of its own and is on', () => {
    expect(paint.CARD_FREED_AT_RIDE).toBe(true);
  });

  it('a ride told with no list: the card\'s copy of every picture of over is freed, and the kit keeps the picture itself', async () => {
    const freed: string[] = [];
    const kit = await kitOf(freed);
    const kept = new Map(ONLY_OVER.map((address) => [address, kit.texture(address)]));
    await kit.hold!(RUN);
    expect(sorted(freed)).toEqual(ONLY_OVER);
    for (const [address, texture] of kept) {
      expect(texture, address).toBeDefined();
      expect(kit.texture(address), address).toBe(texture);
      expect(texture!.destroyed, address).toBe(false);
    }
  });

  it('nothing a going or a standing ride draws is touched: no picture of a ride\'s row is freed, with a list or with none', async () => {
    for (const list of [undefined, [ONE]]) {
      const freed: string[] = [];
      const kit = await kitOf(freed);
      await kit.hold!(RUN, list);
      for (const address of heldIn(MADE_UP, RUN)) expect(freed, address).not.toContain(address);
    }
  });

  // Turned by the lead's ruling of Dec 4, 2026, 9:22 PM MT ("the ride's held kit pictures are sent through card
  // at the telling"; src/ui/paint.ts `Kit.card`, tests/ui/paint-sent.test.ts): the list's pictures are the ride's.
  it('a ride told with its list: the card\'s copy of the single pictures of the list is NOT freed, those held before and those that came with the telling', async () => {
    const freed: string[] = [];
    const kit = await kitOf(freed);
    kit.ask!(ONE);
    await kit.asked!();
    const one = kit.texture(ONE);
    await kit.hold!(RUN, [ONE, TWO]);
    expect(freed).toEqual([]);
    expect(kit.texture(ONE)).toBe(one);
    expect(kit.texture(TWO)).toBeDefined();
  });

  it('a ride told with no list: the card\'s copy of every single picture asked for before it is freed', async () => {
    const freed: string[] = [];
    const kit = await kitOf(freed);
    kit.ask!(ONE);
    kit.ask!(THREE);
    await kit.asked!();
    await kit.hold!(RUN);
    expect(sorted(freed)).toEqual([...ONLY_OVER, ONE, THREE].sort());
  });

  it('a single picture asked for inside the ride is being drawn: it is not freed until a ride is told again', async () => {
    const freed: string[] = [];
    const kit = await kitOf(freed);
    await kit.hold!(RUN);
    freed.length = 0;
    kit.ask!(ONE);
    await kit.asked!();
    expect(freed).toEqual([]);
    await kit.hold!(RUN);
    expect(freed).toContain(ONE);
  });

  it('the ride told again (a screen of over behind a pause was closed): the card\'s copy is freed again', async () => {
    const freed: string[] = [];
    const kit = await kitOf(freed);
    await kit.hold!(RUN);
    await kit.hold!(OVER);
    freed.length = 0;
    await kit.hold!(RUN);
    expect(sorted(freed)).toEqual(ONLY_OVER);
  });

  it('over and menus told: nothing is freed from the card (their screens draw at once)', async () => {
    const freed: string[] = [];
    const kit = await kitOf(freed);
    await kit.hold!(OVER);
    await kit.hold!(MENUS);
    await kit.hold!(OVER);
    expect(freed).toEqual([]);
  });

  it('RED CONTROL, the switch off: a ride told frees nothing from the card, with a list or with none', async () => {
    for (const list of [undefined, [ONE]]) {
      const freed: string[] = [];
      const kit = await kitOf(freed, false);
      kit.ask!(ONE);
      await kit.asked!();
      await kit.hold!(RUN, list);
      expect(freed).toEqual([]);
    }
  });
});
