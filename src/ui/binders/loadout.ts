// The binder of the Loadout: the level, the starter and the mount the app will ride with (Phase 1: the first
// ride's, on a new save). No run is on hand on this screen (state is null): everything is read from the
// data. See src/ui/bind.ts for a binder's shape.
import { buildData, firstRideStart } from '../../sim/contract/index';
import type { RunStart } from '../../sim/contract/index';
import { factsOf } from '../../sim/weapons/recipes';
import { catalogue, levels, unlockOf } from '../../data/index';
import { NO_VALUE, count, each, find, kids, named, setText, setVars } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement, LayoutFile } from '../layouts';
import { showItem } from '../item-art';
import { nameOf, words } from '../words';
import type { Step } from '../road';
import type { Kept } from './g2/account';
import { clearedOf, hasRun, levelName, openLevel } from './g2/account';
import { DEED, OPENS } from './g2/deeds';
import { firstRide, rideStep } from './g2/ride';
import { mountedFigure, turnPlinth, wearPortraits } from './g2/portraits';
import { mountLock } from './g2/mount-lock';
import { dressPreview } from './g2/loadout-rider';
import { STANDS, standTurned, turnOf, turnView } from './g2/turn';
import { viewIn } from './g2/view';
import { walleted } from './g2/wallet';
import { MOUNTS, mountOf, openWell } from './stable';
import { pointed } from './g2/pointed';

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

// ---- the road: the view of an account, and what a press asks (src/ui/road.ts) --------------------------------

/** What the Loadout reads of the account, and what is picked on it. */
export interface LoadoutView {
  gold: number;
  /** The level to ride, as the rules name it (the land's code, a full stop, the level). */
  level: string;
  /** The starter and the mount equipped: the ride's. */
  starter: string;
  mount: string;
  look?: Kept['look'];
  /** The starters owned and the mounts won, by id. */
  starters: readonly string[];
  mounts: readonly string[];
  /** The mount in focus where it is not the one ridden (a locked mount pressed): the focus line names it. */
  focus: string | null;
  /** Whether a ride is saved: RIDE OUT then asks before it replaces it. */
  run: boolean;
  /** The turn of the figure on its plinth (./g2/turn). */
  turn?: number;
  /** The found weapons for sale: revealed and not bought, by id, in the catalogue's order (`FOUND`). None where it is not told. */
  found?: readonly string[];
  /** Purchased discoveries no longer have sale tiles. */
  foundOwned?: readonly string[];
}

/** The starters of the Loadout: the weapons of the Store the data tells are starters (`unlockOf(id).starter`), in the catalogue's order. */
export const STARTERS: readonly string[] = (catalogue['Store and Outfitter / Weapons']?.order ?? []).filter((id) => unlockOf(id).starter);
/** The control of a tile: the id its name gives it (src/ui/compose.ts, controlId). */
export const tileControl = (kind: 'mount' | 'starter', id: string): string => `tile ${kind} ${nameOf(id)}`.toLowerCase().replace(/[^a-z0-9]+/g, '_');
/**
 * The weapons a level reveals and the Store then sells: the catalogue's weapons that are no starters, in its
 * order (research/round7/compose/screens/loadout.py, `findable`, reads them so).
 */
export const FOUND: readonly string[] = (catalogue['Store and Outfitter / Weapons']?.order ?? []).filter((id) => !unlockOf(id).starter);
/** The found weapons a view has for sale. */
export const foundOf = (view: LoadoutView): readonly string[] => view.found ?? [];
/** The control of a found weapon's BUY. Every BUY says the same word, so each is named by its weapon (src/ui/compose.ts, controlId). */
export const buyControl = (id: string): string => `BUY ${nameOf(id)}`.toLowerCase().replace(/[^a-z0-9]+/g, '_');
const FOUND_TILE = 'tile found ';
const FOUND_NONE = 'menu.store.found_none';
/** The moment of the Loadout at rest: the planning's, with no found weapon for sale (game-plan/SCREENS-menus.md l.501, Save A). */
const REST = 'save_a';
/** The build's moment of the Loadout with `n` found weapons for sale (pipeline/compose/moments/loadout.py, `_found`; not approved). */
export const foundMoment = (n: number): string => `found_${n}_not_approved`;
/**
 * The moment whose file shows a view (the keeper's row O196, the Loadout's half): the build's moment of as many
 * found weapons as the view has for sale, where `moments`, the moments the screen holds in this window, has
 * it; else the resting layout, whose empty row distinguishes no discoveries from all discoveries owned.
 */
