// The binder of Buy confirm: the prompt over the Store, the Loadout and the forge. Every expectation is read
// from the data or from the layouts as carried.
import { describe, expect, it, vi } from 'vitest';
import { BUILT, CANCEL, CONFIRM, bind, capsOf, momentOf, newSaveView, overOn, ownOf, priceOf, screens, show, showPrompt, split, thingOf } from '../../../src/ui/binders/buy_confirm';
import type { BuyView } from '../../../src/ui/binders/buy_confirm';
import { shownOn, tilesOf as loadoutTiles } from '../../../src/ui/binders/loadout';
import { ITEMS, TABS, idOn, itemOf, show as showStore, stockOf, tilesOf } from '../../../src/ui/binders/store';
import { KINDS, SINGLES, priceOf as forgePrice, rankCap, show as showForge, valueOf } from '../../../src/ui/binders/upgrades';
import { NO_VALUE, count, each, find, kids, named } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { nameOf, words } from '../../../src/ui/words';
import { FAMILIES, TEXT_SIZES, carried, forgeLaid, forgeOn, laid, plain, said, sayings, storeOn, uncontrolled, G2_READS_FILES_MS } from './g2-kit';
import * as road from '../../../src/ui/binders/buy_confirm';
import { FOUND_TAB, LORD_TAB, newSaveView as newStore } from '../../../src/ui/binders/store';
import { newSaveView as newForge, rankOf } from '../../../src/ui/binders/upgrades';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { DEED, INTO } from '../../../src/ui/binders/g2/deeds';
import { inPlace } from '../../../src/ui/carry-screen.mjs';
import { artOn, artsTold, pressable, unanswered } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

/** The planning's files: the build's own moments (BUILT in the name) are read apart, from where they are laid. */
const FILES = carried('buy_confirm').filter((f) => !f.moment.endsWith(BUILT));
/** The build's moments that stand in place of a planning's (CARRY.json `inPlace`; row O2659): carried under the planning's name, so read with FILES, never as a moment of their own. */
const STOOD = Object.values(inPlace('buy_confirm') as Record<string, string>);
const LAID = laid('buy_confirm').filter((f) => !STOOD.includes(f.moment));
const HELD = [...new Set(LAID.map((f) => f.moment))];
const MOMENTS = [...new Set(FILES.map((f) => f.moment))];
const UP = 'menu.upgrades.';
const idOfName = (shownName: string): string => ITEMS.find((i) => nameOf(i.id) === shownName)?.id ?? shownName;
const stem = (picture: string): string => /([^/]+)\.[a-z0-9]+$/.exec(picture)![1]!;

/** The purchase a composed file shows, read off the file itself. */
function viewOn(elements: LayoutElement[]): BuyView {
  const { under, over } = split(elements);
  const from = overOn(elements);
  if (from === 'store') return { over: from, store: storeOn(under) };
  if (from === 'upgrades') return { over: from, forge: forgeOn(under) };
  const mount = loadoutTiles(under, 'mount').find((t) => !kids(t).some((k) => k.name.endsWith(' padlock')))!;
  const starter = loadoutTiles(under, 'starter').find((t) => kids(t).some((k) => k.text_key === 'menu.loadout.equipped'))!;
  const mounts = (named(under, 'mount in focus')?.name_id) ?? shownOn(mount, 'mount');
  return { over: from, gold: plain(named(under, 'wallet')!.text!), mount: mounts, starter: idOfName(shownOn(starter, 'starter')), thing: stem(find(over, (el) => el.picture !== undefined)!.picture!) };
}
const shown = (file: LayoutFile, view: BuyView): LayoutElement[] => { const elements = structuredClone(file.elements); show(elements, view); return elements; };
const live = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => el.hidden !== true);
const fileOf = (moment: string, family: string, size: string): LayoutFile => FILES.find((f) => f.moment === moment && f.family === family && f.size === size)!.file;

