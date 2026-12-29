// The binder of the Outfitter: the five tabs of looks, every look of the tab in the state the account has it
// in (worn, owned, to buy in the Store, under a lord, under an achievement), the look picked on its plinth and
// EQUIP or why there is none. A menu: no run is on hand (state is null). The looks, their prices and what
// opens them are the Store's rows (./store, from the catalogue). See src/ui/bind.ts for a binder's shape.
import { NO_VALUE, count, each, kids, named, setText } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement, LayoutFile } from '../layouts';
import { needOf } from '../own-words';
import { nameOf, words } from '../words';
import { FOUND_TAB, ITEMS, LORD_TAB, deedTarget, kindOf, stateOf as stockState, tabControl, tabOn } from './store';
import type { Item } from './store';
import type { Step } from '../road';
import { clearedOf } from './g2/account';
import type { Kept } from './g2/account';
import { DEED } from './g2/deeds';
import { openWell } from './stable';
import { dressPreview } from './g2/loadout-rider';
import { mountedFigure, turnPlinth } from './g2/portraits';
import { firstRide } from './g2/ride';
import { layLines, topIn } from './g2/row-lines';
import { STANDS, standTurned, turnOf, turnView } from './g2/turn';
import { viewIn } from './g2/view';
import { walleted } from './g2/wallet';
import { pointed } from './g2/pointed';

export const screens = ['outfitter'] as const;

/** What the Outfitter shows of the account. */
export interface OutfitView {
  loadout?: NonNullable<Kept['loadout']>;
  /** The degrees the figure on the plinth stands turned to the right of its front (./g2/turn); absent: at its front. */
  turn?: number;
  /** The wallet's gold; null while no wallet is kept (the layouts' mark of no value). */
  gold: number | null;
  /** The tab open, by its id (armour, dyes ...: the end of its text key menu.store.tab_<id>). */
  tab: string;
  /** The look picked, by its id; null or a look not of the tab picks the tab's first. */
  picked: string | null;
  /** Previews on reward tabs for this visit only, separate from what is worn. */
  previews?: Readonly<Record<string, string>>;
  /** The looks bought, by id (what is owned from the start need not be named). */
  owned: readonly string[];
  /** The levels cleared in a land, by the land's number: a land's set is sold once its lord falls. */
  cleared: Readonly<Record<number, number>>;
  /** The count done of an achievement, by its id; one not named has none. */
  deeds: Readonly<Record<string, number>>;
  /** The look worn of a tab, by the tab's id; a tab not named, or naming a look not owned, wears the look owned from the start. */
  worn: Readonly<Record<string, string>>;
}

const KEY = 'menu.outfitter.';
/** The control of EQUIP: its own text key (src/ui/compose.ts, controlId). */
export const EQUIP = `${KEY}equip`;
const EQUIPPED = `${KEY}equipped`;
const GET_IN_STORE = `${KEY}get_in_store`;
const ACHIEVEMENT = 'menu.store.achievement';
/** The control of a look's tile. A tab's control is its text key, as in the Store (./store, tabControl). */
export const lookControl = (id: string): string => `${KEY}look.${id}`;

/** The tabs of looks: the Store's without the weapons. */
export const LOOK_TABS: readonly string[] = [...new Set(ITEMS.filter((i) => i.tab !== FOUND_TAB).map((i) => i.tab))];
/** The looks of a tab, in the catalogue's order. */
export const looksOf = (tab: string): Item[] => ITEMS.filter((i) => i.tab === tab && i.tab !== FOUND_TAB);

