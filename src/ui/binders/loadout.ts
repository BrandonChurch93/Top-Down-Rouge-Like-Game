// The binder of the Loadout: the level, the starter and the mount the app will ride with (Phase 1: the first
// ride's, on a new save). No run is on hand on this screen (state is null): everything is read from the
// data. See src/ui/bind.ts for a binder's shape.
import { buildData, firstRideStart } from '../../sim/contract/index';
import type { RunStart } from '../../sim/contract/index';
import { catalogue, levels } from '../../data/index';
import { NO_VALUE, count, each, kids, named, setText, setVars } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { nameOf, words } from '../words';

export const screens = ['loadout'] as const;

/**
 * The start the screen shows. PICK (work/PHASE-1-MAP.md 6.1, "a stand-in with the Greatsword, the horse and
 * Ride"; src/app/core.ts rides firstRideStart's level and loadout from this screen): the start of
 * firstRideStart, on a new save: its starter and its mount are the only ones owned.
 */
export function shownStart(): RunStart {
  return firstRideStart(buildData());
}

const EQUIPPED = 'menu.loadout.equipped';
const PRICE = 'menu.store.price';
/** The children a tile has by its state and not by what it shows: taken from the sample tile of that state. */
const MARKS = ['padlock', 'gold rim'] as const;
const tail = (k: LayoutElement, word: string): boolean => k.name.endsWith(` ${word}`);
const isMark = (k: LayoutElement): boolean => MARKS.some((w) => tail(k, w));
const isStateLine = (k: LayoutElement): boolean => k.text_key === EQUIPPED || k.text_key === PRICE;
/** The name a tile shows: "tile mount Giant Boar" shows "Giant Boar". */
export const shownOn = (tile: LayoutElement, kind: 'mount' | 'starter'): string => tile.name.slice(`tile ${kind} `.length);
export const tilesOf = (elements: LayoutElement[], kind: 'mount' | 'starter'): LayoutElement[] =>
  [...each(elements)].filter((el) => el.name.startsWith(`tile ${kind} `));

type Loose = LayoutElement & Record<string, unknown>;
/** Give an element the look of a sample, keeping its own place, name and children. */
function wear(el: LayoutElement, model: LayoutElement): void {
  const { box, name, children } = el;
  const loose = el as Loose;
  for (const k of Object.keys(loose)) delete loose[k];
  const { children: _theirs, ...look } = structuredClone(model);
  Object.assign(loose, look, { box, name });
  if (children !== undefined) el.children = children;
}
/** Give a tile the state of a sample tile: its look, its state line and its marks; what it shows stays its own. */
function dress(tile: LayoutElement, model: LayoutElement): void {
  const prefix = tile.name.slice('tile '.length);
  wear(tile, model);
  const own = kids(tile).filter((k) => !isMark(k));
  const line = kids(model).find(isStateLine);
  for (const k of own) if (isStateLine(k) && line !== undefined) wear(k, line);
  for (const mark of kids(model).filter(isMark)) {
    const word = MARKS.find((w) => tail(mark, w))!;
    const made = { ...structuredClone(mark), name: `${prefix} ${word}` };
    // A rim lies over the picture and under the words, as on its sample; a padlock lies over all.
    const at = own.findIndex((k) => tail(k, 'picture'));
    if (word === 'gold rim' && at >= 0) own.splice(at + 1, 0, made);
    else own.push(made);
  }
  tile.children = own;
}
/**
 * Among the tiles, show `chosen` as the sample's chosen tile and every other as a sample tile that is not.
 * Gives the tile the sample chose and the tile now chosen (the same one where the sample's choice stands).
 */
function choose(tiles: LayoutElement[], chosen: LayoutElement | undefined, isChosen: (t: LayoutElement) => boolean): { was: LayoutElement; now: LayoutElement } | null {
  const was = tiles.find(isChosen);
  const other = tiles.find((t) => !isChosen(t));
  if (was === undefined || chosen === undefined) return null;
  if (chosen === was || other === undefined) return { was, now: was };
  const [wasModel, otherModel] = [structuredClone(was), structuredClone(other)];
  dress(chosen, wasModel);
  dress(was, otherModel);
  return { was: wasModel, now: chosen };
}

/** The mounts: the tile of the mount ridden is the chosen one, under the tick; every other is locked. */
export function showMount(elements: LayoutElement[], mount: string): void {
  const shown = nameOf(mount);
  const tiles = tilesOf(elements, 'mount');
  const moved = choose(tiles, tiles.find((t) => shownOn(t, 'mount') === shown), (t) => !kids(t).some((k) => tail(k, 'padlock')));
  const tick = named(elements, 'worn tick badge');
  if (moved !== null && moved.was.box && moved.now.box && tick?.box) {
    const [x, y, ...rest] = tick.box;
    tick.box = [x! + moved.now.box[0]! - moved.was.box[0]!, y! + moved.now.box[1]! - moved.was.box[1]!, ...rest];
  }
  // The mount in focus: one line of name and state, or (at the larger text sizes) the name over its state.
  setVars(elements, 'menu.loadout.mount_line', { mount: shown, state: words(EQUIPPED) });
  const focus = named(elements, 'mount in focus');
  if (focus !== null && focus.name_id !== undefined) focus.name_id = mount;
}

/** The price of a weapon at the Store, from the catalogue's row of it. */
export function priceOf(id: string): number | null {
  const cell = catalogue['Store and Outfitter / Weapons']?.items[id]?.['Price (gold)'];
  return cell !== undefined && typeof cell.value === 'number' ? cell.value : null;
}

/** The starters: the starter carried is Equipped under the gold rim; every other shows its price at the Store. */
export function showStarter(elements: LayoutElement[], starter: string): void {
  const shown = nameOf(starter);
  const tiles = tilesOf(elements, 'starter');
  choose(tiles, tiles.find((t) => shownOn(t, 'starter') === shown), (t) => kids(t).some((k) => k.text_key === EQUIPPED));
  const ids = catalogue['Store and Outfitter / Weapons']?.order ?? [];
  for (const tile of tiles) {
    const id = ids.find((i) => nameOf(i) === shownOn(tile, 'starter'));
    const price = id === undefined ? null : priceOf(id);
    for (const k of kids(tile)) if (k.text_key === PRICE) k.vars = { ...k.vars, price: price === null ? NO_VALUE : count(price) };
  }
}

export const bind: Binder = (elements) => {
  const start = shownStart();
  const level = buildData().level(start.level);
  const land = levels.find((l) => l.number === level.land);
  // The wallet: PICK (src/app/store.ts keeps no gold in Phase 1, work/PHASE-1-MAP.md 6): the layouts' mark of no value.
  setText(named(elements, 'wallet'), NO_VALUE);
  if (land !== undefined) setVars(elements, 'menu.main.land_line', { land: land.name, level: level.level });
  showMount(elements, start.loadout.mount);
  showStarter(elements, start.loadout.starter);
};
