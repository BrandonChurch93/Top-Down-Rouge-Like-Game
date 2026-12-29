// The binder of the Store: six tabs of stock, the thing picked on its plinth, and BUY with the wallet's gold.
// A menu: no run is on hand (state is null); the screen shows a plain view of the account, and until the save
// holds one, the view of a new save. Every thing, its price and what opens it are the rows of the data's Store table; every
// state a tile takes is the look of a tile of that state in the same file. See src/ui/bind.ts for a binder's shape.
import { dataTable, dataTableHas, dataTableIds, dataTableRow, levels, settingNumber, unlockOf } from '../../data/index';
import type { LandLevels } from '../../data/levels';
import { NO_VALUE, count, each, find, kids, named, setText } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement, LayoutFile } from '../layouts';
import { nameOf, words } from '../words';
import { setLive } from './upgrades';
import type { Step } from '../road';
import { TURNED, showTurn, turnOf, turnView } from './g2/turn';
import { composedPicture } from '../item-art';
import { headed } from './g2/row-ink';
import { viewIn } from './g2/view';
import { walleted } from './g2/wallet';
import { clearedOf } from './g2/account';
import { dressPreview } from './g2/loadout-rider';
import { mountedFigure } from './g2/portraits';
import { firstRide } from './g2/ride';
import { columnBannered, columnForm } from './g2/column-banner';
import type { Kept } from './g2/account';
import { OPENS } from './g2/deeds';
import { pointed } from './g2/pointed';

export const screens = ['store'] as const;

/** What the Store shows of an account. */
export interface StoreView {
  /** The armour actually worn, not a pick on the Armour tab. Absent on a new save. */
  wornArmour?: string;
  /** Mounted previews change only the selected layer of the equipped ride. */
  wornMount?: string;
  wornStarter?: string;
  wornCloth?: string;
  wornDye?: string;
  /** The degrees the figure on the plinth stands turned to the right of its front (./g2/turn); absent: at its front. */
  turn?: number;
  /** The wallet's gold; null while no wallet is kept (the layouts' mark of no value). */
  gold: number | null;
  /** The tab open, by its id (weapons, armour ...: the end of its text key menu.store.tab_<id>). */
  tab: string;
  /** Explicit pick, by id. The Weapons tab otherwise opens on the equipped starter. */
  picked: string | null;
  /** The things bought, by id (what is owned from the start need not be named). */
  owned: readonly string[];
  /** The levels cleared in a land, by the land's number (as the World Map's view): a land's set opens when its lord falls. */
  cleared: Readonly<Record<number, number>>;
  /** The found weapons revealed, by id. */
  revealed: readonly string[];
  /** The count done of an achievement, by its id; one not named has none. */
  deeds: Readonly<Record<string, number>>;
  /** The things not yet seen, by id: they carry the NEW badge. */
  fresh: readonly string[];
  /**
   * The things seen on the tab that stands, by id: no longer new, each wears its tag until the tab is left or
   * the Store is closed (`wearsTag`). Absent where none.
   */
  tagged?: readonly string[];
}

/** The Store's table of the data, and the cells of a row read here, by the plan's own headers. */
const STORE = dataTable('store');
const PRICE_CELL = 'Price (gold)';
const TARGET = 'Target and unit';
const KEY = 'menu.store.';
const PRICE = `${KEY}price`;
const OWNED = `${KEY}owned`;
const ACHIEVEMENT = `${KEY}achievement`;
/** The control of BUY: its word's text key (the button itself holds two words, BUY and the price). */
export const BUY = `${KEY}buy`;
/** The control of a tab is its own text key (src/ui/compose.ts, controlId). */
export const tabControl = (tab: string): string => `${KEY}tab_${tab}`;
/** The control of a tile of the stock: the thing it shows. */
export const tileControl = (id: string): string => `${KEY}item.${id}`;

/** What keeps a thing from sale: nothing, its being owned from the start, a lord to beat, an achievement, a reveal in a level. */
export type Lock =
  | { kind: 'none' | 'start' | 'reveal' }
  | { kind: 'lord'; land: LandLevels }
  | { kind: 'deed'; deed: string };
export interface Item { id: string; tab: string; price: number | null; lock: Lock }

/** The kind of a lock for each kind of opening the data tells (src/data/views.ts, `unlockOf(id).kind`), in the data's order. */
export const LOCK_KINDS: Readonly<Record<string, Lock['kind']>> = { ownedFromStart: 'start', start: 'none', lord: 'lord', found: 'reveal', achievement: 'deed' };
/**
 * What opens a row: the data's own value of it (`unlockOf`, work/OWED.md O78): its kind, the land a lord's set
 * names, the achievement by its id (game-plan/GAME-PLAN-exact-rules.md l.145, I3 "locked entries show what
 * opens them"). No word of the plan's cell is read here.
 */
