// The items' pictures on a screen (work/OWED.md O798; pipeline/art/PACK.md, "The single pictures": the files are
// `public/assets/items/<id>.webp`, "the address a screen's layout names as `art/cache/<id>.webp` (the binding is
// the screens' own rev)"; the lead's BUILD-36B point 5: "OWED BY YOU: their binding to the screens"). Held here:
// a layout's picture of an item is told to the painter by the file's address; the painter draws the file whole in
// the box and keeps its shape (SCHEMA.md l.95, `contain`), darkened as the layout says (l.97), once the kit has
// it, and asks the kit for it until then (the plain plate stands meanwhile); the kit loads a picture asked for
// once and keeps it through a ride. The boxes and the pictures' sizes here are made up; no number of the game.
import './fit/limit-files';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { composedPicture, itemAddress, itemOf, ITEM_IDS, ITEMS_AT, SUPPLY_IDS } from '../../src/ui/item-art';
import { addressesOf, heldIn, readRegister } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import type { Kit, KitIo } from '../../src/ui/paint';
import { designBox, FAMILIES, layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

const ROOT = process.cwd();
const SITE = 'public';
const LAYOUTS = 'src/ui/layouts';
const IDS = [...ITEM_IDS].sort();
/** A made-up share of black, and a made-up strength. */
const DARK = 0.25;
const FAINT = 0.5;
type Plate = Extract<Item, { kind: 'rect' | 'ellipse' | 'ring' }>;
const plates = (items: readonly Item[]): Plate[] => items.filter((item): item is Plate => item.kind !== 'text');

function composed(file: LayoutFile, family: Family) {
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale });
}

describe('an item\'s picture: the file a layout\'s name stands for', () => {
  it('every item of the data has its file in the site, and the site\'s folder holds no other picture', () => {
    expect(IDS.length).toBeGreaterThan(0);
    for (const id of IDS) {
      expect(itemOf(composedPicture(id)), id).toBe(id);
      expect(existsSync(resolve(ROOT, SITE, itemAddress(id))), itemAddress(id)).toBe(true);
    }
    // The two cards that are no item's have their pictures in the folder too (O1456; tests/ui/supplies-art.test.ts holds them).
    const supplies = new Set([...SUPPLY_IDS].map(itemAddress));
    const files = readdirSync(resolve(ROOT, SITE, ITEMS_AT)).filter((name) => name.endsWith('.webp')).map((name) => `${ITEMS_AT}${name}`).filter((address) => !supplies.has(address)).sort();
    expect(files).toEqual(IDS.map(itemAddress).sort());
  });

  it('RED CONTROL: a picture that names no item, or an item in another folder, is no item\'s', () => {
    const id = IDS[0]!;
    expect(itemOf(composedPicture(`${id}_of_no_item`))).toBeNull();
    expect(itemOf(composedPicture(id).replace('cache/', ''))).toBeNull();
    expect(itemOf(composedPicture(id).replace(/\.\w+$/, '.png'))).toBeNull();
  });

  it('every picture of an item in the committed layouts asks for the whole picture in its box (contain); the places are counted', () => {
    let places = 0;
    const fits = new Set<string>();
    const walk = (dir: string): void => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) { walk(path); continue; }
        if (!name.endsWith('.json')) continue;
        const go = (el: unknown): void => {
          if (typeof el !== 'object' || el === null) return;
          const row = el as { picture?: unknown; fit?: unknown };
          if (typeof row.picture === 'string' && ITEM_IDS.has(itemOf(row.picture) ?? '')) { places += 1; fits.add(String(row.fit)); }
          for (const value of Object.values(el)) go(value);
        };
        go(JSON.parse(readFileSync(path, 'utf8')));
      }
    };
    walk(resolve(ROOT, LAYOUTS));
    console.log(`item-art: ${places} places of ${IDS.length} items in ${LAYOUTS}; fits ${[...fits].join(', ')}`);
    expect(places).toBeGreaterThan(0);
    expect([...fits]).toEqual(['contain']);
  });
});

