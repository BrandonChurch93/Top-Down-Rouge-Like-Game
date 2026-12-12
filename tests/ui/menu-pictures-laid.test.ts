// THE PICTURES OF THE MENUS THAT FILL THEIR BOX (work/OWED.md rows O1503, O1598, and the half of O1502 the
// first head left; the screens' app builder's brief of Dec 10, 2026, 2:04 AM MT: "SECOND HEAD (O1503, O1598,
// the picture that fills its box)").
//
// SEEN in the carried files: the Land view names as its first thing `backdrop (painted art)` with the land's
// picture and no `fit` (research/round7/compose/SCHEMA.md l.95: "`cover` (default: fills the box, keeps its
// shape, crops)"); the Resume card and the panel of the saved run name the land's picture with `fit: cover`;
// the Loadout's rider tile and its nine mount tiles name a picture with `fit: cover` and a `crop`; the Stable's
// large well names `mount art <id>` whole. The first head (tests/ui/menu-pictures.test.ts) gave an address to
// the places laid whole by a name of their own; the composer lays no picture that fills its box, so these
// stand bare: the lane on grey fog over black (O1503), the card's picture an empty dark square (O1598).
//
// Held here: the composer tells the painter the row's own file at each such place with the fit the layout
// asks; the Land view's ground covers the whole window; nothing of it is told over a ride; the screen of the
// mount won, which names its figure as the Stable's well does, is told none for the figure, and its ground
// alone, the land's picture, where the site holds the land's row (O2591, the land's half; the lead's ruling of
// Dec 10, 2026, 10:44 AM MT; turned by floor reader 4 on the builder's lend, with the seam's line).
// Every id is read (the layouts' own pictures, the packs' own rows, the data's mounts); none is typed.
// NOT HELD HERE: a look. Working looks until the look sample is approved.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { dataTableIds } from '../../src/data/index';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { addressOf } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { layoutsOf, screenFolders, tally } from './fit/walk';
import type { Held } from './fit/walk';

/** This file's own limit, in ms: it reads and composes every carried file (a number of the test's patience, none of the game's). */
const LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = process.cwd();
const SITE = 'public';
const PICTURES_AT = 'assets/pictures/';
const REGISTER = 'public/assets/ui/kit/register.json';
const WHOLE_ROW = 'picture.';
const CUT_ROW = 'portrait.';
const PICTURED = /^art\/cache\/(.+?)(?:_\d+)?\.webp$/;
/** The two fits (research/round7/compose/SCHEMA.md l.95): a picture that fills its box, the default, and one laid whole. */
const FILLS = 'cover';
const WHOLE = 'contain';

/**
 * The places, by the names the carried files give them (READ on the files): the Land view's ground (O1503:
 * "names as its first thing `backdrop (painted art)`"), the land's picture of the saved run on the card and
 * on the panel (src/ui/binders/resume_panel.ts `LAND_PICTURE`: "saved run|Resume card) picture, "), the
 * Stable's large well (pipeline/art/ui_kit.mjs `STALL`: "the large well `mount art ...`").
 */
const GROUND = 'backdrop (painted art)';
const CARD = /^(?:tile )?(?:saved run|Resume card) picture, /;
const WELL = 'mount art ';
/** The ground of the screen of the mount won, by the head of the name its files give it (READ on the files). */
const WON_GROUND = 'scene: land painting ';
/** The places the first head tells already (tests/ui/menu-pictures.test.ts): whole, by these names. They are counted off first, so a row told for a tile is not taken for the same row's well. */
const FIRST = (el: LayoutElement): boolean => el.fit === WHOLE && el.crop === undefined && (el.name === 'preview rider, mount and weapon' || el.name.startsWith('knight marker') || el.name.startsWith('tile '));

interface Sheet { file: string; name: string }
interface Row { file?: string; awaited_by?: string[] }
const sheets = (JSON.parse(readFileSync(resolve(ROOT, SITE, PICTURES_AT, 'pack.json'), 'utf8')) as { sheets: Sheet[] }).sheets;
const register = JSON.parse(readFileSync(resolve(ROOT, REGISTER), 'utf8')) as { parts: Record<string, Row>; screens: string[]; over_screens: string[] };
function rowAddress(name: string): string | undefined {
  const sheet = sheets.find((one) => one.name === name);
  if (sheet !== undefined) return PICTURES_AT + sheet.file;
  const row = register.parts[name];
  return row?.file === undefined ? undefined : addressOf(row.file);
}
/** The addresses of the menus' pack alone. */
const PACKED = new Set<string>(sheets.map((one) => PICTURES_AT + one.file));
const MENU_ADDRESSES = new Set<string>([
  ...sheets.map((one) => PICTURES_AT + one.file),
  ...Object.entries(register.parts).flatMap(([name, row]) => ((name.startsWith(WHOLE_ROW) || name.startsWith(CUT_ROW)) && row.file !== undefined ? [addressOf(row.file)] : [])),
]);

