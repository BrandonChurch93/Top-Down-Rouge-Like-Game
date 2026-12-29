// THE ITEM PICTURES GO TO THE CARD AT THE HAND THAT SHOWS THEM (the lead's order of Dec 7, 2026, 4:28 AM MT:
// "item pictures are sent to the card at the hand that shows them, not at the hold"; its clauses: "(1) behind
// ONE named switch, OFF by default until measured; with it OFF the build draws and sends byte for byte as
// today", "(2) RED FIRST: a test that fails today on the count of item pictures sent at the hold", "(3) the
// sends are spread, at most one picture a frame", "(4) a picture is let go when the hand closes, unless the
// knight holds the thing it shows"; src/ui/paint.ts, `ITEMS_AT_THE_HAND`, `Kit.shows`, `Kit.beat`).
// What this file counts: the pictures the kit hands to the call the page gave it and when, the word of the
// library's own letting go on each picture's source, and the card's copy freed (the source's event `unload`),
// as tests/ui/paint-sent.test.ts and tests/ui/paint-card.test.ts do. The register and the pictures are made
// up; no number of the game, no screen's name. The limit of every test is the least of a test that reads a
// carried file (tests/ui/fit/limit-files.ts); none stands on vitest's own.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Texture } from 'pixi.js';
import { heldIn, readRegister, type Hold } from '../../src/ui/kit-register';
import type { Item } from '../../src/ui/compose';
import { readRegister as registerOf } from '../../src/ui/kit-register';
import type { Kit, KitIo } from '../../src/ui/paint';

const [RUN, OVER, MENUS]: Hold[] = ['run', 'over', 'menus'];
const row = (file: string, hold?: string): Record<string, unknown> => ({ file: `kit/${file}.webp`, size: [8, 8], kind: 'piece', ...(hold !== undefined ? { hold } : {}) });
const RAW = {
  version: 1,
  fonts: {},
  over_screens: ['made_up_one'],
  parts: {
    in_run: row('in_run', RUN),
    in_run_too: row('in_run_too', RUN),
    in_over: row('in_over', OVER),
    in_menus: row('in_menus', MENUS),
  },
};
const { register: MADE_UP } = readRegister(RAW);
const RIDES = [...heldIn(MADE_UP, RUN)].sort();
const single = (name: string): string => `made_up/singles/${name}.webp`;
const [ONE, TWO, THREE, FOUR] = [single('one'), single('two'), single('three'), single('four')];
const LIST = [ONE, TWO, THREE, FOUR];
const sorted = (list: readonly string[]): string[] => [...list].sort();

