// THE PICTURES OF THE MENUS DRAWN BY NOTHING (work/OWED.md rows O1501, O2114, O1502; the screens' app builder's
// brief of Dec 10, 2026, 2:04 AM MT: "FIRST HEAD (O1501, O2114, O1502) ... NEW src/ui/menu-pictures.ts,
// src/ui/item-art.ts (the one call in artAddress)"; "No id typed"; "a land or a mount with no picture in the
// pack stays the plate and is told").
//
// SEEN in the carried files: a layout names the knight's picture `art/cache/knight.webp` (or a larger cut of it)
// on the Loadout's plinth and as the knight's marker of the Land view and of the World Map, and each mount's
// `art/cache/<the mount's id>.webp` on the Stable's tiles, each whole in its box. The site holds those pictures
// under names of their own: the menus' pack (public/assets/pictures/pack.json, `sheets[].name`: `picture.<id>`)
// and the kit's register (public/assets/ui/kit/register.json, `parts`: `picture.<id>` the body whole,
// `portrait.<id>` its head for a place that cuts it; pipeline/art/ui_kit.mjs `PLACED`). No file of the page
// gave such a place an address, so each stood a bare plate.
//
// Held here: the composer tells the painter the address of the row's own file at each such place, in every
// carried file; every address told is a file of the site; a row of the kit is told on no screen but those the
// register says await it; no place that is none of these is told one; a place that cuts its picture reads the
// portrait's row; a place whose picture no pack holds stays the plate and its name is told.
// Every id is read (the data's mounts, the packs' own rows, the layouts' own pictures); none is typed.
// NOT HELD HERE: a look. The rows of the kit say `not approved` and the recipe of the pack `working pick`:
// these are working looks until the look sample is approved.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { dataTableIds } from '../../src/data/index';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { artAddress } from '../../src/ui/item-art';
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
/** The menus' pack and where the site keeps its files (pipeline/art/PACK.md l.540: "`public/assets/pictures/<id>.webp`"). */
const PICTURES_AT = 'assets/pictures/';
const PACK = 'pack.json';
/** The kit's register (src/ui/kit-register.ts `REGISTER_FILE`). */
const REGISTER = 'public/assets/ui/kit/register.json';
/** The heads of the rows' names (pipeline/art/ui_kit.mjs l.363: "`picture.<id>` stands where an element lays the body whole"; l.367: "`portrait.<id>` where an element lays it with a `crop`"). */
const WHOLE_ROW = 'picture.';
const CUT_ROW = 'portrait.';
/** The picture a layout names, and its id without the tail of a larger cut (pipeline/art/ui_kit.mjs `PICTURED`). */
const PICTURED = /^art\/cache\/(.+?)(?:_\d+)?\.webp$/;
/** The fit of a picture laid whole in its box (research/round7/compose/SCHEMA.md l.95). */
const WHOLE = 'contain';

/**
 * The places, by the names the carried files give them (READ on the files; the rows' own words): the Loadout's
 * plinth (O1501: "the figure `preview rider, mount and weapon`"), the knight's marker (O2114; game-plan/
 * SCREENS-menus.md l.500: "with the knight behind and above the open level's seal"; l.499: "The little knight
 * marker is drawn"), a tile of the Stable (pipeline/art/ui_kit.mjs `STALL`: "a tile `tile ...`").
 */
const PLINTH = 'preview rider, mount and weapon';
const MARKER = 'knight marker';
const TILE = 'tile ';
/** The Stable's large well (`mount art <id>`): a place on the Stable alone, known by the screen (src/ui/menu-pictures.ts `WELL`). */
const WELL = 'mount art ';
const STABLE = 'stable';
const placed = (name: string, screen: string): boolean => name === PLINTH || name.startsWith(MARKER) || name.startsWith(TILE) || (screen === STABLE && name.startsWith(WELL));
/** A picture that fills its box (research/round7/compose/SCHEMA.md l.95) is held by tests/ui/menu-pictures-fill.test.ts, not here. */
const FILLS = 'cover';

