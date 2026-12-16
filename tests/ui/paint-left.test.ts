// A RIDE LEFT LETS ITS SINGLE PICTURES GO (the lead's order of Dec 4, 2026, 11:27 PM MT: "at menus a picture
// goes only if it is neither held nor in wanted; the ride's list sits in wanted and is narrowed only when the
// NEXT ride is told with a list, so after a run is left 122.4 MB of the ride's single pictures stay held ...
// THE CURE: at a word that is not a ride's the loader empties wanted first").
// WHAT `Kit.hold` DOES NOW: where the word turns to the menus' from a ride's time (a ride, or the time over
// one), every single picture the kit holds or has on its way is let go, those of the ride's list and those a
// screen asked for beside it; what a screen of the menus asks after that is loaded as before, of the bytes kept.
// PICK (src/app/world.ts `holds`, the app's own word: "`run` after `over` with the same list (a screen behind
// the pause is shut): the ride's pictures never went", so that telling is not waited for): the time OVER a ride
// lets none of them go. A screen behind a pause would otherwise cost the ride its list, loaded again inside it.
// The register and the pictures of this file are made up; no number of the game, no screen's name.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { addressesOf, readRegister, type Hold } from '../../src/ui/kit-register';
import type { Kit, KitBytes, KitIo } from '../../src/ui/paint';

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
const SINGLES = [ONE, TWO, THREE];