describe('an item\'s picture: what the composer tells the painter', () => {
  for (const family of FAMILIES) {
    it(`${family}: the file's address, the fit and the darkening, in the element's own box; a picture of no item is the plain plate alone`, () => {
      const box = designBox(family);
      const side = box.height / 4;
      const el = (name: string, at: number, more: Partial<LayoutElement> & Record<string, unknown>): LayoutElement => ({ name, box: [box.x + side * at, box.y, side, side], ...more } as LayoutElement);
      const [first, second] = IDS;
      const file = {
        screen: 'made_up', state: 'made_up', family,
        elements: [{ name: 'panel', box: [box.x, box.y, box.width, box.height], children: [
          el('plain', 0, { picture: composedPicture(first!), fit: 'contain' }),
          el('dark', 1, { picture: composedPicture(second!), fit: 'contain', darken: DARK, opacity: FAINT }),
          el('no item', 2, { picture: composedPicture(`${first!}_of_no_item`), fit: 'contain' }),
        ] }],
      } as unknown as LayoutFile;
      const made = plates(composed(file, family).items);
      const arts = made.filter((item) => item.art !== undefined);
      expect(arts.map((item) => item.art)).toEqual([{ address: itemAddress(first!), fit: 'contain', darken: 0 }, { address: itemAddress(second!), fit: 'contain', darken: DARK }]);
      expect(arts[1]!.alpha).toBeCloseTo(arts[0]!.alpha * FAINT, 9);
      // each is a square as its element is, the second a side to the right of the first
      for (const item of arts) expect(item.rect.width).toBeCloseTo(item.rect.height, 6);
      expect(arts[1]!.rect.x - arts[0]!.rect.x).toBeCloseTo(arts[0]!.rect.width, 6);
      // the picture of no item is a plate as before, and tells no file
      expect(made.filter((item) => item.art === undefined && item.fill !== null).length).toBeGreaterThan(0);
    });
  }
});

