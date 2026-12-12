// THE ROWS ASKED FOR AND NOT HELD (the keeper's row O2001; the lead's order of Dec 11, 2026, 7:54 AM MT, his
// pm268: "one count more beside late for a part of a row not held in a ride, a failing test first, by the
// owner of src/ui/paint.ts"; floor reader 8's read: `Kit.late` counts the single pictures and, by its own
// words, not "a picture of the register's rows", and a painter lays a part whose picture the kit does not give
// as its stand-in or as nothing).
// WHAT `Kit.unheld` COUNTS: the pictures of the register's rows a painter asked the kit for (`Kit.texture`)
// while a ride's holding stood, the word `run` or the word `over`, that this holding does not name (`heldIn`:
// the telling let them go): by address, in their order, since the kit was made, each once a telling.
// WHAT IT DOES NOT: a row the holding names (one that failed is in `faults`, one on its way comes); a single
// picture (that is `Kit.late`'s); an asking in the menus or before any telling; an asking while a telling is
// being carried out (the screen of the time before is drawn again without its rows then, by `Kit.hold`'s own
// word: "a part asked meanwhile is" its stand-in). What the kit gives is not changed by the counting.
// NOR A ROW THE KIT KEEPS FOR THE RIDE'S SCREEN LAID AT THE TELLING (row O3070): a row the kit had, asked for
// in the telling's own turn, stays and is a late ask (`Kit.late`), so it is held and none of this count.
// NOR A LAYING THAT IS NOT SHOWN (`Kit.aside`; MEASURED in a played ride, the computer's window, on this line
// before this clause: the count held the Title's two paintings at a ride's first picture, asked by nothing a
// player sees): a painter that lays a screen to learn what it asks for (`asksOf`) and one that lays a screen
// off the picture tell the kit so, and what is asked meanwhile is not counted; a painter that shows is.
// The register and the pictures of this file are made up; no number of the game, no screen's name.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Composed, Item } from '../../src/ui/compose';
import { addressOf, readRegister, type Hold, type Piece } from '../../src/ui/kit-register';
import type { Kit, KitIo } from '../../src/ui/paint';
import type { Rect } from '../../src/ui/window-rule';

const [RUN, OVER, MENUS]: Hold[] = ['run', 'over', 'menus'];
const fileOf = (name: string): string => `kit/${name}.webp`;
const row = (name: string, hold?: string): Record<string, unknown> => ({ file: fileOf(name), size: [8, 8], kind: 'piece', ...(hold !== undefined ? { hold } : {}) });
const RAW = {
  version: 1,
  fonts: {},
  over_screens: ['made_up_one'],
  parts: { in_run: row('in_run', RUN), in_over: row('in_over', OVER), in_menus: row('in_menus', MENUS), in_menus_too: row('in_menus_too', MENUS) },
};
const { register: MADE_UP } = readRegister(RAW);
const [IN_RUN, IN_OVER, IN_MENUS, IN_MENUS_TOO] = ['in_run', 'in_over', 'in_menus', 'in_menus_too'].map((name) => addressOf(fileOf(name))) as [string, string, string, string];
const SINGLE = 'made_up/singles/one.webp';
const BOX: Rect = { x: 0, y: 0, width: 80, height: 40 };
const item = (piece: Piece): Item => ({ kind: 'rect', rect: BOX, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: 1, piece });
/** A screen of one plate, the row `part`. */
const screenOf = (part: string): Composed => ({ items: [item({ part, pt: 1 })], controls: [], scrolls: [] });