/** A place of a file: the element, the row its picture reads, the row's address, whether it lies at the file's top, whether a pane may hide it. */
interface Laid { el: LayoutElement; row: string; address: string | undefined; top: boolean; paned: boolean }
function laidIn(elements: readonly LayoutElement[], when: (el: LayoutElement) => boolean, top = true, paned = false, out: Laid[] = []): Laid[] {
  for (const el of elements) {
    if (el.hidden === true) continue;
    const id = el.picture !== undefined && el.part === undefined && when(el) ? PICTURED.exec(el.picture)?.[1] : undefined;
    if (id !== undefined) { const row = (el.crop === undefined ? WHOLE_ROW : CUT_ROW) + id; out.push({ el, row, address: rowAddress(row), top, paned }); }
    laidIn(el.children ?? [], when, false, paned || el.clip !== undefined, out);
  }
  return out;
}

interface Composed { items: Item[]; width: number; height: number }
function composedOf(file: LayoutFile, over: boolean): Composed {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return { items: compose(file, layoutWindow(win), { overScene: over, words, nameOf, deviceScale: win.deviceScale }).items, width: win.width, height: win.height };
}
type Told = { address: string; fit: string; item: Item };
const toldOf = (items: readonly Item[]): Told[] =>
  items.flatMap((item) => (item.kind !== 'text' && item.art !== undefined && MENU_ADDRESSES.has(item.art.address) ? [{ address: item.art.address, fit: item.art.fit as string, item }] : []));

interface Walked { held: Held; menus: Composed; told: Told[]; over: Told[] }
const walked = new Map<string, Walked[]>();
function of(screen: string): Walked[] {
  let all = walked.get(screen);
  if (all === undefined) {
    all = screenFolders().filter((folder) => folder === screen).flatMap(layoutsOf).map((held) => { const menus = composedOf(held.file, false); return { held, menus, told: toldOf(menus.items), over: toldOf(composedOf(held.file, true).items) }; });
    walked.set(screen, all);
  }
  return all;
}

/** Every place of a kind in the open of a screen's files is told its row's file with the fit asked; answers the count. */
function heldTo(screen: string, when: (el: LayoutElement) => boolean, fit: string): { files: number; told: number; rows: Set<string> } {
  const files = of(screen);
  const rows = new Set<string>();
  let told = 0;
  let withOne = 0;
  for (const one of files) {
    const who = `${screen}/${one.held.name}`;
    const places = laidIn(one.held.file.elements, when);
    if (places.length > 0) withOne += 1;
    const left = one.told.filter((art) => art.fit === fit).map((art) => art.address);
    for (const laid of laidIn(one.held.file.elements, FIRST)) { const at = laid.address === undefined ? -1 : left.indexOf(laid.address); if (at >= 0) left.splice(at, 1); }
    for (const laid of places) {
      rows.add(laid.row);
      // A row no pack holds stays the plate (a land after the first): nothing is told for it.
      if (laid.address === undefined) continue;
      const at = left.indexOf(laid.address);
      if (laid.paned && at < 0) continue;
      expect(at, `${who} ${laid.el.name}: not told ${laid.address} as a picture that is ${fit}`).toBeGreaterThanOrEqual(0);
      left.splice(at, 1);
      told += 1;
    }
  }
  return { files: withOne, told, rows };
}