function lockOf(id: string): Lock {
  const opens = unlockOf(id), kind = LOCK_KINDS[opens.kind];
  if (kind === undefined) throw new Error(`the Store knows no lock for ${opens.kind} (${id})`);
  if (kind === 'deed') { if (opens.achievement === null) throw new Error(`${id} names no achievement`); return { kind, deed: opens.achievement }; }
  if (kind !== 'lord') return { kind };
  const land = levels.find((l) => l.code !== undefined && l.code === opens.land);
  if (land === undefined) throw new Error(`${id} names no land of the plan`);
  return { kind, land };
}
const tabId = (group: string): string => group.toLowerCase().replace(/[^a-z0-9]+/g, '_');
/** Every thing of the Store, in the plan's order: tab after tab, and within a tab row after row. */
export const ITEMS: readonly Item[] = dataTableIds('store').map((id) => {
  const row = STORE.rows[id], cell = row.cells[PRICE_CELL];
  return { id, tab: tabId(row.group ?? ''), price: cell?.kind === 'number' && typeof cell.value === 'number' ? cell.value : null, lock: lockOf(id) };
});
/** The tabs, in the plan's order (the table's groups); the order a file shows is the file's. */
export const TABS: readonly string[] = [...new Set(ITEMS.map((i) => i.tab))];
export const itemOf = (id: string): Item | undefined => ITEMS.find((i) => i.id === id);
/** The tab of the found weapons, and the tab of the lands' sets: the two the composed moments tell apart. */
const tabWith = (kind: Lock['kind']): string | undefined => ITEMS.find((i) => i.lock.kind === kind)?.tab;
export const FOUND_TAB = tabWith('reveal');
export const LORD_TAB = tabWith('lord');

/**
 * The count an achievement asks for: its row's "Target and unit" in the achievements' table of the data: the
 * cell's number, or the number of the setting the row names in that cell. Stand-in for a cell the data reads
 * as neither (the Bestiary's count, whose cell ends in a ruling's name): the count the cell begins with.
 */
export function deedTarget(deed: string): number | null {
  if (!dataTableHas('achievements', deed)) return null;
  const row = dataTableRow('achievements', deed), cell = row.cells[TARGET];
  if (cell === undefined) return null;
  if (typeof cell.value === 'number') return cell.value;
  const setting = row.settings.find((name) => cell.raw.includes(`\`${name}\``));
  if (setting !== undefined) return settingNumber(setting);
  const lead = /^[\d,]+/.exec(cell.raw)?.[0];
  return lead === undefined ? null : Number(lead.replace(/,/g, ''));
}
const deedDone = (view: StoreView, deed: string): number => Math.max(0, Math.min(view.deeds[deed] ?? 0, deedTarget(deed) ?? 0));
const lordFell = (view: StoreView, land: LandLevels): boolean => (view.cleared[land.number] ?? 0) >= land.levels.length;

/** What a tile says of its thing: Owned, a padlock under a lord, a padlock and ACHIEVEMENT, or its price. */
export type TileState = 'owned' | 'lord' | 'deed' | 'priced';
export function stateOf(view: StoreView, item: Item): TileState {
  const { lock } = item;
  if (lock.kind === 'start' || view.owned.includes(item.id)) return 'owned';
  if (lock.kind === 'deed') { const need = deedTarget(lock.deed); return need !== null && deedDone(view, lock.deed) >= need ? 'owned' : 'deed'; }
  if (lock.kind === 'lord' && !lordFell(view, lock.land)) return 'lord';
  return 'priced';
}
/** The stock of the view's tab: every thing of the tab, a found weapon only once it is revealed. */
/**
 * Whether a thing of the Store is new: not yet seen, and on a tile (a found weapon stands on none before its
 * reveal). One reading for the badge of a tab and for the badge over Main's entry to the Store (LR430 (2), (3)).
 */
export const isNew = (item: Item, seen: Pick<Kept, 'fresh' | 'revealed'>): boolean =>
  (seen.fresh ?? []).includes(item.id) && (item.lock.kind !== 'reveal' || (seen.revealed ?? []).includes(item.id));
/** Whether the Store holds a new thing for an account: what the gold `NEW` over Main's STORE tells. */
export const holdsNew = (account: Pick<Kept, 'fresh' | 'revealed'>): boolean => ITEMS.some((item) => isNew(item, account));
/**
 * The deed of a new thing seen (the keeper's row O3063): a tap on its tile. LEAD-RULINGS.md LR430 (1) as
 * LR511 (17)(ae) amends it: "a thing is NEW from the moment it is revealed, won or granted until it has stood
 * whole in view once in its own place (a tile in its tab, a row in its list); a focus or a tap on it counts as
 * that." The app takes the thing's id out of the account's list of the new (src/app/save/account.ts, `fresh`:
 * "who shows a thing takes its id out"; src/app/core.ts, `done`), so the tab's NEW and Main's entry clear
 * when nothing under them is new (LR430 (3)). The deed is `{ type: SEEN_NEW, thing }`.
 * The page also reports whole tiles after paint, without picking them (Core.tilesShown).
 */