describe('an item\'s picture: what the painter draws', () => {
  let pixi: typeof import('pixi.js');
  let paint: typeof import('../../src/ui/paint');
  type Pixi = typeof import('pixi.js');
  const { register: NO_KIT } = readRegister({ version: 1, fonts: {}, parts: {} });
  const BOX: Rect = { x: 10, y: 20, width: 64, height: 64 };
  const ADDRESS = itemAddress(IDS[0]!);

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
  });

  const picture = (width: number, height: number): InstanceType<Pixi['Texture']> => new pixi.Texture({ source: new pixi.TextureSource({ width, height }) });
  const item = (darken: number): Item => ({ kind: 'rect', rect: BOX, fill: { color: 0, alpha: FAINT }, stroke: null, strokeW: 0, radius: 0, alpha: FAINT, art: { address: ADDRESS, fit: 'contain', darken } });
  const kitWith = (held: Map<string, InstanceType<Pixi['Texture']>>, asked: string[]): Kit => ({
    register: NO_KIT,
    texture: (address) => held.get(address),
    face: () => paint.STAND_IN_FACE,
    stamp: () => held.size,
    ready: Promise.resolve(),
    faults: () => [],
    ask: (address) => { asked.push(address); },
  });

  // Each made-up file is at least its box on one side: a file smaller than its box is drawn at its own size and
  // fills no side (the lead's ruling of Dec 6, 2026, 2:17 AM MT; tests/ui/art-size.test.ts holds that).
  for (const [what, width, height] of [['taller than wide', BOX.width, BOX.height * 2], ['wider than tall', BOX.width * 2, BOX.height / 2], ['the box\'s own shape', BOX.width * 2, BOX.height * 2]] as const) {
    it(`a picture ${what}: whole in the box, its shape kept, in the middle, at the item's strength`, () => {
      const asked: string[] = [];
      const painter = new paint.ScreenPainter(kitWith(new Map([[ADDRESS, picture(width, height)]]), asked));
      painter.show({ items: [item(0)], controls: [], scrolls: [] }, null, null);
      expect(painter.root.children.map((kid) => kid.constructor)).toEqual([pixi.Sprite]);
      const drawn = painter.root.children[0] as InstanceType<Pixi['Sprite']>;
      const scale = Math.min(BOX.width / width, BOX.height / height);
      expect(drawn.width).toBeCloseTo(width * scale, 6);
      expect(drawn.height).toBeCloseTo(height * scale, 6);
      expect(drawn.x + drawn.width / 2).toBeCloseTo(BOX.x + BOX.width / 2, 6);
      expect(drawn.y + drawn.height / 2).toBeCloseTo(BOX.y + BOX.height / 2, 6);
      expect(Math.max(drawn.width / BOX.width, drawn.height / BOX.height)).toBeCloseTo(1, 6);
      expect(drawn.alpha).toBe(FAINT);
      expect(drawn.tint).toBe(0xffffff);
      expect(asked).toEqual([]);
      painter.destroy();
    });
  }

  it('darkened: black laid over the picture by the layout\'s share, the clear of the picture left clear (a tint)', () => {
    const painter = new paint.ScreenPainter(kitWith(new Map([[ADDRESS, picture(BOX.width, BOX.height)]]), []));
    painter.show({ items: [item(DARK)], controls: [], scrolls: [] }, null, null);
    const drawn = painter.root.children[0] as InstanceType<Pixi['Sprite']>;
    const level = Math.round((1 - DARK) * 0xff);
    expect(drawn.tint).toBe((level << 16) | (level << 8) | level);
    painter.destroy();
  });

  it('RED CONTROL: before the kit has the file the plain plate stands and the kit is asked for it; with it, the plate is gone', () => {
    const held = new Map<string, InstanceType<Pixi['Texture']>>();
    const asked: string[] = [];
    const painter = new paint.ScreenPainter(kitWith(held, asked));
    const screen = { items: [item(0)], controls: [], scrolls: [] };
    painter.show(screen, null, null);
    expect(painter.root.children.map((kid) => kid.constructor)).toEqual([pixi.Graphics]);
    expect(asked).toEqual([ADDRESS]);
    held.set(ADDRESS, picture(BOX.width, BOX.height));
    painter.show(screen, null, null);
    expect(painter.root.children.map((kid) => kid.constructor)).toEqual([pixi.Sprite]);
    painter.destroy();
  });

  describe('the kit loads a picture asked for', () => {
    const [RUN, MENUS] = ['run', 'menus'] as const;
    const { register: MADE_UP } = readRegister({ version: 1, fonts: {}, parts: { in_run: { file: 'kit/in_run.webp', size: [8, 8], kind: 'piece', hold: RUN }, in_menus: { file: 'kit/in_menus.webp', size: [8, 8], kind: 'piece', hold: MENUS } } });
    const ioOf = (log: string[], fail: string[] = []): KitIo => ({
      load: (address) => { log.push(`load ${address}`); return fail.includes(address) ? Promise.reject(new Error(address)) : Promise.resolve(picture(8, 8)); },
      unload: (address) => { log.push(`unload ${address}`); return Promise.resolve(); },
    });
    const count = (log: string[], line: string): number => log.filter((one) => one === line).length;

    it('once, however often it is asked; the kit\'s count moves when it has come; no file is loaded that no screen asked for', async () => {
      const log: string[] = [];
      const kit = paint.kitOf(MADE_UP, ioOf(log));
      await kit.ready;
      expect(log.filter((line) => line.includes(ITEMS_AT))).toEqual([]);
      const before = kit.stamp();
      expect(kit.texture(ADDRESS)).toBeUndefined();
      kit.ask!(ADDRESS);
      kit.ask!(ADDRESS);
      await kit.asked!();
      kit.ask!(ADDRESS);
      await kit.asked!();
      expect(count(log, `load ${ADDRESS}`)).toBe(1);
      expect(kit.texture(ADDRESS)).toBeDefined();
      expect(kit.stamp()).toBeGreaterThan(before);
    });

    // TURNED with the lead's order of Dec 4, 2026, 11:27 PM MT ("at a word that is not a ride's the loader empties
    // wanted first": a ride left lets its single pictures go, tests/ui/paint-left.test.ts). Before it the clause
    // held "kept through a ride and after it: never let go, never loaded twice".
    it('it is kept through a ride told with no list, never let go in it and never loaded twice; the ride left, it is let go once and comes again when a screen asks', async () => {
      const log: string[] = [];
      const kit = paint.kitOf(MADE_UP, ioOf(log));
      await kit.ready;
      kit.ask!(ADDRESS);
      await kit.asked!();
      const had = kit.texture(ADDRESS);
      await kit.hold!(RUN);
      // the red control of the holding: the menus' own picture did go
      expect(addressesOf(MADE_UP).filter((address) => !heldIn(MADE_UP, RUN).includes(address)).map((address) => count(log, `unload ${address}`))).toEqual([1]);
      expect(kit.texture(ADDRESS)).toBe(had);
      expect(count(log, `unload ${ADDRESS}`)).toBe(0);
      expect(count(log, `load ${ADDRESS}`)).toBe(1);
      await kit.hold!(MENUS);
      expect(kit.texture(ADDRESS)).toBeUndefined();
      expect(count(log, `unload ${ADDRESS}`)).toBe(1);
      kit.ask!(ADDRESS);
      await kit.asked!();
      expect(kit.texture(ADDRESS)).toBeDefined();
      expect(count(log, `load ${ADDRESS}`)).toBe(2);
    });

    it('a file that fails is named among the faults; it is not fetched at every asking, and is tried again when the holding turns', async () => {
      const log: string[] = [];
      const fail = [ADDRESS];
      const kit = paint.kitOf(MADE_UP, ioOf(log, fail));
      await kit.ready;
      kit.ask!(ADDRESS);
      await kit.asked!();
      expect(kit.faults()).toContain(ADDRESS);
      expect(kit.texture(ADDRESS)).toBeUndefined();
      kit.ask!(ADDRESS);
      await kit.asked!();
      expect(count(log, `load ${ADDRESS}`)).toBe(1);
      fail.length = 0;
      await kit.hold!(RUN);
      expect(count(log, `load ${ADDRESS}`)).toBe(1 + 1);
      expect(kit.texture(ADDRESS)).toBeDefined();
      expect(kit.faults()).not.toContain(ADDRESS);
    });

    it('a kit with no loader of its own (a test\'s, node) loads nothing', async () => {
      const kit = paint.kitOf(MADE_UP);
      await kit.ready;
      kit.ask!(ADDRESS);
      await kit.asked!();
      expect(kit.texture(ADDRESS)).toBeUndefined();
    });
  });
});
