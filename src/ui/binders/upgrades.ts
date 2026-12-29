// The binder of Upgrades (the forge): ten kinds of five ranks and three single purchases, the wallet, the row
// picked with what it gives now and next, its price on BUY, and REFUND. A menu: no run is on hand (state is
// null). The file's boxes stay the composer's but for a price that stands under its pips (./g2/row-ink.ts,
// `layStack`): the app shows the moment momentOf names for the view (the detail card is composed in four
// forms) and this binder says its words, ranks, prices and what is dead.
// See src/ui/bind.ts for a binder's shape.
import { dataTableIds, dataTableNumber, pricePerRankWeights, settingNumber, strings } from '../../data/index';
import type { SettingName } from '../../data/index';
import { NO_VALUE, count, each, find, kids, named, setText } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { hasWords } from '../words';
import type { Step } from '../road';
import { headed, layStack } from './g2/row-ink';
import { viewIn } from './g2/view';
import { walleted } from './g2/wallet';
import type { Kept } from './g2/account';
import { columnBannered } from './g2/column-banner';
import { OPENS } from './g2/deeds';
import { pointed } from './g2/pointed';

export const screens = ['upgrades'] as const;

/** What the forge shows of an account. gold null: no save holds a wallet yet. */
export interface ForgeView {
  gold: number | null;
  /** The ranks bought of each kind, by its id (up_damage ...); a kind not named has none. */
  ranks: Readonly<Record<string, number>>;
  /** The single purchases owned, by id (single_revive ...). */
  singles: readonly string[];
  /** The row picked: a kind or a single purchase. */
  selected: string;
}

const KEY = 'menu.upgrades.';
/** The cell of a kind's base price, by the plan's own header (game-plan/BALANCE.md l.99, the table of Permanent upgrades). */
const BASE = 'Base price';

/** The ten kinds in the plan's order, each with its base price: the upgrades' table of the data (`dataTable('upgrades')`). */
export const KINDS: readonly { id: string; base: number }[] = dataTableIds('upgrades').map((id) => ({ id, base: dataTableNumber('upgrades', id, BASE) }));
/** The three single purchases in the plan's order (game-plan/BALANCE.md l.115): the data's table of them; the price of each is its setting. */
export const SINGLES: readonly string[] = dataTableIds('upgradeSingles');

export const isKind = (id: string): boolean => KINDS.some((k) => k.id === id);
export const isSingle = (id: string): boolean => SINGLES.includes(id);
export const rankCap = (): number => settingNumber('rank_cap');
export const rankOf = (view: ForgeView, kind: string): number => view.ranks[kind] ?? 0;
/** The price of rank `rank` (1 is the first) of a kind: its base times the weight of the rank (BALANCE.md l.113). */
export function rankPrice(kind: string, rank: number): number {
  const base = KINDS.find((k) => k.id === kind)?.base ?? NaN;
  return Math.round(base * (pricePerRankWeights()[rank - 1] ?? NaN));
}
export const singlePrice = (id: string): number => settingNumber(id as SettingName);
/** The price of what BUY would buy on a row now; null where nothing is left to buy. */
export function priceOf(view: ForgeView, id: string): number | null {
  if (isSingle(id)) return view.singles.includes(id) ? null : singlePrice(id);
  const rank = rankOf(view, id);
  return rank >= rankCap() ? null : rankPrice(id, rank + 1);
}
/** All the gold spent at the forge: what a refund gives back (exact-rules I8: the exact amount, no fee). */
export function spent(view: ForgeView): number {
  let sum = 0;
  for (const k of KINDS) for (let r = 1; r <= rankOf(view, k.id); r++) sum += rankPrice(k.id, r);
  for (const s of SINGLES) if (view.singles.includes(s)) sum += singlePrice(s);
  return sum;
}

const PERCENT = 100; // a share shown as a percent, not a number of the game
const ONE_DECIMAL = 1; // the form of menu.upgrades.value_armour and value_healing ("one decimal")
const VALUE = `${KEY}value_`;
/** The words of what `rank` ranks of a kind give: its key and vars (text keys menu.upgrades.value_*). */
export function valueOf(kind: string, rank: number): { key: string; vars: Record<string, string | number> } {
  const worth = rank * settingNumber(kind as SettingName);
  const own = `${VALUE}${kind.replace(/^up_/, '')}`;
  return hasWords(own) ? { key: own, vars: { s: worth.toFixed(ONE_DECIMAL) } } : { key: `${VALUE}pct`, vars: { pct: Math.round(worth * PERCENT) } };
}
/** The vars a line of words asks for, of those the forge knows. */
export function varsOf(key: string): Record<string, string | number> | undefined {
  return (strings as Record<string, string>)[key]?.includes('{pct}') === true ? { pct: Math.round(settingNumber('revive_health') * PERCENT) } : undefined;
}