/** A look's state: worn, owned and not worn, to buy in the Store, under a lord not yet beaten, under an achievement not yet done. */
export type LookState = 'worn' | 'owned' | 'store' | 'lord' | 'deed';
const stock = (view: OutfitView, item: Item): ReturnType<typeof stockState> => stockState({ ...view, revealed: [], fresh: [] }, item);
/** The look a tab wears: the view's where it is owned, else the look owned from the start. */
export function wornOf(view: OutfitView, tab: string): Item | undefined {
  const looks = looksOf(tab);
  const named = looks.find((i) => i.id === view.worn[tab] && stock(view, i) === 'owned');
  return named ?? looks.find((i) => i.lock.kind === 'start') ?? looks[0];
}
export function stateOf(view: OutfitView, item: Item): LookState {
  const state = stock(view, item);
  if (state === 'owned') return wornOf(view, item.tab)?.id === item.id ? 'worn' : 'owned';
  return state === 'priced' ? 'store' : state;
}
/** The look picked: the view's, or the first of the tab. */
export function pickedOf(view: OutfitView): Item | undefined {
  const looks = looksOf(view.tab);
  return looks.find((i) => i.id === view.picked) ?? looks[0];
}
/** What the preview's foot shows: the state of the look picked (EQUIP for one owned, nothing for the one worn, else why it is locked). */
export function formOf(view: OutfitView): LookState {
  const item = pickedOf(view);
  return item === undefined ? 'worn' : stateOf(view, item);
}

/** The one moment composed with the worn look picked: the Equipped pill at the foot bar's end, and no line (the horse cloth's tab). */
const WORN = 'tab_horse_cloth';
/**
 * The composed moments that can show a view, the best first (research/round7/compose/list/SCREENS-menus.md,
 * outfitter). EQUIP is composed on the armour tab only, the achievement's task on the dyes' only, the lord's
 * lock for the upright phone only (in the other windows the build's own, not approved), and the worn look picked, under its Equipped pill, on the horse cloth's tab
 * only (research/round7/compose/screens/outfitter.py, foot_bar: "P2C-45 (e): the Equipped pill at the bar's
 * trailing end", for the worn look of any tab): on a file of another tab the binder lays the view's tab on
 * the file's grid, and where a family has no file of the first moment the next one says as much as it has
 * room for.
 */
export function momentsOf(view: OutfitView): string[] {
  const form = formOf(view);
  const tab = view.tab === LORD_TAB ? 'locked_look' : `tab_${view.tab}`;
  if (form === 'worn') return [WORN];
  if (form === 'owned') return ['owned_equip'];
  if (form === 'deed') return ['grid_scrolled'];
  if (form === 'lord') return [LORD, LORD_BUILT, 'locked_look'];
  // The worn look's file has no line to say where a look is sold.
  return tab === WORN ? ['locked_look'] : [tab];
}
const LORD = 'locked_look_lord';
/**
 * The build's moment of a look under a lord not beaten, in the windows the planning's list lays none for (not
 * approved; pipeline/compose/moments/outfitter.py): the lord's line and the place's, as `locked_look_lord` says
 * them on the upright phone. The file of `locked_look` holds one line: the lord, and not where.
 */
export const LORD_BUILT = `${LORD}_not_approved`;
/**
 * The moment of a view: the best of `momentsOf` that `moments`, the moments the screen holds in this window,
 * has; with none given or none held, the best.
 */
export const momentOf = (view: OutfitView, moments: readonly string[] = []): string => {
  const all = momentsOf(view);
  return all.find((m) => moments.includes(m)) ?? all[0]!;
};

type Loose = LayoutElement & Record<string, unknown>;
/** The places of a box's top and height in its four lengths (src/ui/layouts/SCHEMA.md: x, y, width, height). */
const [BAR_TOP, BAR_TALL] = [1, 3] as const;
const TILE = 'tile ';
const LOOK = 'look ';
const tail = (k: LayoutElement, word: string): boolean => k.name.endsWith(` ${word}`);
const isTile = (el: LayoutElement): boolean => el.name.startsWith(TILE) && el.role === 'row';
export const tilesOf = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter(isTile);
const shownOn = (tile: LayoutElement): string => tile.name.slice(TILE.length);
const nameCell = (tile: LayoutElement): LayoutElement | undefined => kids(tile).find((k) => k.name_id !== undefined);
/** The look a tile shows: its name cell's, or where a tile is a picture alone, the look of its shown name. */
export function idOn(tile: LayoutElement): string | undefined {
  const shown = shownOn(tile).slice(LOOK.length);
  return nameCell(tile)?.name_id ?? ITEMS.find((i) => i.tab !== FOUND_TAB && nameOf(i.id) === shown)?.id;
}
export const isLocked = (tile: LayoutElement): boolean => kids(tile).some((k) => tail(k, 'padlock'));
export const lineOn = (tile: LayoutElement): string | undefined => kids(tile).find((k) => tail(k, 'line 1'))?.text_key;
/** The picked tile carries the file's glow. */
export const isPicked = (tile: LayoutElement): boolean => (tile as Loose).effect !== undefined;