describe('the binder of Buy confirm', () => {
  it('the thing bought is shown: a whole picture of an item that is an element of its own, in no panel, is told to the painter by the item\'s file, in every file as bound', () => {
    let places = [].length;
    for (const of of [...FILES, ...LAID]) {
      const alone = shown(of.file, viewOn(of.file.elements)).filter((el) => el.hidden !== true && artOn(el) !== null);
      expect(artsTold(of.file, alone), of.name).toEqual(alone.map(artOn));
      places += alone.length;
    }
    // A weapon bought shows one in every family and Text size.
    expect(places).toBeGreaterThanOrEqual(FAMILIES.length * TEXT_SIZES.length);
  });
  it('is found by its file; every composed file, in each family and text size, is the binder\'s showing of the purchase read off it', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    for (const moment of MOMENTS) for (const family of FAMILIES) for (const size of TEXT_SIZES) expect(FILES.some((f) => f.moment === moment && f.family === family && f.size === size), `${moment} ${family} ${size}`).toBe(true);
    for (const { name, moment, file } of FILES) {
      const view = viewOn(file.elements);
      const out = shown(file, view);
      // (A CLAUSE TURNED, pr238, by the lead's ruling kp146, row O2143: the forge's list under the prompt as
      // tests/ui/binders/g2-kit.ts `forgeLaid` lays it; before: the file as it is. A file over the Store holds no such list.)
      expect(sayings(uncontrolled(out)), name).toEqual(sayings(forgeLaid(file.elements)));
      expect(out.map((el) => el.box), name).toEqual(file.elements.map((el) => el.box));
      // The file's own moment is the view's (the ring's moment tells no purchase of its own).
      expect(MOMENTS, name).toContain(momentOf(view));
      if (moment !== 'focus_trap') expect(momentOf(view), name).toBe(moment);
      // The prompt says the thing in capitals, its price, and stands over the wallet drawn again.
      const { over } = split(out);
      const texts = live(over).map(said);
      expect(texts, name).toContain(words(`${UP}buy_title`, { item_caps: capsOf(view) }));
      expect(texts, name).toContain(words('menu.store.price', { price: count(priceOf(view)!) }));
      expect(over.filter((el) => el.name.startsWith('wallet')).map((el) => el.text), name).toEqual([named(split(out).under, 'wallet')!.text]);
      expect(find(over, (el) => el.role === 'primary')!.control, name).toBe(CONFIRM);
      expect(find(over, (el) => el.role === 'secondary')!.text_key, name).toBe(CANCEL);
    }
  });

  it('under the dim stands the screen the prompt was opened from, as that screen\'s own binder shows it', () => {
    for (const { name, file } of FILES) {
      const view = viewOn(file.elements);
      const { under } = split(shown(file, view));
      const alone = structuredClone(split(file.elements).under);
      if (view.over === 'store') showStore(alone, view.store);
      else if (view.over === 'upgrades') showForge(alone, view.forge);
      else continue;
      expect(under, name).toEqual(alone);
    }
  });

  it('a weapon or a look: its name, its catalogue price, that it cannot be refunded; a found weapon also what it adds', () => {
    const found = ITEMS.filter((i) => i.lock.kind === 'reveal');
    const tab = found[0]!.tab;
    const starter = ITEMS.find((i) => i.tab === tab && i.lock.kind === 'none')!;
    const look = ITEMS.find((i) => i.tab !== tab && i.lock.kind === 'none')!;
    for (const family of FAMILIES) for (const size of TEXT_SIZES) {
      for (const thing of [found[found.length - 1]!, starter, look]) {
        const at = `${thing.id} ${family} ${size}`;
        const isFound = thing.lock.kind === 'reveal';
        const views: BuyView[] = [{ over: 'store', store: { gold: thing.price!, tab: thing.tab, picked: thing.id, owned: [], cleared: {}, revealed: found.map((i) => i.id), deeds: {}, fresh: [] } }];
        if (thing.tab === tab) views.push({ over: 'loadout', gold: thing.price!, mount: (newSaveView('loadout') as BuyView & { over: 'loadout' }).mount, starter: (newSaveView('loadout') as BuyView & { over: 'loadout' }).starter, thing: thing.id });
        for (const view of views) {
          expect(thingOf(view), at).toBe(thing.id);
          const moment = momentOf(view);
          expect(moment, at).toBe(view.over === 'loadout' ? (isFound ? 'found_weapon_over_loadout' : 'starter_weapon') : thing.tab === tab ? 'found_weapon_over_store' : 'look');
          const { over } = split(shown(fileOf(moment, family, size), view));
          const texts = live(over).map(said);
          expect(texts, at).toContain(words(`${UP}buy_title`, { item_caps: nameOf(thing.id).toUpperCase() }));
          expect(texts, at).toContain(words('menu.store.price', { price: count(thing.price!) }));
          expect(texts, at).toContain(words(`${UP}buy_final`));
          expect(texts, at).not.toContain(words(`${UP}buy_refundable`));
          expect(texts.includes(words('menu.store.found_note')), at).toBe(isFound);
          expect(stem(find(over, (el) => el.picture !== undefined)!.picture!), at).toBe(thing.id);
          expect(over.find((el) => el.name.startsWith('wallet'))!.text, at).toBe(count(thing.price!));
        }
      }
    }
  });

  it('a look of another tab takes the build\'s moment over that tab (not approved) where the screen holds it: that tab\'s own stock under the dim', () => {
    expect(HELD.length).toBeGreaterThan([].length);
    for (const moment of HELD) {
      expect(moment.endsWith(BUILT), moment).toBe(true);
      expect(MOMENTS, moment).not.toContain(moment);
      for (const family of FAMILIES) for (const size of TEXT_SIZES) expect(LAID.some((f) => f.moment === moment && f.family === family && f.size === size), `${moment} ${family} ${size}`).toBe(true);
    }
    // Each laid file is the binder's showing of the purchase read off it, and that purchase asks for it.
    for (const { name, moment, file } of LAID) {
      const view = viewOn(file.elements);
      expect(view.over, name).toBe('store');
      expect(ownOf(view), name).toBe(moment);
      expect(momentOf(view, HELD), name).toBe(moment);
      expect(momentOf(view), name).toBe('look');
      const out = shown(file, view);
      expect(sayings(uncontrolled(out)), name).toEqual(sayings(file.elements));
      expect(out.map((el) => el.box), name).toEqual(file.elements.map((el) => el.box));
      const { under, over } = split(out);
      const alone = structuredClone(split(file.elements).under);
      if (view.over === 'store') showStore(alone, view.store);
      expect(under, name).toEqual(alone);
      expect(over.filter((el) => el.name.startsWith('wallet')).map((el) => el.text), name).toEqual([named(under, 'wallet')!.text]);
      const controls = pressable(file, out);
      expect([...controls].sort(), name).toEqual([CANCEL, CONFIRM].sort());
      expect(unanswered(controls, (id) => road.press(view, id), {}), name).toEqual([]);
    }
    // Every look for sale on a tab but the lands' and the found weapons' has its moment, with its own tab's stock under the dim.
    const asked = new Set<string>();
    for (const tab of TABS.filter((t) => t !== LORD_TAB && t !== FOUND_TAB)) {
      for (const thing of ITEMS.filter((i) => i.tab === tab && i.lock.kind === 'none' && i.price !== null)) {
        const view: BuyView = { over: 'store', store: { ...newStore(tab), gold: thing.price!, picked: thing.id } };
        const own = ownOf(view)!;
        asked.add(own);
        expect(HELD, thing.id).toContain(own);
        expect(momentOf(view, HELD), thing.id).toBe(own);
        // Where the screen does not hold it (the carry not made): the planning's moment, as before.
        expect(momentOf(view, HELD.filter((m) => m !== own)), thing.id).toBe(momentOf(view));
        for (const { name, file } of LAID.filter((f) => f.moment === own)) {
          const { under, over } = split(shown(file, view));
          expect(tilesOf(under).map(idOn), name).toEqual(view.over === 'store' ? stockOf(view.store).map((i) => i.id) : []);
          const texts = live(over).map(said);
          expect(texts, name).toContain(words(`${UP}buy_title`, { item_caps: nameOf(thing.id).toUpperCase() }));
          expect(texts, name).toContain(words('menu.store.price', { price: count(thing.price!) }));
          expect(texts, name).toContain(words(`${UP}buy_final`));
          expect(texts, name).not.toContain(words('menu.store.found_note'));
          expect(stem(find(over, (el) => el.picture !== undefined)!.picture!), name).toBe(thing.id);
        }
      }
    }
    expect([...asked].sort()).toEqual([...HELD].sort());
    // Every purchase the planning composed keeps its moment whatever the screen holds.
    for (const { name, file } of FILES) { const view = viewOn(file.elements); expect(ownOf(view), name).toBeNull(); expect(momentOf(view, HELD), name).toBe(momentOf(view)); }
  });

  it('a rank or a single of the forge: its price, what it gives now and next, that it can be refunded', () => {
    for (const family of FAMILIES) for (const size of TEXT_SIZES) {
      for (const kind of KINDS) for (const rank of [0, rankCap() - 1]) {
        const view: BuyView = { over: 'upgrades', forge: { gold: null, ranks: { [kind.id]: rank }, singles: [], selected: kind.id } };
        const at = `${kind.id} ${rank} ${family} ${size}`;
        expect(momentOf(view), at).toBe('upgrade_rank');
        const { over } = split(shown(fileOf('upgrade_rank', family, size), view));
        const texts = live(over).map(said);
        expect(texts, at).toContain(words(`${UP}buy_title`, { item_caps: words(`${UP}${kind.id}`).toUpperCase() }));
        expect(texts, at).toContain(words('menu.store.price', { price: count(forgePrice(view.forge, kind.id)!) }));
        for (const r of [rank, rank + 1]) { const v = valueOf(kind.id, r); expect(texts, at).toContain(words(v.key, v.vars)); }
        expect(texts, at).toContain(words(`${UP}${kind.id}_desc`));
        expect(texts, at).toContain(words(`${UP}buy_refundable`));
        expect(texts, at).not.toContain(words(`${UP}buy_final`));
        expect(over.find((el) => el.name.startsWith('wallet'))!.text, at).toBe(NO_VALUE);
      }
      for (const single of SINGLES) {
        const view: BuyView = { over: 'upgrades', forge: { gold: null, ranks: {}, singles: [], selected: single } };
        const at = `${single} ${family} ${size}`;
        expect(momentOf(view), at).toBe('single_purchase');
        const { over } = split(shown(fileOf('single_purchase', family, size), view));
        const texts = live(over).map(said);
        expect(texts, at).toContain(words(`${UP}buy_title`, { item_caps: words(`${UP}${single}`).toUpperCase() }));
        expect(texts, at).toContain(words('menu.store.price', { price: count(forgePrice(view.forge, single)!) }));
        expect(texts, at).toContain(words(`${UP}single_note`));
        expect(texts, at).toContain(words(`${UP}buy_refundable`));
        expect(texts.some((t) => t.includes('{')), at).toBe(false);
      }
    }
  });

  it('the prompt alone can be shown over any screen; a new save; leaves the file untouched, and a screen opened from outside as its file stands', () => {
    for (const { name, file } of FILES) {
      const view = viewOn(file.elements);
      const { over } = split(structuredClone(file.elements));
      showPrompt(over, view);
      expect(over, name).toEqual(split(shown(file, view)).over);
      const copy = structuredClone(file);
      const out = bound('buy_confirm', file, null, freshRunUi(), true);
      expect(file, name).toEqual(copy);
      expect(out, name).not.toBe(file);
      const fresh = newSaveView(overOn(file.elements), view.over === 'store' ? view.store.tab : undefined);
      const thing = thingOf(fresh)!;
      expect(priceOf(fresh), name).toBeGreaterThan(0);
      if (fresh.over !== 'upgrades') expect(itemOf(thing)!.lock.kind, name).toBe('none');
      const texts = live(split(out.elements).over).map(said);
      expect(texts, name).toContain(words(`${UP}buy_title`, { item_caps: capsOf(fresh) }));
      expect(texts, name).toContain(words('menu.store.price', { price: count(priceOf(fresh)!) }));
      expect(bound('buy_confirm', file, null, freshRunUi(), false), name).toBe(file);
    }
  });
});