/** The four forms the detail card is composed in. */
export type Form = 'buy' | 'short' | 'maxed' | 'single';
/** Whether the wallet pays a price; no wallet pays nothing. */
export const pays = (view: ForgeView, price: number | null): boolean => price !== null && view.gold !== null && view.gold >= price;
export function formOf(view: ForgeView): Form {
  if (isSingle(view.selected)) return 'single';
  const price = priceOf(view, view.selected);
  return price === null ? 'maxed' : pays(view, price) ? 'buy' : 'short';
}
/** The composed moment whose detail card has the view's form (research/round7/compose/list/SCREENS-menus.md, upgrades). */
export const MOMENT: Readonly<Record<Form, string>> = { buy: 'forge_save_a', short: 'short_gold', maxed: 'maxed_and_owned', single: 'single_selected' };
/** The moment of a rank the wallet pays while nothing is bought: the dead REFUND under its reason (`refund_none`). */
export const NONE_BOUGHT = 'refund_none';
/** The end of the name of a moment the build composed (pipeline/compose/moments/upgrades.py): none of the planning's. */
export const BUILT = '_not_approved';
/** The build's moments: a single owned and picked; nothing bought beside a single picked, or beside a rank the wallet cannot pay. */
export const OWN = { owned: `single_owned${BUILT}`, single: `single_none_bought${BUILT}`, short: `short_none_bought${BUILT}` } as const;
/** The state of the account the build composed a moment for, or null. */
export function ownOf(view: ForgeView): string | null {
  const form = formOf(view), none = spent(view) === 0;
  if (form === 'single') return priceOf(view, view.selected) === null ? OWN.owned : none ? OWN.single : null;
  return form === 'short' && none ? OWN.short : null;
}
/**
 * The composed moment of a view. `moments` are the moments the screen holds in this window: a moment of the
 * build is named only where it is held (the carry is not this file's), else the planning's moment of the form.
 */
export function momentOf(view: ForgeView, moments: readonly string[] = []): string {
  const own = ownOf(view), form = formOf(view);
  if (own !== null && moments.includes(own)) return own;
  return form === 'buy' && spent(view) === 0 ? NONE_BOUGHT : MOMENT[form];
}

// The kit's names of a button alive and dead, as every composed file of the screen gives them.
const LIVE: Readonly<Record<string, string>> = { primary: 'button.gold', secondary: 'button.iron' };
const DEAD_PART = 'button.disabled';
const DEAD_STATE = 'disabled';
/** A button alive or dead, in the look the files give the two. */
export function setLive(el: LayoutElement | null, live: boolean): void {
  if (el === null) return;
  if (live) { el.part = LIVE[el.role ?? ''] ?? el.part; delete el.state; }
  else { el.part = DEAD_PART; el.state = DEAD_STATE; }
}

const say = (el: LayoutElement | null, key: string, vars?: Record<string, string | number>): void => {
  if (el === null) return;
  delete el.text;
  el.text_key = key;
  if (vars === undefined) delete el.vars; else el.vars = vars;
};
const SELECTED = 'selected';
/** What a price wears and a count or Owned does not: its coin and the coin's measures, as the files give them. */
const COIN = ['icon', 'icon_h', 'gap', 'lines', 'free'] as const;
type Cell = LayoutElement & Record<string, unknown>;
type Focusable = LayoutElement & { focus?: boolean; note?: string };

/** The control a row presses: its kind or single, picked. In the report: the app picks it. */
export const rowControl = (id: string): string => `${KEY}${id}`;
/** The control of BUY, in every form of the card (its word is a piece of its own where a price stands beside it). */
export const BUY = `${KEY}buy`;
/** The control of REFUND: its own text key (src/ui/compose.ts, controlId). */
export const REFUND = `${KEY}refund`;

/** The rows of the forge on a file: each with the id its name's text key gives. */
export function rowsOf(elements: LayoutElement[]): { row: LayoutElement; id: string }[] {
  const out: { row: LayoutElement; id: string }[] = [];
  for (const row of each(elements)) {
    if (row.role !== 'row') continue;
    const id = kids(row).map((k) => k.text_key?.startsWith(KEY) === true ? k.text_key.slice(KEY.length) : '').find((k) => isKind(k) || isSingle(k));
    if (id !== undefined) out.push({ row, id });
  }
  return out;
}
/** The cell at a row's end: its price, or the count of a maxed kind, or Owned. */
export function endCell(row: LayoutElement): LayoutElement | null {
  return kids(row).find((k) => k.text !== undefined || k.text_key === `${KEY}rank_count` || k.text_key === `${KEY}owned`) ?? null;
}
/** A cell's name tells what it holds, where the file names it so (`MIGHT price`, `MIGHT count`, `REVIVE state`). */
const CELL = / (price|count|state)$/;
const rename = (cell: LayoutElement, holds: string): void => { if (CELL.test(cell.name)) cell.name = cell.name.replace(CELL, ` ${holds}`); };
/** The pips of a rank: the first `rank` filled, the others empty, in the words of the file's own pips. */
function setPips(pips: LayoutElement[], rank: number): void {
  pips.forEach((p, i) => { if (p.state !== undefined) p.state = i < rank ? p.state.replace('empty', 'filled') : p.state.replace('filled', 'empty'); });
}