export const SEEN_NEW = 'seen_new';
/**
 * Whether a thing wears the NEW tag on the tab that stands: a thing not yet seen, or one seen on that tab
 * (LR511 (17)(ae): "The tag keeps its place until that tab is left or the screen is closed, so no row changes
 * its height in view"). The tile's tag, the file of the tag's room (`tabMoment`) and the NEW of the tab that
 * stands (`show`) are held by this one reading.
 * PICK (the keeper's row O3063; the lead's to rule, LR430 (3) and LR511 (17)(ae) read both ways): (1) the tile
 * keeps its tag after the tap until its tab is left or the Store is closed. To undo: `press` gives the tile's
 * step no `tagged`. (2) The NEW of the tab that stands keeps its place as long as a tile under it does, where
 * LR430 (3) reads "each clears when nothing under it is new"; Main's entry clears at the tap. To undo: `show`
 * asks `isNew` alone for a tab's NEW.
 */
const wearsTag = (view: StoreView, id: string): boolean => view.fresh.includes(id) || (view.tagged ?? []).includes(id);
export const stockOf = (view: StoreView): Item[] => ITEMS.filter((i) => i.tab === view.tab && (i.lock.kind !== 'reveal' || view.revealed.includes(i.id)));
/** Keep the explicit pick through checkout. On return, prefer the equipped weapon over the first tile. */
export function pickedOf(view: StoreView): Item | undefined {
  const stock = stockOf(view);
  return stock.find((i) => i.id === view.picked)
    ?? stock.find((i) => i.id === view.wornStarter && stateOf(view, i) === 'owned')
    ?? stock[0];
}
/** What the preview's foot shows of the thing picked: BUY, BUY dead for want of gold, or why there is none. */
export type Form = 'buy' | 'short' | 'owned' | 'lord' | 'deed';
export function formOf(view: StoreView): Form {
  const item = pickedOf(view);
  if (item === undefined) return 'owned';
  const state = stateOf(view, item);
  if (state !== 'priced') return state;
  return item.price !== null && view.gold !== null && view.gold >= item.price ? 'buy' : 'short';
}

/** The composed moments of the forms the lands' tab is composed in (research/round7/compose/list/SCREENS-menus.md, store). */
const ITEM_MOMENT: Readonly<Record<Exclude<Form, 'buy'>, string>> = { short: 'item_short_gold', owned: 'item_owned', lord: 'item_lord_locked', deed: 'item_achievement_locked' };
/**
 * The moment whose file shows a view: the tab's own; on the tab of the lands' sets the moment of the picked
 * thing's form (only that tab is composed in the forms without BUY); on the tab of the found weapons the
 * moment with none revealed, or with the NEW badge. A binder says words and states: the foot's lines a file
 * does not hold it cannot add, so on the other tabs a form without BUY takes the build's moment of it (`ownOf`)
 * where `moments`, the moments the screen holds in this window, has it.
 */
export function momentOf(view: StoreView, moments: readonly string[] = []): string {
  const form = formOf(view);
  if (view.tab === LORD_TAB && form !== 'buy') return ITEM_MOMENT[form];
  const own = ownOf(view);
  return own !== null && moments.includes(own) ? own : tabMoment(view);
}
/** The planning's moment of a tab: its own, or on the tab of the found weapons the one with none revealed or with the NEW badge. */
function tabMoment(view: StoreView): string {
  if (view.tab === FOUND_TAB) {
    const stock = stockOf(view);
    if (!stock.some((i) => i.lock.kind === 'reveal')) return 'weapons_found_none';
    if (stock.some((i) => wearsTag(view, i.id))) return 'new_badge';
  }
  return `${TAB_MOMENT}${view.tab}`;
}
const TAB_MOMENT = 'tab_';
/** The end of the name of a moment the build composed (pipeline/compose/moments/store.py): none of the planning's. */
export const BUILT = '_not_approved';
/**
 * The build's moment of a form without BUY on a tab other than the lands' (not approved): the planning's moment
 * of the tab, its `tab_` dropped, then the form's moment of the lands' tab. Null where BUY is alive, and on the
 * lands' tab, which the planning composed. `momentOf` names it only where the screen holds it.
 */
export function ownOf(view: StoreView): string | null {
  const form = formOf(view);
  if (form === 'buy' || view.tab === LORD_TAB) return null;
  const tab = tabMoment(view);
  return `${tab.startsWith(TAB_MOMENT) ? tab.slice(TAB_MOMENT.length) : tab}_${ITEM_MOMENT[form]}${BUILT}`;
}

// ---- the tiles of the stock, by the names the layouts give them -------------------------------------------------

type Loose = LayoutElement & Record<string, unknown>;
const TILE = 'tile ';
const RIM = 'gold rim';
const TAG = 'tag';
const tail = (k: LayoutElement, word: string): boolean => k.name.endsWith(` ${word}`);
const isTile = (el: LayoutElement): boolean => el.name.startsWith(TILE);
const nameCell = (tile: LayoutElement): LayoutElement | undefined => kids(tile).find((k) => k.name_id !== undefined);
/** The thing a tile shows: the id its name is read by. */
export const idOn = (tile: LayoutElement): string | undefined => nameCell(tile)?.name_id;
export const tilesOf = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter(isTile);
/** The state a tile shows, as composed or as bound. */
export function stateOn(tile: LayoutElement): TileState {
  const ks = kids(tile);
  if (ks.some((k) => k.text_key === OWNED)) return 'owned';
  if (ks.some((k) => k.text_key === PRICE)) return 'priced';
  return ks.some((k) => k.text_key === ACHIEVEMENT) ? 'deed' : 'lord';
}
export const isPicked = (tile: LayoutElement): boolean => kids(tile).some((k) => tail(k, RIM));

