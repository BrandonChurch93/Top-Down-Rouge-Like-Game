// OWED O3070: A SCREEN OF THE RIDE, LAID IN THE TELLING'S OWN TURN, THAT DRAWS A PICTURE THE TIME BEFORE THE
// TELLING HAD AND THE RIDE'S LIST DOES NOT NAME (the NOT HELD the third screens' helper wrote over `quiet` in
// src/ui/paint.ts with the cure of the fifth round, tests/ui/paint-ride-from-menu.test.ts: "a screen of the
// ride that draws a picture the time BEFORE the telling had asked for and the list does not name asks for it
// at its next drawing, not in this one (it is counted then)"; a row by the lead's word of Dec 11, 2026).
//
// WHAT A PLAYER WOULD MEET WHERE THIS FILE FAILS. A ride is begun from a menu; a screen of the ride is laid in
// the page's same turn and draws a picture the menu drew too, one the ride's list lacks. The telling lets the
// picture go and draws the screen again; the kit does not hear that drawing's asking, so the screen stands
// without its picture until it is drawn once more, and only then is the picture fetched back and counted.
//
// WHAT IS HELD, on a made-up register and made-up pictures:
//   OWED: such a picture stays: the screen is never drawn without it, nothing is let go or fetched back, and
//     it is counted a late ask at the telling, once (the list lacks it), and not again at the next drawing.
//   WHAT THE WAY TAKES WITH IT (the third screens' helper's term, Dec 12, 2026): an asking carries no word of
//     who asks, so a MENU's screen drawn again in the telling's own turn, after the telling, keeps its
//     pictures beside the ride's; held here only as counted: every such picture is a late ask, once.
//   THE CONTROLS, green before the cure: the menu's other picture goes as before; with no screen laid in the
//     telling's turn nothing stays; what was drawn BEFORE the telling in the same turn, after an earlier
//     telling, is not the telling's and keeps nothing; a screen drawn again in a LATER turn, while the telling
//     waits behind another, keeps nothing; a ride LEFT keeps nothing of the ride for a screen laid in that
//     telling's turn.
// NOT HELD: the page's own order (src/app/game.ts lays no screen while a telling is not answered: the case is
// the kit's, laid here at its worst); a browser; a screen of the ride laid in a later turn before the telling
// has answered.
// The register and the pictures of this file are made up; no number of the game, no screen's name.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { readRegister, type Hold } from '../../src/ui/kit-register';
import type { Kit, KitIo } from '../../src/ui/paint';

const [RUN, MENUS]: Hold[] = ['run', 'menus'];
const row = (file: string, hold?: string): Record<string, unknown> => ({ file: `kit/${file}.webp`, size: [8, 8], kind: 'piece', ...(hold !== undefined ? { hold } : {}) });
const RAW = {
  version: 1,
  fonts: {},
  over_screens: ['made_up_one'],
  parts: { in_run: row('in_run', RUN), in_menus: row('in_menus', MENUS) },
};
const { register: MADE_UP } = readRegister(RAW);
const single = (name: string): string => `made_up/singles/${name}.webp`;
// The ride's own list, the two a menu draws that no ride lists, a picture a ride's screen asks for late, and one that comes slowly.
const [LISTED, PLINTH, TILE, LATE, SLOW] = [single('listed'), single('plinth'), single('tile'), single('late'), single('slow')];
const MENU = [PLINTH, TILE];
/** How often a list names an address. */
const times = (list: readonly string[], address: string): number => list.filter((one) => one === address).length;

