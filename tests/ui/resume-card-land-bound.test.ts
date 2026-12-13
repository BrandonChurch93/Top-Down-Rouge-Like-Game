// THE LAND'S PICTURE ON THE RESUME CARD OF MAIN, WITH A RIDE KEPT (work/OWED.md rows O2620 and O1598; the look
// sample's title.102; the screens' app builder's brief of Dec 10, 2026, 11:26 AM MT, and the rule he gives it by
// the lead's ruling sa56 on the like case of the mount won: "the rule of addresses tells the screen the picture
// of the land where the site holds one (LA1 today) ... fetched when the screen opens and NOT held through the
// ride, the stand-in staying where none is held or it has not come").
//
// WHAT STANDS ALREADY, and is not held twice here: every carried file of Main that lays the card is told its
// land's picture (tests/ui/menu-pictures-laid.test.ts, tests/ui/menu-pictures-fill.test.ts, on the files AS
// COMPOSED: the planning's ride, on the first land), and the kit's own keeping of a single picture on made-up
// addresses (tests/ui/paint-late.test.ts).
//
// WHAT IS HELD HERE, on the card AS BOUND, by the hands the page binds it with (src/ui/binders/main_menu.ts
// `show`) and composed and painted as the page does:
//   1. a ride kept on a land whose picture the site holds: the painter is told that land's file, filling its
//      box, on the plate that stood there. WHICH LANDS THE SITE HOLDS IS READ BY THE PAGE'S OWN RULE (src/ui/
//      menu-pictures.ts `menuPicture`, the face of its `rowAddress`: "the menus' pack first, then the kit"),
//      imported and asked as the page asks it, of the card's picture as the binder names it; not by a second
//      reading of the menus' pack alone. (Until the kit's KIT 134 the two were one: the menus' pack held land 1
//      and the kit none. Since it the kit's register holds the card's picture of the other lands, O2616; on the
//      join aab567c1 the pack's index alone called those lands lacking and case 2 stood RED on the kit's picture.)
//   2. a ride kept on a land neither the menus' pack nor the kit holds a row of: the painter is told NO picture
//      there (never the picture of another land), and the plate stands as it stood;
//   3. the picture is asked of the network when the screen is DRAWN and not before; while it has not come the
//      plate alone is drawn, and it is drawn over the plate once it has;
//   4. it is NOT held through the ride: the list the app tells a ride with (src/app/ride-list.ts) names no file
//      of the menus' pack, and the kit lets the picture go at that telling; back in the menus it is asked again.
// Every land is read from the data, every row by the page's rule over the pack's own index and the committed
// register, every file of Main from its folder;
// the ride is the fixture's. No number of the game is typed here.
// NOT HELD HERE: the built page (the picture's bytes fetched by a browser and seen on a canvas): the app
// builder's page check.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { ridePictures } from '../../src/app/ride-list';
import { levels } from '../../src/data/index';
import { each, named } from '../../src/ui/bind';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { saveA } from '../../src/ui/binders/fixtures/account';
import type { SavedRun } from '../../src/ui/binders/fixtures/account';
import { screens, show, viewOf } from '../../src/ui/binders/main_menu';
import type { Item } from '../../src/ui/compose';
import { COMMITTED, type Hold } from '../../src/ui/kit-register';
import type { LayoutElement } from '../../src/ui/layouts';
import { menuPicture } from '../../src/ui/menu-pictures';
import type { Kit, KitIo } from '../../src/ui/paint';
import { makeCore } from '../app/helpers';
import { carried, composedOf, type Carried } from './binders/g2-kit';
import { RIDES_LOOP_MS } from './fit/patience';

/** The time limit of every test of this file, by its name: it reads the carried files of Main and begins a ride (tests/ui/fit/patience.ts). */
const LIMIT_MS = RIDES_LOOP_MS;
vi.setConfig({ testTimeout: LIMIT_MS });

const SITE = 'public';
const PICTURES_AT = 'assets/pictures/';
const FILLS = 'cover';
const CARD = 'Resume card';
/** The card's picture, by the name the carried files give it and the binder keeps (src/ui/binders/resume_panel.ts, `LAND_PICTURE`). */
const CARD_PICTURE = /^Resume card picture, (\S+)/;
const RIDE = 'menu.title.ride';
const [RUN, MENUS]: Hold[] = ['run', 'menus'];
const NONE = [].length;

interface Sheet { file: string; name: string }
const sheets = (JSON.parse(readFileSync(resolve(process.cwd(), SITE, PICTURES_AT, 'pack.json'), 'utf8')) as { sheets: Sheet[] }).sheets;
const LANDS = levels.filter((l) => l.code !== undefined);
/** The fixture's ride, kept on a land of the data at that land's first level. */
const A = saveA().run!;
const rideOn = (land: (typeof LANDS)[number]): SavedRun => ({ ...A, land: land.code!, level: land.levels[NONE]!.level });

