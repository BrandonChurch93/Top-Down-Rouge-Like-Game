// THE LATE ASKS (the lead's ruling of Dec 4, 2026, 6:32 PM MT: "a number in your loader of the single pictures
// FETCHED between a ride's telling and its end, each still served as today (never a hole); the played check
// and any test that plays a ride read it as zero ... a picture laid again on the card is no fetch").
// WHAT `Kit.late` COUNTS: the single pictures a screen asked for (`Kit.ask`) while the word held was a ride's
// and the kit neither held them nor had them on their way: by address, in their order, since the kit was made.
// WHAT IT DOES NOT: a picture of the register's rows, a picture of the ride's list (it comes with the telling),
// a picture asked for outside a ride, and the card's copy of a picture the kit holds (freed at the telling and
// laid again by the library in the frame it is drawn: the kit asks the network for nothing then).
// The register and the pictures of this file are made up; no number of the game, no screen's name.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { readRegister, type Hold } from '../../src/ui/kit-register';
import type { Kit, KitIo } from '../../src/ui/paint';

const [RUN, OVER, MENUS]: Hold[] = ['run', 'over', 'menus'];
const row = (file: string, hold?: string): Record<string, unknown> => ({ file: `kit/${file}.webp`, size: [8, 8], kind: 'piece', ...(hold !== undefined ? { hold } : {}) });
const RAW = {
  version: 1,
  fonts: {},
  over_screens: ['made_up_one'],
  parts: { in_run: row('in_run', RUN), in_over: row('in_over', OVER), in_menus: row('in_menus', MENUS) },
};
const { register: MADE_UP } = readRegister(RAW);
const single = (name: string): string => `made_up/singles/${name}.webp`;
const [ONE, TWO, THREE] = [single('one'), single('two'), single('three')];