/** A copy of a sample's children under another tile's name, without the marks of being picked or new. */
function childrenAs(sample: LayoutElement, shown: string): LayoutElement[] {
  const was = sample.name.slice(TILE.length);
  return kids(structuredClone(sample)).filter((k) => !tail(k, RIM) && !tail(k, TAG)).map((k) => {
    for (const el of each([k])) if (el.name.startsWith(was)) el.name = `${shown}${el.name.slice(was.length)}`;
    return k;
  });
}
/** Make a tile show a thing in a state, in the look of a sample tile of that state. */
function dress(tile: LayoutElement, sample: LayoutElement, id: string): void {
  const shown = tile.name.slice(TILE.length);
  const own = kids(tile).find((k) => k.picture !== undefined);
  const sampleId = idOn(sample) ?? '';
  tile.children = childrenAs(sample, shown).map((k) => {
    if (k.picture !== undefined) k.picture = own?.picture ?? k.picture.replace(sampleId, id);
    if (k.name_id !== undefined) k.name_id = id;
    return k;
  });
}

/** Lay the found weapons revealed on the tiles of the found weapons, in the grid the file's own tiles keep. */
function layFound(elements: LayoutElement[], view: StoreView): void {
  const stock = named(elements, STOCK) as Loose | null;
  if (stock === null) return;
  const tiles = kids(stock).filter(isTile);
  const found = tiles.filter((t) => itemOf(idOn(t) ?? '')?.lock.kind === 'reveal');
  const first = found[0];
  if (first === undefined || first.box === undefined) return;
  const want = stockOf(view).filter((i) => i.lock.kind === 'reveal');
  const model = structuredClone(first), modelId = idOn(first) ?? '';
  const columns = [...new Set(tiles.map((t) => t.box?.[0] ?? 0))].sort((a, b) => a - b);
  const rows = [...new Set(tiles.filter((t) => !found.includes(t)).map((t) => t.box?.[1] ?? 0))].sort((a, b) => a - b);
  const pitch = rows.length > 1 ? rows[1]! - rows[0]! : (first.box[3] ?? 0);
  const [, top, width, height] = first.box;
  const rowsOfTiles = (n: number): number => Math.ceil(n / columns.length);
  for (const t of found) stock.children = kids(stock).filter((k) => k !== t);
  want.forEach((item, i) => {
    const shown = nameOf(item.id);
    const tile = structuredClone(model);
    tile.name = `${TILE}${shown}`;
    tile.box = [columns[i % columns.length]!, top! + Math.floor(i / columns.length) * pitch, width!, height!];
    tile.children = childrenAs(model, shown).map((k) => {
      if (k.picture !== undefined) k.picture = k.picture.replace(modelId, item.id);
      if (k.name_id !== undefined) k.name_id = item.id;
      return k;
    });
    delete (tile as Loose).effect;
    stock.children = [...kids(stock), tile];
  });
  const grown = (rowsOfTiles(want.length) - rowsOfTiles(found.length)) * pitch;
  if (typeof stock.content_h === 'number' && want.length > 0) stock.content_h += grown;
}
const say = (el: LayoutElement, key: string, vars?: Record<string, string | number>): void => {
  delete el.text; delete el.name_id;
  el.text_key = key;
  if (vars === undefined) delete el.vars; else el.vars = vars;
};
const hide = (el: LayoutElement | null, hidden: boolean): void => { if (el !== null) { if (hidden) el.hidden = true; else delete el.hidden; } };
const priceText = (item: Item | undefined): string => (item === undefined || item.price === null ? NO_VALUE : count(item.price));

// Only the found-weapons files have examples of NEW. Keep those where they
// were composed. Elsewhere use the same kit part in the room the file has.
function badge(name: string, box: number[], size: number, scales: boolean): LayoutElement {
  return { name, box, part: 'tag.new', text_key: 'menu.main.new', style: 'ink_tag', size, scales };
}

function markTab(elements: LayoutElement[], tab: LayoutElement, on: boolean): void {
  const name = `${tab.name} NEW`;
  const laid = named(elements, name);
  if (laid !== null) { hide(laid, !on); return; }
  const strip = named(elements, 'tabs');
  if (!on || !strip || !tab.box) return;
  // Local to the strip, even on the phone's second row. Like the tab's
  // capitals, independent of Text size. Seven units above the edge fit
  // the eight-unit gutter; seven below leave both lines of a 52-high tab.
  const [x, y, width, height] = tab.box;
  const size = height! >= 75 ? 18 : height! >= 64 ? 14 : 12;
  const wide = 4 * size;
  const tag = badge(name, [x! + (width! - wide) / 2, y! - 7, wide, size + 2], size, false);
  strip.children = [...kids(strip), tag];
}

