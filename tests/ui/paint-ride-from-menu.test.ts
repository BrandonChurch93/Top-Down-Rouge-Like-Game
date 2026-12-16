// A RIDE TOLD WHILE A MENU SCREEN STANDS (the lead's order of Dec 11, 2026, 2:36 AM MT, the red of the fifth
// round: "a ride is told while a menu screen stands whose pictures the ride does not hold; that screens redraw
// adds nothing to the late asks, fetches nothing back, and nothing of it is held at the rides first step";
// what must hold beside it: "a late ask made by a screen of the ride itself ... is still counted and still
// fetched", "a ride LEFT behaves as today").
// THE FAULT (src/ui/paint.ts `kitOf`, `hold`): the telling lets go what the ride neither holds nor lists and
// has every painter draw again; the menu that still stands asks the kit for the pictures it now lacks, the
// word held is the ride's already, so each is counted a late ask, fetched back and held through the ride.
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
// The ride's own list, a picture a screen of the ride asks for late, and the two a menu draws that no ride holds.
const [LISTED, LATE, PLINTH, TILE] = [single('listed'), single('late'), single('plinth'), single('tile')];
const MENU = [PLINTH, TILE];

describe('a ride told while a menu screen stands whose pictures the ride does not hold', () => {
  let pixi: typeof import('pixi.js');
  let paint: typeof import('../../src/ui/paint');

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
  });

  interface Seat { kit: Kit; fetched: string[]; unloaded: string[]; open(): void }
  /** A kit whose loader tells what it fetched and let go; a picture of `slow` comes only when `open` is called. */
  const seat = async (slow: readonly string[] = []): Promise<Seat> => {
    const fetched: string[] = [];
    const unloaded: string[] = [];
    let open = (): void => undefined;
    const gate = new Promise<void>((done) => { open = done; });
    const io: KitIo = {
      load: (address) => {
        fetched.push(address);
        const made = (): import('pixi.js').Texture => new pixi.Texture({ source: new pixi.TextureSource({ width: 8, height: 8 }) });
        return slow.includes(address) ? gate.then(made) : Promise.resolve(made());
      },
      unload: (address) => { unloaded.push(address); return Promise.resolve(); },
    };
    const kit = paint.kitOf(MADE_UP, io);
    await kit.ready;
    return { kit, fetched, unloaded, open };
  };
  /**
   * A screen that stands, as the painter is (src/ui/paint.ts `ScreenPainter`, `art`): it is drawn once now and
   * again whenever the kit says so, and at each drawing asks the kit for every picture of its own it lacks.
   * `drawings` counts them; `bare` the drawings in which a picture of its own was missing.
   */
  const stands = (kit: Kit, pictures: readonly string[]): { drawings: number; bare: number; leave(): void } => {
    const screen = { drawings: 0, bare: 0, leave: (): void => undefined };
    const draw = (): void => {
      screen.drawings += 1;
      let lacks = false;
      for (const address of pictures) if (kit.texture(address) === undefined) { lacks = true; kit.ask!(address); }
      if (lacks) screen.bare += 1;
    };
    draw();
    screen.leave = kit.watch!(draw);
    return screen;
  };
  /** The menus told, the menu standing with its pictures come, and the ride's list asked at the press as the page asks it (src/app/game.ts `asksLand`). */
  const atTheMenu = async (told: boolean, slow: readonly string[] = []): Promise<Seat & { menu: ReturnType<typeof stands> }> => {
    const made = await seat(slow);
    if (told) await made.kit.hold!(MENUS);
    const menu = stands(made.kit, MENU);
    await made.kit.asked!();
    for (const address of MENU) expect(made.kit.texture(address)).toBeDefined();
    if (slow.length === 0) { made.kit.ask!(LISTED); await made.kit.asked!(); }
    return { ...made, menu };
  };

  for (const told of [true, false]) {
    const where = told ? 'the menus told before' : 'no word told before (a first ride)';

    it(`${where}: the menu's drawing again at the telling adds nothing to the late asks`, async () => {
      const { kit, menu } = await atTheMenu(told);
      const bare = menu.bare;
      await kit.hold!(RUN, [LISTED]);
      await kit.asked!();
      expect(menu.drawings).toBeGreaterThan(1);
      // A drawing again at the telling lacked a picture of the menu: drawn with them still there it asks nothing, and the line below and that of the next case hold of no asking.
      expect(menu.bare).toBeGreaterThan(bare);
      expect(kit.late?.()).toEqual([]);
    });

    it(`${where}: nothing of the menu is fetched back`, async () => {
      const { kit, fetched } = await atTheMenu(told);
      const before = fetched.length;
      await kit.hold!(RUN, [LISTED]);
      await kit.asked!();
      expect(fetched.slice(before).filter((address) => MENU.includes(address))).toEqual([]);
    });

    it(`${where}: nothing of the menu is held when the telling has answered, and each was let go once`, async () => {
      const { kit, unloaded } = await atTheMenu(told);
      await kit.hold!(RUN, [LISTED]);
      await kit.asked!();
      for (const address of MENU) expect(kit.texture(address)).toBeUndefined();
      expect(unloaded.filter((address) => MENU.includes(address)).sort()).toEqual([...MENU].sort());
      expect(kit.texture(LISTED)).toBeDefined();
    });
  }

  it('a ride told from the time over a ride (a new ride from the screen of its end): that screen\'s drawing again adds nothing to the late asks, fetches nothing back, and nothing of it is held', async () => {
    const { kit, fetched, unloaded, menu } = await atTheMenu(true);
    await kit.hold!(RUN, [LISTED]);
    menu.leave();
    await kit.hold!(OVER);
    // The screen of the ride's end, with two pictures of its own that no ride lists (asked at the time over: not late).
    const end = stands(kit, MENU);
    await kit.asked!();
    for (const address of MENU) expect(kit.texture(address)).toBeDefined();
    const before = fetched.length;
    const gone = unloaded.length;
    const drawn = end.drawings;
    const bare = end.bare;
    await kit.hold!(RUN, [LISTED]);
    await kit.asked!();
    expect(end.drawings).toBeGreaterThan(drawn);
    // A drawing again at the telling lacked a picture of that screen: drawn with them still there it asks nothing, and the two lines below hold of no asking.
    expect(end.bare).toBeGreaterThan(bare);
    expect(kit.late?.()).toEqual([]);
    expect(fetched.slice(before).filter((address) => MENU.includes(address))).toEqual([]);
    for (const address of MENU) expect(kit.texture(address)).toBeUndefined();
    expect(unloaded.slice(gone).filter((address) => MENU.includes(address)).sort()).toEqual([...MENU].sort());
  });

  it('a screen of the ride that asks for a picture after the telling is still counted, and the picture is still fetched and given', async () => {
    const { kit, fetched, menu } = await atTheMenu(true);
    await kit.hold!(RUN, [LISTED]);
    menu.leave();
    const before = fetched.length;
    stands(kit, [LISTED, LATE]);
    await kit.asked!();
    expect(kit.late?.()).toEqual([LATE]);
    expect(fetched.slice(before)).toEqual([LATE]);
    expect(kit.texture(LATE)).toBeDefined();
  });

  it('a screen of the ride that already stands at the telling and lacks a picture no menu held: its drawing again asks, is counted and is served', async () => {
    const { kit, fetched } = await atTheMenu(true);
    // The ride's screen is laid in the page's own turn, before the kit has taken the telling up.
    const told = kit.hold!(RUN, [LISTED]);
    const ride = stands(kit, [LISTED, LATE]);
    await told;
    await kit.asked!();
    expect(ride.drawings).toBeGreaterThan(1);
    expect(kit.late?.()).toEqual([LATE]);
    expect(fetched).toContain(LATE);
    expect(kit.texture(LATE)).toBeDefined();
    for (const address of MENU) expect(kit.texture(address)).toBeUndefined();
  });

  it('the menus told again after the ride: the menu asks for its pictures anew, has them, and none is counted', async () => {
    const { kit, menu } = await atTheMenu(true);
    await kit.hold!(RUN, [LISTED]);
    await kit.hold!(MENUS);
    menu.leave();
    stands(kit, MENU);
    await kit.asked!();
    for (const address of MENU) expect(kit.texture(address)).toBeDefined();
    expect(kit.late?.()).toEqual([]);
  });

  it('a ride left is as before: the screen left is drawn again without its late picture, which is neither counted again nor fetched back', async () => {
    const { kit, fetched, menu } = await atTheMenu(true);
    await kit.hold!(RUN, [LISTED]);
    menu.leave();
    const ride = stands(kit, [LISTED, LATE]);
    await kit.asked!();
    const before = fetched.length;
    const drawn = ride.drawings;
    const bare = ride.bare;
    await kit.hold!(MENUS);
    await kit.asked!();
    expect(ride.drawings).toBeGreaterThan(drawn);
    // A drawing again at the leaving lacked a picture of the screen left: drawn with them still there it asks nothing, and the two lines below hold of no asking.
    expect(ride.bare).toBeGreaterThan(bare);
    expect(kit.late?.()).toEqual([LATE]);
    expect(fetched.slice(before).filter((address) => address === LATE || address === LISTED)).toEqual([]);
    expect(kit.texture(LATE)).toBeUndefined();
  });
});
