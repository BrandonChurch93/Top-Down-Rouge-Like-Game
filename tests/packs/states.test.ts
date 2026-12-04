// The tests of game-plan/PACKS.md section 12 that prove the door, the list, a pack's page and the twelve
// states of section 6. Each carries the plan's name. Every test of a page runs on the four shapes; where a
// composed file shows the state, the page laid by the binder is that file, at the three Text sizes too.
import { describe, expect, it, vi } from 'vitest';
import type { PackDoor } from '../../src/app/doorways/pack-pages';
import { bindDoor } from '../../src/packs/bind';
import { memoryKeep } from '../../src/packs/keep';
import type { Keep } from '../../src/packs/keep';
import { DOOR_ICON } from '../../src/packs/pages';
import { createTestStore } from '../../src/packs/test-adapter';
import { CONTROL } from '../../src/packs/view';
import type { ListView, PageView } from '../../src/packs/view';
import type { LayoutElement } from '../../src/ui/layouts';
import { words } from '../../src/ui/words';
import { A, B, HERE, LONG, SHAPES, TEXT_PCTS, allWords, carried, composedFor, controls, each, laid, launched, named, pack, phone, plain, toList, toPack } from './helpers';
import type { Phone } from './helpers';

// The file's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: a test that
// reads a pack or a carried file names its own limit, of a minute at least, and stands on no default).
const READ_MS = 60_000;
vi.setConfig({ testTimeout: READ_MS });

const page = (p: Phone): PageView => p.pages.view() as PageView;
const list = (p: Phone): ListView => p.pages.view() as ListView;
const place = (p: Phone, id: string) => list(p).cards.find((c) => c.pack.id === id)!.place;
const count = (calls: string[], call: string): number => calls.filter((c) => c === call || c.startsWith(`${call} `)).length;

/** The page that stands is the composed moment, on the four shapes at the three Text sizes. */
async function isComposed(p: Phone, id: string, moment: string): Promise<void> {
  for (const shape of SHAPES) for (const pct of TEXT_PCTS) {
    expect(plain(await laid(p, shape.family, pct)), `${id}/${moment} ${shape.family} ${pct}`).toEqual(plain(carried(id, moment, shape.family, pct)));
  }
}

describe('the door (PACKS.md section 3)', () => {
  it('packs_door_is_plain: the fourth dock door, not gold, never the first focus, no mark, with its own icon', async () => {
    const p = await launched();
    const door: PackDoor = p.pages.door(HERE);
    expect(door).toEqual({ textKey: 'menu.main.packs', icon: DOOR_ICON, enabled: true });
    for (const shape of SHAPES) {
      const file = carried('main_menu', 'packs_saved', shape.family);
      bindDoor(file.elements, door);
      const docks = [...each(file.elements)].filter((el) => (el as { kind?: string }).kind === 'dock');
      expect(docks.map((el) => el.text_key), shape.family).toEqual(['menu.main.store', 'menu.main.stable', 'menu.main.codex', 'menu.main.packs']);
      const [, , codex, packs] = docks as [LayoutElement, LayoutElement, LayoutElement, LayoutElement];
      // The same plate and weight as the others; never gold.
      expect([packs.part, packs.role, packs.box!.slice(2)]).toEqual([codex.part, codex.role, codex.box!.slice(2)]);
      expect(packs.part).not.toContain('gold');
      expect(packs.role).not.toBe('primary');
      // No NEW mark and no other mark: the door stands alone at the top, with no child and no badge on it.
      expect(file.elements).toContain(packs);
      expect(packs.children ?? []).toEqual([]);
      expect([...each(file.elements)].filter((el) => /PACKS/.test(el.name)).map((el) => el.name)).toEqual(['door PACKS']);
      // Never the first focus: not the file's, and not the first control of the screen.
      expect((packs as { focus?: boolean }).focus).toBeUndefined();
      const made = composedFor(file, shape);
      expect(made.controls[0]!.id).not.toBe(door.textKey);
      expect(made.controls.find((c) => c.id === door.textKey)?.enabled).toBe(true);
      // kit/addenda/006, rules 1 and 5: with `packs` on the door draws icon.packs on the four shapes.
      expect(packs.icon).toBe('icon.packs');
    }
  });

  it('packs_nothing_opens_unasked: at launch, after a run and inside a run nothing about packs opens without a press on the door', async () => {
    const p = await launched();
    expect(p.pages.screen()).toBeNull();
    expect(p.pages.takeNotices()).toEqual([]); // the account owns a pack: no notice at launch
    p.pages.runStarts();
    await p.pages.returned();
    p.store.own(LONG);
    await p.pages.returned();
    expect(p.pages.screen()).toBeNull();
    expect(p.pages.takeNotices()).toEqual([]);
    p.pages.runEnds();
    expect(p.pages.screen()).toBeNull();
    expect(p.pages.takeNotices()).toEqual([]); // a pack the account already owned is told of nowhere
    for (const shape of SHAPES) expect(await p.pages.layout(shape.family, TEXT_PCTS[0]!)).toBeNull();
    // Without a press the store is asked what is owned and nothing else: no price, no purchase, no restore.
    expect([...new Set(p.store.calls)].sort()).toEqual(['listen', 'owned']);
    p.pages.open();
    expect(p.pages.screen()?.id).toBe('packs');
  });
});