interface Sheet { file: string; name: string; width: number; height: number }
interface Row { file?: string; awaited_by?: string[]; status?: string }
const sheets = (JSON.parse(readFileSync(resolve(ROOT, SITE, PICTURES_AT, PACK), 'utf8')) as { sheets: Sheet[] }).sheets;
const register = JSON.parse(readFileSync(resolve(ROOT, REGISTER), 'utf8')) as { parts: Record<string, Row>; screens: string[]; over_screens: string[] };
/** The address of a row's file by its name: the menus' pack first, then the kit; undefined where neither holds it. */
function rowAddress(name: string): string | undefined {
  const sheet = sheets.find((one) => one.name === name);
  if (sheet !== undefined) return PICTURES_AT + sheet.file;
  const row = register.parts[name];
  return row?.file === undefined ? undefined : addressOf(row.file);
}
/** Every address of a picture of the menus: the pack's, and the kit's rows of the two heads. */
const MENU_ADDRESSES = new Map<string, string>([
  ...sheets.map((one): [string, string] => [PICTURES_AT + one.file, one.name]),
  ...Object.entries(register.parts).flatMap(([name, row]): [string, string][] => ((name.startsWith(WHOLE_ROW) || name.startsWith(CUT_ROW)) && row.file !== undefined ? [[addressOf(row.file), name]] : [])),
]);

/** A place as a layout lays it: its row's name, the address of the row's file, and whether a pane may hide it. */
interface Laid { el: LayoutElement; row: string; address: string | undefined; paned: boolean }
function laidIn(elements: readonly LayoutElement[], screen: string, paned = false, out: Laid[] = []): Laid[] {
  for (const el of elements) {
    if (el.hidden === true) continue;
    const id = el.picture !== undefined && el.part === undefined && el.fit === WHOLE && el.crop === undefined && placed(el.name, screen) ? PICTURED.exec(el.picture)?.[1] : undefined;
    if (id !== undefined) out.push({ el, row: WHOLE_ROW + id, address: rowAddress(WHOLE_ROW + id), paned });
    laidIn(el.children ?? [], screen, paned || el.clip !== undefined, out);
  }
  return out;
}

/**
 * A file as the page composes it: outside a ride (`over` false: the menus, where every place of these stands)
 * or over one (src/app/game.ts: `overScene: core.state() !== null`), where the stand-in of the field is left out.
 */
function composedOf(file: LayoutFile, over: boolean): Item[] {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: over, words, nameOf, deviceScale: win.deviceScale }).items;
}
/** The pictures of the menus the painter is told of a file to lay whole, in their order (one that fills its box is not counted here). */
const toldOf = (items: readonly Item[]): { address: string; item: Item }[] =>
  items.flatMap((item) => (item.kind !== 'text' && item.art !== undefined && (item.art as { fit?: string }).fit !== FILLS && MENU_ADDRESSES.has(item.art.address) ? [{ address: item.art.address, item }] : []));

/** Every carried file, read and composed once each way: what it lays of the places, and what the painter is told outside a ride (`told`) and over one (`over`). */
interface Walked { held: Held; laid: Laid[]; told: { address: string; item: Item }[]; over: { address: string; item: Item }[] }
let walked: Walked[] | null = null;
function walk(): Walked[] {
  walked ??= screenFolders().flatMap(layoutsOf).map((held) => ({ held, laid: laidIn(held.file.elements, held.screen), told: toldOf(composedOf(held.file, false)), over: toldOf(composedOf(held.file, true)) }));
  return walked;
}
/** The files of a screen, with the count of them. */
const of = (screen: string): Walked[] => walk().filter(({ held }) => held.screen === screen);

/**
 * Every place in the open of a file is told its row's address, and nothing more is told than the places hold
 * (one under a pane is told where the pane has it in sight). Answers how many were told.
 */
