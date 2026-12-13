// The Store's binder: the tabs, the stock in the state of each thing, the thing picked on its plinth and BUY,
// from the catalogue's rows. Every expectation is read from the data or from the layouts as carried.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, levels } from '../../../src/data/index';
import { BUILT, BUY, FOUND_TAB, ITEMS, LORD_TAB, TABS, bind, kindOf, deedTarget, formOf, idOn, isPicked, itemOf, momentOf, newSaveView, ownOf, pickedOf, screens, show, stateOf, stateOn, stockOf, tabControl, tabOn, tileControl, tilesOf } from '../../../src/ui/binders/store';
import type { Form, StoreView } from '../../../src/ui/binders/store';
import { NO_VALUE, count, each, find, kids, named } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { hasWords, nameOf, words } from '../../../src/ui/words';
import { FAMILIES, TEXT_SIZES, calmOf, carried, laid, roomOf, said, sayings, storeOn, uncontrolled, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';
import * as road from '../../../src/ui/binders/store';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { OPENS } from '../../../src/ui/binders/g2/deeds';
import { artOn, artsTold, pressable, unanswered } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

/** The planning's files: the build's own moments (BUILT in the name) are read apart, from where they are laid. */
const FILES = carried('store').filter((f) => !f.moment.endsWith(BUILT));
/**
 * The build's own files (LAID), those composed with no trouble (CALM) and the rooms (ROOMS). A form composed once
 * more for the room under a notice of the saves (row O3561, the sideways phone) is a moment's other room and no
 * moment of its own: src/ui/binders/g2/banner-room.ts l.70-89, `roomedMoment` and `roomOfMoment` (the keeper's row
 * O3331: "The room a moment's name says it was composed for"), and l.94-104 `roomUnderBanner` ("The file a screen
 * is laid from under a trouble"), which src/app/game.ts l.1163 asks with the calm moment; tests/ui/binders/g2-kit.ts
 * l.81-94 (`roomOf`, `calmOf`: "The calm moment a carried file is of"). So the page never asks a room by its own
 * name. Below, LAID and HELD stand where they stood, the rooms in them, but in THREE asks that cannot hold of a
 * room and are made of CALM and CALM_HELD: that a moment is laid in every window and at every Text size (a room is
 * laid where the calm file leaves the banner no room); that every moment held is asked for by a state (a room's
 * name is asked for by none: the page asks the calm one); and the count of the files with no preview (a room holds
 * none where its calm file holds none). In their stead a room is asked to be the other room of ONE file in its
 * window and Text size, to read as the account that file reads as, and to hold its preview where that file does.
 * tests/ui/binders/store-column.test.ts asks the rooms bound as the page binds them.
 */
const LAID = laid('store');
const CALM = LAID.filter((f) => roomOf(f.moment) === null);
const ROOMS = LAID.filter((f) => roomOf(f.moment) !== null);
/** A moment's name less the mark of the build's own: a room's name holds its calm moment's so (`roomedMoment` ends a name once). */
const stem = (moment: string): string => (moment.endsWith(BUILT) ? moment.slice([].length, -BUILT.length) : moment);
/** The files a room is the other room of: the same moment, window and Text size, with no trouble. One, as asked below. */
const calmFilesOf = (room: Carried): Carried[] => [...FILES, ...CALM].filter((f) => stem(f.moment) === calmOf(room.moment) && f.family === room.family && f.size === room.size);
/** The rooms whose preview is not where their calm file's is: a room holds no preview only where its calm file holds none. */
const previewsApart = (rooms: readonly Carried[]): string[] => rooms.filter((room) => calmFilesOf(room).some((calm) => road.previewOn(room.file.elements) !== road.previewOn(calm.file.elements))).map((room) => room.name);
/** The moments the screen holds of the build's own, the rooms' among them, as before the rooms were laid; and those with no trouble. */
const HELD = [...new Set(LAID.map((f) => f.moment))];
const CALM_HELD = [...new Set(CALM.map((f) => f.moment))];
const MOMENTS = [...new Set(FILES.map((f) => f.moment))];
const KEY = 'menu.store.';
const GROUP = 'Store and Outfitter / ';
const tagged = (tile: LayoutElement): boolean => kids(tile).some((k) => k.text_key === 'menu.main.new');
const lands = levels.filter((l) => l.code !== undefined);
/** What an element says: its words, or the shown name of the thing it names. */
const told = (el: LayoutElement): string => (el.name_id !== undefined ? nameOf(el.name_id) : said(el));

const viewOn = storeOn;
const shown = (file: LayoutFile, view: StoreView): LayoutElement[] => { const elements = structuredClone(file.elements); show(elements, view); return elements; };
const live = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => el.hidden !== true);
const buyOn = (elements: LayoutElement[]): LayoutElement | null => find(elements, (el) => el.control === BUY);
const fileOf = (moment: string, family: string = FAMILIES[0], size: string = TEXT_SIZES[0]): LayoutFile => FILES.find((f) => f.moment === moment && f.family === family && f.size === size)!.file;

