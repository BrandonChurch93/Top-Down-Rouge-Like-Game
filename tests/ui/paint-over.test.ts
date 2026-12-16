// The third time of the pictures' holding and the items' keeping (the lead's order of Dec 4, 2026, 12:57 PM MT,
// the packs' round: "THE LOADER lets go, at a land's load, the pictures whose word says a ride never draws them,
// and awaits them back before their screen shows"; "THE ITEMS' KEEPING: an item's single picture is kept only as
// its word allows"; the rule over both, "NO WAIT INSIDE A RIDE"). The word is the register's own, `hold` on a
// row: "run", "over" (a picture only screens over a land name when its ride neither goes nor stands still) or
// "menus" (the kit's builder and the packs' builder, Dec 4, 1:02 and 1:13 PM MT). The register and the pictures
// of this file are made up; no number of the game, no screen's name.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { addressOf, addressesOf, asksOver, heldIn, readRegister, COMMITTED, type Hold } from '../../src/ui/kit-register';
import type { KitBytes, KitIo } from '../../src/ui/paint';

const [RUN, OVER, MENUS]: Hold[] = ['run', 'over', 'menus'];
const row = (file: string, hold?: string, more: Record<string, unknown> = {}): Record<string, unknown> => ({ file: `kit/${file}.webp`, size: [8, 8], kind: 'piece', ...(hold !== undefined ? { hold } : {}), ...more });
/** Screens that ask the time over a ride, by made-up names. */
const ASK_OVER = ['made_up_two', 'made_up_one'];
const RAW = {
  version: 1,
  fonts: {},
  over_screens: ASK_OVER,
  parts: {
    in_run: row('in_run', RUN),
    no_word: row('no_word'),
    other_word: row('other_word', 'made_up'),
    in_over: row('in_over', OVER),
    in_over_too: row('in_over_too', OVER, { well: [1, 1, 1, 1], well_mask: 'kit/in_over_too.well.webp' }),
    in_menus: row('in_menus', MENUS),
    // Copies: a picture a row of an earlier time reads too is held from that time.
    over_reads_run: row('in_run', OVER),
    menus_reads_over: row('in_over', MENUS),
    menus_reads_run: row('no_word', MENUS),
  },
};
const { register: MADE_UP, faults: MADE_UP_FAULTS } = readRegister(RAW);
const at = (name: string): string => addressOf(`kit/${name}.webp`);
const ONLY_OVER = [at('in_over'), at('in_over_too'), at('in_over_too.well')].sort();
const ONLY_MENUS = [at('in_menus')];
/** Single pictures that are no part of the register (an item's own file), by a made-up name. */
const single = (name: string): string => `made_up/singles/${name}.webp`;
const [ONE, TWO, THREE] = [single('one'), single('two'), single('three')];