export function momentOf(view: LoadoutView, moments: readonly string[] = []): string {
  const n = foundOf(view).length, own = foundMoment(n);
  return n > 0 && moments.includes(own) ? own : REST;
}
const hide = (el: LayoutElement, hidden: boolean): void => { if (hidden) el.hidden = true; else delete el.hidden; };
/**
 * The found weapons for sale, on the file's own tiles (row O196; exact-rules l.71, E3: "add the weapon to the
 * Armoury and Store and Loadout sale"; SCREENS-menus.md l.21: "found weapons show a separate `BUY` outside that
 * tray"; l.582: "The starters and the found weapons carry their names and prices on their tiles"). A file lays
 * a weapon as its tile (its picture; its name and its price inside it, or beside it where the names ask the
 * room) and its BUY beside the tile; every piece is named by the weapon it was composed with. The k-th tile
 * shows the k-th weapon for sale: its pieces take the weapon's name in their own, its picture, its name, its
 * price at the Store, and its BUY the control of that weapon. `first`, the weapon a prompt over the screen is
 * buying, stands on the first tile.
 * PICK (rule 24; a prompt's file holds the Loadout of Save B, two found weapons, and of Save A, none: one
 * composed Loadout under every prompt): under a prompt the weapons beyond the file's tiles are not shown, a
 * tile beyond the weapons for sale is hidden, and the line that none is revealed is hidden where one is.
 */
function showFound(elements: LayoutElement[], view: LoadoutView, first?: string): void {
  const found = foundOf(view);
  const all = [...each(elements)];
  const none = find(elements, (el) => el.text_key === FOUND_NONE);
  if (none !== null) hide(none, found.length > 0);
  const owned = view.foundOwned;
  if (!found.length && owned?.length) {
    const label = owned.length === 1 ? nameOf(owned[0]!) : count(owned.length);
    setText(none, `${words(OWNED)}: ${label}`);
  }
  const order = first !== undefined && found.includes(first) ? [first, ...found.filter((id) => id !== first)] : found;
  // Every tile's pieces are found by the sample's name before any is renamed: a weapon may take the tile of another that is shown as well.
  const sets = all.filter((el) => el.name.startsWith(FOUND_TILE)).map((tile) => {
    const was = tile.name.slice(FOUND_TILE.length);
    const whole = new Set([tile.name, `BUY ${was}`, `found name ${was}`, `found price ${was}`]);
    return { was, pieces: all.filter((el) => whole.has(el.name) || el.name.startsWith(`found ${was} `)) };
  });
  sets.forEach(({ was, pieces }, k) => {
    const id = order[k];
    for (const el of pieces) {
      hide(el, id === undefined);
      if (id === undefined) continue;
      el.name = el.name.replace(was, nameOf(id));
      showItem(el, id);
      if (el.name_id !== undefined) el.name_id = id;
      if (el.text_key === PRICE) { const price = priceOf(id); el.vars = { ...el.vars, price: price === null ? NO_VALUE : count(price) }; }
      if (el.name === `BUY ${nameOf(id)}`) el.control = buyControl(id);
    }
  });
}
export const RIDE_OUT = 'menu.loadout.ride_out';
export const OUTFITTER = 'menu.loadout.outfitter';
const OWNED = 'menu.loadout.owned';
const MOUNT_LOCK = 'menu.loadout.mount_lock';