/** Show an account at the forge on a file's elements, in place. */
export function show(elements: LayoutElement[], view: ForgeView): void {
  const gold = view.gold === null ? NO_VALUE : count(view.gold);
  for (const el of each(elements)) if (el.name === 'wallet' || el.name.startsWith('wallet ')) setText(el, gold);

  const rows = rowsOf(elements);
  // The look of a price, from a row of the file that shows one: its coin, its lines, its free width.
  const priced = rows.map((r) => endCell(r.row)).find((c) => c?.text !== undefined) as Cell | undefined;
  const was = rows.find((r) => r.row.state === SELECTED)?.row as Focusable | undefined;
  const ring = was?.focus === true, note = was?.note;
  // A single's plate: on the computer it is drawn only when the row is picked.
  const bare = rows.some((r) => isSingle(r.id) && r.row.state !== SELECTED && r.row.part === undefined);
  const plate = rows.find((r) => r.row.part !== undefined)?.row.part;

  for (const { row, id } of rows) {
    const cell = endCell(row) as Cell | null;
    const price = priceOf(view, id);
    if (isKind(id)) setPips([...each(kids(row))].filter((p) => p.part === 'pips'), rankOf(view, id));
    if (cell !== null) {
      if (price !== null) {
        const wasPrice = cell.text !== undefined;
        delete cell.text_key; delete cell.vars;
        cell.text = count(price);
        rename(cell, 'price');
        if (!wasPrice && priced !== undefined) for (const k of COIN) if (priced[k] !== undefined) (cell as Record<string, unknown>)[k] = priced[k];
      } else {
        for (const k of COIN) delete (cell as Record<string, unknown>)[k];
        if (isKind(id)) { say(cell, `${KEY}rank_count`, { rank: rankOf(view, id) }); rename(cell, 'count'); }
        else { say(cell, `${KEY}owned`); rename(cell, 'state'); }
      }
    }
    row.control = rowControl(id);
    const on = id === view.selected, r = row as Focusable;
    if (on) { r.state = SELECTED; if (ring) r.focus = true; if (note !== undefined) r.note = note; if (plate !== undefined) r.part = plate; }
    else { delete r.state; delete r.focus; if (note !== undefined) delete r.note; if (bare && isSingle(id)) delete r.part; }
  }

  // The detail card. Its parts are found by what they say, outside the rows.
  const inRows = new Set<LayoutElement>(rows.flatMap((r) => [...each(kids(r.row))]));
  const card = [...each(elements)].filter((el) => !inRows.has(el));
  const keyed = (key: string): LayoutElement[] => card.filter((el) => el.text_key === key);
  const form = formOf(view), sel = view.selected;
  say(named(elements, 'detail name'), `${KEY}${sel}`);
  say(named(elements, 'detail effect'), `${KEY}${sel}_desc`, varsOf(`${KEY}${sel}_desc`));
  const single = form === 'single', rank = single ? 0 : rankOf(view, sel);
  for (const el of keyed(`${KEY}rank`)) { el.hidden = single; if (!single) el.vars = { rank }; }
  const values = card.filter((el) => el.text_key?.startsWith(VALUE) === true);
  const hasNext = form === 'buy' || form === 'short';
  values.forEach((el, i) => {
    el.hidden = single || (i > 0 && !hasNext);
    if (!single) { const v = valueOf(sel, rank + i); say(el, v.key, v.vars); }
  });
  for (const el of keyed(`${KEY}now`)) el.hidden = single;
  for (const el of keyed(`${KEY}next`)) el.hidden = !hasNext;
  for (const el of keyed(`${KEY}single_note`)) el.hidden = !single;
  for (const el of card) if (hidden(el) === false) delete el.hidden;

  const buy = find(elements, (el) => el.role === 'primary');
  const price = priceOf(view, sel);
  if (buy !== null) buy.control = BUY;
  setLive(buy, pays(view, price));
  if (buy !== null && price !== null) for (const el of each(kids(buy))) if (el.vars?.['price'] !== undefined) el.vars = { price: count(price) };
  const why = named(elements, 'why BUY is dead');
  if (why !== null) {
    const short = price !== null && !pays(view, price);
    if (price === null && !single) say(why, `${KEY}maxed`);
    else if (short) say(why, `${KEY}short`, { amount: view.gold === null ? NO_VALUE : count(price - view.gold) });
    if (short || (price === null && !single)) delete why.hidden; else why.hidden = true;
  }
  const none = spent(view) === 0;
  setLive(find(elements, (el) => el.role === 'secondary' && el.text_key === REFUND), !none);
  for (const el of keyed(`${KEY}refund_none`)) { if (none) delete el.hidden; else el.hidden = true; }
  // A price under its pips stands in the middle of the room the pips leave it (./g2/row-ink.ts): after the rows say what they hold.
  layStack(elements);
}
const hidden = (el: LayoutElement): boolean | undefined => el.hidden;