const say = (el: LayoutElement, key: string, vars?: Record<string, string | number>): void => {
  delete el.text; delete el.name_id;
  el.text_key = key;
  if (vars === undefined) delete el.vars; else el.vars = vars;
};
const hide = (el: LayoutElement | null | undefined, hidden: boolean): void => { if (el !== null && el !== undefined) { if (hidden) el.hidden = true; else delete el.hidden; } };
const renamed = (k: LayoutElement, name: string): LayoutElement => ({ ...structuredClone(k), name });

/** Lay the looks of a tab on the grid of a file composed on another: the file's own columns, rows and tile. */
function lay(elements: LayoutElement[], looks: Item[]): void {
  const grid = named(elements, 'looks') as Loose | null;
  if (grid === null) return;
  const tiles = kids(grid).filter(isTile);
  const first = tiles[0];
  if (first === undefined || first.box === undefined) return;
  const [, , width, height] = first.box;
  const columns = [...new Set(tiles.map((t) => t.box?.[0] ?? 0))].sort((a, b) => a - b);
  const rows = [...new Set(tiles.map((t) => t.box?.[1] ?? 0))].sort((a, b) => a - b);
  const pitch = rows.length > 1 ? rows[1]! - rows[0]! : height!;
  const rowsFor = (n: number): number => Math.ceil(n / columns.length);
  const was = shownOn(first);
  const laid = looks.map((item, i) => {
    const tile = structuredClone(first), shown = `${LOOK}${nameOf(item.id)}`;
    tile.name = `${TILE}${shown}`;
    tile.box = [columns[i % columns.length]!, rows[0]! + Math.floor(i / columns.length) * pitch, width!, height!];
    for (const k of each(kids(tile))) {
      if (k.name.startsWith(was)) k.name = `${shown}${k.name.slice(was.length)}`;
      if (k.picture !== undefined) k.picture = k.picture.replace(/[^/]+(?=\.[a-z0-9]+$)/, item.id);
      if (k.name_id !== undefined) k.name_id = item.id;
    }
    return tile;
  });
  // What lies under the last row goes down or up with it, and the grid's height with that.
  const moved = (rowsFor(looks.length) - rowsFor(tiles.length)) * pitch;
  const rest = kids(grid).filter((k) => !isTile(k));
  let foot = 0;
  for (const k of rest) if (k.box !== undefined) { k.box = [k.box[0]!, k.box[1]! + moved, k.box[2]!, k.box[3]!]; foot = Math.max(foot, k.box[1]! + k.box[3]!); }
  grid.children = [...laid, ...rest];
  if (typeof grid.content_h === 'number' && grid.box !== undefined) grid.content_h = Math.max(grid.box[3]!, foot);
}