function heldTo(one: Walked, when: (laid: Laid) => boolean): number {
  const who = `${one.held.screen}/${one.held.name}`;
  const mine = one.laid.filter(when);
  const left = one.told.map((art) => art.address);
  let told = 0;
  for (const laid of mine.filter((l) => !l.paned)) {
    expect(laid.address, `${who} ${laid.row}: no row of that name in the menus' pack or the kit`).toBeDefined();
    const at = left.indexOf(laid.address!);
    expect(at, `${who} ${laid.el.name}: not told ${laid.address}`).toBeGreaterThanOrEqual(0);
    left.splice(at, 1);
    told += 1;
  }
  for (const laid of mine.filter((l) => l.paned)) {
    const at = laid.address === undefined ? -1 : left.indexOf(laid.address);
    if (at >= 0) { left.splice(at, 1); told += 1; }
  }
  return told;
}

describe('the pictures of the menus at the places the carried files name them', () => {
  it('the Loadout\'s plinth is told the knight\'s picture of the menus\' pack, in every carried file that lays it (O1501)', () => {
    const counts: Record<string, number> = {};
    for (const one of walk()) {
      const n = heldTo(one, (laid) => laid.el.name === PLINTH);
      if (n > 0) counts[one.held.screen] = (counts[one.held.screen] ?? 0) + n;
    }
    const loadout = of('loadout');
    expect(loadout.length).toBeGreaterThan(0);
    expect(counts.loadout, 'every carried file of the Loadout lays the plinth\'s figure').toBe(loadout.length);
    // The row is the menus' pack's own: its file lies in the pack's folder.
    for (const one of loadout) for (const laid of one.laid.filter((l) => l.el.name === PLINTH)) expect(laid.address?.startsWith(PICTURES_AT), `${one.held.name} ${laid.row}`).toBe(true);
    console.log(`menu-pictures: the plinth's figure told the painter: ${tally(counts)}`);
  });

  it('the knight\'s marker of the Land view is told the same picture in every carried file, and that of the World Map where it is in sight (O2114)', () => {
    const counts: Record<string, number> = {};
    for (const one of walk()) {
      const n = heldTo(one, (laid) => laid.el.name.startsWith(MARKER));
      if (n > 0) counts[one.held.screen] = (counts[one.held.screen] ?? 0) + n;
    }
    const land = of('land_view');
    expect(land.length).toBeGreaterThan(0);
    expect(counts.land_view, 'every carried file of the Land view lays the marker').toBe(land.length);
    expect(counts.world_map ?? 0).toBeGreaterThan(0);
    console.log(`menu-pictures: the knight's marker told the painter: ${tally(counts)}`);
  });

  it('each tile of the Stable is told its mount\'s picture of the kit, for every mount of the data (O1502, the Stable\'s half)', () => {
    const mounts = dataTableIds('mounts');
    expect(mounts.length).toBeGreaterThan(0);
    for (const id of mounts) expect(rowAddress(WHOLE_ROW + id), `the kit holds no ${WHOLE_ROW}${id}`).toBeDefined();
    const stable = of('stable');
    expect(stable.length).toBeGreaterThan(0);
    const seen = new Set<string>();
    let told = 0;
    let open = 0;
    for (const one of stable) {
      const tiles = one.laid.filter((l) => l.el.name.startsWith(TILE));
      expect(tiles.map((l) => l.row).sort(), one.held.name).toEqual(mounts.map((id) => WHOLE_ROW + id).sort());
      open += tiles.filter((l) => !l.paned).length;
      told += heldTo(one, (laid) => laid.el.name.startsWith(TILE));
      for (const art of one.told) seen.add(art.address);
    }
    expect(told).toBeGreaterThan(0);
    // Across the Stable's files every mount's picture is told at least once.
    for (const id of mounts) expect(seen.has(rowAddress(WHOLE_ROW + id)!), `${WHOLE_ROW}${id} is told in no file of the Stable`).toBe(true);
    console.log(`menu-pictures: the Stable's tiles: ${stable.length} files, ${mounts.length} mounts, ${open} tiles in the open, ${told} told the painter`);
  });

  it('every address told is a file of the site, and a row of the kit is told on no screen but those its row says await it', () => {
    const told = new Map<string, Set<string>>();
    for (const one of walk()) for (const art of [...one.told, ...one.over]) told.set(art.address, (told.get(art.address) ?? new Set()).add(one.held.screen));
    expect(told.size).toBeGreaterThan(0);
    for (const [address, screens] of told) {
      expect(existsSync(resolve(ROOT, SITE, address)), address).toBe(true);
      const awaited = register.parts[MENU_ADDRESSES.get(address)!]?.awaited_by;
      if (awaited !== undefined) expect([...screens].filter((screen) => !awaited.includes(screen)), `${address} on screens that do not await it`).toEqual([]);
    }
    // No screen of a ride is told a picture of the menus (the register's own list of a ride's screens).
    const ride = new Set(register.screens);
    for (const [address, screens] of told) expect([...screens].filter((screen) => ride.has(screen)), `${address} on a ride's screen`).toEqual([]);
  });

  it('no place that is none of these is told a picture of the menus, in any carried file', () => {
    for (const one of walk()) {
      for (const told of [one.told, one.over]) {
        const left = told.map((art) => art.address);
        for (const laid of one.laid) { const at = laid.address === undefined ? -1 : left.indexOf(laid.address); if (at >= 0) left.splice(at, 1); }
        expect(left, `${one.held.screen}/${one.held.name}`).toEqual([]);
      }
    }
  });

  it('a place that cuts its picture reads the portrait\'s row of the kit: the rider\'s tile and each mount\'s of the Loadout (O1502, the seam alone: the composer lays no cut picture yet)', () => {
    const rows = [...new Set(of('loadout').flatMap(({ held }) => {
      const out: string[] = [];
      const each = (elements: readonly LayoutElement[]): void => {
        for (const el of elements) {
          const id = el.picture !== undefined && el.crop !== undefined ? PICTURED.exec(el.picture)?.[1] : undefined;
          if (id !== undefined) { expect(rowAddress(CUT_ROW + id), `${held.name} ${el.name}: the kit holds no ${CUT_ROW}${id}`).toBeDefined(); expect(artAddress(el), `${held.name} ${el.name}`).toBe(rowAddress(CUT_ROW + id)); out.push(CUT_ROW + id); }
          each(el.children ?? []);
        }
      };
      each(held.file.elements);
      return out;
    }))].sort();
    expect(rows).toEqual([...Object.keys(register.parts).filter((name) => name.startsWith(CUT_ROW))].sort());
    for (const id of dataTableIds('mounts')) expect(rows, id).toContain(CUT_ROW + id);
  });

  it('a place whose picture no pack holds stays the plate, and the name of the row it lacks is told', async () => {
    const { menuPicture } = await import('../../src/ui/menu-pictures');
    const tile = of('stable')[0]!.laid.find((l) => l.el.name.startsWith(TILE))!;
    // As it stands: the row and its address.
    expect(menuPicture(tile.el)).toEqual({ row: tile.row, address: tile.address });
    // With a register that holds no such row: no address, the row's name told; and the page's own answer is none.
    const without = { version: 1, fonts: {}, parts: {} };
    expect(menuPicture(tile.el, without)).toEqual({ row: tile.row, address: null });
    // An element that is no place of the menus' pictures (the same picture under another name) is none.
    expect(menuPicture({ ...tile.el, name: `rider on the ${tile.el.name.slice(TILE.length)}` })).toBeNull();
    expect(artAddress({ ...tile.el, name: `rider on the ${tile.el.name.slice(TILE.length)}` })).toBeNull();
  });
});