describe('the binder of the Store', () => {
  it('the thing picked stands in its medallion: a whole picture of an item that is an element of its own, in no panel, is told to the painter by the item\'s file, in every file as bound', () => {
    let places = [].length;
    for (const of of LAID) {
      const alone = shown(of.file, viewOn(of.file.elements)).filter((el) => el.hidden !== true && artOn(el) !== null);
      expect(artsTold(of.file, alone), of.name).toEqual(alone.map(artOn));
      places += alone.length;
    }
    // The weapons' tab shows one in every family and Text size.
    expect(places).toBeGreaterThanOrEqual(FAMILIES.length * TEXT_SIZES.length);
  });
  it('is found by its file; the things, their prices and what opens them are the catalogue\'s rows', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    const groups = Object.entries(catalogue).filter(([g]) => g.startsWith(GROUP));
    // The plan's order is the data's Store table's (tests/ui/binders/data-tables.test.ts); the catalogue's rows are the same things, tab by tab in the same order.
    for (const [group, t] of groups) expect(ITEMS.filter((i) => kindOf(i.tab) === group.slice(GROUP.length)).map((i) => i.id), group).toEqual(t.order);
    expect(ITEMS.length).toBe(groups.flatMap(([, t]) => t.order).length);
    expect(TABS.length).toBe(groups.length);
    for (const tab of TABS) expect(hasWords(tabControl(tab))).toBe(true);
    for (const item of ITEMS) {
      const row = groups.find(([, t]) => t.items[item.id] !== undefined)![1].items[item.id]!;
      const raw = row['Opened by']!.raw!;
      expect(item.price).toBe(typeof row['Price (gold)']?.value === 'number' ? row['Price (gold)']!.value : null);
      if (item.lock.kind === 'deed') { expect(raw).toBe(item.lock.deed); expect(catalogue['Achievements']!.items[raw]!['Reward ID']!.raw).toBe(item.id); expect(deedTarget(raw)).toBeGreaterThan(0); expect(hasWords(`achievement.${raw}.task`)).toBe(true); }
      if (item.lock.kind === 'lord') { expect(raw).toContain(item.lock.land.code!); expect(item.lock.land.lord?.name).toBeDefined(); }
      // Every lock but an achievement's and the first owned thing's has a price to be bought at once it opens.
      if (item.lock.kind === 'none' || item.lock.kind === 'lord' || item.lock.kind === 'reveal') expect(item.price).toBeGreaterThan(0);
      if (item.lock.kind === 'reveal') expect(hasWords(`card.weapon.${item.id}.desc`)).toBe(true);
    }
    // Each land's set is held behind that land's lord, one a land.
    expect(ITEMS.filter((i) => i.lock.kind === 'lord').map((i) => i.lock.kind === 'lord' && i.lock.land.number)).toEqual(lands.map((l) => l.number));
    expect(new Set(ITEMS.filter((i) => i.lock.kind === 'reveal').map((i) => i.tab))).toEqual(new Set([FOUND_TAB]));
    expect(new Set(ITEMS.filter((i) => i.lock.kind === 'lord').map((i) => i.tab))).toEqual(new Set([LORD_TAB]));
  });

  it('every composed file, in each family and text size, is the binder\'s showing of the account read off it', () => {
    expect(FILES.length).toBeGreaterThan([].length);
    for (const moment of MOMENTS.filter((m) => !m.startsWith('text_size_'))) for (const family of FAMILIES) for (const size of TEXT_SIZES) expect(FILES.some((f) => f.moment === moment && f.family === family && f.size === size), `${moment} ${family} ${size}`).toBe(true);
    for (const { name, moment, file } of FILES) {
      const view = viewOn(file.elements);
      const out = shown(file, view);
      expect(sayings(uncontrolled(out)), name).toEqual(sayings(file.elements));
      expect(out.map((el) => el.box), name).toEqual(file.elements.map((el) => el.box));
      // The stock is the tab's things in the catalogue's order, and the file's own moment is the view's (a
      // moment of the app's alone, a turn of the plinth, a scroll, the ring, tells no account).
      expect(tilesOf(out).map(idOn), name).toEqual(stockOf(view).map((i) => i.id));
      const own = momentOf(view);
      expect(MOMENTS, name).toContain(own);
      if (moment.startsWith('tab_') || moment.startsWith('item_') || moment === 'weapons_found_none' || moment === 'new_badge') expect(own, name).toBe(moment);
    }
  });

  it('a tile says its thing\'s state: Owned, the price, a padlock under a lord, ACHIEVEMENT; the picked one wears the rim', () => {
    const land = lands[0]!;
    const set = ITEMS.find((i) => i.lock.kind === 'lord' && i.lock.land === land)!;
    const deed = ITEMS.find((i) => i.tab === LORD_TAB && i.lock.kind === 'deed')!;
    const sold = ITEMS.find((i) => i.tab === LORD_TAB && i.lock.kind === 'none')!;
    for (const { name, file } of FILES.filter((f) => f.moment === `tab_${LORD_TAB}`)) {
      const base = viewOn(file.elements);
      const view: StoreView = { ...base, picked: set.id, owned: [sold.id], cleared: { [land.number]: land.levels.length }, deeds: deed.lock.kind === 'deed' ? { [deed.lock.deed]: deedTarget(deed.lock.deed)! } : {} };
      const out = shown(file, view);
      const tiles = tilesOf(out);
      expect(tiles.map(idOn), name).toEqual(tilesOf(file.elements).map(idOn));
      expect(tiles.map((t) => t.box), name).toEqual(tilesOf(file.elements).map((t) => t.box));
      for (const tile of tiles) {
        const item = itemOf(idOn(tile)!)!;
        expect(stateOn(tile), `${name} ${item.id}`).toBe(stateOf(view, item));
        expect(isPicked(tile), `${name} ${item.id}`).toBe(item.id === set.id);
        expect(tile.control).toBe(tileControl(item.id));
        const texts = kids(tile).map(told);
        expect(texts, `${name} ${item.id}`).toContain(nameOf(item.id));
        const padlocked = kids(tile).some((k) => k.icon !== undefined && k.text_key === undefined);
        expect(padlocked, `${name} ${item.id}`).toBe(stateOn(tile) === 'lord' || stateOn(tile) === 'deed');
        if (stateOn(tile) === 'priced') expect(texts).toContain(words(`${KEY}price`, { price: count(item.price!) }));
        if (stateOn(tile) === 'owned') expect(texts).toContain(words(`${KEY}owned`));
        // A tile is made of the pieces a tile of its state has in the file as composed.
        const models = tilesOf(file.elements).filter((t) => stateOn(t) === stateOn(tile) && !isPicked(t) && !tagged(t)).map((t) => JSON.stringify(kids(t).map((k) => k.box)));
        if (item.id !== set.id) expect(models, `${name} ${item.id}`).toContain(JSON.stringify(kids(tile).map((k) => k.box)));
      }
      expect(stateOf(view, set)).toBe('priced');
      expect(stateOf(view, deed)).toBe('owned');
      expect(stateOf(view, sold)).toBe('owned');
      // The preview shows the thing picked, and BUY its price.
      expect(named(out, 'selected thing')!.name_id).toBe(set.id);
      expect(out.find((el) => el.name.startsWith('preview art '))!.picture).toBe(kids(tiles.find((t) => idOn(t) === set.id)!).find((k) => k.picture !== undefined)!.picture);
      expect(kids(buyOn(out)!).map(said)).toContain(words(`${KEY}price`, { price: count(set.price!) }));
    }
  });

  it('the foot of the preview: BUY alive, BUY dead and how much gold is wanting, or why the thing is not for sale', () => {
    const land = lands[0]!;
    const set = ITEMS.find((i) => i.lock.kind === 'lord' && i.lock.land === land)!;
    const deed = ITEMS.find((i) => i.tab === LORD_TAB && i.lock.kind === 'deed' && deedTarget(i.lock.deed)! > 1)!;
    const sold = ITEMS.find((i) => i.tab === LORD_TAB && i.lock.kind === 'none')!;
    const start = ITEMS.find((i) => i.tab === LORD_TAB && i.lock.kind === 'start')!;
    const base: StoreView = { ...newSaveView(LORD_TAB!), gold: sold.price! };
    const cases: { form: Form; view: StoreView }[] = [
      { form: 'buy', view: { ...base, picked: sold.id } },
      { form: 'short', view: { ...base, picked: sold.id, gold: sold.price! - 1 } },
      { form: 'owned', view: { ...base, picked: sold.id, owned: [sold.id] } },
      { form: 'owned', view: { ...base, picked: start.id } },
      { form: 'lord', view: { ...base, picked: set.id } },
      { form: 'deed', view: { ...base, picked: deed.id, deeds: deed.lock.kind === 'deed' ? { [deed.lock.deed]: 1 } : {} } },
    ];
    for (const { form, view } of cases) {
      expect(formOf(view)).toBe(form);
      const moment = momentOf(view);
      expect(moment).toBe(form === 'buy' ? `tab_${LORD_TAB}` : { short: 'item_short_gold', owned: 'item_owned', lord: 'item_lord_locked', deed: 'item_achievement_locked' }[form]);
      for (const family of FAMILIES) for (const size of TEXT_SIZES) {
        const out = shown(fileOf(moment, family, size), view);
        const texts = live(out).map(said);
        const buy = buyOn(out)!, at = `${form} ${family} ${size}`;
        const sells = form === 'buy' || form === 'short';
        if (buy !== null) expect(buy.hidden === true, at).toBe(!sells);
        if (sells) { expect(buy.state === 'disabled', at).toBe(form === 'short'); expect(kids(buy).map(said), at).toContain(words(`${KEY}price`, { price: count(sold.price!) })); }
        expect(texts.includes(words(`${KEY}short`, { amount: count(1) })), at).toBe(form === 'short');
        const lock = pickedOf(view)!.lock;
        if (form === 'owned') expect(texts.filter((t) => t === words(`${KEY}owned`)).length, at).toBe(tilesOf(out).filter((t) => stateOn(t) === 'owned').length + 1);
        if (form === 'lord' && lock.kind === 'lord') {
          expect(texts, at).toContain(words(`${KEY}lock_lord`, { lord: lock.land.lord!.name }));
          expect(texts, at).toContain(words('menu.map.lock_place', { land: lock.land.name }));
        }
        if (form === 'deed' && lock.kind === 'deed') {
          const need = count(deedTarget(lock.deed)!);
          expect(live(out).some((el) => el.name_id === lock.deed), at).toBe(true);
          expect(texts, at).toContain(words(`${KEY}achievement_task`, { goal: words(`achievement.${lock.deed}.task`, { count: need }), done: count(1), count: need }));
        }
      }
    }
    // No wallet kept: the mark of no value, and nothing can be paid.
    const none = shown(fileOf('item_short_gold'), { ...base, gold: null, picked: sold.id });
    expect(named(none, 'wallet')!.text).toBe(NO_VALUE);
    expect(live(none).map(said)).toContain(words(`${KEY}short`, { amount: NO_VALUE }));
  });

  it('on the other tabs a thing without BUY takes the build\'s moment of its form (not approved) where the screen holds it, and its foot says why', () => {
    expect(CALM_HELD.length).toBeGreaterThan([].length);
    for (const moment of CALM_HELD) {
      expect(moment.endsWith(BUILT), moment).toBe(true);
      expect(MOMENTS, moment).not.toContain(moment);
      for (const family of FAMILIES) for (const size of TEXT_SIZES) expect(LAID.some((f) => f.moment === moment && f.family === family && f.size === size), `${moment} ${family} ${size}`).toBe(true);
    }
    // A room is named as the build's own, is unknown to the planning, and is the other room of ONE file.
    expect(ROOMS.length).toBeGreaterThan([].length);
    for (const room of ROOMS) {
      expect(room.moment.endsWith(BUILT), room.name).toBe(true);
      expect(MOMENTS, room.name).not.toContain(room.moment);
      expect(calmFilesOf(room).map((f) => f.name), room.name).toHaveLength([room].length);
    }
    // The teeth of the two asks made of a room in the stead of the two that cannot hold of it, by made cases: a room
    // of a window that no file is of has no calm file; and the reading tells accounts apart, some room reading another
    // account than the first room's calm file reads.
    const [first] = ROOMS;
    expect(calmFilesOf({ ...first!, family: BUILT })).toEqual([]);
    const read = JSON.stringify(viewOn(calmFilesOf(first!)[[].length]!.file.elements));
    expect(ROOMS.some((room) => JSON.stringify(viewOn(room.file.elements)) !== read)).toBe(true);
    // Each laid file is the binder's showing of the account read off it, and that account asks for it.
    for (const of of LAID) {
      const { name, moment, file } = of;
      const view = viewOn(file.elements);
      if (roomOf(moment) === null) {
        expect(ownOf(view), name).toBe(moment);
        expect(momentOf(view, HELD), name).toBe(moment);
      } else {
        // A room reads as the account its calm file reads as: what that file is asked of its moment holds of the room.
        const [calm] = calmFilesOf(of);
        expect(view, name).toEqual(viewOn(calm!.file.elements));
      }
      expect(MOMENTS, name).toContain(momentOf(view));
      const out = shown(file, view);
      expect(sayings(uncontrolled(out)), name).toEqual(sayings(file.elements));
      expect(tilesOf(out).map(idOn), name).toEqual(stockOf(view).map((i) => i.id));
    }
    // Every state without BUY that a tab's things can stand in has its moment, and the foot says the reason.
    const asked = new Set<string>();
    for (const tab of TABS.filter((t) => t !== LORD_TAB)) {
      const things = ITEMS.filter((i) => i.tab === tab);
      const found = things.filter((i) => i.lock.kind === 'reveal');
      const stocks: Partial<StoreView>[] = tab === FOUND_TAB ? [{}, { revealed: found.map((i) => i.id) }, { revealed: found.map((i) => i.id), fresh: [found.at(-1)!.id] }] : [{}];
      for (const stock of stocks) {
        const sold = things.find((i) => i.lock.kind === 'none')!;
        const start = things.find((i) => i.lock.kind === 'start');
        const deed = things.find((i) => i.lock.kind === 'deed' && deedTarget(i.lock.deed)! > [sold].length);
        const base: StoreView = { ...newSaveView(tab), ...stock, gold: sold.price! };
        const cases: { form: Form; view: StoreView }[] = [
          { form: 'short', view: { ...base, picked: sold.id, gold: sold.price! - [sold].length } },
          { form: 'owned', view: { ...base, picked: sold.id, owned: [sold.id] } },
          ...(start === undefined ? [] : [{ form: 'owned' as Form, view: { ...base, picked: start.id } }]),
          ...(deed === undefined || deed.lock.kind !== 'deed' ? [] : [{ form: 'deed' as Form, view: { ...base, picked: deed.id, deeds: { [deed.lock.deed]: [deed].length } } }]),
          ...(stock.revealed === undefined ? [] : [{ form: 'short' as Form, view: { ...base, picked: found[[].length]!.id, gold: found[[].length]!.price! - [sold].length } }, { form: 'owned' as Form, view: { ...base, picked: found[[].length]!.id, owned: [found[[].length]!.id] } }]),
        ];
        for (const { form, view } of cases) {
          const at = `${tab} ${form} ${view.picked} ${Object.keys(stock).join(' ')}`;
          expect(formOf(view), at).toBe(form);
          const own = ownOf(view)!;
          expect(HELD, at).toContain(own);
          expect(momentOf(view, HELD), at).toBe(own);
          // Where the screen does not hold it: the planning's moment of the tab, as before.
          expect(MOMENTS, at).toContain(momentOf(view));
          expect(momentOf(view, HELD.filter((m) => m !== own)), at).toBe(momentOf(view));
          asked.add(own);
          const picked = pickedOf(view)!;
          for (const { name, file } of LAID.filter((f) => f.moment === own || (roomOf(f.moment) !== null && calmFilesOf(f).some((calm) => calm.moment === own)))) {
            const out = shown(file, view);
            const texts = live(out).map(said);
            const buy = buyOn(out), sells = form === 'short';
            if (buy !== null) expect(buy.hidden === true, name).toBe(!sells);
            if (sells) { expect(buy!.state, name).toBe('disabled'); expect(kids(buy!).map(said), name).toContain(words(`${KEY}price`, { price: count(picked.price!) })); }
            expect(texts.includes(words(`${KEY}short`, { amount: count([sold].length) })), `${name} ${at}`).toBe(sells);
            if (form === 'owned') expect(texts.filter((t) => t === words(`${KEY}owned`)).length, `${name} ${at}`).toBe(tilesOf(out).filter((t) => stateOn(t) === 'owned').length + [sold].length);
            if (form === 'deed' && picked.lock.kind === 'deed') {
              const need = count(deedTarget(picked.lock.deed)!);
              const need_id = picked.lock.deed;
              expect(live(out).some((el) => el.name_id === need_id), name).toBe(true);
              expect(texts, name).toContain(words(`${KEY}achievement_task`, { goal: words(`achievement.${picked.lock.deed}.task`, { count: need }), done: count([deed].length), count: need }));
            }
            expect(tilesOf(out).map(idOn), name).toEqual(stockOf(view).map((i) => i.id));
          }
        }
      }
    }
    // No moment is laid that no state asks for.
    expect([...asked].sort()).toEqual([...CALM_HELD].sort());
    // A thing with BUY alive, and every thing of the lands' tab, asks for none of them.
    for (const { name, file } of FILES) { const view = viewOn(file.elements); if (ownOf(view) === null) expect(momentOf(view, HELD), name).toBe(momentOf(view)); }
  });

  it('the found weapons: none until one is revealed, then each revealed one on the grid of the file\'s tiles', () => {
    const found = ITEMS.filter((i) => i.lock.kind === 'reveal');
    expect(found.length).toBeGreaterThan(1);
    expect(momentOf(newSaveView(FOUND_TAB!))).toBe('weapons_found_none');
    for (const { name, file } of FILES.filter((f) => f.moment === `tab_${FOUND_TAB}`)) {
      const base = viewOn(file.elements);
      const before = tilesOf(file.elements);
      const stock = named(file.elements, 'stock') as LayoutElement & { content_h?: number };
      const columns = new Set(before.map((t) => t.box![0])).size;
      for (const revealed of [found.map((i) => i.id), [found[found.length - 1]!.id], []]) {
        const view: StoreView = { ...base, revealed, picked: revealed[0] ?? null, gold: found[0]!.price! };
        const out = shown(file, view);
        const tiles = tilesOf(out);
        expect(tiles.map(idOn), name).toEqual(stockOf(view).map((i) => i.id));
        expect(tiles.map((t) => t.name), name).toEqual(stockOf(view).map((i) => `tile ${nameOf(i.id)}`));
        // No two tiles on one place, each the size of the file's, the list as long as its rows.
        expect(new Set(tiles.map((t) => `${t.box![0]} ${t.box![1]}`)).size, name).toBe(tiles.length);
        for (const t of tiles) expect(t.box!.slice(2), name).toEqual(before[0]!.box!.slice(2));
        const grown = named(out, 'stock') as LayoutElement & { content_h?: number };
        const bottom = Math.max(...tiles.map((t) => t.box![1]! + t.box![3]!));
        if (revealed.length > 0 && stock.content_h !== undefined) expect(grown.content_h! - bottom, name).toBeCloseTo(stock.content_h - Math.max(...before.map((t) => t.box![1]! + t.box![3]!)));
        expect(tiles.filter((t) => t.box![0] === before[0]!.box![0]).length, name).toBe(Math.ceil((tiles.length - (columns > 1 ? (tiles.length - revealed.length) % columns : 0)) / columns));
        for (const id of revealed) {
          const tile = tiles.find((t) => idOn(t) === id)!;
          expect(kids(tile).map(said), name).toContain(words(`${KEY}price`, { price: count(itemOf(id)!.price!) }));
          expect(kids(tile).find((k) => k.picture !== undefined)!.picture, name).toContain(id);
        }
        if (revealed.length > 0) {
          expect(named(out, 'selected thing')!.name_id).toBe(revealed[0]);
          expect(live(out).map(said), name).toContain(words(`card.weapon.${revealed[0]}.desc`));
          expect(live(out).map(said), name).toContain(words(`${KEY}found_note`));
        } else expect(live(out).map(said), name).not.toContain(words(`${KEY}found_note`));
      }
    }
  });

  it('the tabs: the view\'s is the picked one; NEW stands on an unseen thing and on its tab', () => {
    for (const { name, file } of FILES.filter((f) => f.moment === 'new_badge')) {
      const base = viewOn(file.elements);
      expect(base.fresh.length, name).toBeGreaterThan([].length);
      const other = base.revealed.find((id) => !base.fresh.includes(id))!;
      const out = shown(file, { ...base, fresh: [other] });
      expect(tilesOf(out).filter(tagged).map(idOn), name).toEqual([other]);
      const seen = shown(file, { ...base, fresh: [] });
      expect(tilesOf(seen).filter(tagged), name).toEqual([]);
      expect(live(seen).map(said), name).not.toContain(words('menu.main.new'));
    }
    for (const { name, file } of FILES) {
      const view = viewOn(file.elements);
      const out = shown(file, view);
      const tabs = [...each(out)].filter((el) => el.role === 'tab');
      expect(tabs.map((t) => t.text_key).sort(), name).toEqual(TABS.map(tabControl).sort());
      expect(tabs.filter((t) => t.state === 'selected').map((t) => t.text_key), name).toEqual([tabControl(view.tab)]);
    }
  });

  it('a new save: on each tab the first thing is picked and owned; leaves the file untouched, and a screen opened from outside as its file stands', () => {
    for (const { name, file } of FILES) {
      const copy = structuredClone(file);
      const out = bound('store', file, null, freshRunUi(), true);
      expect(file, name).toEqual(copy);
      expect(out, name).not.toBe(file);
      const view = newSaveView(tabOn(file.elements)!);
      expect(formOf(view), name).toBe('owned');
      expect(named(out.elements, 'wallet')!.text, name).toBe(NO_VALUE);
      expect(buyOn(out.elements)?.hidden ?? true, name).toBe(true);
      for (const tile of tilesOf(out.elements)) {
        const item = itemOf(idOn(tile)!)!;
        expect(item.lock.kind, name).not.toBe('reveal');
        expect(stateOn(tile), `${name} ${item.id}`).toBe(stateOf(view, item));
        expect(isPicked(tile), `${name} ${item.id}`).toBe(item.id === pickedOf(view)!.id);
      }
      expect(bound('store', file, null, freshRunUi(), false), name).toBe(file);
    }
  });
});