describe('a ride left lets its single pictures go', () => {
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
  const kitOf = async (log: string[] = [], slow: readonly string[] = []): Promise<{ kit: Kit; io: ReturnType<typeof ioOf> }> => {
    const io = ioOf(log, slow);
    const kit = paint.kitOf(MADE_UP, io);
    await kit.ready;
    return { kit, io };
  };
  /** The single pictures the kit gives now, of the three. */
  const given = (kit: Kit): string[] => SINGLES.filter((address) => kit.texture(address) !== undefined);

  it('the switch has a name of its own and is on', () => {
    expect(paint.RIDE_LEFT_FREES_SINGLES).toBe(true);
  });

  it('the menus told after a ride: every picture of the ride\'s list is let go', async () => {
    const log: string[] = [];
    const { kit } = await kitOf(log);
    await kit.hold!(RUN, [ONE, TWO]);
    expect(given(kit)).toEqual([ONE, TWO]);
    const from = log.length;
    await kit.hold!(MENUS);
    expect(since(log, from, 'unload')).toEqual([ONE, TWO]);
    expect(given(kit)).toEqual([]);
  });

  it('a picture a screen asked for inside the ride, beside its list, goes with them', async () => {
    const log: string[] = [];
    const { kit } = await kitOf(log);
    await kit.hold!(RUN, [ONE]);
    kit.ask!(THREE);
    await kit.asked!();
    const from = log.length;
    await kit.hold!(MENUS);
    expect(since(log, from, 'unload')).toEqual([ONE, THREE]);
    expect(given(kit)).toEqual([]);
  });

  it('a ride told with no list and left: the pictures asked for go too', async () => {
    const log: string[] = [];
    const { kit } = await kitOf(log);
    kit.ask!(ONE);
    await kit.asked!();
    await kit.hold!(RUN);
    kit.ask!(TWO);
    await kit.asked!();
    const from = log.length;
    await kit.hold!(MENUS);
    expect(since(log, from, 'unload')).toEqual([ONE, TWO]);
    expect(given(kit)).toEqual([]);
  });

  it('the menus told from the time over a ride (Defeat, Victory, then the menus): they go there', async () => {
    const log: string[] = [];
    const { kit } = await kitOf(log);
    await kit.hold!(RUN, [ONE, TWO]);
    await kit.hold!(OVER);
    const from = log.length;
    await kit.hold!(MENUS);
    expect(since(log, from, 'unload')).toEqual([ONE, TWO]);
    expect(given(kit)).toEqual([]);
  });

  it('RED CONTROL, the time over a ride lets none of them go: a screen behind a pause is shut and the ride has its list, with nothing loaded', async () => {
    const log: string[] = [];
    const { kit } = await kitOf(log);
    await kit.hold!(RUN, [ONE, TWO]);
    const [one, two] = [kit.texture(ONE), kit.texture(TWO)];
    let from = log.length;
    await kit.hold!(OVER);
    expect(since(log, from, 'unload').filter((address) => SINGLES.includes(address))).toEqual([]);
    expect([kit.texture(ONE), kit.texture(TWO)]).toEqual([one, two]);
    from = log.length;
    await kit.hold!(RUN, [ONE, TWO]);
    expect(since(log, from, 'load').filter((address) => SINGLES.includes(address))).toEqual([]);
    expect([kit.texture(ONE), kit.texture(TWO)]).toEqual([one, two]);
  });

  it('every row of the register is held in the menus after the ride, as before', async () => {
    const { kit } = await kitOf();
    await kit.hold!(RUN, [ONE]);
    // In the ride some row of the register is not given: with none let go, or no row at all, the walk below holds on nothing.
    expect(addressesOf(MADE_UP).filter((address) => kit.texture(address) === undefined).length).toBeGreaterThan(0);
    await kit.hold!(MENUS);
    for (const address of addressesOf(MADE_UP)) expect(kit.texture(address), address).toBeDefined();
  });

  it('the letting go comes after the menus\' own pictures have come: the screen that is left keeps its pictures until the menus can be drawn', async () => {
    const log: string[] = [];
    const { kit } = await kitOf(log);
    await kit.hold!(RUN, [ONE]);
    const from = log.length;
    await kit.hold!(MENUS);
    const lines = log.slice(from);
    const lastLoad = lines.map((line) => line.startsWith('load ')).lastIndexOf(true);
    expect(lastLoad).toBeGreaterThanOrEqual(0);
    expect(lines.indexOf(`unload ${ONE}`)).toBeGreaterThan(lastLoad);
  });

  it('a painter draws its screen again before they go, and what that drawing asks for does not bring them back', async () => {
    const log: string[] = [];
    const { kit } = await kitOf(log);
    await kit.hold!(RUN, [ONE, TWO]);
    const seen: string[][] = [];
    // The screen that is left, drawn again as the painter draws it: a picture the kit does not give is asked for.
    kit.watch!(() => {
      seen.push(given(kit));
      for (const address of [ONE, TWO]) if (kit.texture(address) === undefined) kit.ask!(address);
    });
    const from = log.length;
    await kit.hold!(MENUS);
    await kit.asked!();
    expect(seen).toEqual([[]]);
    expect(since(log, from, 'load').filter((address) => SINGLES.includes(address))).toEqual([]);
    expect(given(kit)).toEqual([]);
  });

  it('a picture of the ride still on its way when the ride is left is not held when it comes', async () => {
    const log: string[] = [];
    const { kit, io } = await kitOf(log, [THREE]);
    await kit.hold!(RUN, [ONE]);
    kit.ask!(THREE);
    const told = kit.hold!(MENUS);
    await told;
    io.go();
    await new Promise((done) => { setTimeout(done, 0); });
    expect(kit.texture(THREE)).toBeUndefined();
    expect(since(log, 0, 'unload')).toContain(THREE);
    expect(kit.faults()).toEqual([]);
  });

  it('what a screen of the menus asks for after the ride is loaded and held, and the next ride\'s list is waited for whole', async () => {
    const log: string[] = [];
    const { kit } = await kitOf(log);
    await kit.hold!(RUN, [ONE, TWO]);
    await kit.hold!(MENUS);
    let from = log.length;
    kit.ask!(TWO);
    await kit.asked!();
    expect(since(log, from, 'load')).toEqual([TWO]);
    expect(given(kit)).toEqual([TWO]);
    from = log.length;
    await kit.hold!(RUN, [ONE, TWO]);
    expect(since(log, from, 'load')).toEqual([ONE]);
    expect(given(kit)).toEqual([ONE, TWO]);
  });

  it('the menus told while the menus stand lets nothing go: what their screens asked for stays', async () => {
    const log: string[] = [];
    const { kit } = await kitOf(log);
    await kit.hold!(RUN, []);
    await kit.hold!(MENUS);
    kit.ask!(ONE);
    await kit.asked!();
    const one = kit.texture(ONE);
    // The asking brought the picture: with none the last line of the case holds none equal to none.
    expect(one).toBeDefined();
    const from = log.length;
    await kit.hold!(MENUS);
    expect(since(log, from, 'unload')).toEqual([]);
    expect(kit.texture(ONE)).toBe(one);
  });

  it('the menus told first, before any ride, lets nothing go: what the first screens asked for stays', async () => {
    const log: string[] = [];
    const { kit } = await kitOf(log);
    kit.ask!(ONE);
    await kit.asked!();
    const one = kit.texture(ONE);
    // The asking brought the picture: with none the last line of the case holds none equal to none.
    expect(one).toBeDefined();
    const from = log.length;
    await kit.hold!(MENUS);
    expect(since(log, from, 'unload')).toEqual([]);
    expect(kit.texture(ONE)).toBe(one);
  });

  it('they come back with no network: a picture let go at the ride\'s end is made again of the bytes kept', async () => {
    const log: string[] = [];
    const bytes: KitBytes = {
      fetch: (address) => { log.push(`fetch ${address}`); return Promise.resolve(new Blob([address])); },
      picture: async (packed) => { log.push(`picture ${await packed.text()}`); return new pixi.Texture({ source: new pixi.TextureSource({ width: 8, height: 8 }) }); },
    };
    const run = new Set(addressesOf(readRegister({ ...RAW, parts: { in_run: RAW.parts.in_run } }).register));
    const kit = paint.kitOf(MADE_UP, paint.keptIo((address) => !run.has(address), bytes));
    await kit.ready;
    await kit.hold!(RUN, [ONE]);
    await kit.hold!(MENUS);
    expect(kit.texture(ONE)).toBeUndefined();
    const from = log.length;
    kit.ask!(ONE);
    await kit.asked!();
    expect(since(log, from, 'fetch')).toEqual([]);
    expect(since(log, from, 'picture')).toEqual([ONE]);
    expect(kit.texture(ONE)).toBeDefined();
  });
});
