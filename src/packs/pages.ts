// The pack pages (module `packs`, game-plan/PACKS.md sections 3 to 8): the list, a pack's page, the twelve
// states, restore, and what the rest of the game is told of the owned packs. This file is the model: what
// stands and what a press does. src/packs/bind.ts lays it over the composed layouts.
import type { PackDoor, PackNotice, PackPages, PackRestoreRow, PackScreen, PackWhere } from '../app/doorways/pack-pages';
import type { PackId, PurchaseService } from '../app/doorways/purchases';
import type { LayoutFile } from '../ui/layouts';
import type { Family } from '../ui/window-rule';
import { bindList, bindPage, firstFocus, listBase, pageBase } from './bind';
import type { Keep } from './keep';
import { bindSettings } from './settings';
import { inOrder } from './list';
import type { Pack, PackList } from './list';
import { createOwned } from './owned';
import type { Owned } from './owned';
import { CONTROL } from './view';
import type { Action, CardPlace, ListView, PageView, RestoreAnswerKey, View } from './view';

/** Addendum 006, rule 1: where `packs` is on, the door `PACKS` of Main draws the kit piece `icon.packs`. */
export const DOOR_ICON = 'icon.packs';
export const DOOR_TEXT = 'menu.main.packs';
export const RESTORE_ROW_TEXT = 'menu.settings.restore';
const NOTICE_FAILED = 'menu.packs.failed';
const NOTICE_WAITING = 'menu.packs.waiting';

export interface PackPagesOptions {
  service: PurchaseService;
  list: PackList;
  keep: Keep;
  /** The proof build draws a marked placeholder where a store draws its own sheet (state 4); a store build draws nothing of its own there. */
  sheetStandIn?: boolean;
}

/** The pages, with what the tests and the proof build read beside the seam. */
export interface PackPagesModel extends PackPages {
  owned: Owned;
  /** What stands, before any layout; null while no page stands. */
  view(): View | null;
  /** Waits for every answer the pages asked of the store and have not yet had. */
  settled(): Promise<void>;
}

type Prices = { status: 'unasked' | 'unread' | 'read' | 'unreachable'; strings: Readonly<Record<PackId, string>>; canPay: boolean };