const SCREEN = screens[NONE]!;
const CARDED: Carried[] = carried(SCREEN).filter((f) => named(f.file.elements, CARD) !== null);
/** A file of Main as the page binds it for an account that keeps this ride. */
function bound(of: Carried, ride: SavedRun): LayoutElement[] {
  const out = structuredClone(of.file.elements);
  show(out, viewOf({ ...emptyKept(), run: ride }));
  return out;
}
const pictureOn = (elements: LayoutElement[]): LayoutElement | undefined => [...each(elements)].find((el) => CARD_PICTURE.test(el.name) && el.picture !== undefined);
/** The files that lay the card WITH its picture, and those that lay the card with none (the planning's own: READ, not chosen here). */
const PICTURED: Carried[] = CARDED.filter((f) => pictureOn(f.file.elements) !== undefined);
const BARE: Carried[] = CARDED.filter((f) => pictureOn(f.file.elements) === undefined);
/**
 * The address of a land's picture where THE SITE holds its row, BY THE PAGE'S OWN RULE: `menuPicture` (src/ui/
 * menu-pictures.ts; its `rowAddress`: "the menus' pack first, then the kit") asked of the card's picture as the
 * binder names it for a ride kept on that land, over the committed register and the menus' pack as the page reads
 * them. Undefined where neither holds the land's row, and where no file of Main lays the card with its picture.
 * Asked once a land: the files of Main name the picture alike (the binder puts the land in; `LAND_PICTURE`).
 */
const ADDRESSES = new Map<string, string | undefined>(LANDS.map((land) => {
  const of = PICTURED[NONE];
  const el = of === undefined ? undefined : pictureOn(bound(of, rideOn(land)));
  return [land.code!, (el === undefined ? undefined : menuPicture(el)?.address) ?? undefined];
}));
const landAddress = (code: string): string | undefined => ADDRESSES.get(code);
/** The files of the menus' pack, and with them the files the page's rule answers a land by (a land's row of the kit's register is none of the pack's index). */
const PACK = new Set([...sheets.map((one) => PICTURES_AT + one.file), ...[...ADDRESSES.values()].filter((address): address is string => address !== undefined)]);
const HELD = LANDS.filter((l) => landAddress(l.code!) !== undefined);
const LACKING = LANDS.filter((l) => landAddress(l.code!) === undefined);
type Shape = Exclude<Item, { kind: 'text' }>;
const shapes = (items: readonly Item[]): Shape[] => items.filter((item): item is Shape => item.kind !== 'text');
/** What the painter is told of the menus' pack, or of a land's picture the page's rule answers, on a composed screen. */
const packTold = (items: readonly Item[]): Shape[] => shapes(items).filter((item) => item.art !== undefined && PACK.has(item.art.address));
const tally = (counts: Record<string, number>): string => Object.entries(counts).map(([k, n]) => `${k} ${n}`).join(', ');
const families = (files: readonly Carried[]): Record<string, number> => { const out: Record<string, number> = {}; for (const f of files) out[f.family] = (out[f.family] ?? NONE) + [f].length; return out; };