const landOfLevel = (level: string): string => level.slice(0, level.lastIndexOf('.'));
const numberOfLevel = (level: string): number => Number(level.slice(level.lastIndexOf('.') + 1));
/** The state of a mount in the focus line: Equipped, Owned, or the lord to beat (game-plan/SCREENS-menus.md l.583, LR243). */
function mountState(view: LoadoutView, id: string): { key: string; vars?: Record<string, string> } {
  if (id === view.mount) return { key: EQUIPPED };
  if (view.mounts.includes(id)) return { key: OWNED };
  return { key: MOUNT_LOCK, vars: { lord: mountOf(id)?.land?.lord?.name ?? NO_VALUE } };
}

/** A locked tile can have focus, but only the equipped species belongs on the stone. */
function showFront(elements: LayoutElement[], view: Pick<LoadoutView, 'mount' | 'starter' | 'turn' | 'look'>): void {
  const preview = named(elements, 'preview rider, mount and weapon');
  if (preview === null) return;
  mountedFigure(preview, view.mount, turnOf(view));
  turnPlinth(preview, turnOf(view));
  preview.starter = view.starter;
  // The starter already carries its first mutation at Ride Out. Preview
  // that line only, never the Stable's last trial or the mount's identity.
  const line = factsOf(view.starter)?.element.toLowerCase();
  if (line) preview.stages = { [line]: 1 };
  else delete preview.stages;
  const cloth = view.look?.['Horse Cloth'];
  if (cloth && cloth !== 'horse_cloth_crimson_sunbursts') preview.wears = cloth;
  else delete preview.wears;
  if (view.look) dressPreview(elements, preview, view.mount, view.look);
}

/**
 * Lay a view over a copy of a file of the Loadout: the wallet, the land and level, the mount ridden under
 * the tick, a mount won and not ridden open (no padlock; the well the two other wells' names share, as the
 * Stable's), the focus line, the starter equipped, and a starter owned and not equipped as `Owned`.
 * PICK (the lead's ruling of 1:37 AM MT on a thing with no composed form: the Loadout is composed with one
 * starter equipped and three priced, none owned and not equipped): `Owned` stands on the line of
 * `Equipped`, the longer word of the same room (game-plan/GAME-PLAN-text.md l.550, l.551).
 * Restore the picture box from a legacy turned layout before choosing its facing.
 * THE FOUND WEAPONS for sale stand on the file's own tiles (`showFound`); `first` is the weapon a prompt over
 * the screen is buying.
 */
export function show(elements: LayoutElement[], view: LoadoutView, sibling: (moment: string) => LayoutFile | null = () => null, first?: string): void {
  standTurned(elements, 0, sibling, STANDS.loadout);
  showFront(elements, view);
  showFound(elements, view, first);
  setText(named(elements, 'wallet'), count(view.gold));
  const land = levels.find((l) => l.code === landOfLevel(view.level));
  if (land !== undefined) setVars(elements, 'menu.main.land_line', { land: land.name, level: numberOfLevel(view.level) });

  const mountTiles = tilesOf(elements, 'mount');
  const wells = { chosen: mountTiles.find((t) => !kids(t).some((k) => tail(k, 'padlock')))?.part, locked: mountTiles.find((t) => kids(t).some((k) => tail(k, 'padlock')))?.part };
  showMount(elements, view.mount);
  const open = openWell(wells.chosen, wells.locked);
  for (const tile of mountTiles) {
    const id = MOUNTS.find((m) => nameOf(m.id) === shownOn(tile, 'mount'))?.id;
    if (id === undefined) continue;
    const locked = !view.mounts.includes(id);
    mountLock(tile, locked);
    if (id === view.mount || locked) continue;
    tile.children = kids(tile).filter((k) => !tail(k, 'padlock'));
    if (tile.part !== undefined && open !== undefined) tile.part = open;
  }
  const focus = view.focus ?? view.mount, state = mountState(view, focus);
  setVars(elements, 'menu.loadout.mount_line', { mount: nameOf(focus), state: words(state.key, state.vars) });
  const line = named(elements, 'mount in focus'), under = named(elements, 'mount in focus state');
  if (line !== null && line.name_id !== undefined) line.name_id = focus;
  if (under !== null) { under.text_key = state.key; if (state.vars !== undefined) under.vars = state.vars; else delete under.vars; }

  const starterTiles = tilesOf(elements, 'starter');
  const equippedLine = structuredClone(starterTiles.flatMap(kids).find((k) => k.text_key === EQUIPPED));
  showStarter(elements, view.starter);
  for (const tile of starterTiles) {
    const id = STARTERS.find((i) => nameOf(i) === shownOn(tile, 'starter'));
    if (id === undefined || id === view.starter || !view.starters.includes(id) || equippedLine === undefined) continue;
    for (const k of kids(tile)) if (k.text_key === PRICE) { wear(k, equippedLine); k.text_key = OWNED; }
  }
}

