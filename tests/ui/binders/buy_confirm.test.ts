// The binder of Buy confirm: the prompt over the Store, the Loadout and the forge. Every expectation is read
// from the data or from the layouts as carried.
import { describe, expect, it } from 'vitest';
import { CANCEL, CONFIRM, bind, capsOf, momentOf, newSaveView, overOn, priceOf, screens, show, showPrompt, split, thingOf } from '../../../src/ui/binders/buy_confirm';
import type { BuyView } from '../../../src/ui/binders/buy_confirm';
import { shownOn, tilesOf as loadoutTiles } from '../../../src/ui/binders/loadout';
import { ITEMS, itemOf, show as showStore } from '../../../src/ui/binders/store';
import { KINDS, SINGLES, priceOf as forgePrice, rankCap, show as showForge, valueOf } from '../../../src/ui/binders/upgrades';
import { NO_VALUE, count, each, find, kids, named } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { nameOf, words } from '../../../src/ui/words';
import { FAMILIES, TEXT_SIZES, carried, forgeOn, plain, said, sayings, storeOn, uncontrolled } from './g2-kit';

const FILES = carried('buy_confirm');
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
  it('is found by its file; every composed file, in each family and text size, is the binder\'s showing of the purchase read off it', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    for (const moment of MOMENTS) for (const family of FAMILIES) for (const size of TEXT_SIZES) expect(FILES.some((f) => f.moment === moment && f.family === family && f.size === size), `${moment} ${family} ${size}`).toBe(true);
    for (const { name, moment, file } of FILES) {
      const view = viewOn(file.elements);
      const out = shown(file, view);
      expect(sayings(uncontrolled(out)), name).toEqual(sayings(file.elements));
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