describe('the list and a pack\'s page (PACKS.md sections 4 and 5)', () => {
  it('packs_card_opens_page_only: a press on a card opens the pack\'s page and starts no purchase', async () => {
    const waited: string[] = [];
    for (const shape of SHAPES) for (const id of [A, B, LONG]) {
      const p = await launched();
      await toList(p);
      const file = await laid(p, shape.family);
      // A card is pressed where it is in sight: a card below the foot of a list that scrolls is reached by
      // moving the list, never past its end (the screens' rule: a control more than half out of its list's
      // window takes no press; SCREENS-menus.md, the list of the packs scrolls).
      const atRest = composedFor(file, shape);
      const resting = atRest.controls.find((c) => c.id === CONTROL.card(id))!;
      const scroll: Record<string, number> = {};
      for (const list of atRest.scrolls) {
        const below = resting.drawn.y + resting.drawn.height - (list.rect.y + list.rect.height);
        scroll[list.name] = Math.min(list.over, Math.max(0, below));
      }
      const made = composedFor(file, shape, scroll);
      const card = made.controls.find((c) => c.id === CONTROL.card(id));
      expect(card?.enabled, `${shape.family} ${id}`).toBe(true);
      // In sight: the composer calls a control `unseen` that waits out of its list's window.
      expect(card?.unseen, `${shape.family} ${id}`).toBe(false);
      // At rest a card under the list's foot is live and unseen: it waits for the list to be moved, it is not off.
      expect(resting.enabled, `${shape.family} ${id}`).toBe(true);
      if (resting.unseen) waited.push(`${shape.family} ${id}`);
      // The press lands inside the list's window, on the card.
      const press = { x: card!.hit.x + card!.hit.width / 2, y: card!.hit.y + card!.hit.height / 2 };
      for (const list of made.scrolls) {
        expect(press.y, `${shape.family} ${id}`).toBeGreaterThanOrEqual(list.rect.y);
        expect(press.y, `${shape.family} ${id}`).toBeLessThanOrEqual(list.rect.y + list.rect.height);
      }
      expect(p.pages.act(card!.id)).toBe(true);
      await p.pages.settled();
      expect(page(p).page).toBe('pack');
      expect(page(p).pack.id).toBe(id);
      expect(p.pages.screen()?.id).toBe('pack_page');
      expect(count(p.store.calls, 'buy')).toBe(0);
    }
    // The case is met and not only allowed: on a shape whose list scrolls a card waits under the foot at rest.
    expect(waited.length).toBeGreaterThan(0);
  });

  it('packs_price_is_the_stores_string: the price shown is the string the adapter returned, unchanged, and $0.00 and Rp 249.000,00 show whole', async () => {
    const strings = { [A]: '$0.00', [LONG]: 'Rp 249.000,00' };
    const odd = { [A]: '1 234,56 zł', [B]: '', [LONG]: 'CHF 9’999.00 *' };
    for (const prices of [strings, odd]) {
      const p = await launched({ prices, owned: [B] });
      await toList(p);
      for (const shape of SHAPES) {
        const file = await laid(p, shape.family);
        const drawn = composedFor(file, shape).items.flatMap((i) => (i.kind === 'text' ? [i.text] : []));
        for (const [id, slot] of [[A, 'a'], [LONG, 'long']] as const) {
          expect(place(p, id)).toEqual({ kind: 'price', price: prices[id] });
          expect(named(file, `price place ${slot}`)?.text).toBe(prices[id]);
          // Whole, on the card, wherever the card stands in the window at rest (a card below the list's foot is drawn once the list is moved).
          if (drawn.includes(pack(id).name)) expect(drawn, `${shape.family} list`).toContain(prices[id]);
        }
        expect(drawn, `${shape.family} list`).toContain(prices[A]);
      }
      for (const id of [A, LONG]) {
        p.pages.act(CONTROL.card(id));
        for (const shape of SHAPES) {
          const file = await laid(p, shape.family);
          const button = named(file, 'price')!;
          expect(button.text).toBe(prices[id]); // alone on the button
          expect(button.control).toBe(CONTROL.buy);
          const made = composedFor(file, shape);
          expect(made.items.flatMap((i) => (i.kind === 'text' ? [i.text] : [])), `${shape.family} page`).toContain(prices[id]);
        }
        p.pages.back();
      }
    }
  });

  it('packs_page_first_focus_is_the_frame: with keys or a controller the first focus is never a price button, and a press carried over starts no purchase', async () => {
    for (const shape of SHAPES) {
      const p = await launched();
      await toPack(p, A);
      const order = await p.pages.focusOrder(shape.family, TEXT_PCTS[0]!);
      expect(order).toContain(CONTROL.buy);
      expect(order[0]).not.toBe(CONTROL.buy);
      // The composed page (opened_with_controller) marks the frame on the two phones and the first thing beside the preview on the iPad and the computer.
      const marked = [...each(carried('pack_page', 'opened_with_controller', shape.family).elements)].find((el) => (el as { focus?: boolean }).focus === true)!;
      expect(order[0], shape.family).toBe(marked.name === 'card the pack' ? CONTROL.frame : CONTROL.thing(pack(A).gives[0]!));
      // A press carried over from the page before lands on the first focus: it buys nothing.
      p.pages.act(order[0]!);
      await p.pages.settled();
      expect(count(p.store.calls, 'buy')).toBe(0);
      expect(page(p).action.kind).toBe('price');
    }
  });
});