describe('which pictures are held at each of the three times (heldIn)', () => {
  it('reads the rows whole', () => {
    expect(MADE_UP_FAULTS).toEqual([]);
    expect(Object.keys(MADE_UP.parts)).toEqual(Object.keys(RAW.parts));
  });

  it('menus: every picture; over: every picture but those only rows of hold menus read; run: but those only rows of hold menus or over read', () => {
    const all = addressesOf(MADE_UP);
    expect(heldIn(MADE_UP, MENUS)).toEqual(all);
    expect(all.filter((address) => !heldIn(MADE_UP, OVER).includes(address))).toEqual(ONLY_MENUS);
    expect(all.filter((address) => !heldIn(MADE_UP, RUN).includes(address))).toEqual([...ONLY_OVER, ...ONLY_MENUS].sort());
    // A row with no word and one with another word are a ride's; a picture a ride's row reads too stays in a ride.
    for (const name of ['in_run', 'no_word', 'other_word']) expect(heldIn(MADE_UP, RUN)).toContain(at(name));
    // What a ride holds, the time over it holds; what that holds, the menus hold.
    for (const address of heldIn(MADE_UP, RUN)) expect(heldIn(MADE_UP, OVER)).toContain(address);
  });

  it('the screens that ask the time over a ride are the register\'s own list (`over_screens`, the kit\'s builder\'s): read, none typed', () => {
    expect(MADE_UP.over_screens).toEqual(ASK_OVER);
    for (const id of ASK_OVER) expect(asksOver(MADE_UP, id), id).toBe(true);
    expect(asksOver(MADE_UP, 'made_up_three')).toBe(false);
  });

  it('a register with no such list, or with one that is no list of names, has no screen that asks it', () => {
    for (const raw of [{ ...RAW, over_screens: undefined }, { ...RAW, over_screens: 'made_up_one' }, { ...RAW, over_screens: [1] }]) {
      const { register } = readRegister(raw);
      expect(register.over_screens).toBeUndefined();
      for (const id of ASK_OVER) expect(asksOver(register, id), id).toBe(false);
    }
  });

  it('the committed register: a row of hold over is there only with screens that ask for it', () => {
    const rows = Object.values(COMMITTED.parts).filter((part) => part.hold === OVER).length;
    console.log(`hold over: the committed register has ${rows} rows of hold over and ${(COMMITTED.over_screens ?? []).length} screens that ask the time over a ride: ${(COMMITTED.over_screens ?? []).join(' ')}`);
    if (rows > 0) expect((COMMITTED.over_screens ?? []).length).toBeGreaterThan(0);
  });

  it('RED CONTROL: with no row of hold over the time over a ride holds what a ride holds', () => {
    const { register } = readRegister({ ...RAW, parts: Object.fromEntries(Object.entries(RAW.parts).filter(([, part]) => part.hold !== OVER)) });
    // A ride holds some row of this register: with none held the line below holds none equal to none.
    expect(heldIn(register, RUN).length).toBeGreaterThan(0);
    expect(heldIn(register, OVER)).toEqual(heldIn(register, RUN));
  });
});