/**
 * The view of a new save. PICK (game-plan/GAME-PLAN-exact-rules.md l.119, H1: a new profile holds no gold and
 * nothing bought; no save is on hand until T21): no rank, no single, the first kind picked, and the wallet the
 * layouts' mark of no value as the Loadout shows it.
 */
export function newSaveView(): ForgeView {
  return { gold: null, ranks: {}, singles: [], selected: KINDS[0]?.id ?? '' };
}

const laid: Binder = (elements, ctx) => {
  show(elements, viewIn<ForgeView>(ctx) ?? newSaveView());
  // The desktop forge with ten unscrolled ranks has no line above
  // Refund. Share the last row's width rather than cover Gold Gain.
  if (ctx.file.shape !== 'computer' || find(elements, el => el.text_key === `${KEY}refund_none`)) return;
  const refund = find(elements, el => el.text_key === REFUND && el.state === DEAD_STATE);
  const row = elements.find(el => el.role === 'row')?.box;
  if (!refund?.box || !row) return;
  const [x, , width] = row;
  const [, y, button, height] = refund.box;
  const gap = 16;
  refund.box = [x!, y!, button!, height!];
  elements.push({
    name: 'nothing to refund', text_key: `${KEY}refund_none`, style: 'small_dim', size: 26, scales: true, lines: 2,
    box: [x! + button! + gap, y!, width! - button! - gap, height!],
  });
};
/** The binder the page calls: what `laid` lays, the wallet's pill as wide as the gold it shows (./g2/wallet.ts), and the head's row set by its ink (./g2/row-ink.ts). */
// The pointed rules are laid from the kit, once, after every other hand (./g2/pointed.ts; row O2373).
// Under a trouble of the save the banner is laid over the list where the purchase picked stands beside it, last of all (./g2/column-banner.ts; row O3466).
/** The list of the upgrades where a file holds one, by the name the layouts give it. */
export const LIST = 'upgrades list';
// ROW O3903: the banner's hand is taken WHEN THE BINDER IS CALLED, not as this file loads. ./g2/column-banner.ts stands
// in a ring of imports with ./store.ts, which takes this file (by ../save-banner.ts, ./save_notices.ts, ./resume_panel.ts and ./main_menu.ts), and a
// file that enters the ring elsewhere reaches this line before that file has run: the name then holds nothing yet. The
// binder under it is made once, as before; the hand holds nothing of its own (its l.117). Undo: the one line as it was.
const inner: Binder = pointed(headed(walleted(laid)));
export const bind: Binder = (elements, ctx) => columnBannered(inner, LIST)(elements, ctx);

// ---- the road: the view of an account, and what a press asks (src/ui/road.ts) --------------------------------

/** The view of an account: its wallet, its ranks and its single purchases; the row picked is the screen's own, kept from the view before. */
export function viewOf(account: Kept, was?: ForgeView): ForgeView {
  return { gold: account.gold, ranks: { ...account.ranks }, singles: account.purchases.filter(isSingle), selected: was?.selected ?? newSaveView().selected };
}

/**
 * A press. A row picks its kind or its single purchase. BUY opens the purchase prompt over the forge (`with`
 * the prompt's view) and takes no press where the wallet does not pay or nothing is left to buy. REFUND opens
 * the refund prompt (`with` its view; whether a ride is saved the prompt reads from the account) and takes no
 * press while nothing is bought.
 */
export function press(view: ForgeView, control: string): Step<ForgeView> | null {
  if (control === BUY) return pays(view, priceOf(view, view.selected)) ? { kind: 'open', view, screen: OPENS.buy, with: { over: 'upgrades', forge: view } } : null;
  if (control === REFUND) return spent(view) > 0 ? { kind: 'open', view, screen: OPENS.refund, with: { forge: view, savedRun: false } } : null;
  const row = [...KINDS.map((k) => k.id), ...SINGLES].find((id) => rowControl(id) === control);
  return row === undefined ? null : { kind: 'stay', view: { ...view, selected: row } };
}