const laid: Binder = (elements, ctx) => {
  // The rider's and the mounts' head portraits, from the kit (./g2/portraits.ts; row O1502).
  wearPortraits(elements);
  const view = viewIn<LoadoutView>(ctx);
  if (view !== undefined) {
    show(elements, view, (moment) => ctx.sibling?.(moment) ?? null);
    // The badge moves with the equipped mount, but its sample paint
    // order follows the Destrier. Later portraits would cover the tick.
    if (ctx.file.shape === 'upright_phone') {
      const row = named(elements, 'pickers')?.children;
      if (row) {
        const tick = row.findIndex(e => e.name === 'worn tick badge');
        const chosen = row.findIndex(e => e.name === 'tile mount ' + nameOf(view.mount));
        if (tick >= 0 && tick < chosen) row.splice(chosen, 0, ...row.splice(tick, 1));
      }
    }
    return;
  }
  // No view of the road: the first ride's start, with no wallet kept (the layouts' mark of no value).
  const start = shownStart();
  showFront(elements, start.loadout);
  const level = buildData().level(start.level);
  const land = levels.find((l) => l.number === level.land);
  setText(named(elements, 'wallet'), NO_VALUE);
  if (land !== undefined) setVars(elements, 'menu.main.land_line', { land: land.name, level: level.level });
  showMount(elements, start.loadout.mount);
  showStarter(elements, start.loadout.starter);
};
/** The binder the page calls: what `laid` lays, and the wallet's pill as wide as the gold it shows (./g2/wallet.ts). */
// The pointed rules are laid from the kit, once, after every other hand (./g2/pointed.ts; row O2373).
export const bind: Binder = pointed(walleted(laid));

/**
 * The view of an account. The opener names the level (`with: { level }`: the Land view's START); a view
 * that was keeps its level, its focus and its turn; with neither, the level to win next. The starter and
 * the mount are the account's loadout; an account with none rides the first ride's (GAME-PLAN-exact-rules.md
 * l.143, I2). The first ride's starter is owned from the start, as the mount of no land; a starter bought is
 * in `unlocks.weapons`; a mount is won when the account holds it or the lord of its land has fallen. The found
 * weapons for sale are the ones revealed (the reveal flag, exact-rules l.71, E3) and not bought.
 */