// An owned look has a status line below its name. Give NEW the right
// end of that line, not the picture or the name. The whole line travels
// together when column-banner takes height from the picture well.
function markOwned(tile: LayoutElement, name: string, on: boolean): void {
  const line = kids(tile).find(k => k.text_key === OWNED);
  if (!line?.box || !line.size) return;
  if (line.children?.some(k => k.name === name)) {
    line.children = kids(line).filter(k => k.name !== name);
    delete line.pad;
  }
  if (!on) return;
  const height = line.box[3]!;
  const wide = 3 * height;
  line.pad = [0, wide + 4];
  const tag = badge(name, [line.box[2]! - wide, 0, wide, height], line.size - 2, true);
  line.children = [...kids(line), tag];
}

/** Show a view on a file's elements, in place. */
export function show(elements: LayoutElement[], view: StoreView, sibling: (moment: string) => LayoutFile | null = () => null): void {
  const gold = view.gold === null ? NO_VALUE : count(view.gold);
  for (const el of elements) if (el.name === 'wallet') setText(el, gold);

  // The tabs: the view's is the one picked, in the look the file gives the two.
  const tabs = [...each(elements)].filter((el) => el.role === 'tab');
  const look = (t: LayoutElement | undefined): { state?: string; style?: string } | undefined => (t === undefined ? undefined : { state: t.state, style: t.style });
  const [on, off] = [look(tabs.find((t) => t.state === 'selected')), look(tabs.find((t) => t.state !== 'selected'))];
  for (const t of tabs) {
    const model = t.text_key === tabControl(view.tab) ? on : off;
    if (model !== undefined) { if (model.state === undefined) delete t.state; else t.state = model.state; if (model.style !== undefined) t.style = model.style; }
  }
  // The NEW badge of a tab stands while a thing of that tab is not yet seen, and on the tab that stands while a
  // thing seen on it keeps its tag (`wearsTag`, PICK (2)).
  for (const t of tabs) {
    const tab = t.text_key?.slice(tabControl('').length);
    markTab(elements, t, ITEMS.some((i) => i.tab === tab && (isNew(i, view) || (view.tagged ?? []).includes(i.id))));
  }

  // The stock: the found weapons revealed, then every tile in the state of its thing. The looks are the
  // file's own: a tile of each state, the picked tile's rim, glow and name, the NEW tag.
  const composed = tilesOf(elements);
  const samples = new Map<TileState, LayoutElement>();
  for (const t of composed) if (!samples.has(stateOn(t))) samples.set(stateOn(t), structuredClone(t));
  const wasPicked = composed.find(isPicked), wasPlain = composed.find((t) => !isPicked(t));
  const rim = wasPicked === undefined ? undefined : structuredClone(kids(wasPicked).find((k) => tail(k, RIM)));
  const glow = (wasPicked as Loose | undefined)?.effect;
  const [pickedStyle, plainStyle] = [wasPicked, wasPlain].map((t) => (t === undefined ? undefined : nameCell(t)?.style));
  const tag = structuredClone(composed.flatMap(kids).find((k) => tail(k, TAG)));
  const padlock = composed.flatMap(kids).find((k) => tail(k, 'padlock'))?.icon;
  if (view.tab === FOUND_TAB) layFound(elements, view);
  const tiles = tilesOf(elements);
  const picked = pickedOf(view);
  for (const tile of tiles) {
    const id = idOn(tile), item = id === undefined ? undefined : itemOf(id);
    if (id === undefined || item === undefined) continue;
    const want = stateOf(view, item), sample = samples.get(want);
    tile.children = kids(tile).filter((k) => !tail(k, RIM) && !tail(k, TAG));
    if (sample !== undefined && stateOn(tile) !== want) dress(tile, sample, id);
    const shown = tile.name.slice(TILE.length);
    for (const k of kids(tile)) if (k.text_key === PRICE) k.vars = { ...k.vars, price: priceText(item) };
    const isOn = item.id === picked?.id, cell = nameCell(tile);
    // The owned layout replaces the sale layout after Buy. Keep the found
    // weapon reachable on return even when no keyboard ring follows it.
    if (isOn && item.lock.kind === 'reveal' && want === 'owned') tile.picked = true;
    if (isOn && rim !== undefined) {
      const at = kids(tile).findIndex((k) => k.picture !== undefined);
      tile.children = [...kids(tile).slice(0, at + 1), { ...structuredClone(rim), name: `${shown} ${RIM}` }, ...kids(tile).slice(at + 1)];
    }
    if (isOn && glow !== undefined) (tile as Loose).effect = glow; else delete (tile as Loose).effect;
    const style = isOn ? pickedStyle : plainStyle;
    if (cell !== undefined && style !== undefined) cell.style = style;
    const mark = wearsTag(view, item.id), label = `${shown} ${TAG}`;
    if (tag !== undefined && mark) tile.children = [...kids(tile), { ...structuredClone(tag), name: label }];
    else markOwned(tile, label, mark);
    tile.control = tileControl(item.id);
  }

  // The preview: the thing picked, its picture, and for a weapon its words.
  const thing = named(elements, 'selected thing');
  const art = elements.find((el) => el.name.startsWith('preview art '));
  const was = thing?.name_id;
  if (picked !== undefined) {
    if (thing !== null && thing !== undefined) thing.name_id = picked.id;
    if (art !== undefined && was !== undefined && art.picture !== undefined) { art.picture = art.picture.replace(was, picked.id); art.name = art.name.replace(was, picked.id); }
    const desc = named(elements, 'preview words 1');
    if (desc !== null && desc.text_key !== undefined && was !== undefined) desc.text_key = desc.text_key.replace(was, picked.id);
    for (const el of each(elements)) if (el.text_key === `${KEY}found_note`) hide(el, picked.lock.kind !== 'reveal');
  }

  // The turn: a figure turned from its front shows the composed stand-in of `preview_turned`; at the front, the picture of the thing picked.
  // A weapon stands in the medallion and is no figure: a turn kept from a look's tab is not shown on it.
  const back = showTurn(elements, view.tab === FOUND_TAB ? 0 : turnOf(view), sibling, momentOf(view));
  if (back !== null && picked !== undefined && back.picture !== undefined) { const of = back.name.slice(TURNED.art.length); back.picture = back.picture.replace(of, picked.id); back.name = `${TURNED.art}${picked.id}`; }

  // The foot: BUY alive or dead with its reason, or why the thing is not for sale.
  const form = formOf(view);
  const buy = elements.find((el) => el.role === 'primary') ?? null;
  const sells = form === 'buy' || form === 'short';
  if (buy !== null) {
    buy.control = BUY;
    setLive(buy, form === 'buy');
    hide(buy, !sells);
    for (const k of kids(buy)) if (k.text_key === PRICE) k.vars = { ...k.vars, price: priceText(picked) };
  }
  hide(named(elements, 'pane rule'), !sells);
  const short = find(elements, (el) => el.text_key === `${KEY}short`);
  if (short !== null) {
    hide(short, form !== 'short');
    if (form === 'short' && picked !== undefined) short.vars = { amount: view.gold === null || picked.price === null ? NO_VALUE : count(picked.price - view.gold) };
  }
  const [why, more] = [named(elements, 'why no action 1') as Loose | null, named(elements, 'why no action 2')];
  hide(why, sells);
  hide(more, sells || form === 'owned');
  if (why !== null && picked !== undefined && !sells) {
    const lock = picked.lock;
    if (form === 'owned') { say(why, OWNED); delete why.icon; }
    else if (padlock !== undefined) why.icon = padlock;
    if (form === 'lord' && lock.kind === 'lord') {
      say(why, `${KEY}lock_lord`, { lord: lock.land.lord?.name ?? NO_VALUE });
      if (more !== null) say(more, 'menu.map.lock_place', { land: lock.land.name });
    }
    if (form === 'deed' && lock.kind === 'deed') {
      delete why.text_key; delete why.vars; delete why.text;
      why.name_id = lock.deed;
      const need = deedTarget(lock.deed);
      const amount = need === null ? NO_VALUE : count(need);
      if (more !== null) say(more, `${KEY}achievement_task`, { goal: words(`achievement.${lock.deed}.task`, { count: amount }), done: count(deedDone(view, lock.deed)), count: amount });
    }
  }
}