/** Show a view on a file's elements, in place. */
export function show(elements: LayoutElement[], view: OutfitView, sibling: (moment: string) => LayoutFile | null = () => null, file?: Pick<LayoutFile, 'shape' | 'text_scale'>): void {
  for (const el of elements) if (el.name === 'wallet') setText(el, view.gold === null ? NO_VALUE : count(view.gold));

  // The tabs: the view's is the one picked, in the look the file gives the two.
  let gridTab = tabOn(elements);
  // The preview footer chooses a different layout for Equip and locks.
  // Keep Armour on the worn view's four-column grid (UI8-2) throughout.
  if (view.tab === 'armour' && file?.shape === 'computer' && file.text_scale === 1 && formOf(view) !== 'worn') {
    const worn = sibling(WORN);
    const grid = named(elements, 'looks');
    const template = worn && named(worn.elements, 'looks');
    if (grid && template && worn) {
      grid.children = structuredClone(kids(template));
      gridTab = tabOn(worn.elements);
    }
  }
  const tabs = [...each(elements)].filter((el) => el.role === 'tab');
  const look = (t: LayoutElement | undefined): { state?: string; style?: string } | undefined => (t === undefined ? undefined : { state: t.state, style: t.style });
  const [on, off] = [look(tabs.find((t) => t.state === 'selected')), look(tabs.find((t) => t.state !== 'selected'))];
  for (const t of tabs) {
    const model = t.text_key === tabControl(view.tab) ? on : off;
    if (model !== undefined) { if (model.state === undefined) delete t.state; else t.state = model.state; if (model.style !== undefined) t.style = model.style; }
  }

  // The looks of the file's own tiles: the name with and without a line under it, the line, the padlock, and
  // of the picked tile the rim, the glow, the ring and the name's style; where a tile is a picture alone, its wells.
  const composed = tilesOf(elements);
  const wasPicked = composed.find(isPicked), plainTiles = composed.filter((t) => !isPicked(t));
  const cellOf = (lined: boolean): LayoutElement | undefined => { const t = composed.find((c) => nameCell(c) !== undefined && (lineOn(c) !== undefined) === lined); return t === undefined ? undefined : structuredClone(nameCell(t)); };
  const [aloneCell, linedCell] = [cellOf(false), cellOf(true)];
  const line = structuredClone(composed.flatMap(kids).find((k) => tail(k, 'line 1')));
  const padlock = structuredClone(composed.flatMap(kids).find((k) => tail(k, 'padlock')));
  const rim = wasPicked === undefined ? undefined : structuredClone(kids(wasPicked).find((k) => tail(k, 'gold rim')));
  const glow = (wasPicked as Loose | undefined)?.effect, ring = (wasPicked as Loose | undefined)?.focus;
  const pickedStyle = wasPicked === undefined ? undefined : nameCell(wasPicked)?.style;
  const plainStyle = plainTiles.map((t) => nameCell(t)?.style).find((s) => s !== undefined);
  const well = { picked: wasPicked?.part, locked: plainTiles.find(isLocked)?.part, open: plainTiles.find((t) => !isLocked(t))?.part };
  // The worn template has only a chosen well and locked wells. A cloned
  // chosen well must lose its gold edge when the preview moves elsewhere.
  well.open ??= openWell(well.picked, well.locked);

  // Picture-only grids draw the worn badge as a sibling, not a tile child.
  // Keep it out of the trailing rows that lay() shifts with the grid height.
  const grid = named(elements, 'looks');
  const tick = grid?.children?.find(el => el.name === 'worn tick badge');
  if (grid?.children && tick) grid.children.splice(grid.children.indexOf(tick), 1);

  if (gridTab !== view.tab) lay(elements, looksOf(view.tab));
  const picked = pickedOf(view);
  for (const tile of tilesOf(elements)) {
    const id = idOn(tile), item = ITEMS.find((i) => i.id === id);
    if (item === undefined) continue;
    const state = stateOf(view, item), shown = shownOn(tile), isOn = item.id === picked?.id;
    const locked = state !== 'worn' && state !== 'owned';
    const words1 = state === 'worn' ? EQUIPPED : state === 'deed' ? ACHIEVEMENT : undefined;
    const own = kids(tile);
    // A tile's own name cell stands where it is laid for what the tile says now; else a cell of the file laid for it.
    const lined = words1 !== undefined && line !== undefined;
    const cell = nameCell(tile), cellModel = cell !== undefined && (lineOn(tile) !== undefined) === lined ? cell : (lined ? linedCell : aloneCell) ?? cell;
    const style = isOn ? pickedStyle : plainStyle;
    const dressed = [
      ...own.filter((k) => k.picture !== undefined),
      ...(isOn && rim !== undefined ? [renamed(rim, `${shown} gold rim`)] : []),
      ...(locked && padlock !== undefined ? [renamed(own.find((k) => tail(k, 'padlock')) ?? padlock, `${shown} padlock`)] : []),
      ...(cell !== undefined && cellModel !== undefined ? [{ ...renamed(cellModel, cell.name), name_id: item.id, ...(style === undefined ? {} : { style }) }] : []),
      ...(lined ? [{ ...renamed(own.find((k) => tail(k, 'line 1')) ?? line, `${shown} line 1`), text_key: words1 }] : []),
    ];
    if (tile.children !== undefined || dressed.length > 0) tile.children = dressed;
    const loose = tile as Loose;
    if (isOn && glow !== undefined) loose.effect = glow; else delete loose.effect;
    if (isOn && ring !== undefined) loose.focus = ring; else delete loose.focus;
    const part = isOn ? well.picked : locked ? well.locked : well.open;
    if (tile.part !== undefined && part !== undefined) tile.part = part;
    tile.control = lookControl(item.id);
    if (state === 'worn' && grid?.children && tick?.box && tile.box) {
      tick.box = [tile.box[0]! + tile.box[2]! - tick.box[2]!, tile.box[1]!, tick.box[2]!, tick.box[3]!];
      grid.children.splice(grid.children.indexOf(tile) + 1, 0, tick);
    }
  }

  // The preview: the look picked and its picture.
  const name = named(elements, 'look name');
  const art = elements.find((el) => el.name.startsWith('preview art '));
  if (picked !== undefined) {
    const was = name?.name_id;
    if (name !== null) name.name_id = picked.id;
    if (art !== undefined && was !== undefined && art.picture !== undefined) { art.picture = art.picture.replace(was, picked.id); art.name = art.name.replace(was, picked.id); }
  }
  // The turn: a look turned from its front shows the build's composed stand-in (not approved: no look is painted turned) on the plinth; at the front, its picture.
  const back = standTurned(elements, turnOf(view), sibling, STANDS.outfitter);
  if (back !== null && back.picture !== undefined && picked !== undefined) { const of = back.name.slice(STANDS.outfitter.art.length); back.picture = back.picture.replace(of, picked.id); back.name = `${STANDS.outfitter.art}${picked.id}`; }

  // The foot: EQUIP for a look owned and not worn; nothing for the one worn; else why it is locked.
  const form = formOf(view);
  const equip = elements.find((el) => el.role === 'primary');
  if (equip !== undefined) { equip.control = EQUIP; hide(equip, form !== 'owned'); }
  const [why, more] = [named(elements, 'foot bar line 1') as Loose | null, named(elements, 'foot bar line 2')];
  const told = form === 'store' || form === 'lord' || form === 'deed';
  hide(why, !told);
  hide(more, form !== 'lord' && form !== 'deed');
  if (why !== null && picked !== undefined && told) {
    const lock = picked.lock;
    if (form === 'lord' && padlock?.icon !== undefined) why.icon = padlock.icon; else delete why.icon;
    if (form === 'store') say(why, GET_IN_STORE);
    if (form === 'lord' && lock.kind === 'lord') {
      say(why, 'menu.store.lock_lord', { lord: lock.land.lord?.name ?? NO_VALUE });
      if (more !== null) say(more, 'menu.map.lock_place', { land: lock.land.name });
    }
    if (form === 'deed' && lock.kind === 'deed') {
      delete why.text_key; delete why.vars; delete why.text;
      why.name_id = lock.deed;
      const need = deedTarget(lock.deed), amount = need === null ? NO_VALUE : count(need);
      const done = Math.max(0, Math.min(view.deeds[lock.deed] ?? 0, need ?? 0));
      if (more !== null) say(more, 'menu.store.achievement_task', { goal: words(`achievement.${lock.deed}.task`, { count: amount }), done: count(done), count: amount });
      // THE TITLE AND ITS TASK TOGETHER IN THE MIDDLE OF THE FOOT (the lead's order of Dec 9, 2026, 6:47 AM MT, (3);
      // tests/ui/binders/outfitter-foot-lines.test.ts): the file gives the task a room of the lines it may take
      // under the title, from the foot's top pad; a task of fewer lines stood in the middle of that room for
      // itself, and the two together 6 to 38 px high on the foot. NOW the task's room closes to the lines its own
      // words take (src/ui/own-words.ts `needOf`), so it stands right under its title as the file lays a task
      // that fills its room, and the two move together onto the middle of the foot's painted face
      // (./g2/row-lines.ts `layLines`: the foot's plate is laid beside them, so they are told from where it
      // stands). Without the file (a caller that gives none) and before the table of widths has come they stand
      // as laid.
      const bar = named(elements, 'foot bar');
      const takes = file === undefined || more?.box === undefined ? null : needOf(more, file);
      if (file !== undefined && bar?.box !== undefined && more !== null && takes !== null) {
        if (takes.height < more.box![BAR_TALL]!) more.box = more.box!.map((n, i) => (i === BAR_TALL ? takes.height : n));
        layLines(bar, [why, more], file, bar.box[BAR_TOP]!, (topIn(elements, bar) ?? bar.box[BAR_TOP]!) - bar.box[BAR_TOP]!);
      }
    }
  }
}