describe('a screen of the ride laid in the telling\'s own turn that draws a picture the menu had and the list does not name (row O3070)', () => {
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
  interface Stands { drawings: number; bare: number; draw(): void; leave(): void }
  /**
   * A screen that stands, as the painter is (src/ui/paint.ts `ScreenPainter`, `art`): it is drawn once now and
   * again whenever the kit says so, and at each drawing takes every picture of its own from the kit and asks
   * for each it lacks. `drawings` counts them; `bare` the drawings in which a picture of its own was missing.
   */
  const stands = (kit: Kit, pictures: readonly string[]): Stands => {
    const screen: Stands = { drawings: 0, bare: 0, draw: (): void => undefined, leave: (): void => undefined };
    screen.draw = (): void => {
      screen.drawings += 1;
      let lacks = false;
      for (const address of pictures) if (kit.texture(address) === undefined) { lacks = true; kit.ask!(address); }
      if (lacks) screen.bare += 1;
    };
    screen.draw();
    screen.leave = kit.watch!(screen.draw);
    return screen;
  };
  /** The menus told, the menu standing with its pictures come, and the ride's list asked at the press as the page asks it (src/app/game.ts `asksLand`). */
  const atTheMenu = async (slow: readonly string[] = []): Promise<Seat & { menu: Stands }> => {
    const made = await seat(slow);
    await made.kit.hold!(MENUS);
    const menu = stands(made.kit, MENU);
    await made.kit.asked!();
    for (const address of MENU) expect(made.kit.texture(address)).toBeDefined();
    made.kit.ask!(LISTED);
    await made.kit.asked!();
    return { ...made, menu };
  };
  /** The ride told from the menu, and a screen of the ride that draws its listed picture and the menu's PLINTH laid in the same turn. */
  const rideLaidAtTheTelling = async (): Promise<Seat & { menu: Stands; ride: Stands; before: number }> => {
    const made = await atTheMenu();
    const before = made.fetched.length;
    const told = made.kit.hold!(RUN, [LISTED]);
    const ride = stands(made.kit, [LISTED, PLINTH]);
    await told;
    await made.kit.asked!();
    return { ...made, ride, before };
  };

  it('OWED: the picture stays: the ride\'s screen is drawn again by the telling and is never drawn without it', async () => {
    const { kit, ride } = await rideLaidAtTheTelling();
    expect(ride.drawings).toBeGreaterThan(1);
    expect(ride.bare).toBe([].length);
    expect(kit.texture(PLINTH)).toBeDefined();
    expect(kit.texture(LISTED)).toBeDefined();
  });

  it('OWED: it is counted a late ask at the telling, once, and nothing else is', async () => {
    const { kit } = await rideLaidAtTheTelling();
    expect(kit.late?.()).toEqual([PLINTH]);
  });

  it('OWED: it is neither let go nor fetched back, at the telling or at the screen\'s next drawing, and is not counted again there', async () => {
    const { kit, fetched, unloaded, ride, before } = await rideLaidAtTheTelling();
    ride.draw();
    await kit.asked!();
    expect(times(unloaded, PLINTH)).toBe([].length);
    expect(times(fetched.slice(before), PLINTH)).toBe([].length);
    expect(kit.late?.()).toEqual([PLINTH]);
    expect(ride.bare).toBe([].length);
    expect(kit.texture(PLINTH)).toBeDefined();
  });

  it('WHAT THE WAY TAKES WITH IT: a menu\'s screen drawn again in the telling\'s own turn, after the telling, keeps its pictures, and every one of them is counted a late ask, once', async () => {
    const { kit, unloaded, menu } = await atTheMenu();
    const told = kit.hold!(RUN, [LISTED]);
    menu.draw();
    await told;
    await kit.asked!();
    for (const address of MENU) expect(kit.texture(address)).toBeDefined();
    expect(unloaded.filter((address) => MENU.includes(address))).toEqual([]);
    expect([...(kit.late?.() ?? [])].sort()).toEqual([...MENU].sort());
  });

  it('THE CONTROL: the menu\'s other picture, which the ride\'s screen does not draw, goes as before: let go once, not fetched back, not counted', async () => {
    const { kit, fetched, unloaded, menu, before } = await rideLaidAtTheTelling();
    expect(menu.drawings).toBeGreaterThan(1);
    expect(kit.texture(TILE)).toBeUndefined();
    expect(times(unloaded, TILE)).toBe([TILE].length);
    expect(times(fetched.slice(before), TILE)).toBe([].length);
    expect(kit.late?.()).not.toContain(TILE);
  });

  it('THE CONTROL: with no screen laid in the telling\'s turn nothing of the menu stays and nothing is counted', async () => {
    const { kit, unloaded } = await atTheMenu();
    await kit.hold!(RUN, [LISTED]);
    await kit.asked!();
    for (const address of MENU) expect(kit.texture(address)).toBeUndefined();
    expect(unloaded.filter((address) => MENU.includes(address)).sort()).toEqual([...MENU].sort());
    expect(kit.late?.()).toEqual([]);
  });

  it('THE CONTROL: what the menu drew BEFORE the telling, in the same turn and after an earlier telling, is not the telling\'s: it keeps nothing and nothing is counted', async () => {
    const { kit, unloaded, menu } = await atTheMenu();
    // The menus told again and the menu drawn again, then the ride told, all in one turn; no screen after it.
    const first = kit.hold!(MENUS);
    const drawn = menu.drawings;
    menu.draw();
    const told = kit.hold!(RUN, [LISTED]);
    expect(menu.drawings).toBeGreaterThan(drawn);
    await first;
    await told;
    await kit.asked!();
    for (const address of MENU) expect(kit.texture(address)).toBeUndefined();
    expect(unloaded.filter((address) => MENU.includes(address)).sort()).toEqual([...MENU].sort());
    expect(kit.late?.()).toEqual([]);
  });

  it('THE CONTROL: a menu drawn again in a LATER turn, while the ride\'s telling waits behind another, keeps nothing and nothing is counted', async () => {
    const { kit, menu, open } = await atTheMenu([SLOW]);
    // A picture on its way holds the menus' telling open; the ride is told behind it.
    kit.ask!(SLOW);
    const first = kit.hold!(MENUS);
    const told = kit.hold!(RUN, [LISTED]);
    // The page's next turn: the menu that still stands is drawn again, with every picture of its own.
    await new Promise<void>((next) => { setTimeout(next); });
    // (The menu's first drawing, before its pictures had come, was bare; none after it is.)
    const [drawn, bare] = [menu.drawings, menu.bare];
    menu.draw();
    expect(menu.drawings).toBeGreaterThan(drawn);
    expect(menu.bare).toBe(bare);
    open();
    await first;
    await told;
    await kit.asked!();
    for (const address of MENU) expect(kit.texture(address)).toBeUndefined();
    expect(kit.late?.()).toEqual([]);
  });

  it('THE CONTROL: a ride LEFT is as before: a screen laid in that telling\'s turn keeps nothing of the ride, and nothing more is counted', async () => {
    const { kit, fetched, menu } = await atTheMenu();
    await kit.hold!(RUN, [LISTED]);
    menu.leave();
    const ride = stands(kit, [LISTED, LATE]);
    await kit.asked!();
    expect(kit.late?.()).toEqual([LATE]);
    ride.leave();
    const before = fetched.length;
    const told = kit.hold!(MENUS);
    // The screen laid as the ride is left draws the ride's late picture while the kit still has it.
    const left = stands(kit, [LATE]);
    await told;
    await kit.asked!();
    expect(left.drawings).toBeGreaterThan(1);
    expect(kit.texture(LATE)).toBeUndefined();
    expect(times(fetched.slice(before), LATE)).toBe([].length);
    expect(kit.late?.()).toEqual([LATE]);
  });
});
