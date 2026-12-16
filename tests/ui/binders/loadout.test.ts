// The Loadout's binder: the level, the starter and the mount of the start the app rides, from the data.
// Every expectation is read from the data or from the layout as carried.
import '../fit/limit-files';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { catalogue, levels } from '../../../src/data/index';
import { buildData, firstRideStart } from '../../../src/sim/contract/index';
import { bind, priceOf, screens, showMount, showStarter, shownOn, shownStart, tilesOf } from '../../../src/ui/binders/loadout';
import { wearPortraits } from '../../../src/ui/binders/g2/portraits';
import { NO_VALUE, count, named } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { nameOf, words } from '../../../src/ui/words';

const FAMILIES = ['computer', 'ipad', 'upright_phone', 'sideways_phone'] as const;
const TEXT_SIZES = ['', '_t125', '_t150'] as const;
const MOMENTS = ['save_a', 'focus_ride_out'] as const;
const layout = (moment: string, family: string = FAMILIES[0], size = ''): LayoutFile =>
  JSON.parse(readFileSync(new URL(`../../../src/ui/layouts/loadout/${moment}_${family}${size}.json`, import.meta.url), 'utf8')) as LayoutFile;
const every = (): LayoutFile[] => MOMENTS.flatMap((moment) => FAMILIES.flatMap((family) => TEXT_SIZES.map((size) => layout(moment, family, size))));
/** The names of the files the walk of `every` reads, as the three lists make them. */
const WALKED: readonly string[] = MOMENTS.flatMap((moment) => FAMILIES.flatMap((family) => TEXT_SIZES.map((size) => `${moment}_${family}${size}.json`)));
/** The folder's files the walk does not read, but those of a moment the build made and no one approved: its name says so (`foundMoment`, src/ui/binders/loadout.ts; src/ui/binders/g2/turn.ts). */
const unread = (): string[] => readdirSync(new URL('../../../src/ui/layouts/loadout/', import.meta.url)).filter((name) => !name.includes('_not_approved_') && !WALKED.includes(name)).sort();
const boundOf = (file: LayoutFile): LayoutElement[] => {
  const elements = structuredClone(file.elements);
  bind(elements, { screen: 'loadout', state: null, ui: freshRunUi(), file });
  return elements;
};
const said = (el: LayoutElement): string => (el.text_key !== undefined ? words(el.text_key, el.vars) : el.name_id !== undefined ? nameOf(el.name_id) : el.text ?? '');
const kid = (tile: LayoutElement, end: string): LayoutElement | undefined => (tile.children ?? []).find((k) => k.name.endsWith(` ${end}`));
const stateLine = (tile: LayoutElement): LayoutElement | undefined => (tile.children ?? []).find((k) => k.text_key === 'menu.loadout.equipped' || k.text_key === 'menu.store.price');
/** A tile's look: all of it but its place, its name, its note and what it holds. */
const look = (tile: LayoutElement): string => {
  const { box: _b, name: _n, children: _c, ...rest } = tile as LayoutElement & { note?: unknown };
  delete rest.note;
  return JSON.stringify(Object.entries(rest).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
};
const between = (a: LayoutElement, b: LayoutElement): number[] => [a.box![0]! - b.box![0]!, a.box![1]! - b.box![1]!];

const STABLE = catalogue['Stable']!.order;
const STORE = catalogue['Store and Outfitter / Weapons']!;

/** A carried tile's picture as the binder leaves it: laid for the kit's head portrait where the page binds it (rows O1502, s2aq; ./g2/portraits.ts). */
const worn = (tile: LayoutElement, asBound: boolean): LayoutElement => {
  const made = structuredClone(tile);
  if (asBound) wearPortraits([made]);
  return kid(made, 'picture')!;
};
/** The mounts as they must stand with `mount` ridden, against the file as carried. */
function expectMounts(elements: LayoutElement[], file: LayoutFile, mount: string, asBound = false): void {
  const sample = tilesOf(file.elements, 'mount');
  const sampleChosen = sample.find((t) => kid(t, 'padlock') === undefined)!;
  const sampleLocked = sample.find((t) => kid(t, 'padlock') !== undefined)!;
  expect(look(sampleChosen)).not.toBe(look(sampleLocked));
  const tiles = tilesOf(elements, 'mount');
  expect(tiles.map((t) => shownOn(t, 'mount'))).toEqual(STABLE.map(nameOf));
  tiles.forEach((tile, i) => {
    const is = STABLE[i] === mount;
    expect(look(tile)).toBe(look(is ? sampleChosen : sampleLocked));
    expect(kid(tile, 'padlock') === undefined).toBe(is);
    expect(kid(tile, 'gold rim') !== undefined).toBe(is && kid(sampleChosen, 'gold rim') !== undefined);
    expect(kid(tile, 'picture')).toEqual(worn(sample[i]!, asBound));
    expect(tile.box).toEqual(sample[i]!.box);
  });
  const chosen = tiles[STABLE.indexOf(mount)]!;
  expect(between(named(elements, 'worn tick badge')!, chosen)).toEqual(between(named(file.elements, 'worn tick badge')!, sampleChosen));
  // One line of name and state, or the name over its state: as the file carries it.
  const state = named(elements, 'mount in focus state');
  const line = words('menu.loadout.mount_line', { mount: nameOf(mount), state: words('menu.loadout.equipped') });
  expect(said(named(elements, 'mount in focus')!)).toBe(state === null ? line : nameOf(mount));
  if (state !== null) expect(said(state)).toBe(words('menu.loadout.equipped'));
}

/** The starters as they must stand with `starter` carried, against the file as carried. */
function expectStarters(elements: LayoutElement[], file: LayoutFile, starter: string): void {
  const sample = tilesOf(file.elements, 'starter');
  const sampleWorn = sample.find((t) => stateLine(t)?.text_key === 'menu.loadout.equipped')!;
  const tiles = tilesOf(elements, 'starter');
  expect(tiles.length).toBe(sample.length);
  expect(tiles.filter((t) => shownOn(t, 'starter') === nameOf(starter)).length).toBe([starter].length);
  tiles.forEach((tile, i) => {
    const id = STORE.order.find((w) => nameOf(w) === shownOn(tile, 'starter'))!;
    const is = id === starter;
    expect(said(stateLine(tile)!)).toBe(is ? words('menu.loadout.equipped') : words('menu.store.price', { price: count(priceOf(id)!) }));
    expect(kid(tile, 'gold rim') !== undefined).toBe(is && kid(sampleWorn, 'gold rim') !== undefined);
    expect(look(tile)).toBe(look(is ? sampleWorn : sample.find((t) => t !== sampleWorn)!));
    expect(kid(tile, 'picture')).toEqual(kid(sample[i]!, 'picture'));
    expect(stateLine(tile)!.box).toEqual(stateLine(sample[i]!)!.box);
    expect(tile.box).toEqual(sample[i]!.box);
  });
}

describe('the binder of the Loadout', () => {
  const start = shownStart();
  const level = buildData().level(start.level);
  const land = levels.find((l) => l.number === level.land)!;

  it('is found by its file, and shows the start the app rides: the first ride\'s', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    expect(start).toEqual(firstRideStart(buildData()));
  });

  it('the land and level line and the wallet, in every moment that does not bear the mark not_approved, every family and text size', () => {
    // The walk is whole but for the moments of the mark not_approved, which no line of this file walks: the three lists make every other file of the folder.
    expect(unread()).toEqual([]);
    for (const file of every()) {
      const elements = boundOf(file);
      expect(said(named(elements, 'land and level')!)).toBe(words('menu.main.land_line', { land: land.name, level: level.level }));
      expect(said(named(elements, 'wallet')!)).toBe(NO_VALUE);
    }
  });

  it('the start\'s mount is the one chosen, under the tick, and named Equipped; every other of the Stable is locked', () => {
    for (const file of every()) expectMounts(boundOf(file), file, start.loadout.mount, true);
  });

  it('the start\'s starter is Equipped; every other shows its price of the Store\'s table', () => {
    for (const file of every()) expectStarters(boundOf(file), file, start.loadout.starter);
    // The binder's price of each starter the tiles show is the table's own.
    const shown = new Set(every().flatMap((file) => tilesOf(file.elements, 'starter').map((tile) => STORE.order.find((w) => nameOf(w) === shownOn(tile, 'starter'))!)));
    for (const id of shown) expect(priceOf(id), id).toBe(STORE.items[id]!['Price (gold)']!.value);
  });

  it('any mount of the Stable ridden moves the choice, the tick and the name to its tile', () => {
    for (const file of every()) {
      for (const mount of STABLE) {
        const elements = structuredClone(file.elements);
        showMount(elements, mount);
        expectMounts(elements, file, mount);
      }
    }
  });

  it('any starter shown carried moves Equipped and the rim to its tile, and prices the others', () => {
    for (const file of every()) {
      const starters = tilesOf(file.elements, 'starter').map((t) => STORE.order.find((w) => nameOf(w) === shownOn(t, 'starter'))!);
      // The rim has a tile to move from: the starter the file carries as worn bears one.
      expect(kid(tilesOf(file.elements, 'starter').find((t) => stateLine(t)?.text_key === 'menu.loadout.equipped')!, 'gold rim')).toBeDefined();
      expect(starters).toContain(start.loadout.starter);
      for (const starter of starters) {
        const elements = structuredClone(file.elements);
        showStarter(elements, starter);
        expectStarters(elements, file, starter);
      }
    }
  });

  it('leaves the file untouched, and a screen opened from outside as its file stands', () => {
    const file = layout('save_a');
    const before = JSON.stringify(file);
    expect(bound('loadout', file, null, freshRunUi(), true)).not.toBe(file);
    expect(JSON.stringify(file)).toBe(before);
    expect(bound('loadout', file, null, freshRunUi(), false)).toBe(file);
  });
});