/**
 * The view of a new save. PICK (game-plan/GAME-PLAN-exact-rules.md l.119, H1: a new profile; no save is on
 * hand until T21): nothing bought, nothing cleared, no achievement begun, every tab wearing the look owned
 * from the start, the tab named open on its first look, no wallet kept (the mark of no value, as
 * src/ui/binders/loadout.ts shows it).
 */
export function newSaveView(tab: string): OutfitView {
  return { gold: null, tab, picked: null, owned: [], cleared: {}, deeds: {}, worn: {} };
}

// The composed layouts use generic knight art for Original Colours and Knight's Plate.
// Bind the actual stock keys after laying the grid, including picture-only phone tiles.
function paintOutfit(elements: LayoutElement[], view: OutfitView): void {
  const picked = pickedOf(view);
  if (!picked) return;
  const original = wornOf(view, 'armour')?.id ?? 'armour_default';
  const worn = wornOf(view, view.tab)?.id;
  const picture = (id: string): string => `art/cache/${id === 'dye_default' ? original : id}.webp`;
  for (const tile of tilesOf(elements)) {
    const id = idOn(tile);
    if (!id) continue;
    for (const child of kids(tile)) if (child.picture) {
      child.picture = picture(id);
      // Original Colours borrows the equipped armour's picture.
      child.outfitTile = id === 'dye_default' || worn === id ? 'worn' : 'spare';
    }
  }
  const art = elements.find(el => el.name.startsWith(STANDS.outfitter.art));
  if (!art) return;
  art.name = STANDS.outfitter.art + picked.id;
  art.picture = picture(picked.id);
  art.fit = 'contain';
  turnPlinth(art, turnOf(view));
  // The catalogue tiles include a painted lance. On the plinth only,
  // use the equipped mount and dress its rider without a second weapon.
  const cloth = view.tab === 'horse_cloth';
  if (view.tab === 'armour' || view.tab === 'dyes' || cloth) {
    const { mount, starter } = view.loadout ?? firstRide();
    mountedFigure(art, mount, turnOf(view));
    art.starter = starter;
    const wears = cloth ? picked.id : wornOf(view, 'horse_cloth')?.id;
    if (wears) art.wears = wears;
    dressPreview(elements, art, mount, {
      Armour: view.tab === 'armour' ? picked.id : original,
      Dyes: view.tab === 'dyes' ? picked.id : wornOf(view, 'dyes')?.id ?? 'dye_default',
    });
  }
}