describe('the pictures of the menus that fill their box', () => {
  it('the Land view lies on its land\'s picture: every carried file is told it, filling the whole window, and none over a ride (O1503)', () => {
    const files = of('land_view');
    expect(files.length).toBeGreaterThan(0);
    for (const one of files) {
      const who = `land_view/${one.held.name}`;
      const ground = laidIn(one.held.file.elements, (el) => el.name === GROUND).filter((laid) => laid.top);
      expect(ground.length, `${who}: one ground`).toBe(1);
      expect(ground[0]!.address, `${who}: the menus' pack holds no ${ground[0]!.row}`).toBeDefined();
      const told = one.told.filter((art) => art.address === ground[0]!.address);
      expect(told.length, `${who}: the ground is not told ${ground[0]!.address}`).toBe(1);
      expect(told[0]!.fit, who).toBe(FILLS);
      const rect = (told[0]!.item as Item & { rect: { x: number; y: number; width: number; height: number } }).rect;
      expect(rect.x, who).toBeLessThanOrEqual(0);
      expect(rect.y, who).toBeLessThanOrEqual(0);
      expect(rect.x + rect.width, who).toBeGreaterThanOrEqual(one.menus.width);
      expect(rect.y + rect.height, who).toBeGreaterThanOrEqual(one.menus.height);
      // It is the first thing drawn of the file: the fog and the lane lie over it.
      expect(one.menus.items.findIndex((item) => item === told[0]!.item), who).toBe(0);
      expect(one.over.filter((art) => art.address === ground[0]!.address), `${who}: over a ride`).toEqual([]);
    }
    console.log(`menu-pictures-laid: the Land view's ground told the painter in ${files.length} files`);
  });

  it('the saved run\'s land is on the Resume card and on its panel wherever a carried file lays it and the pack holds it (O1598)', () => {
    const counts: Record<string, number> = {};
    for (const screen of screenFolders()) {
      const { told } = heldTo(screen, (el) => CARD.test(el.name) && el.crop === undefined && el.fit === FILLS, FILLS);
      if (told > 0) counts[screen] = told;
    }
    expect(Object.keys(counts).length, 'no screen lays the saved run\'s land').toBeGreaterThan(0);
    console.log(`menu-pictures-laid: the saved run's land told the painter: ${tally(counts)}`);
  });

  it('the Loadout\'s rider tile and each mount\'s tile are told the portrait\'s file of the kit (O1502, the Loadout\'s half)', () => {
    const { files, told, rows } = heldTo('loadout', (el) => el.crop !== undefined && el.fit === FILLS, FILLS);
    expect(files).toBe(of('loadout').length);
    expect(told).toBeGreaterThan(0);
    for (const id of dataTableIds('mounts')) expect(rows.has(CUT_ROW + id), `no tile of the Loadout cuts ${id}`).toBe(true);
    expect([...rows].sort()).toEqual(Object.keys(register.parts).filter((name) => name.startsWith(CUT_ROW)).sort());
    console.log(`menu-pictures-laid: the Loadout's cut tiles: ${files} files, ${rows.size} rows, ${told} told the painter`);
  });

  it('the Stable\'s large well is told its mount\'s picture whole, and the screen of the mount won, which names its figure the same, is told none for it: its ground alone, the land\'s picture where the site holds it (O1502; O2591, the land\'s half)', () => {
    const { files, told, rows } = heldTo('stable', (el) => el.name.startsWith(WELL) && el.crop === undefined && el.fit === WHOLE, WHOLE);
    expect(files).toBeGreaterThan(0);
    expect(told).toBeGreaterThan(0);
    // The well shows a stage of the mount's mutations too (src/ui/item-art.ts: its stall's file, told already): no row of these.
    for (const row of rows) if (rowAddress(row) !== undefined) expect(register.parts[row]?.awaited_by, row).toContain('stable');
    // The other screen that lays `mount art <id>` and `backdrop (painted art)`: a screen over a ride, by the register's own list.
    const others = screenFolders().filter((screen) => screen !== 'stable' && screen !== 'land_view' && of(screen).some(({ held }) => laidIn(held.file.elements, (el) => el.name.startsWith(WELL) || el.name === GROUND).length > 0));
    expect(others.length).toBeGreaterThan(0);
    let landsTold = 0;
    for (const screen of others) {
      expect(register.over_screens, screen).toContain(screen);
      for (const one of of(screen)) {
        // The figure is told none (the mount's half of O2591 waits on its reveal painting, O2616). The one picture
        // told is the land's, at the ground `scene: land painting <land>`, where the menus' pack holds the land's
        // row (the pack alone, never the kit's picture of the Resume card: the lead's ruling pr60 of Dec 10, 2026,
        // 9:10 PM MT, "the ground of Mount won reads the menus pack alone"); over
        // a ride nothing but that is told (that one ground is laid there as well, though it bleeds: src/ui/compose.ts
        // `overScene`, src/ui/menu-pictures.ts `wonGround`).
        const lands = laidIn(one.held.file.elements, (el) => el.name.startsWith(WON_GROUND)).flatMap((laid) => (laid.address === undefined || !PACKED.has(laid.address) ? [] : [laid.address]));
        expect(one.told.map((art) => art.address), `${screen}/${one.held.name}`).toEqual(lands);
        for (const art of one.over) expect(lands, `${screen}/${one.held.name}: over a ride`).toContain(art.address);
        landsTold += lands.length;
      }
    }
    console.log(`menu-pictures-laid: the Stable's well: ${files} files, ${told} told the painter; the figure told none, the land's ground alone (${landsTold} files): ${others.join(', ')}`);
  });

  it('every address told is a file of the site, and none is told on a screen of a ride', () => {
    const ride = new Set(register.screens);
    for (const screen of screenFolders()) {
      for (const one of of(screen)) {
        for (const art of [...one.told, ...one.over]) {
          expect(existsSync(resolve(ROOT, SITE, art.address)), art.address).toBe(true);
          expect(ride.has(screen), `${art.address} on ${screen}`).toBe(false);
        }
      }
    }
  });
});