describe('the single pictures fetched inside a ride are counted by the loader', () => {
  let pixi: typeof import('pixi.js');
  let paint: typeof import('../../src/ui/paint');

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
  });

  /** A loader of which every picture is a texture of its own, but those of `fail`; `fetched` takes each address asked of it. */
  const ioOf = (fetched: string[], fail: readonly string[] = []): KitIo => ({
    load: (address) => {
      fetched.push(address);
      return fail.includes(address) ? Promise.reject(new Error(address)) : Promise.resolve(new pixi.Texture({ source: new pixi.TextureSource({ width: 8, height: 8 }) }));
    },
    unload: () => Promise.resolve(),
  });
  const kitOf = async (fetched: string[] = [], fail: readonly string[] = []): Promise<Kit> => {
    const kit = paint.kitOf(MADE_UP, ioOf(fetched, fail));
    await kit.ready;
    return kit;
  };
  /** A screen's asking, as the painter makes it: the kit is asked only for a picture it does not give. */
  const drawn = async (kit: Kit, address: string): Promise<void> => {
    if (kit.texture(address) === undefined) kit.ask!(address);
    await kit.asked!();
  };

  it('a kit that loads its pictures counts, and has counted none before a ride', async () => {
    const kit = await kitOf();
    expect(kit.late?.()).toEqual([]);
  });

  it('a kit that loads nothing counts nothing', async () => {
    const kit = paint.kitOf(MADE_UP, null);
    await kit.hold!(RUN);
    kit.ask!(ONE);
    expect(kit.late?.()).toEqual([]);
  });

  it('a picture asked for in the menus, before any ride, is not counted', async () => {
    const kit = await kitOf();
    await drawn(kit, ONE);
    expect(kit.late?.()).toEqual([]);
  });

  it('a ride told with its list: a picture of the list drawn in the ride is not fetched then and is not counted', async () => {
    const fetched: string[] = [];
    const kit = await kitOf(fetched);
    await kit.hold!(RUN, [ONE, TWO]);
    const after = fetched.length;
    await drawn(kit, ONE);
    await drawn(kit, TWO);
    expect(fetched.slice(after)).toEqual([]);
    expect(kit.late?.()).toEqual([]);
  });

  it('a ride told with its list: a picture that is not of the list is counted by its address', async () => {
    const kit = await kitOf();
    await kit.hold!(RUN, [ONE]);
    await drawn(kit, TWO);
    expect(kit.late?.()).toEqual([TWO]);
  });

  it('never a hole: the picture counted is fetched and given all the same', async () => {
    const fetched: string[] = [];
    const kit = await kitOf(fetched);
    await kit.hold!(RUN, [ONE]);
    const after = fetched.length;
    await drawn(kit, TWO);
    expect(fetched.slice(after)).toEqual([TWO]);
    expect(kit.texture(TWO)).toBeDefined();
  });

  it('a picture counted is counted once, however many times its screen is drawn', async () => {
    const kit = await kitOf();
    await kit.hold!(RUN, [ONE]);
    await drawn(kit, TWO);
    await drawn(kit, TWO);
    kit.ask!(TWO);
    expect(kit.late?.()).toEqual([TWO]);
  });

  it('a late picture that failed is counted once, and not at every drawing after', async () => {
    const kit = await kitOf([], [THREE]);
    await kit.hold!(RUN, [ONE]);
    await drawn(kit, THREE);
    await drawn(kit, THREE);
    expect(kit.late?.()).toEqual([THREE]);
  });

  it('a ride told with no list counts every picture it shows first, in their order', async () => {
    const kit = await kitOf();
    await kit.hold!(RUN);
    await drawn(kit, TWO);
    await drawn(kit, ONE);
    expect(kit.late?.()).toEqual([TWO, ONE]);
  });

  it('a ride told with no list does not count a picture the menus before it had asked for', async () => {
    const kit = await kitOf();
    await drawn(kit, ONE);
    await kit.hold!(RUN);
    await drawn(kit, ONE);
    expect(kit.late?.()).toEqual([]);
  });

  it('the telling of a ride counts none of its own: neither the list\'s pictures nor a row\'s', async () => {
    const fetched: string[] = [];
    const kit = await kitOf(fetched);
    await kit.hold!(MENUS);
    const before = fetched.length;
    await kit.hold!(RUN, [ONE, TWO, THREE]);
    // The telling fetched the list's three: with none fetched the line below holds on nothing.
    for (const address of [ONE, TWO, THREE]) expect(fetched.slice(before)).toContain(address);
    expect(kit.late?.()).toEqual([]);
  });

  for (const word of [OVER, MENUS]) {
    it(`a picture asked for after the word "${word}" was told is not counted: the ride has ended`, async () => {
      const kit = await kitOf();
      await kit.hold!(RUN, [ONE]);
      await kit.hold!(word);
      await drawn(kit, TWO);
      expect(kit.late?.()).toEqual([]);
    });
  }

  it('the rows a word loads again are not counted', async () => {
    const fetched: string[] = [];
    const kit = await kitOf(fetched);
    await kit.hold!(RUN, []);
    const after = fetched.length;
    await kit.hold!(OVER);
    await kit.hold!(RUN, []);
    await kit.hold!(MENUS);
    // A word loaded a row again: with none loaded the line below holds on nothing.
    expect(fetched.slice(after).length).toBeGreaterThan(0);
    expect(kit.late?.()).toEqual([]);
  });

  it('what a ride counted stays counted after it, and the ride after it counts on', async () => {
    const kit = await kitOf();
    await kit.hold!(RUN, [ONE]);
    await drawn(kit, TWO);
    await kit.hold!(MENUS);
    expect(kit.late?.()).toEqual([TWO]);
    await kit.hold!(RUN, [ONE]);
    await drawn(kit, THREE);
    expect(kit.late?.()).toEqual([TWO, THREE]);
  });

  // Since `Kit.card` (the lead's ruling of Dec 4, 2026, 9:22 PM MT) a picture of a ride's list is not freed from
  // the card; what is freed there is a single picture of a ride told with no list, and that is what is held here.
  it('the card\'s copy freed at the telling is no fetch: a single picture of a ride told with no list is still the kit\'s, and drawing it counts nothing', async () => {
    const freed: string[] = [];
    const fetched: string[] = [];
    const io = ioOf(fetched);
    const kit = paint.kitOf(MADE_UP, { load: (address) => io.load(address).then((texture) => { texture.source.on('unload', () => { freed.push(address); }); return texture; }), unload: io.unload });
    await kit.ready;
    kit.ask!(ONE);
    await kit.asked!();
    await kit.hold!(RUN);
    expect(freed).toContain(ONE);
    const after = fetched.length;
    await drawn(kit, ONE);
    expect(fetched.slice(after)).toEqual([]);
    expect(kit.late?.()).toEqual([]);
  });
});