// A file is composed on one tab, so the new save is shown on the tab the file is composed on.
const laid: Binder = (elements, ctx) => {
  const given = viewIn<OutfitView>(ctx), tab = tabOn(elements);
  const sibling = (moment: string): LayoutFile | null => ctx.sibling?.(moment) ?? null;
  const view = given ?? (tab === undefined ? undefined : newSaveView(tab));
  if (!view) return;
  // Keep the front's picture slot, never the composed placeholder for an unpainted angle.
  show(elements, { ...view, turn: 0 }, sibling, ctx.file);
  paintOutfit(elements, view);
};
/** The binder the page calls: what `laid` lays, and the wallet's pill as wide as the gold it shows (./g2/wallet.ts). */
// The pointed rules are laid from the kit, once, after every other hand (./g2/pointed.ts; row O2373).
export const bind: Binder = pointed(walleted(laid));

// ---- the road: the view of an account, and what a press asks (src/ui/road.ts) --------------------------------

/**
 * The view of an account: its wallet, the looks it bought, its clears and achievements, and the look worn of
 * each kind (the account names a kind by the catalogue heading's last words: ./store, kindOf). The tab and
 * the look picked are the screen's own, kept from the view before.
 */
export function viewOf(account: Kept, was?: OutfitView): OutfitView {
  const worn: Record<string, string> = {};
  for (const tab of LOOK_TABS) { const id = account.look[kindOf(tab) ?? '']; if (id !== undefined) worn[tab] = id; }
  // A mount reveal leads straight to the map. Offer the accompanying achievement
  // look on entry, but leave it unworn until Equip and never override a tab change.
  const rewards = was ? [] : (account.fresh ?? [])
    .map(id => ITEMS.find(item => item.id === id))
    .filter((item): item is Item => item?.lock.kind === 'deed' && account.unlocks.cosmetics.includes(item.id) && worn[item.tab] !== item.id);
  const reward = rewards.at(-1);
  const previews = was?.previews ?? (rewards.length > 1 ? Object.fromEntries(rewards.map(item => [item.tab, item.id])) : undefined);
  return {
    gold: account.gold,
    ...(account.loadout && { loadout: account.loadout }),
    tab: was?.tab ?? reward?.tab ?? LOOK_TABS[0] ?? '',
    picked: was?.picked ?? reward?.id ?? null,
    ...(previews && { previews }),
    owned: [...account.unlocks.cosmetics],
    cleared: clearedOf(account),
    deeds: { ...account.records.achievements },
    worn,
    ...(was?.turn === undefined ? {} : { turn: was.turn }),
  };
}

/**
 * A press. A reward tab restores its preview; a tile picks its look; EQUIP asks the account to wear the look
 * picked and stays, and takes no press unless that look is owned and not worn.
 */
export function press(view: OutfitView, control: string): Step<OutfitView> | null {
  if (control === EQUIP) {
    const item = pickedOf(view), kind = kindOf(view.tab);
    return item !== undefined && kind !== undefined && formOf(view) === 'owned' ? { kind: 'deed', view, deed: { type: DEED.equipLook, kind, look: item.id }, then: 'stay' } : null;
  }
  const turnedTo = turnView(view, control);
  if (turnedTo !== null) return { kind: 'stay', view: turnedTo };
  const tab = LOOK_TABS.find((t) => tabControl(t) === control);
  if (tab !== undefined) return { kind: 'stay', view: tab === view.tab ? view : { ...view, tab, picked: view.previews?.[tab] ?? null } };
  const item = looksOf(view.tab).find((i) => lookControl(i.id) === control);
  if (!item) return null;
  const preview = view.previews?.[view.tab] ? { previews: { ...view.previews, [view.tab]: item.id } } : {};
  return { kind: 'stay', view: { ...view, ...preview, picked: item.id } };
}