describe('the kit at the three times, and the single pictures asked for', () => {
  let pixi: typeof import('pixi.js');
  let paint: typeof import('../../src/ui/paint');

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
  });

  /** A loader that keeps count: every picture loads, each a texture of its own; what happens is written to `log`. A picture named in `slow` loads when `go` is called. */
  const ioOf = (log: string[], slow: readonly string[] = []): KitIo & { go(): void } => {
    const waiting: (() => void)[] = [];
    return {
      load: (address) => {
        log.push(`load ${address}`);
        const made = (): InstanceType<typeof pixi.Texture> => new pixi.Texture({ source: new pixi.TextureSource({ width: 8, height: 8 }) });
        return slow.includes(address) ? new Promise((done) => { waiting.push(() => done(made())); }) : Promise.resolve(made());
      },
      unload: (address) => { log.push(`unload ${address}`); return Promise.resolve(); },
      go: () => { for (const done of waiting.splice(0)) done(); },
    };
  };
  const since = (log: string[], from: number, what: string): string[] => log.slice(from).filter((line) => line.startsWith(`${what} `)).map((line) => line.slice(what.length + 1)).sort();

  it('a ride told with its list (here of none) lets go the pictures of over and of menus; over loads the first again and no other; the ride told again lets them go again; menus loads all', async () => {
    const log: string[] = [];
    const kit = paint.kitOf(MADE_UP, ioOf(log));
    await kit.ready;
    const stays = new Map(heldIn(MADE_UP, RUN).map((address) => [address, kit.texture(address)]));
    // Each picture a ride holds is there at the start: with none the last line of the case holds none equal to none.
    for (const [address, texture] of stays) expect(texture, address).toBeDefined();

    let from = log.length;
    await kit.hold!(RUN, []);
    expect(since(log, from, 'unload')).toEqual([...ONLY_OVER, ...ONLY_MENUS].sort());
    expect(since(log, from, 'load')).toEqual([]);

    // The ride is over, or a screen behind its pause is opened: the pictures of over have come when the call settles.
    from = log.length;
    await kit.hold!(OVER);
    expect(since(log, from, 'load')).toEqual(ONLY_OVER);
    expect(since(log, from, 'unload')).toEqual([]);
    for (const address of ONLY_OVER) expect(kit.texture(address), address).toBeDefined();
    for (const address of ONLY_MENUS) expect(kit.texture(address), address).toBeUndefined();

    // The ride goes on.
    from = log.length;
    await kit.hold!(RUN, []);
    expect(since(log, from, 'unload')).toEqual(ONLY_OVER);
    expect(since(log, from, 'load')).toEqual([]);

    // From a ride to the menus, and from the time over a ride to the menus.
    from = log.length;
    await kit.hold!(MENUS);
    expect(since(log, from, 'load')).toEqual([...ONLY_OVER, ...ONLY_MENUS].sort());
    await kit.hold!(OVER);
    from = log.length;
    await kit.hold!(MENUS);
    expect(since(log, from, 'load')).toEqual(ONLY_MENUS);
    expect(since(log, from, 'unload')).toEqual([]);
    for (const [address, texture] of stays) expect(kit.texture(address), address).toBe(texture);
  });

  it('the turns of the holding are counted: a word told again is no turn', async () => {
    const kit = paint.kitOf(MADE_UP, ioOf([]));
    await kit.ready;
    const before = kit.turn!();
    await kit.hold!(RUN, []);
    expect(kit.turn!()).toBe(before + 1);
    await kit.hold!(RUN, []);
    expect(kit.turn!()).toBe(before + 1);
    await kit.hold!(OVER);
    await kit.hold!(RUN, []);
    await kit.hold!(MENUS);
    expect(kit.turn!()).toBe(before + 1 + 1 + 1 + 1);
  });

  it('the bytes of the pictures of over are kept as the menus\' are: they come back with no network', async () => {
    const log: string[] = [];
    const bytes: KitBytes = {
      fetch: (address) => { log.push(`fetch ${address}`); return Promise.resolve(new Blob([address])); },
      picture: async (packed) => { log.push(`picture ${await packed.text()}`); return new pixi.Texture({ source: new pixi.TextureSource({ width: 8, height: 8 }) }); },
    };
    const io = paint.keptIo((address) => !heldIn(MADE_UP, RUN).includes(address), bytes);
    const kit = paint.kitOf(MADE_UP, io);
    await kit.ready;
    expect([...io.kept().keys()].sort()).toEqual([...ONLY_OVER, ...ONLY_MENUS].sort());
    await kit.hold!(RUN, []);
    const from = log.length;
    await kit.hold!(OVER);
    expect(since(log, from, 'fetch')).toEqual([]);
    expect(since(log, from, 'picture')).toEqual(ONLY_OVER);
  });

  it('a ride told with NO list is the app that does not speak the word yet: it lets go the pictures of menus alone, those of over stay and no screen over the ride is left bare', async () => {
    const log: string[] = [];
    const kit = paint.kitOf(MADE_UP, ioOf(log));
    await kit.ready;
    const over = new Map(ONLY_OVER.map((address) => [address, kit.texture(address)]));
    let from = log.length;
    await kit.hold!(RUN);
    expect(since(log, from, 'unload')).toEqual(ONLY_MENUS);
    for (const [address, texture] of over) { expect(texture, address).toBeDefined(); expect(kit.texture(address), address).toBe(texture); }
    // The same ride told with a list after all: now they go.
    from = log.length;
    await kit.hold!(RUN, []);
    expect(since(log, from, 'unload')).toEqual(ONLY_OVER);
    // And a ride told with no list after the menus stood: the menus' alone again.
    await kit.hold!(MENUS);
    from = log.length;
    await kit.hold!(RUN);
    expect(since(log, from, 'unload')).toEqual(ONLY_MENUS);
  });

  describe('a single picture is kept as the ride\'s list allows', () => {
    it('a ride told with a list: the pictures of the list have come when the call settles, and those asked before that are not of it are let go', async () => {
      const log: string[] = [];
      const kit = paint.kitOf(MADE_UP, ioOf(log));
      await kit.ready;
      kit.ask!(ONE);
      kit.ask!(TWO);
      await kit.asked!();
      const two = kit.texture(TWO);
      // The asking brought the picture of TWO: with none the line that holds it the same after the telling holds none equal to none.
      expect(two).toBeDefined();
      expect(kit.texture(ONE)).toBeDefined();

      const from = log.length;
      const stamp = kit.stamp();
      await kit.hold!(RUN, [TWO, THREE]);
      expect(since(log, from, 'unload')).toContain(ONE);
      expect(since(log, from, 'unload')).not.toContain(TWO);
      expect(since(log, from, 'load')).toEqual([THREE]);
      expect(kit.texture(ONE)).toBeUndefined();
      expect(kit.texture(TWO)).toBe(two);
      expect(kit.texture(THREE)).toBeDefined();
      expect(kit.stamp()).toBeGreaterThan(stamp);

      // NO WAIT INSIDE A RIDE: a picture of the list asked for in the ride is there; nothing is loaded.
      const inRide = log.length;
      kit.ask!(TWO);
      kit.ask!(THREE);
      expect(log.length).toBe(inRide);
    });

    it('a picture asked for in a ride that is not of its list is loaded all the same (a screen is not left bare), and kept until the ride is left', async () => {
      const log: string[] = [];
      const kit = paint.kitOf(MADE_UP, ioOf(log));
      await kit.ready;
      await kit.hold!(RUN, [TWO]);
      let from = log.length;
      kit.ask!(ONE);
      await kit.asked!();
      expect(since(log, from, 'load')).toEqual([ONE]);
      expect(kit.texture(ONE)).toBeDefined();

      // Over the ride what was asked for stays; the ride left, it goes with the ride's list (tests/ui/paint-left.test.ts), and what a screen of the menus asks is loaded.
      from = log.length;
      await kit.hold!(OVER);
      expect(since(log, from, 'unload').filter((address) => [ONE, TWO, THREE].includes(address))).toEqual([]);
      for (const address of [ONE, TWO]) expect(kit.texture(address), address).toBeDefined();
      await kit.hold!(MENUS);
      kit.ask!(THREE);
      await kit.asked!();
      expect(since(log, from, 'unload').filter((address) => [ONE, TWO, THREE].includes(address))).toEqual([ONE, TWO].sort());
      expect(kit.texture(THREE)).toBeDefined();

      from = log.length;
      await kit.hold!(RUN, [TWO]);
      expect(since(log, from, 'unload').filter((address) => [ONE, TWO, THREE].includes(address))).toEqual([THREE]);
      expect(since(log, from, 'load')).toEqual([TWO]);
      expect(kit.texture(TWO)).toBeDefined();
    });

    it('a ride told again with another list (a ride begun from a ride): the pictures follow the new list', async () => {
      const log: string[] = [];
      const kit = paint.kitOf(MADE_UP, ioOf(log));
      await kit.ready;
      await kit.hold!(RUN, [ONE, TWO]);
      const from = log.length;
      await kit.hold!(RUN, [TWO, THREE]);
      expect(since(log, from, 'unload')).toEqual([ONE]);
      expect(since(log, from, 'load')).toEqual([THREE]);
    });

    it('RED CONTROL: a ride told with no list keeps every picture asked for, as before (the pick of Kit.ask until the app gives a list)', async () => {
      const log: string[] = [];
      const kit = paint.kitOf(MADE_UP, ioOf(log));
      await kit.ready;
      kit.ask!(ONE);
      await kit.asked!();
      const one = kit.texture(ONE);
      // The asking brought the picture: with none the last line of the case holds none equal to none.
      expect(one).toBeDefined();
      const from = log.length;
      await kit.hold!(RUN);
      expect(since(log, from, 'unload')).not.toContain(ONE);
      expect(kit.texture(ONE)).toBe(one);
    });

    it('a picture let go while it was still on its way is not held when it comes', async () => {
      const log: string[] = [];
      const io = ioOf(log, [ONE]);
      const kit = paint.kitOf(MADE_UP, io);
      await kit.ready;
      kit.ask!(ONE);
      const told = kit.hold!(RUN, [TWO]);
      io.go();
      await told;
      await kit.asked!();
      expect(kit.texture(ONE)).toBeUndefined();
      expect(since(log, 0, 'unload')).toContain(ONE);
      expect(kit.faults()).toEqual([]);
    });
  });
});