/** The controls a composed moment leaves live that the reducer does not take, each with its reason. */
const DEAD: Readonly<Record<string, string>> = {
  back: 'the Back arrow goes to the reducer first (src/ui/road.ts); nothing is open on this screen to close, so the reducer answers null and the road returns to the opener',
};

describe('the road of the Store', () => {
  const forSale = (tab: string) => ITEMS.find((i) => i.tab === tab && i.lock.kind === 'none' && i.price !== null)!;
  it.each(FAMILIES)('every control a composed moment leaves live is taken by press, or is named dead with its reason (%s)', (family) => {
    for (const { name, file } of FILES.filter((f) => f.family === family)) {
      const view = viewOn(file.elements);
      const controls = pressable(file, shown(file, view));
      expect(controls.length, name).toBeGreaterThan([].length);
      expect(unanswered(controls, (id) => road.press(view, id), DEAD), name).toEqual([]);
    }
  });
  it('a tab opens its stock on its first thing, and the tab open stays as it is; a tile picks its thing of the stock', () => {
    const view: StoreView = { ...newSaveView(LORD_TAB!), picked: stockOf(newSaveView(LORD_TAB!)).at(-1)!.id };
    for (const tab of TABS) expect(road.press(view, tabControl(tab))).toEqual({ kind: 'stay', view: tab === view.tab ? view : { ...view, tab, picked: null } });
    for (const item of stockOf(view)) expect(road.press(view, tileControl(item.id))).toEqual({ kind: 'stay', view: { ...view, picked: item.id } });
    // A thing of another tab, a found weapon not revealed, a control of another screen: none is the Store's as it stands.
    expect(road.press(view, tileControl(forSale(FOUND_TAB!).id))).toBeNull();
    const found = ITEMS.find((i) => i.lock.kind === 'reveal')!;
    expect(road.press(newSaveView(FOUND_TAB!), tileControl(found.id))).toBeNull();
    expect(road.press({ ...newSaveView(FOUND_TAB!), revealed: [found.id] }, tileControl(found.id))?.kind).toBe('stay');
    expect(road.press(view, 'menu.common.cancel')).toBeNull();
    for (const id of Object.keys(DEAD)) expect(road.press(view, id)).toBeNull();
  });
  it('BUY opens the purchase prompt over the Store with the prompt\'s view, only for a thing for sale that the wallet pays', () => {
    const item = forSale(FOUND_TAB!);
    const view: StoreView = { ...newSaveView(item.tab), gold: item.price, picked: item.id };
    expect(formOf(view)).toBe('buy');
    expect(road.press(view, BUY)).toEqual({ kind: 'open', view, screen: OPENS.buy, with: { over: 'store', store: view } });
    const forms: [Form, StoreView][] = [['short', { ...view, gold: item.price! - [item].length }], ['short', { ...view, gold: null }], ['owned', { ...view, owned: [item.id] }]];
    const lord = ITEMS.find((i) => i.lock.kind === 'lord')!, deed = ITEMS.find((i) => i.lock.kind === 'deed')!;
    forms.push(['lord', { ...view, tab: lord.tab, picked: lord.id }], ['deed', { ...view, tab: deed.tab, picked: deed.id }]);
    for (const [form, v] of forms) { expect(formOf(v)).toBe(form); expect(road.press(v, BUY), form).toBeNull(); }
  });
  it('the view of an account: its wallet, what it bought, its clears and achievements; the tab and the pick kept; the reveals and the NEW things the app\'s', () => {
    const empty = emptyKept();
    expect(road.viewOf(empty)).toEqual({ ...newSaveView(FOUND_TAB!), gold: empty.gold });
    const weapon = forSale(FOUND_TAB!), look = forSale(LORD_TAB!), land = lands[0]!, deed = ITEMS.find((i) => i.lock.kind === 'deed')!;
    const found = ITEMS.find((i) => i.lock.kind === 'reveal')!;
    const done = deed.lock.kind === 'deed' ? { [deed.lock.deed]: deedTarget(deed.lock.deed)! } : {};
    const account = { ...empty, gold: weapon.price!, clears: { [land.code!]: land.levels.map((l) => l.level) }, unlocks: { weapons: [weapon.id], mounts: [], cosmetics: [look.id] }, records: { achievements: done } };
    const was: StoreView = { ...newSaveView(look.tab), picked: look.id, revealed: [found.id], fresh: [found.id] };
    const view = road.viewOf(account, was);
    expect(view).toEqual({ gold: account.gold, tab: look.tab, picked: look.id, owned: [weapon.id, look.id], cleared: { [land.number]: land.levels.length }, revealed: [found.id], deeds: done, fresh: [found.id] });
    expect(stateOf(view, weapon)).toBe('owned');
    expect(stateOf(view, look)).toBe('owned');
    expect(stateOf(view, deed)).toBe('owned');
    // Where the app gives the reveals and the things not yet seen, they are the app's.
    expect(road.viewOf({ ...account, revealed: [], fresh: [] }, was)).toMatchObject({ revealed: [], fresh: [] });
    // A kind as the account names it is the catalogue heading's last words, of every tab.
    for (const tab of TABS) expect(Object.keys(catalogue)).toContain(`${GROUP}${road.kindOf(tab)}`);
  });
});