describe('the land\'s picture on the Resume card of Main, with a ride kept', () => {
  it('the data names lands, the pack holds the picture of one at least, and Main lays the card in every family', () => {
    expect(LANDS.length).toBeGreaterThan(NONE);
    expect(HELD.length, 'the site holds no land\'s picture').toBeGreaterThan(NONE);
    expect(CARDED.length).toBeGreaterThan(NONE);
    expect(PICTURED.length).toBeGreaterThan(NONE);
    expect(new Set(PICTURED.map((f) => f.family)).size).toBe(new Set(carried(SCREEN).map((f) => f.family)).size);
    // A file that lays the card with no picture is told none, whatever land the ride is kept on.
    for (const of of BARE) for (const land of LANDS) expect(packTold(composedOf(of.file, bound(of, rideOn(land))).items).filter((item) => LANDS.some((l) => item.art!.address === landAddress(l.code!))), `${of.name}, a ride on ${land.code}`).toHaveLength(NONE);
    console.log(`resume-card-land-bound: ${CARDED.length} files of ${SCREEN} lay the card, ${PICTURED.length} with its picture (${tally(families(PICTURED))}); with none: ${BARE.map((f) => f.name).join(', ') || 'none'}; lands of the data ${LANDS.length}; the site holds, by the page's rule, ${HELD.map((l) => l.code).join(', ')}; it lacks ${LACKING.map((l) => l.code).join(', ') || 'none'}`);
  });

  it('a ride kept on a land whose picture the site holds: the painter is told that land\'s file, filling its box, on the plate that stood there (O2620, O1598)', () => {
    const counts: Record<string, number> = {};
    for (const land of HELD) {
      const address = landAddress(land.code!)!;
      for (const of of PICTURED) {
        const who = `${of.name}, a ride on ${land.code}`;
        const out = bound(of, rideOn(land));
        expect(CARD_PICTURE.exec(pictureOn(out)!.name)![1], who).toBe(land.code);
        const told = packTold(composedOf(of.file, out).items).filter((item) => item.art!.address === address);
        expect(told, `${who}: not told ${address}`).toHaveLength([address].length);
        const item = told[NONE]!;
        expect(item.art!.fit, who).toBe(FILLS);
        // The stand-in stays under it: a plate with a face of its own, at the place the file composes the picture.
        expect(item.fill, `${who}: no plate under the picture`).not.toBeNull();
        const asComposed = shapes(composedOf(of.file).items).filter((one) => one.art !== undefined && one.art.address === landAddress(CARD_PICTURE.exec(pictureOn(of.file.elements)!.name)![1]!));
        expect(asComposed.map((one) => one.rect), who).toContainEqual(item.rect);
        counts[land.code!] = (counts[land.code!] ?? NONE) + [item].length;
      }
    }
    console.log(`resume-card-land-bound: bound with a ride kept, the painter is told the land's picture in: ${tally(counts)} files`);
  });

  it('a ride kept on a land neither the menus\' pack nor the kit holds a row of: the painter is told no picture there, never another land\'s, and the plate stands as it stood', () => {
    // NOT MEASURED where the site has come to hold every land of the data (the menus' pack or the kit's register,
    // by the page's rule): said aloud, and the made row of tests/ui/menu-pictures-fill.test.ts (a pack with no
    // sheet at all) holds the reader's answer then.
    if (LACKING.length === NONE) { console.log('resume-card-land-bound: NOT MEASURED, a land with no picture: the site holds every land of the data, in the menus\' pack or in the kit'); return; }
    const counts: Record<string, number> = {};
    for (const land of LACKING) {
      for (const of of PICTURED) {
        const who = `${of.name}, a ride on ${land.code}`;
        const out = bound(of, rideOn(land));
        expect(CARD_PICTURE.exec(pictureOn(out)!.name)![1], who).toBe(land.code);
        const here = composedOf(of.file, out).items;
        const there = composedOf(of.file, bound(of, rideOn(HELD[NONE]!))).items;
        // Nothing of the pack is told that the same file does not tell with no card's picture: the card's own is gone, no other came.
        const cardOf = (items: readonly Item[]): Shape[] => packTold(items).filter((item) => HELD.some((l) => item.art!.address === landAddress(l.code!)));
        expect(cardOf(here), `${who}: told a land's picture the pack does not hold for it`).toHaveLength(NONE);
        const was = cardOf(there);
        expect(was.length, who).toBeGreaterThan(NONE);
        // The plate stands at the same place with the same face, and no picture on it.
        for (const plate of was) {
          const now = shapes(here).filter((item) => JSON.stringify(item.rect) === JSON.stringify(plate.rect) && JSON.stringify(item.fill) === JSON.stringify(plate.fill));
          expect(now.length, `${who}: the plate is not where it stood`).toBeGreaterThan(NONE);
          for (const item of now) expect(item.art, who).toBeUndefined();
        }
        counts[land.code!] = (counts[land.code!] ?? NONE) + was.length;
      }
    }
    console.log(`resume-card-land-bound: a land the pack lacks stays the plate in: ${tally(counts)} files`);
  });
});