export function viewOf(account: Kept, was?: Partial<LoadoutView>): LoadoutView {
  const first = firstRide(), next = openLevel(account), cleared = clearedOf(account);
  const starters = STARTERS.filter((id) => id === first.starter || account.unlocks.weapons.includes(id));
  const mounts = MOUNTS.filter((m) => m.land === null || account.unlocks.mounts.includes(m.id) || (cleared[m.land.number] ?? 0) >= m.land.levels.length).map((m) => m.id);
  const starter = account.loadout !== null && starters.includes(account.loadout.starter) ? account.loadout.starter : first.starter;
  const mount = account.loadout !== null && mounts.includes(account.loadout.mount) ? account.loadout.mount : first.mount;
  const focus = was?.focus !== undefined && was.focus !== null && was.focus !== mount && mountOf(was.focus) !== undefined ? was.focus : null;
  const revealed = account.revealed ?? [];
  const found = FOUND.filter((id) => revealed.includes(id) && !account.unlocks.weapons.includes(id));
  const view: LoadoutView = { gold: account.gold, level: was?.level ?? levelName(next.land, next.level), starter, mount, starters, mounts, focus, run: hasRun(account) === true, found };
  const owned = FOUND.filter(id => account.unlocks.weapons.includes(id));
  if (owned.length) view.foundOwned = owned;
  if (account.look.Armour || account.look.Dyes || account.look['Horse Cloth']) view.look = account.look;
  return was?.turn === undefined ? view : { ...view, turn: was.turn };
}

/**
 * A press (SCREENS-menus.md l.583: "Choose starter, mount and look, open Outfitter or a permitted Buy, or
 * `RIDE OUT`"). RIDE OUT asks for the ride of the level, the starter and the mount shown (where a ride is
 * saved, the prompt of ./g2/ride first). A starter owned is equipped, one not owned opens Buy over the
 * Loadout; a mount won is equipped, a locked one takes the focus, so its lock sentence stands in the focus
 * line and nothing opens (l.587). A found weapon's BUY opens Buy over the Loadout for that weapon (l.21, l.501;
 * the prompt's own found note is ./buy_confirm.ts's). The arrows turn the figure; OUTFITTER opens the Outfitter.
 * Back leaves.
 * PICK (l.583 says "choose" and shows `Equipped` on the choice; the save keeps one chosen starter and mount,
 * its `loadout`; the Stable's row: "A change applies from the next ride started", LR441): a choice here is
 * the deed that equips, as on the Stable, and the screen stays.
 */
export function press(view: LoadoutView, control: string): Step<LoadoutView> | null {
  if (control === RIDE_OUT) {
    const loadout = { ...view, focus: null };
    return rideStep(loadout, { level: view.level, starter: view.starter, mount: view.mount }, view.run, { loadout });
  }
  if (control === OUTFITTER) return { kind: 'open', view, screen: OPENS.outfitter };
  const turnedTo = turnView(view, control);
  if (turnedTo !== null) return { kind: 'stay', view: turnedTo };
  const starter = STARTERS.find((id) => control === tileControl('starter', id));
  if (starter !== undefined) {
    const unfocused = { ...view, focus: null };
    if (starter === view.starter) return { kind: 'stay', view: unfocused };
    if (view.starters.includes(starter)) return { kind: 'deed', view: { ...unfocused, starter }, deed: { type: DEED.equipStarter, starter }, then: 'stay' };
    return { kind: 'open', view: unfocused, screen: OPENS.buy, with: { over: 'loadout', gold: view.gold, mount: view.mount, starter: view.starter, thing: starter, loadout: unfocused } };
  }
  const bought = foundOf(view).find((id) => control === buyControl(id));
  if (bought !== undefined) {
    const unfocused = { ...view, focus: null };
    return { kind: 'open', view: unfocused, screen: OPENS.buy, with: { over: 'loadout', gold: view.gold, mount: view.mount, starter: view.starter, thing: bought, loadout: unfocused } };
  }
  const mount = MOUNTS.find((m) => control === tileControl('mount', m.id))?.id;
  if (mount !== undefined) {
    if (mount === view.mount) return { kind: 'stay', view: { ...view, focus: null } };
    if (view.mounts.includes(mount)) return { kind: 'deed', view: { ...view, mount, focus: null }, deed: { type: DEED.equipMount, mount }, then: 'stay' };
    return { kind: 'stay', view: { ...view, focus: mount } };
  }
  return null;
}