describe('the rows a painter asks for in a ride that the ride\'s holding does not name are counted by the loader', () => {
  let pixi: typeof import('pixi.js');
  let paint: typeof import('../../src/ui/paint');

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
  });

  /** A loader of which every picture is a texture of its own, but those of `fail`. */
  const ioOf = (fail: readonly string[] = []): KitIo => ({
    load: (address) => (fail.includes(address) ? Promise.reject(new Error(address)) : Promise.resolve(new pixi.Texture({ source: new pixi.TextureSource({ width: 8, height: 8 }) }))),
    unload: () => Promise.resolve(),
  });
  const kitOf = async (fail: readonly string[] = []): Promise<Kit> => {
    const kit = paint.kitOf(MADE_UP, ioOf(fail));
    await kit.ready;
    return kit;
  };

  it('a kit that loads its pictures counts, and has counted none before a ride: in the menus every row is given', async () => {
    const kit = await kitOf();
    await kit.hold!(MENUS);
    for (const address of [IN_RUN, IN_OVER, IN_MENUS, IN_MENUS_TOO]) expect(kit.texture(address), address).toBeDefined();
    expect(kit.unheld?.()).toEqual([]);
  });

  it('a kit that loads nothing counts nothing', async () => {
    const kit = paint.kitOf(MADE_UP, null);
    await kit.hold!(RUN, []);
    expect(kit.texture(IN_MENUS)).toBeUndefined();
    expect(kit.unheld?.()).toEqual([]);
  });

  it('a ride told with its list: a row of the menus and a row of the time over a ride that a painter asks for are not given and are counted by their addresses, in their order', async () => {
    const kit = await kitOf();
    await kit.hold!(RUN, []);
    expect(kit.texture(IN_MENUS)).toBeUndefined();
    expect(kit.texture(IN_OVER)).toBeUndefined();
    expect(kit.unheld?.()).toEqual([IN_MENUS, IN_OVER]);
  });

  it('a row of the ride is given and is not counted', async () => {
    const kit = await kitOf();
    await kit.hold!(RUN, []);
    expect(kit.texture(IN_RUN)).toBeDefined();
    expect(kit.unheld?.()).toEqual([]);
  });

  it('a row counted is counted once a telling, however many times its screen is drawn', async () => {
    const kit = await kitOf();
    await kit.hold!(RUN, []);
    for (const address of [IN_MENUS, IN_MENUS, IN_MENUS_TOO, IN_MENUS]) kit.texture(address);
    expect(kit.unheld?.()).toEqual([IN_MENUS, IN_MENUS_TOO]);
  });

  it('a ride told with no list keeps the rows of the time over it: one of them is given and not counted, a row of the menus is counted', async () => {
    const kit = await kitOf();
    await kit.hold!(RUN);
    expect(kit.texture(IN_OVER)).toBeDefined();
    expect(kit.texture(IN_MENUS)).toBeUndefined();
    expect(kit.unheld?.()).toEqual([IN_MENUS]);
  });

  it('the time over a ride: its own rows are given and not counted, a row of the menus is counted', async () => {
    const kit = await kitOf();
    await kit.hold!(RUN, []);
    await kit.hold!(OVER);
    expect(kit.texture(IN_OVER)).toBeDefined();
    expect(kit.texture(IN_MENUS)).toBeUndefined();
    expect(kit.unheld?.()).toEqual([IN_MENUS]);
  });

  it('back at the menus every row is given again and none is counted; what the ride counted stays counted, and the ride after it counts on', async () => {
    const kit = await kitOf();
    await kit.hold!(RUN, []);
    kit.texture(IN_MENUS);
    await kit.hold!(MENUS);
    expect(kit.texture(IN_MENUS)).toBeDefined();
    expect(kit.texture(IN_OVER)).toBeDefined();
    expect(kit.unheld?.()).toEqual([IN_MENUS]);
    await kit.hold!(RUN, []);
    kit.texture(IN_MENUS);
    kit.texture(IN_OVER);
    expect(kit.unheld?.()).toEqual([IN_MENUS, IN_MENUS, IN_OVER]);
  });

  it('an asking while a telling is being carried out is not counted: the screen of the time before, drawn again without its rows at the telling, and whatever is drawn in a later turn before the telling has settled', async () => {
    const kit = await kitOf();
    await kit.hold!(MENUS);
    const seen: boolean[] = [];
    // The screen that stands: a painter of the menus that is told to draw again when the kit lets its rows go.
    kit.watch!(() => { seen.push(kit.texture(IN_MENUS) === undefined); });
    const told = kit.hold!(RUN, []);
    // A later turn than the telling's own, which ends at a microtask queued inside `hold` (row O3070, below).
    await Promise.resolve();
    kit.texture(IN_MENUS);
    await told;
    expect(seen).toContain(true);
    expect(seen).not.toContain(false);
    expect(kit.unheld?.()).toEqual([]);
    expect(kit.late?.()).toEqual([]);
    // The telling has settled: a screen of the ride that asks for the row is not given it and is counted.
    expect(kit.texture(IN_MENUS)).toBeUndefined();
    expect(kit.unheld?.()).toEqual([IN_MENUS]);
  });

  // THE RIDE'S SCREEN LAID AT THE TELLING (row O3070, V1's cure in `hold` and `letGo`; his word of Dec 12, 2026,
  // 9:02 AM MT: the sense of his rule, with its bounds: the telling turns the word to the ride's, the kit had the
  // picture at the asking, the asking stands in the telling's own turn, and the telling would let the picture
  // go). Such a row is held, so it is none of this count: it stands in `Kit.late`, once.
  it('an asking in the telling\'s own turn is the ride\'s screen laid at the telling: its row stays, stands once in the late asks and is never counted; a row beside it that nothing asked for goes and is counted when asked', async () => {
    const kit = await kitOf();
    await kit.hold!(MENUS);
    const seen: boolean[] = [];
    kit.watch!(() => { seen.push(kit.texture(IN_MENUS) === undefined); });
    const told = kit.hold!(RUN, []);
    kit.texture(IN_MENUS);
    await told;
    expect(seen).not.toContain(true);
    expect(kit.texture(IN_MENUS)).toBeDefined();
    expect(kit.late?.()).toEqual([IN_MENUS]);
    expect(kit.unheld?.()).toEqual([]);
    expect(kit.texture(IN_MENUS_TOO)).toBeUndefined();
    kit.texture(IN_MENUS);
    expect(kit.unheld?.()).toEqual([IN_MENUS_TOO]);
    expect(kit.late?.()).toEqual([IN_MENUS]);
  });

  it('a single picture a screen asks for in a ride is not counted here: it is the late asks\'', async () => {
    const kit = await kitOf();
    await kit.hold!(RUN, []);
    if (kit.texture(SINGLE) === undefined) kit.ask!(SINGLE);
    await kit.asked!();
    expect(kit.unheld?.()).toEqual([]);
    expect(kit.late?.()).toEqual([SINGLE]);
  });

  it('what is asked while the kit is told of a laying aside is not counted, however deep the layings lie in each other; from the last one\'s end it is counted again', async () => {
    const kit = await kitOf();
    await kit.hold!(RUN, []);
    kit.aside!(true);
    expect(kit.texture(IN_MENUS)).toBeUndefined();
    kit.aside!(true);
    kit.texture(IN_OVER);
    kit.aside!(false);
    kit.texture(IN_MENUS_TOO);
    expect(kit.unheld?.()).toEqual([]);
    kit.aside!(false);
    kit.texture(IN_OVER);
    expect(kit.unheld?.()).toEqual([IN_OVER]);
  });

  it('a painter that shows a screen of a row the ride does not hold is counted; the same screen laid to learn what it asks for (`asksOf`) is not, and names the row as before', async () => {
    const asking = await kitOf();
    await asking.hold!(RUN, []);
    expect(paint.asksOf(asking, screenOf('in_menus'))).toEqual([IN_MENUS]);
    expect(asking.unheld?.()).toEqual([]);
    // The learning over, the kit counts again.
    asking.texture(IN_OVER);
    expect(asking.unheld?.()).toEqual([IN_OVER]);
    const shown = await kitOf();
    await shown.hold!(RUN, []);
    const painter = new paint.ScreenPainter(shown);
    try { painter.show(screenOf('in_menus'), null, null); } finally { painter.destroy(); }
    expect(shown.unheld?.()).toEqual([IN_MENUS]);
  });

  it('a screen made ahead of its showing, and what stood before it laid again, are not counted: neither is in a picture; the same painter showing a screen after is counted', async () => {
    const kit = await kitOf();
    await kit.hold!(MENUS);
    const painter = new paint.ScreenPainter(kit);
    try {
      // A screen of the time before the ride stands in the painter when the ride is told.
      painter.show(screenOf('in_menus'), null, null);
      await kit.hold!(RUN, []);
      painter.ahead(screenOf('in_over'));
      expect(kit.unheld?.()).toEqual([]);
      painter.show(screenOf('in_menus_too'), null, null);
      expect(kit.unheld?.()).toEqual([IN_MENUS_TOO]);
    } finally { painter.destroy(); }
  });

  it('a row of the ride that failed is not given and not counted: the holding names it, and it stands in the faults', async () => {
    const kit = await kitOf([IN_RUN]);
    await kit.hold!(RUN, []);
    expect(kit.texture(IN_RUN)).toBeUndefined();
    expect(kit.faults()).toContain(IN_RUN);
    expect(kit.unheld?.()).toEqual([]);
  });
});