describe('the item pictures go to the card at the hand that shows them (ITEMS_AT_THE_HAND)', () => {
  let pixi: typeof import('pixi.js');
  let paint: typeof import('../../src/ui/paint');

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
  });

  /** A kit of made-up pictures with the switch as said (none said: the kit's own word), the page's call given; `sent` and `freed` in their order. */
  const made = async (atHand?: boolean): Promise<{ kit: Kit; freed: string[]; sent: string[] }> => {
    const freed: string[] = [];
    const names = new Map<Texture, string>();
    const io: KitIo = {
      load: (address) => {
        const source = new pixi.TextureSource({ width: 8, height: 8, autoGarbageCollect: true });
        source.on('unload', () => { freed.push(address); });
        const texture = new pixi.Texture({ source });
        names.set(texture, address);
        return Promise.resolve(texture);
      },
      unload: () => Promise.resolve(),
    };
    const kit = atHand === undefined ? paint.kitOf(MADE_UP, io) : paint.kitOf(MADE_UP, io, undefined, null, false, atHand);
    await kit.ready;
    const sent: string[] = [];
    kit.card!((picture) => { sent.push(names.get(picture) ?? ''); });
    return { kit, freed, sent };
  };
  /** A ride told with the list, the switch on; what the telling itself sent and freed is set aside. */
  const riding = async (): Promise<{ kit: Kit; freed: string[]; sent: string[] }> => {
    const all = await made(true);
    await all.kit.hold!(RUN, LIST);
    all.sent.length = 0;
    all.freed.length = 0;
    return all;
  };
  /** Whether the library may let the card's copy of a picture go by itself. */
  const lets = (kit: Kit, address: string): boolean => kit.texture(address)!.source.autoGarbageCollect;

  it('the switch is ONE named word and it is OFF', () => {
    expect(paint.ITEMS_AT_THE_HAND).toBe(false);
  });

  it('OFF, by the kit\'s own word: the telling sends the rows and every single picture of the list, and what is told and laid after it moves nothing', async () => {
    const { kit, sent, freed } = await made();
    await kit.hold!(RUN, LIST);
    expect(sorted(sent)).toEqual([...RIDES, ...LIST].sort());
    const [sentAt, freedAt] = [sent.length, freed.length];
    kit.shows?.([ONE, TWO]);
    kit.beat?.([ONE]);
    kit.shows?.([]);
    kit.beat?.([]);
    expect(sent.length).toBe(sentAt);
    expect(freed.length).toBe(freedAt);
    for (const address of LIST) expect(lets(kit, address)).toBe(false);
  });

  it('OFF, said: the same as the kit\'s own word', async () => {
    const [own, said] = [await made(), await made(false)];
    for (const { kit } of [own, said]) { await kit.hold!(RUN, LIST); kit.shows?.([ONE]); kit.beat?.([TWO]); kit.shows?.([]); kit.beat?.([]); }
    expect(said.sent).toEqual(own.sent);
    expect(said.freed).toEqual(own.freed);
  });

  it('ON: the telling of a ride sends NO single picture of its list; the rows of a ride are sent as before', async () => {
    const { kit, sent } = await made(true);
    await kit.hold!(RUN, LIST);
    expect(sent.filter((address) => LIST.includes(address))).toEqual([]);
    expect(sorted(sent)).toEqual(RIDES);
  });

  it('ON: the single pictures of the list are held by the kit all the same: none is fetched at a hand', async () => {
    const { kit } = await made(true);
    await kit.hold!(RUN, LIST);
    for (const address of LIST) expect(kit.texture(address)).toBeDefined();
    expect(kit.late!()).toEqual([]);
  });

  it('ON: the card\'s copy of a single picture of the list is freed at the telling, as that of every picture the going ride does not draw', async () => {
    const { kit, freed } = await made(true);
    kit.ask!(ONE);
    await kit.asked!();
    await kit.hold!(OVER);
    freed.length = 0;
    await kit.hold!(RUN, LIST);
    expect(sorted(freed)).toEqual(sorted(LIST));
  });

  it('ON: the pictures told as coming are sent ONE a picture drawn, in the order told', async () => {
    const { kit, sent } = await riding();
    kit.shows!([THREE, ONE, TWO]);
    const each: string[][] = [];
    for (let frame = 0; frame < LIST.length; frame++) { const from = sent.length; kit.beat!([]); each.push(sent.slice(from)); }
    expect(each).toEqual([[THREE], [ONE], [TWO], []]);
  });

  it('ON: a picture told again while it is on the card is not sent again', async () => {
    const { kit, sent } = await riding();
    for (let frame = 0; frame < LIST.length; frame++) { kit.shows!([ONE]); kit.beat!([ONE]); }
    expect(sent).toEqual([ONE]);
  });

  it('ON: a picture laid that is not on the card is sent in that picture, before the library would lay it, and no coming one beside it', async () => {
    const { kit, sent } = await riding();
    kit.shows!([ONE, TWO]);
    kit.beat!([THREE]);
    expect(sent).toEqual([THREE]);
    expect(kit.handed!().drawnFirst).toBe(1);
  });

  it('ON: what is sent at a hand stays on the card while it is told or laid: the library does not let it go by itself', async () => {
    const { kit } = await riding();
    kit.shows!([ONE]);
    kit.beat!([TWO]);
    kit.beat!([TWO]);
    expect(lets(kit, ONE)).toBe(false);
    expect(lets(kit, TWO)).toBe(false);
    expect(lets(kit, THREE)).toBe(true);
  });

  it('ON: a picture is let go when the hand closes: told no more and laid no more, its copy on the card is freed and it is the library\'s again', async () => {
    const { kit, freed } = await riding();
    kit.shows!([ONE, TWO]);
    kit.beat!([]);
    kit.beat!([]);
    kit.shows!([]);
    kit.beat!([]);
    expect(sorted(freed)).toEqual([ONE, TWO]);
    expect(lets(kit, ONE)).toBe(true);
    expect(kit.texture(ONE)).toBeDefined();
  });

  it('ON: the picture of a thing the knight holds stays: told on, it is not let go with the hand\'s others', async () => {
    const { kit, freed, sent } = await riding();
    kit.shows!([ONE, TWO]);
    kit.beat!([]);
    kit.beat!([]);
    kit.shows!([TWO]);
    kit.beat!([TWO]);
    kit.beat!([TWO]);
    expect(freed).toEqual([ONE]);
    expect(sent).toEqual([ONE, TWO]);
    expect(lets(kit, TWO)).toBe(false);
  });

  it('ON: a picture still laid is not let go though it is told no more', async () => {
    const { kit, freed } = await riding();
    kit.shows!([ONE]);
    kit.beat!([ONE]);
    kit.shows!([]);
    kit.beat!([ONE]);
    expect(freed).toEqual([]);
  });

  it('ON: a picture that is not of the ride\'s list is not the kit\'s to send or to let go', async () => {
    const { kit, sent, freed } = await riding();
    const other = single('other');
    kit.ask!(other);
    await kit.asked!();
    kit.shows!([other]);
    kit.beat!([other]);
    kit.shows!([]);
    kit.beat!([]);
    expect(sent).toEqual([]);
    expect(freed).toEqual([]);
  });

  it('ON: a row of a ride told or laid is not sent again and not let go', async () => {
    const { kit, sent, freed } = await riding();
    kit.shows!(RIDES);
    kit.beat!(RIDES);
    kit.shows!([]);
    kit.beat!([]);
    expect(sent).toEqual([]);
    expect(freed).toEqual([]);
  });

  it('ON: the kit says what it handed: the pictures sent, the most in one picture drawn, those sent only as they were laid, those let go', async () => {
    const { kit } = await riding();
    kit.shows!([ONE, TWO]);
    kit.beat!([]);
    kit.beat!([THREE, FOUR]);
    kit.shows!([]);
    kit.beat!([]);
    expect(kit.handed!()).toEqual({ sent: 3, most: 2, drawnFirst: 2, freed: 3 });
  });

  it('ON: outside a ride nothing is sent and nothing let go: the menus and the time over a ride draw as before', async () => {
    const { kit, sent, freed } = await made(true);
    kit.ask!(ONE);
    await kit.asked!();
    sent.length = 0;
    kit.shows!([ONE]);
    kit.beat!([ONE]);
    kit.shows!([]);
    kit.beat!([]);
    expect(sent).toEqual([]);
    expect(freed).toEqual([]);
  });

  it('ON: the time over a ride told: what a hand sent is the library\'s to let go again, and is not freed by the kit', async () => {
    const { kit, freed } = await riding();
    kit.shows!([ONE]);
    kit.beat!([ONE]);
    await kit.hold!(OVER);
    expect(lets(kit, ONE)).toBe(true);
    expect(freed).not.toContain(ONE);
  });

  it('ON: the ride told again (a screen of over behind a pause was closed): what was told or laid last is sent with the rows and held on the card; the rest of the list is not', async () => {
    const { kit, sent } = await riding();
    kit.shows!([ONE]);
    kit.beat!([TWO]);
    kit.beat!([TWO]);
    await kit.hold!(OVER);
    sent.length = 0;
    await kit.hold!(RUN, LIST);
    expect(sorted(sent)).toEqual([...RIDES, ONE, TWO].sort());
    expect(lets(kit, ONE)).toBe(false);
    expect(lets(kit, THREE)).toBe(true);
  });

  it('ON: a ride left: nothing told to the ride that is gone is held for the next', async () => {
    const { kit, sent } = await riding();
    kit.shows!([ONE]);
    kit.beat!([ONE]);
    await kit.hold!(MENUS);
    sent.length = 0;
    await kit.hold!(RUN, LIST);
    expect(sorted(sent)).toEqual(RIDES);
  });

  it('ON: a picture that cannot be sent stops neither the picture drawn nor the pictures after it', async () => {
    const { kit } = await made(true);
    await kit.hold!(RUN, LIST);
    const sent: number[] = [];
    kit.card!(() => { sent.push(sent.length); throw new Error('made up: the card refused'); });
    const from = sent.length;
    const coming = [ONE, TWO];
    kit.shows!(coming);
    expect(() => { for (const _ of coming) kit.beat!([]); }).not.toThrow();
    expect(sent.length - from).toBe(coming.length);
  });
});