describe('the card\'s picture is fetched when the screen is drawn, and is not held through the ride', () => {
  type Paint = typeof import('../../src/ui/paint');
  let pixi: typeof import('pixi.js');
  let paint: Paint;
  let Painter: new (kit: Kit) => InstanceType<Paint['ScreenPainter']>;

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    // As tests/ui/ride-list.test.ts makes its painter: a filter asks the canvas how fine its sums are when the first one is made; node has no canvas.
    pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as unknown as ReturnType<ReturnType<typeof pixi.DOMAdapter.get>['createCanvas']> });
    // Node has no canvas to measure a word on: the word is made and laid unmeasured, under the painter's own label. A word asks no picture.
    Painter = class extends paint.ScreenPainter {
      protected override word(item: Item & { kind: 'text' }) {
        const made = new pixi.Text({ text: item.text });
        made.label = paint.wordLabel(item, paint.STAND_IN_FACE);
        Object.defineProperties(made, { width: { value: item.rect.width }, height: { value: item.rect.height } });
        return made;
      }
    };
  });

  /** The network's stand-in: every address has a picture, each asking and each letting go is noted; the card's own waits for `come`. */
  interface Net { io: KitIo; fetched: string[]; freed: string[]; come: () => void }
  const netOf = (slow: string): Net => {
    const fetched: string[] = [];
    const freed: string[] = [];
    let come: () => void = () => undefined;
    const gate = new Promise<void>((yes) => { come = yes; });
    const picture = (): import('pixi.js').Texture => new pixi.Texture({ source: new pixi.TextureSource({ width: [slow].length, height: [slow].length }) });
    return {
      fetched, freed, come: () => come(),
      io: {
        load: (address) => { fetched.push(address); return address === slow && fetched.filter((a) => a === slow).length === [slow].length ? gate.then(picture) : Promise.resolve(picture()); },
        unload: (address) => { freed.push(address); return Promise.resolve(); },
      },
    };
  };
  const LAND = HELD[NONE]!;
  const ADDRESS = landAddress(LAND.code!)!;
  const times = (list: readonly string[]): number => list.filter((a) => a === ADDRESS).length;

  it('before Main is drawn nothing asks for it; drawn, it is asked once; until it comes the kit gives none (the plate alone); come, the kit gives it and the screen is owed a second painting', async () => {
    const net = netOf(ADDRESS);
    const kit: Kit = paint.kitOf(COMMITTED, net.io);
    await kit.ready;
    await kit.hold!(MENUS);
    expect(times(net.fetched), 'asked before any screen is drawn').toBe(NONE);
    const of = PICTURED[NONE]!;
    const screen = composedOf(of.file, bound(of, rideOn(LAND)));
    const painter = new Painter(kit);
    try {
      const stamped = kit.stamp();
      painter.show(screen, null, null);
      expect(times(net.fetched), 'not asked at the draw').toBe([ADDRESS].length);
      expect(kit.texture(ADDRESS), 'given before it has come').toBeUndefined();
      // Drawn again while it is on its way, it is not asked again.
      painter.show(screen, null, null);
      expect(times(net.fetched)).toBe([ADDRESS].length);
      net.come();
      await kit.asked!();
      expect(kit.texture(ADDRESS), 'not given once it has come').toBeDefined();
      // The page's own sign to paint again (src/app/game.ts `draw`: the kit's count read before and after).
      expect(kit.stamp()).not.toBe(stamped);
      expect(kit.faults?.() ?? []).not.toContain(ADDRESS);
    } finally { painter.destroy(); }
  });

  it('the list the app tells a ride with names no file of the menus\' pack; at that telling the kit lets the card\'s picture go, and back in the menus it is asked again', async () => {
    const net = netOf('');
    const kit: Kit = paint.kitOf(COMMITTED, net.io);
    await kit.ready;
    await kit.hold!(MENUS);
    const of = PICTURED[NONE]!;
    const screen = composedOf(of.file, bound(of, rideOn(LAND)));
    const painter = new Painter(kit);
    try {
      painter.show(screen, null, null);
      await kit.asked!();
      expect(kit.texture(ADDRESS)).toBeDefined();
      // A ride begun by the app's own core, and the list the page tells it with (src/app/game.ts, `core.onRun`).
      const core = makeCore();
      core.act(RIDE);
      expect(core.state()).not.toBeNull();
      const list = ridePictures(core.state()!);
      expect(list.length).toBeGreaterThan(NONE);
      expect(list.filter((address) => PACK.has(address) || address.startsWith(PICTURES_AT)), 'the ride\'s list names a picture of the menus').toEqual([]);
      painter.show(null, null, null);
      await kit.hold!(RUN, list);
      expect(kit.texture(ADDRESS), 'held through the ride').toBeUndefined();
      expect(times(net.freed), 'not let go at the ride\'s telling').toBe([ADDRESS].length);
      expect(kit.late?.() ?? []).toEqual([]);
      // The ride left: Main drawn again asks for it again, and it comes.
      await kit.hold!(MENUS);
      const before = times(net.fetched);
      painter.show(screen, null, null);
      await kit.asked!();
      expect(times(net.fetched) - before).toBe([ADDRESS].length);
      expect(kit.texture(ADDRESS)).toBeDefined();
    } finally { painter.destroy(); }
    // RED CONTROL: it is the LIST that lets it go. A ride told with no list keeps every single picture asked for
    // (src/ui/paint.ts, `Kit.ask`, the PICK of the picture memory), and this one with them.
    const other = netOf('');
    const kept: Kit = paint.kitOf(COMMITTED, other.io);
    await kept.ready;
    await kept.hold!(MENUS);
    kept.ask!(ADDRESS);
    await kept.asked!();
    await kept.hold!(RUN);
    expect(kept.texture(ADDRESS), 'the control: a ride told with no list let it go').toBeDefined();
    expect(times(other.freed)).toBe(NONE);
  });
});