/**
 * The view of a new save. PICK (game-plan/GAME-PLAN-exact-rules.md l.119, H1: a new profile; l.199, I8: the
 * Store's tabs in the plan's order; no save is on hand until T21): nothing bought, nothing cleared, no weapon
 * revealed, no achievement begun, nothing unseen, the tab named open on its first thing, no wallet kept (the
 * mark of no value, as src/ui/binders/loadout.ts shows it).
 */
export function newSaveView(tab: string): StoreView {
  return { gold: null, tab, picked: null, owned: [], cleared: {}, revealed: [], deeds: {}, fresh: [] };
}

/** The tab a file is composed on: its picked tab. */
export function tabOn(elements: LayoutElement[]): string | undefined {
  const on = find(elements, (el) => el.role === 'tab' && el.state === 'selected');
  return on?.text_key?.slice(tabControl('').length);
}

/** Where the Store shows the thing picked: in the round medallion, or as a figure on the plinth. */
export type PreviewPlace = 'medallion' | 'plinth';
const PLACE_PARTS: Readonly<Record<PreviewPlace, (part: string) => boolean>> = { medallion: (part) => part.endsWith('.medallion'), plinth: (part) => part === 'plinth' };
/** The place a file holds for its preview, told by its own parts; null where it holds neither. */
export function previewOn(elements: LayoutElement[]): PreviewPlace | null {
  const places = Object.keys(PLACE_PARTS) as PreviewPlace[];
  return places.find((place) => find(elements, (el) => el.part !== undefined && PLACE_PARTS[place](el.part)) !== null) ?? null;
}
/**
 * Which kinds of thing the Store previews, and where: every tab previews the thing picked; a weapon stands
 * in the medallion (no figure: the arrows of ./g2/turn are not on its page), a look on the plinth under the
 * arrows that turn it. Read from what the binder holds: the tabs of the catalogue, each with its kind as the
 * account names it, and the tab of the weapons. The test holds it against every composed file of the Store.
 */
export function previewPlaces(): { tab: string; kind: string; where: PreviewPlace }[] {
  return TABS.map((tab) => ({ tab, kind: kindOf(tab) ?? tab, where: tab === FOUND_TAB ? 'medallion' : 'plinth' }));
}