describe('the twelve states (PACKS.md section 6)', () => {
  it('packs_state_01_price_not_read: a waiting mark in the price\'s place, and it cannot be pressed', async () => {
    const p = await launched();
    p.store.hold('prices');
    p.pages.open();
    await Promise.resolve();
    expect(place(p, A).kind).toBe('waiting');
    expect(place(p, B).kind).toBe('owned');
    await isComposed(p, 'packs', 'prices_not_read');
    p.pages.act(CONTROL.card(A));
    expect(page(p).action).toEqual({ kind: 'waiting' });
    await isComposed(p, 'pack_page', 's01_price_not_read');
    for (const shape of SHAPES) expect(controls(await laid(p, shape.family))[CONTROL.buy]).toBeUndefined();
    expect(p.pages.act(CONTROL.buy)).toBe(false);
    expect(count(p.store.calls, 'prices')).toBe(1); // it asks the store for the price strings
    p.store.release('prices');
    await p.pages.settled();
    expect(page(p).action).toEqual({ kind: 'price', price: '$0.00' });
    expect(count(p.store.calls, 'buy')).toBe(0);
  });

  it('packs_state_02_store_unreachable: the words and TRY AGAIN, with the cards, pictures and contents still shown and an owned pack still Owned', async () => {
    for (const down of ['network', 'products'] as const) {
      const p = await launched();
      p.store[down](false);
      await toList(p);
      expect(list(p).unreachable).toBe(true);
      expect(list(p).cards.map((c) => c.place.kind)).toEqual(['none', 'owned', 'none']);
      await isComposed(p, 'packs', 'store_not_reached');
      for (const shape of SHAPES) {
        const file = await laid(p, shape.family);
        expect(allWords(file)).toContain(words('menu.packs.unreachable'));
        expect(controls(file)[CONTROL.tryAgain]).toBe(true);
        for (const slot of ['a', 'b', 'long']) expect(named(file, `pack picture ${slot}`)?.picture).toBeDefined();
      }
      await toPack(p, A);
      expect(page(p).action).toEqual({ kind: 'try_again' });
      await isComposed(p, 'pack_page', 's02_store_not_reached');
      for (const shape of SHAPES) expect(named(await laid(p, shape.family), 'contents')!.children).toHaveLength(pack(A).gives.length);
      // It asks the store again on TRY AGAIN, and not before.
      const asked = count(p.store.calls, 'prices');
      expect(p.pages.act(CONTROL.tryAgain)).toBe(true);
      await p.pages.settled();
      expect(count(p.store.calls, 'prices')).toBe(asked + 1);
      expect(page(p).action.kind).toBe('try_again');
      p.store[down](true);
      p.pages.act(CONTROL.tryAgain);
      await p.pages.settled();
      expect(page(p).action).toEqual({ kind: 'price', price: '$0.00' });
      expect(count(p.store.calls, 'buy')).toBe(0);
    }
  });

  it('packs_state_03_purchases_off: the words, the price shown and the button dimmed', async () => {
    const p = await launched();
    p.store.payments(false);
    await toPack(p, A);
    expect(page(p).action).toEqual({ kind: 'payments_off', price: '$0.00' });
    await isComposed(p, 'pack_page', 's03_purchases_off');
    for (const shape of SHAPES) {
      const file = await laid(p, shape.family);
      expect(allWords(file)).toContain(words('menu.packs.payments_off'));
      expect(controls(file)[CONTROL.buy]).toBe(false);
      expect(composedFor(file, shape).controls.find((c) => c.id === CONTROL.buy)?.enabled).toBe(false);
    }
    // It asks the store whether payments can be made before it offers the button.
    expect(count(p.store.calls, 'store')).toBeGreaterThan(0);
    expect(p.pages.act(CONTROL.buy)).toBe(false);
    await p.pages.settled();
    expect(count(p.store.calls, 'buy')).toBe(0);
  });

  it('packs_state_04_pressed: one purchase is started, and no prompt of the game\'s own is shown', async () => {
    const p = await launched();
    await toPack(p, A);
    p.store.hold('buy');
    expect(p.pages.act(CONTROL.buy)).toBe(true);
    expect(page(p).action).toEqual({ kind: 'pressed' });
    // The page under the store's sheet is the composed one: the button waits, and the page holds no element beyond it (the sheet's place is a marked placeholder of the proof build).
    await isComposed(p, 'pack_page', 's04_pressed');
    // While the sheet lies over the game the page takes no press: no second purchase.
    for (const control of [CONTROL.buy, CONTROL.back, CONTROL.thing(pack(A).gives[1]!)]) expect(p.pages.act(control)).toBe(false);
    expect(p.store.calls.filter((c) => c.startsWith('buy'))).toEqual([`buy ${A}`]);
    p.store.release('buy');
    await p.pages.settled();
    expect(p.store.calls.filter((c) => c.startsWith('buy'))).toEqual([`buy ${A}`]);
  });

  it('packs_state_05_bought: granted, then finished or acknowledged; {pack} added.; the things can be worn with no restart', async () => {
    const store = createTestStore();
    const inner = memoryKeep();
    const keep: Keep = { read: inner.read, write: (kept) => { store.calls.push(`kept ${kept.owned.join(',')}`); inner.write(kept); } };
    const p = phone(store, keep);
    await p.pages.launch();
    await toPack(p, A);
    expect(p.pages.ownedThings()).not.toContain(pack(A).gives[0]);
    p.pages.act(CONTROL.buy);
    await p.pages.settled();
    // Granted first (the owned set and the kept record hold the pack), and only then is the store told.
    const granted = store.calls.findIndex((c) => c.startsWith('kept ') && c.includes(A));
    const told = store.calls.indexOf(`finish ${A}`);
    expect(granted).toBeGreaterThanOrEqual(0);
    expect(told).toBeGreaterThan(granted);
    expect(store.finished).toEqual([A]);
    expect(store.record().unfinished).toEqual([]);
    // The page stays and reads Owned, with the one notice.
    expect(page(p).pack.id).toBe(A);
    expect(page(p).action).toEqual({ kind: 'owned' });
    expect(page(p).notice).toEqual({ key: 'menu.packs.added', vars: { pack: pack(A).name } });
    await isComposed(p, 'pack_page', 's05_bought');
    for (const shape of SHAPES) expect(allWords(await laid(p, shape.family))).toContain(words('menu.packs.added', { pack: 'Sample Pack A' }));
    // No restart and no download: the things are there on the same model, at once.
    for (const thing of pack(A).gives) expect(p.pages.ownedThings()).toContain(thing);
    expect(p.pages.takeNotices()).toEqual([]); // one notice: it was the page's
  });

  it('packs_state_06_cancelled: the price again and no message', async () => {
    const p = await launched();
    await toPack(p, A);
    p.store.next('cancelled');
    p.pages.act(CONTROL.buy);
    await p.pages.settled();
    expect(page(p).action).toEqual({ kind: 'price', price: '$0.00' });
    expect(page(p).notice).toBeNull();
    await isComposed(p, 'pack_page', 's06_cancelled');
    expect(p.pages.owned.owns(A)).toBe(false);
    expect(p.pages.takeNotices()).toEqual([]);
  });

  it('packs_state_07_failed: Purchase not completed. and nothing granted', async () => {
    const p = await launched();
    await toPack(p, A);
    p.store.next('failed');
    p.pages.act(CONTROL.buy);
    await p.pages.settled();
    expect(page(p).action).toEqual({ kind: 'price', price: '$0.00' });
    expect(page(p).notice?.key).toBe('menu.packs.failed');
    await isComposed(p, 'pack_page', 's07_failed');
    for (const shape of SHAPES) expect(allWords(await laid(p, shape.family))).toContain(words('menu.packs.failed'));
    expect(p.pages.owned.owns(A)).toBe(false);
    expect(p.pages.ownedThings()).not.toContain(pack(A).gives[0]);
    expect(p.store.finished).toEqual([]);
  });

  it('packs_state_08_waiting: nothing granted while it waits; granted with the notice of state 5 when the approval comes, while the game runs and at a later launch', async () => {
    // While the game runs.
    const p = await launched();
    await toPack(p, A);
    p.store.next('pending');
    p.pages.act(CONTROL.buy);
    await p.pages.settled();
    expect(page(p).action).toEqual({ kind: 'pending' });
    expect(page(p).notice?.key).toBe('menu.packs.waiting');
    await isComposed(p, 'pack_page', 's08_waiting_approval');
    for (const shape of SHAPES) expect(controls(await laid(p, shape.family))[CONTROL.buy]).toBeUndefined();
    expect(p.pages.act(CONTROL.buy)).toBe(false);
    expect(p.pages.owned.owns(A)).toBe(false);
    expect(p.pages.ownedThings()).not.toContain(pack(A).gives[0]);
    p.store.approve(A);
    await p.pages.settled();
    await Promise.resolve();
    expect(page(p).action).toEqual({ kind: 'owned' });
    expect(page(p).notice).toEqual({ key: 'menu.packs.added', vars: { pack: pack(A).name } });
    expect(p.pages.ownedThings()).toContain(pack(A).gives[0]);
    expect(p.store.finished).toEqual([A]);

    // At a later launch: the purchase waits, the game is closed, the approval comes, the game is opened.
    const first = await launched();
    await toPack(first, A);
    first.store.next('pending');
    first.pages.act(CONTROL.buy);
    await first.pages.settled();
    first.store.closeGame();
    first.store.approve(A);
    const second = phone(first.store, first.keep);
    expect(second.pages.owned.owns(A)).toBe(false);
    await second.pages.launch();
    expect(second.pages.owned.owns(A)).toBe(true);
    expect(second.pages.takeNotices()).toEqual([{ key: 'menu.packs.added', vars: { pack: pack(A).name } }]);
    expect(second.store.finished).toEqual([A]);

    // Declined: the record no longer shows it waiting, and the price stands again.
    const third = await launched();
    await toPack(third, A);
    third.store.next('pending');
    third.pages.act(CONTROL.buy);
    await third.pages.settled();
    third.store.decline(A);
    await Promise.resolve();
    expect(page(third).action).toEqual({ kind: 'price', price: '$0.00' });
  });

  it('packs_state_09_already_owned: Owned at launch and at every return to the game, with no press', async () => {
    const p = await launched();
    expect(p.pages.owned.owns(B)).toBe(true); // at launch
    p.store.own(LONG);
    await p.pages.returned(); // at a return to the game
    expect(p.pages.owned.owns(LONG)).toBe(true);
    p.pages.runStarts();
    p.store.own(A);
    await p.pages.returned(); // during a run too
    expect(p.pages.owned.owns(A)).toBe(true);
    p.pages.runEnds();
    expect(count(p.store.calls, 'restore') + count(p.store.calls, 'buy')).toBe(0);
    await toList(p);
    expect(list(p).cards.map((c) => c.place.kind)).toEqual(['owned', 'owned', 'owned']);
    await toPack(p, B);
    expect(page(p).action).toEqual({ kind: 'owned' });
    for (const shape of SHAPES) {
      const file = await laid(p, shape.family);
      // The composed page of the owned sample (s09_already_owned): the same words, in the same order.
      expect(allWords(file), shape.family).toEqual(allWords(carried('pack_page', 's09_already_owned', shape.family)));
      expect(controls(file)[CONTROL.buy]).toBeUndefined();
    }
  });

  it('packs_state_10_refunded: the pack and its things leave, what was worn falls back, one notice', async () => {
    const p = await launched({ prices: { [A]: '$0.00', [B]: '$0.00', [LONG]: 'Rp 249.000,00' }, owned: [A, B] });
    await toPack(p, A);
    expect(page(p).action).toEqual({ kind: 'owned' });
    expect(p.pages.ownedThings()).toContain(pack(A).gives[0]);
    p.store.refund(A);
    expect(p.pages.owned.owns(A)).toBe(true); // it leaves at the next read
    await p.pages.returned();
    expect(p.pages.owned.owns(A)).toBe(false);
    for (const thing of pack(A).gives) expect(p.pages.ownedThings()).not.toContain(thing);
    expect(p.pages.ownedThings()).toContain(pack(B).gives[0]);
    expect(page(p).action).toEqual({ kind: 'price', price: '$0.00' });
    expect(page(p).notice).toEqual({ key: 'menu.packs.removed', vars: { pack: pack(A).name } });
    await isComposed(p, 'pack_page', 's10_refunded');
    // One notice: a second read tells nothing more.
    p.pages.back();
    p.pages.back();
    await p.pages.returned();
    expect(p.pages.takeNotices()).toEqual([]);
    expect(p.keep.read()?.owned).toEqual([B]);
  });

  it('packs_state_11_new_phone: with an empty phone and an account that owns a pack, the page reads Owned with no press', async () => {
    const p = phone(createTestStore(), memoryKeep(null));
    expect(p.keep.read()).toBeNull();
    await p.pages.launch();
    expect(p.store.calls).toEqual(['listen', 'owned']);
    await toPack(p, B);
    expect(page(p).action).toEqual({ kind: 'owned' });
    for (const shape of SHAPES) expect(allWords(await laid(p, shape.family))).toContain(words('menu.packs.owned'));
    expect(count(p.store.calls, 'restore') + count(p.store.calls, 'buy')).toBe(0);
    for (const thing of pack(B).gives) expect(p.pages.ownedThings()).toContain(thing);
  });

  it('packs_state_12_no_network: with no network the last owned set holds', async () => {
    const first = await launched();
    expect(first.keep.read()?.owned).toEqual([B]);
    first.store.closeGame();
    first.store.network(false);
    const p = phone(first.store, first.keep);
    await p.pages.launch();
    expect(p.pages.owned.owns(B)).toBe(true);
    for (const thing of pack(B).gives) expect(p.pages.ownedThings()).toContain(thing);
    await p.pages.returned();
    expect(p.pages.owned.owns(B)).toBe(true);
    await toList(p);
    expect(place(p, B)).toEqual({ kind: 'owned' });
    await toPack(p, B);
    expect(page(p).action).toEqual({ kind: 'owned' });
    for (const shape of SHAPES) expect(allWords(await laid(p, shape.family))).toContain(words('menu.packs.owned'));
    // A phone that never read anything owns nothing with no network, and says so by the store's state, not by a price.
    const empty = phone(first.store, memoryKeep(null));
    await empty.pages.launch();
    await toList(empty);
    expect(list(empty).cards.map((c) => c.place.kind)).toEqual(['none', 'none', 'none']);
  });
});