describe('where the Store previews a thing', () => {
  it('every tab has a preview: the weapons in the medallion, each look on the plinth, as every composed file of its tab holds it', () => {
    const places = road.previewPlaces();
    expect(places.map((p) => p.tab)).toEqual(road.TABS);
    for (const place of places) expect(place.kind, place.tab).toBe(road.kindOf(place.tab));
    expect(places.filter((p) => p.where === 'medallion').map((p) => p.tab)).toEqual([road.FOUND_TAB]);
    const files = carried('store');
    // One composed file holds none: the planning's module gives a locked achievement's reason the preview's room where
    // the window has no other (its own rule, store.py l.59), and the build's moment of a dye so locked is laid so on
    // the sideways phone at the largest text. Only a file with that reason's second line may hold no preview.
    for (const { name, file } of files) {
      const where = road.previewOn(file.elements);
      if (where === null) { expect(name.includes(BUILT), name).toBe(true); expect(named(file.elements, 'why no action 2'), name).not.toBeNull(); }
      else expect(where, name).toBe(places.find((p) => p.tab === road.tabOn(file.elements))!.where);
    }
    expect(CALM.filter((f) => road.previewOn(f.file.elements) === null).map((f) => `${f.family}${f.size}`)).toEqual([`${FAMILIES.at(-1)}${TEXT_SIZES.at(-1)}`]);
    // A room under a notice holds its preview where its calm file holds it, and none only where that file holds none.
    expect(previewsApart(ROOMS)).toEqual([]);
    // The tooth of that ask, a made case: a room that holds a preview, the preview's pieces taken out of it, is told.
    const whole = ROOMS.find((room) => road.previewOn(room.file.elements) !== null)!;
    const less = (els: LayoutElement[]): LayoutElement[] => els.filter((el) => road.previewOn([{ ...el, children: [] }]) === null).map((el) => (el.children === undefined ? el : { ...el, children: less(el.children) }));
    const made: Carried = { ...whole, file: { ...whole.file, elements: less(whole.file.elements) } };
    expect(road.previewOn(made.file.elements)).toBeNull();
    expect(previewsApart([made])).toEqual([made.name]);
    // Every tab is composed, so no place above is unproven.
    expect([...new Set(files.map((f) => road.tabOn(f.file.elements)))].sort()).toEqual([...road.TABS].sort());
  });
});