// A file shows one tab's stock, so the new save is shown on the tab the file is composed on.
const laid: Binder = (elements, ctx) => {
  const given = viewIn<StoreView>(ctx), tab = tabOn(elements);
  const sibling = (moment: string): LayoutFile | null => ctx.sibling?.(moment) ?? null;
  if (given !== undefined) show(elements, given, sibling); else if (tab !== undefined) show(elements, newSaveView(tab), sibling);
};
/** The binder the page calls: what `laid` lays, the wallet's pill as wide as the gold it shows (./g2/wallet.ts), and the head's row set by its ink (./g2/row-ink.ts). */
// The pointed rules are laid from the kit, once, after every other hand (./g2/pointed.ts; row O2373).
// Under a trouble of the save the banner is laid over the stock where the thing picked stands beside it, last of all (./g2/column-banner.ts; row O3466).
/** The stock's list, by the name the layouts give it. */
export const STOCK = 'stock';

// These two default tiles alone have a loose purple ART plate beside the
// row instead of a child. Give that very rectangle to the row before it
// supplies the Owned sample. The bare id is a well marker, not a file.
function stockPlate(elements: LayoutElement[]): void {
  const stock = named(elements, STOCK);
  if (!stock) return;
  const plate = kids(stock).find(k => k.name === 'PLACEHOLDER ART');
  const tile = kids(stock).find(isTile);
  if (!tile?.box || !plate?.box) return;
  const id = idOn(tile);
  if (id !== 'banner_default' && id !== 'card_frame_default') return;
  const [x, y, w, h] = plate.box;
  const box = [x - tile.box[0], y - tile.box[1], w, h];
  tile.children = [{ name: id + ' picture', box, picture: id, fit: 'contain' }, ...kids(tile)];
  stock.children = kids(stock).filter(k => k !== plate);
}
// ROW O3903: the banner's hand is taken WHEN THE BINDER IS CALLED, not as this file loads. ./g2/column-banner.ts stands
// in a ring of imports with this file (by ../save-banner.ts, ./save_notices.ts, ./resume_panel.ts and ./main_menu.ts), and a
// file that enters the ring elsewhere reaches this line before that file has run: the name then holds nothing yet. The
// binder under it is made once, as before; the hand holds nothing of its own (its l.117). Undo: the one line as it was.
const inner: Binder = pointed(headed(walleted(laid)));
export const bind: Binder = (elements, ctx) => {
  const view = viewIn<StoreView>(ctx);
  const tab = view?.tab ?? tabOn(elements);
  const heraldry = tab === 'banners' || tab === 'card_frames';
  const study = heraldry || tab === 'armour' || tab === 'dyes' || tab === 'horse_cloth';
  if (heraldry) stockPlate(elements);
  // Keep this card's own place, not the armour sibling's placeholder dimensions.
  const front = study ? elements.find(el => el.name.startsWith(TURNED.art)) : undefined;
  // On the 100% sideways phone the storage banner shortens the picture wells.
  // Paint to the common room in both states so the study stays still.
  const list = study && ctx.file.shape === 'sideways_phone' && ctx.file.text_scale === 1
    ? elements.find(el => el.name === STOCK)?.box : undefined;
  const form = list && columnForm(ctx.file, 'storage', list[2]);
  const room = list && form?.banner.box ? list[3] - form.gap - form.banner.box[3] : undefined;
  columnBannered(inner, STOCK)(elements, ctx);
  if (!study) return;

  // Put the selected catalogue painting in the final well, after the wallet,
  // picked rim, NEW tag and storage notice have taken their room.
  const shown = view ?? newSaveView(tab);
  const dressWell = (well: LayoutElement, id: string, turn: number, tag?: number[], cap?: number) => {
    if (!well.box) return;
    const look = id === 'dye_default' ? shown.wornArmour ?? 'armour_default' : id;
    well.picture = composedPicture(look);
    well.fit = 'contain';
    delete well.crop;
    const [x, y, w, height] = well.box;
    const h = cap !== undefined && cap > 0 ? Math.min(height, cap) : height;
    if (tag && tag[0] < x + w && tag[1] < y + h && tag[0] + tag[2] > x && tag[1] + tag[3] > y) {
      const left = tag[0] - x, below = y + h - tag[1] - tag[3];
      if (left > 0 && left * h >= w * below) well.box = [x, y, left, h];
      else if (below > 0) well.box = [x, y + h - below, w, below];
    } else {
      // Keep the art grounded as a turn moves the display around the plinth.
      const angle = turn * Math.PI / 180;
      const scale = 0.92 + 0.08 * Math.cos(angle);
      well.box = [x + w * (1 - scale) / 2 + w * 0.035 * Math.sin(angle), y + h * (1 - scale), w * scale, h * scale];
    }
  };
  for (const tile of tilesOf(elements)) {
    const id = idOn(tile), picture = kids(tile).find(k => k.picture !== undefined);
    if (!picture || !id) continue;
    const cap = room !== undefined && tile.box && picture.box ? room - (tile.box[3] - picture.box[3]) : undefined;
    dressWell(picture, id, 0, kids(tile).find(k => tail(k, TAG))?.box, cap);
  }
  const picked = pickedOf(shown);
  if (!picked) return;
  const turned = elements.findIndex(el => el.name === TURNED.name);
  if (turned >= 0) {
    const box = front?.box ?? (tab === 'armour' || heraldry ? elements[turned].box : undefined);
    if (box) elements[turned] = { name: TURNED.name, box };
  }
  const well = elements.find(el => el.name.startsWith(TURNED.art) || el.name === TURNED.name);
  // Some locked cards deliberately have no such place.
  if (!well) return;
  dressWell(well, picked.id, turnOf(shown));
  if (!heraldry) {
    const mount = shown.wornMount ?? firstRide().mount;
    mountedFigure(well, mount, turnOf(shown));
    Object.assign(well, { starter: shown.wornStarter ?? firstRide().starter });
    const cloth = tab === 'horse_cloth' ? picked.id : shown.wornCloth;
    if (cloth) well.wears = cloth;
    dressPreview(elements, well, mount, {
      Armour: tab === 'armour' ? picked.id : shown.wornArmour ?? 'armour_default',
      Dyes: tab === 'dyes' ? picked.id : shown.wornDye ?? 'dye_default',
    });
  }
};