/** The controls a composed moment leaves live that the reducer does not take, each with its reason: none (the screen under the dim takes no press). */
const DEAD: Readonly<Record<string, string>> = {};

describe('the road of Buy confirm', () => {
  const forSale = (tab: string) => ITEMS.find((i) => i.tab === tab && i.lock.kind === 'none' && i.price !== null)!;
  it.each(FAMILIES)('every control a composed moment leaves live is taken by press, or is named dead with its reason (%s)', (family) => {
    for (const { name, file } of FILES.filter((f) => f.family === family)) {
      const view = viewOn(file.elements);
      const controls = pressable(file, shown(file, view));
      expect([...controls].sort(), name).toEqual([CANCEL, CONFIRM].sort());
      expect(unanswered(controls, (id) => road.press(view, id), DEAD), name).toEqual([]);
    }
  });
  it('CANCEL returns to the screen under the prompt; another control is not taken', () => {
    for (const over of ['store', 'loadout', 'upgrades'] as const) {
      const view = newSaveView(over);
      expect(road.press(view, CANCEL)).toEqual({ kind: 'back', view });
      expect(road.press(view, 'menu.store.buy')).toBeNull();
    }
  });
  it('BUY asks for the purchase and returns: the thing, its price and where the account keeps it; a rank names the rank it is then at', () => {
    const weapon = forSale(FOUND_TAB!), look = forSale(LORD_TAB!), kind = KINDS[0]!.id, single = SINGLES[0]!;
    const store = (id: string, tab: string, gold: number): BuyView => ({ over: 'store', store: { ...newStore(tab), gold, picked: id } });
    const cases: [BuyView, Record<string, string | number>][] = [
      [store(weapon.id, weapon.tab, weapon.price!), { thing: weapon.id, price: weapon.price!, into: INTO.weapon }],
      [store(look.id, look.tab, look.price!), { thing: look.id, price: look.price!, into: INTO.look }],
      [{ ...(newSaveView('loadout') as Extract<BuyView, { over: 'loadout' }>), gold: weapon.price, thing: weapon.id }, { thing: weapon.id, price: weapon.price!, into: INTO.weapon }],
    ];
    const forge = { ...newForge(), ranks: { [kind]: [kind].length } };
    const rankPrice = forgePrice(forge, kind)!, singlePrice = forgePrice(forge, single)!;
    cases.push([{ over: 'upgrades', forge: { ...forge, gold: rankPrice, selected: kind } }, { thing: kind, price: rankPrice, into: INTO.rank, rank: rankOf(forge, kind) + [kind].length }]);
    cases.push([{ over: 'upgrades', forge: { ...forge, gold: singlePrice, selected: single } }, { thing: single, price: singlePrice, into: INTO.single }]);
    for (const [view, fields] of cases) {
      expect(priceOf(view)).toBe(fields['price']);
      expect(road.press(view, CONFIRM), String(fields['thing'])).toEqual({ kind: 'deed', view, deed: { type: DEED.buy, ...fields }, then: 'back' });
    }
  });
  it('BUY takes no press where the wallet does not pay or the thing has no price', () => {
    const weapon = forSale(FOUND_TAB!);
    const view: BuyView = { over: 'store', store: { ...newStore(weapon.tab), gold: weapon.price! - [weapon].length, picked: weapon.id } };
    expect(road.press(view, CONFIRM)).toBeNull();
    expect(road.press({ over: 'store', store: { ...newStore(weapon.tab), picked: weapon.id } }, CONFIRM)).toBeNull();
    expect(road.press({ over: 'upgrades', forge: { ...newForge(), gold: forgePrice(newForge(), KINDS[0]!.id)!, ranks: { [KINDS[0]!.id]: rankCap() } } }, CONFIRM)).toBeNull();
  });
  it('the view of an account: the screen under the prompt made again of the account, the thing kept', () => {
    const empty = emptyKept(), weapon = forSale(FOUND_TAB!), kind = KINDS[0]!.id;
    const account = { ...empty, gold: weapon.price! };
    expect(road.viewOf(account)).toEqual({ over: 'store', store: { ...newStore(FOUND_TAB!), gold: account.gold } });
    const store: BuyView = { over: 'store', store: { ...newStore(weapon.tab), picked: weapon.id } };
    expect(road.viewOf(account, store)).toEqual({ over: 'store', store: { ...newStore(weapon.tab), gold: account.gold, picked: weapon.id } });
    expect(thingOf(road.viewOf(account, store))).toBe(weapon.id);
    const forge: BuyView = { over: 'upgrades', forge: { ...newForge(), selected: SINGLES[0]! } };
    expect(road.viewOf({ ...account, ranks: { [kind]: rankCap() } }, forge)).toEqual({ over: 'upgrades', forge: { gold: account.gold, ranks: { [kind]: rankCap() }, singles: [], selected: SINGLES[0]! } });
    const loadout = newSaveView('loadout');
    expect(road.viewOf(account, loadout)).toEqual({ ...loadout, gold: account.gold });
  });
});