describe('the painter tells the kit the single pictures it has laid, once a showing (Kit.beat)', () => {
  let pixi: typeof import('pixi.js');
  let paint: typeof import('../../src/ui/paint');
  const { register: NO_KIT } = registerOf({ version: 1, fonts: {}, parts: {} });
  const BOX = { x: 0, y: 0, width: 8, height: 8 };
  const item = (address: string): Item => ({ kind: 'rect', rect: BOX, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: 1, art: { address, fit: 'contain', darken: 0 } });
  const screen = (...addresses: string[]): { items: Item[]; controls: []; scrolls: [] } => ({ items: addresses.map(item), controls: [], scrolls: [] });

  beforeAll(async () => {
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
  });

  /** A kit that holds the pictures named and hears the painter: `beats` takes what each showing told. */
  const hearing = (held: readonly string[], beats: string[][]): Kit => {
    const pictures = new Map(held.map((address) => [address, new pixi.Texture({ source: new pixi.TextureSource({ width: BOX.width, height: BOX.height }) })] as const));
    return { register: NO_KIT, texture: (address) => pictures.get(address), face: () => paint.STAND_IN_FACE, stamp: () => 0, ready: Promise.resolve(), faults: () => [], ask: () => undefined, beat: (laid) => { beats.push([...laid].sort()); } };
  };

  it('identifies a missing Spiked Flail on the first card and HUD until its art arrives', () => {
    const address = 'assets/items/spiked_flail.webp';
    const kit = hearing([address], []);
    const texture = kit.texture;
    let ready = false;
    const labels: string[] = [];
    class Reader extends paint.ScreenPainter {
      protected override word(row: Item & { kind: 'text' }): InstanceType<typeof pixi.Text> {
        labels.push(row.text);
        return new pixi.Text({ text: row.text });
      }
    }
    const painter = new Reader({ ...kit, stamp: () => Number(ready), faults: () => ready ? [] : [address],
      texture: key => ready ? texture(key) : undefined });
    const view = screen(address, address);
    view.items[0]!.rect = { ...BOX, width: 128, height: 128 };
    view.items[1]!.rect = { ...BOX, x: 160, width: 28, height: 28 };
    painter.show(view, null, null);
    expect(labels).toEqual(['Spiked Flail', 'SF']);
    labels.length = 0;
    ready = true;
    painter.show(view, null, null);
    expect(labels).toEqual([]);
    expect(painter.root.getChildrenByLabel(address, true)).toHaveLength(2);
    painter.destroy();
  });

  it('a screen shown: the kit hears each single picture laid, once', () => {
    const beats: string[][] = [];
    const painter = new paint.ScreenPainter(hearing([ONE, TWO], beats));
    painter.show(screen(TWO, ONE, ONE), null, null);
    expect(beats).toEqual([[ONE, TWO]]);
    painter.destroy();
  });

  it('the same screen shown again is not laid again and is told again: a showing is a picture drawn', () => {
    const beats: string[][] = [];
    const painter = new paint.ScreenPainter(hearing([ONE], beats));
    const same = screen(ONE);
    painter.show(same, null, null);
    painter.show(same, null, null);
    expect(beats).toEqual([[ONE], [ONE]]);
    painter.destroy();
  });

  it('a picture the kit does not have is not laid and not told', () => {
    const beats: string[][] = [];
    const painter = new paint.ScreenPainter(hearing([ONE], beats));
    painter.show(screen(ONE, TWO), null, null);
    expect(beats).toEqual([[ONE]]);
    painter.destroy();
  });

  it('the screen after it tells its own and none of the screen before; no screen tells none', () => {
    const beats: string[][] = [];
    const painter = new paint.ScreenPainter(hearing([ONE, TWO], beats));
    painter.show(screen(ONE), null, null);
    painter.show(screen(TWO), null, null);
    painter.show(null, null, null);
    expect(beats).toEqual([[ONE], [TWO], []]);
    painter.destroy();
  });

  it('what a screen asks the kit for (`asksOf`) is no showing: the kit hears no laying by it', () => {
    const beats: string[][] = [];
    paint.asksOf(hearing([ONE], beats), screen(ONE));
    expect(beats).toEqual([]);
  });
});