// ---- the road: the view of an account, and what a press asks (src/ui/road.ts) --------------------------------

/** The kind of a tab as the account names it: the catalogue heading's last words (src/app/save/account.ts, `look`). */
export const kindOf = (tab: string): string | undefined => (STORE.groups ?? []).find((group) => tabId(group) === tab);

/**
 * The view of an account: its wallet, what it bought, its clears and its achievements. The tab and the thing
 * picked are the screen's own, kept from the view before; the first tab is the weapons'
 * (GAME-PLAN-exact-rules.md l.199, I8). The found weapons revealed and the things not yet seen are the
 * account's own (./g2/account, Kept); where a view is made of an account that names neither (a fixture), the
 * view's before, else none.
 */
export function viewOf(account: Kept, was?: StoreView): StoreView {
  const armour = kindOf('armour');
  const wornArmour = armour === undefined ? undefined : account.look[armour];
  const dyes = kindOf('dyes');
  const wornDye = dyes === undefined ? undefined : account.look[dyes];
  const cloth = kindOf('horse_cloth');
  const wornCloth = cloth === undefined ? undefined : account.look[cloth];
  return {
    ...(wornArmour === undefined ? {} : { wornArmour }),
    ...(wornDye === undefined ? {} : { wornDye }),
    ...(wornCloth === undefined ? {} : { wornCloth }),
    ...(account.loadout ? { wornMount: account.loadout.mount, wornStarter: account.loadout.starter } : {}),
    gold: account.gold,
    tab: was?.tab ?? FOUND_TAB ?? TABS[0] ?? '',
    picked: was?.picked ?? null,
    owned: [...account.unlocks.weapons, ...account.unlocks.cosmetics],
    cleared: clearedOf(account),
    revealed: account.revealed ?? was?.revealed ?? [],
    deeds: { ...account.records.achievements },
    fresh: account.fresh ?? was?.fresh ?? [],
    ...(was?.tagged === undefined ? {} : { tagged: was.tagged }),
    ...(was?.turn === undefined ? {} : { turn: was.turn }),
  };
}

/**
 * A press. A tab opens on its default pick, and the tags of the things seen on the tab left go with
 * it; a tile picks its thing, and the tile of a new thing asks the deed of its seeing beside (`SEEN_NEW`), its
 * tag kept while the tab stands; BUY opens the purchase prompt
 * over the Store (`with` the prompt's view) and takes no press unless the thing picked is for sale and the
 * wallet pays it. An arrow turns the figure on the plinth; on the weapons' tab, where the medallion stands
 * and no arrow is composed, a turn takes no press (the planning's module lays the medallion for a weapon:
 * research/round7/compose/screens/store.py, `lay_preview`).
 */
export function press(view: StoreView, control: string): Step<StoreView> | null {
  if (control === BUY) return formOf(view) === 'buy' ? { kind: 'open', view, screen: OPENS.buy, with: { over: 'store', store: view } } : null;
  const turnedTo = turnView(view, control);
  if (turnedTo !== null) return view.tab === FOUND_TAB ? null : { kind: 'stay', view: turnedTo };
  const tab = TABS.find((t) => tabControl(t) === control);
  if (tab !== undefined) {
    if (tab === view.tab) return { kind: 'stay', view };
    const { tagged: _left, ...rest } = view;
    void _left;
    return { kind: 'stay', view: { ...rest, tab, picked: null } };
  }
  const item = stockOf(view).find((i) => tileControl(i.id) === control);
  if (item === undefined) return null;
  if (!view.fresh.includes(item.id)) return { kind: 'stay', view: { ...view, picked: item.id } };
  const tagged = [...new Set([...(view.tagged ?? []), item.id])];
  return { kind: 'deed', view: { ...view, picked: item.id, tagged }, deed: { type: SEEN_NEW, thing: item.id }, then: 'stay' };
}