export function createPackPages(options: PackPagesOptions): PackPagesModel {
  const { service, list } = options;
  const owned = createOwned(service, list, options.keep);
  const packs = inOrder(list);
  const byId = new Map(packs.map((p) => [p.id, p]));

  let at: { page: 'list' } | { page: 'pack'; id: PackId; selected: number; shown: boolean; focus: string | null; turns: number } | null = null;
  let prices: Prices = { status: 'unasked', strings: {}, canPay: false };
  let buying: PackId | null = null;
  let notice: PackNotice | null = null;
  let listAnswer: RestoreAnswerKey | null = null;
  let rowAnswer: RestoreAnswerKey | null = null;
  let restoring = false;
  const work = new Set<Promise<void>>();

  /** Run one piece of waiting work; `settled` waits for all of it. */
  function run(job: () => Promise<void>): Promise<void> {
    const p: Promise<void> = job().finally(() => { work.delete(p); });
    work.add(p);
    return p;
  }

  /** A pack's page shows the notices of the owned set itself: it is a menu screen (PACKS.md l.170). The list has no place for one and leaves them to the next screen that has. */
  function showNotices(): void {
    if (at?.page !== 'pack') return;
    const due = owned.takeNotices();
    if (due.length > 0) notice = due[due.length - 1]!;
  }
  owned.onChange(showNotices);

  /** Ask the store whether payments can be made and for the price strings (states 1 to 3). */
  async function readStore(): Promise<void> {
    prices = { ...prices, status: 'unread' };
    const store = await service.store();
    const answer = store.there ? await service.prices(packs.map((p) => p.id)) : null;
    prices = answer !== null && answer.ok
      ? { status: 'read', strings: answer.prices, canPay: store.there && store.canPay }
      : { status: 'unreachable', strings: prices.strings, canPay: store.there && store.canPay };
  }

  const priceOf = (pack: Pack): string | null => (prices.status === 'read' ? prices.strings[pack.id] ?? null : null);
  /** State 2: the store was not reached, or it returned no product for a pack that is not owned. */
  const unreachable = (): boolean => prices.status === 'unreachable' || (prices.status === 'read' && packs.some((p) => !owned.owns(p.id) && priceOf(p) === null));

  function placeOf(pack: Pack): CardPlace {
    // The price is never shown for a pack the store's record holds as owned (`packs_paid_is_never_shown_as_not_bought`).
    if (owned.owns(pack.id)) return { kind: 'owned' };
    if (prices.status === 'unread' || prices.status === 'unasked') return { kind: 'waiting' };
    const price = priceOf(pack);
    return price === null ? { kind: 'none' } : { kind: 'price', price };
  }
  function actionOf(pack: Pack): Action {
    if (owned.owns(pack.id)) return { kind: 'owned' };
    if (buying === pack.id) return { kind: 'pressed' };
    if (owned.pending(pack.id)) return { kind: 'pending' };
    if (prices.status === 'unread' || prices.status === 'unasked') return { kind: 'waiting' };
    const price = priceOf(pack);
    if (price === null) return { kind: 'try_again' };
    return prices.canPay ? { kind: 'price', price } : { kind: 'payments_off', price };
  }

  function view(): View | null {
    if (at === null) return null;
    if (at.page === 'list') {
      const v: ListView = { page: 'list', cards: packs.map((pack) => ({ pack, place: placeOf(pack) })), unreachable: unreachable(), restoreAnswer: listAnswer, restoring };
      return v;
    }
    const pack = byId.get(at.id)!;
    const v: PageView = { page: 'pack', pack, action: actionOf(pack), notice, selected: at.selected, shown: at.shown, focus: at.focus, turns: at.turns };
    return v;
  }

  /** A restore, by a press on one of its two controls and by nothing else (PACKS.md section 7). */
  async function restore(): Promise<RestoreAnswerKey> {
    restoring = true;
    try {
      const answer = await owned.restore();
      // Which answer when (P2C-189 g): restored when the read returns one pack or more as owned, nothing when none, could not when the read fails.
      if (!answer.ok) return 'menu.packs.restore_failed';
      return answer.owned.length > 0 ? 'menu.packs.restored' : 'menu.packs.restore_none';
    } finally { restoring = false; }
  }

  async function buy(pack: Pack): Promise<void> {
    buying = pack.id;
    try {
      const answer = await service.buy(pack.id);
      buying = null;
      if ('result' in answer) {
        if (answer.result === 'bought') await owned.bought(answer.pack);
        else if (answer.result === 'failed') notice = { key: NOTICE_FAILED, vars: {} };
        else if (answer.result === 'pending') { owned.waits(pack.id); notice = { key: NOTICE_WAITING, vars: {} }; }
        // Cancelled: the price again and no message (state 6).
      }
      showNotices();
    } finally { buying = null; }
  }

  function back(): void {
    notice = null;
    if (at?.page === 'pack') at = { page: 'list' };
    else { at = null; listAnswer = null; }
  }

  const where = (w: PackWhere): boolean => restoring || w.fromPause || w.secondTab;

  return {
    owned,
    view,
    async settled() { while (work.size > 0) await Promise.allSettled([...work]); },

    launch: () => run(() => owned.launch()),
    returned: () => run(async () => { await owned.read(); }),

    door: (w): PackDoor => ({ textKey: DOOR_TEXT, icon: DOOR_ICON, enabled: !w.secondTab }),
    open() {
      at = { page: 'list' };
      listAnswer = null;
      notice = null;
      if (prices.status !== 'read') void run(readStore);
    },
    screen(): PackScreen | null {
      const v = view();
      if (v === null) return null;
      return v.page === 'list' ? { id: 'packs', moment: listBase(v) } : { id: 'pack_page', moment: pageBase(v) };
    },
    async layout(family: Family, textPct: number): Promise<LayoutFile | null> {
      const v = view();
      if (v === null) return null;
      return v.page === 'list' ? bindList(v, family, textPct) : bindPage(v, family, textPct, options.sheetStandIn === true);
    },
    async focusOrder(family: Family, textPct: number): Promise<readonly string[]> {
      const v = view();
      if (v === null) return [];
      if (v.page === 'list') {
        return [...v.cards.map((c) => CONTROL.card(c.pack.id)), ...(v.unreachable ? [CONTROL.tryAgain] : []), ...(v.restoring ? [] : [CONTROL.restore]), CONTROL.back];
      }
      const things = v.pack.gives.map((t) => CONTROL.thing(t));
      const action = v.action.kind === 'price' ? [CONTROL.buy] : v.action.kind === 'try_again' ? [CONTROL.tryAgain] : [];
      // The first focus is the one the composed page marks (`opened_with_controller`): the pack's frame on the
      // two phones, the first thing on the iPad and the computer; never the price. The order is the composed
      // page's own: the pack's frame (phones), the things, the action, Back.
      const first = await firstFocus(family, textPct);
      return [...(first === CONTROL.frame ? [CONTROL.frame] : []), ...things, ...action, CONTROL.back];
    },
    act(control: string): boolean {
      if (at === null || buying !== null) return false; // the store's sheet lies over the game: the page takes no press
      if (control === CONTROL.back) { back(); return true; }
      if (control === CONTROL.tryAgain) {
        if (!unreachable()) return false;
        notice = null;
        void run(async () => { await readStore(); await owned.read(); });
        return true;
      }
      if (at.page === 'list') {
        if (control === CONTROL.restore) {
          if (restoring) return false;
          listAnswer = null;
          void run(async () => { listAnswer = await restore(); });
          return true;
        }
        const pack = packs.find((p) => CONTROL.card(p.id) === control);
        if (!pack) return false;
        // A card opens the pack's page. It never starts a purchase (PACKS.md section 4).
        at = { page: 'pack', id: pack.id, selected: 0, shown: false, focus: null, turns: 0 };
        notice = null;
        showNotices();
        return true;
      }
      const pack = byId.get(at.id)!;
      if (control === CONTROL.buy) {
        if (actionOf(pack).kind !== 'price') return false;
        notice = null;
        // One purchase, through PurchaseService; no prompt of the game's own (state 4).
        void run(() => buy(pack));
        return true;
      }
      // The plinth's two turns (the composed `Turn left` and `Turn right`): the preview's own, counted here.
      if (control === CONTROL.turnLeft || control === CONTROL.turnRight) {
        at = { ...at, turns: at.turns + (control === CONTROL.turnRight ? 1 : -1) };
        return true;
      }
      // The frame takes no press but one: on the two phones a tap on it puts the pack's picture back (PACKS.md section 5, the composed `thing_tapped`).
      if (control === CONTROL.frame) {
        if (!at.shown) return false;
        at = { ...at, shown: false };
        return true;
      }
      const thing = pack.gives.findIndex((t) => CONTROL.thing(t) === control);
      if (thing < 0) return false;
      at = { ...at, selected: thing, shown: true, turns: thing === at.selected ? at.turns : 0 };
      return true;
    },
    focus(control: string | null): void {
      if (at?.page !== 'pack') return;
      if (control === null) { at = { ...at, focus: null }; return; }
      const thing = byId.get(at.id)!.gives.findIndex((t) => CONTROL.thing(t) === control);
      // The preview stands while the focus is on a tile, and leaves with it.
      at = thing < 0 ? { ...at, focus: control, shown: false } : { ...at, focus: control, selected: thing, shown: true, turns: thing === at.selected ? at.turns : 0 };
    },
    back,

    restoreRow: (w): PackRestoreRow => ({ textKey: RESTORE_ROW_TEXT, dim: where(w), answer: rowAnswer }),
    pressRestoreRow(w) {
      if (where(w)) return Promise.resolve();
      rowAnswer = null;
      return run(async () => { rowAnswer = await restore(); });
    },
    leftSettings() { rowAnswer = null; },
    settingsLayout: (w, family, textPct, reason = false) =>
      bindSettings({ where: w, row: { textKey: RESTORE_ROW_TEXT, dim: where(w), answer: rowAnswer }, restoring, reason }, family, textPct),

    runStarts: () => owned.runStarts(),
    runEnds: () => owned.runEnds(),
    ownedThings: () => owned.things(),
    takeNotices: () => owned.takeNotices(),
  };
}
