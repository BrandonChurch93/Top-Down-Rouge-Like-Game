// The view the road hands a binder (BindContext.view): each binder of G2 shows it when it is there, and the
// new save's view when it is not (mount_won, which asks no save: the mount its file is composed for, else the first a lord gives). The view is made of an account of the fixtures by the screen's own viewOf.
import { describe, expect, it, vi } from 'vitest';
import { newAccount } from '../../../src/app/save/account';
import { readSaveRules } from '../../../src/app/save/numbers';
import type { BindContext, Binder } from '../../../src/ui/bind';
import * as buy_confirm from '../../../src/ui/binders/buy_confirm';
import { saveA } from '../../../src/ui/binders/fixtures/account';
import { kept, keptOf } from '../../../src/ui/binders/g2/account';
import { columnForm } from '../../../src/ui/binders/g2/column-banner';
import { wearBodies, wearPortraits } from '../../../src/ui/binders/g2/portraits';
import { layClear } from '../../../src/ui/binders/g2/prompt-clear';
import { layHead, layPrice } from '../../../src/ui/binders/g2/row-ink';
import { standDye } from '../../../src/ui/binders/g2/store-dye-stand';
import { standHeraldry } from '../../../src/ui/binders/g2/store-heraldry-stand';
import { TURNED } from '../../../src/ui/binders/g2/turn';
import { viewIn } from '../../../src/ui/binders/g2/view';
import { walletRoom } from '../../../src/ui/binders/g2/wallet';
import * as main_menu from '../../../src/ui/binders/main_menu';
import * as mount_won from '../../../src/ui/binders/mount_won';
import * as outfitter from '../../../src/ui/binders/outfitter';
import * as refund_confirm from '../../../src/ui/binders/refund_confirm';
import * as stable from '../../../src/ui/binders/stable';
import * as store from '../../../src/ui/binders/store';
import * as upgrades from '../../../src/ui/binders/upgrades';
import * as world_map from '../../../src/ui/binders/world_map';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement } from '../../../src/ui/layouts';
import type { Family } from '../../../src/ui/window-rule';
import { layPointedRules } from '../../../src/ui/pointed-rule';
import { carried, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const ACCOUNT = keptOf(saveA());
/** A screen: its binder, the view of the account, its own showing of a view on a file's elements, and its showing of what its binder takes where the road gave no view (born: the new save's view; for mount_won the mount of the file). */
interface Screen { id: string; bind: Binder; view: unknown; show(elements: LayoutElement[], of: Carried): void; born(elements: LayoutElement[], of: Carried): void }
const SCREENS: Screen[] = [
  { id: 'world_map', bind: world_map.bind, view: world_map.viewOf(ACCOUNT), show: (el, of) => world_map.show(el, world_map.viewOf(ACCOUNT), of.file.shape as Family), born: (el, of) => world_map.show(el, world_map.newSaveView(), of.file.shape as Family) },
  { id: 'mount_won', bind: mount_won.bind, view: mount_won.viewOf(ACCOUNT), show: (el) => mount_won.show(el, mount_won.viewOf(ACCOUNT)), born: (el) => { const view = mount_won.shownView(el); if (view !== null) mount_won.show(el, view); } },
  { id: 'upgrades', bind: upgrades.bind, view: upgrades.viewOf(ACCOUNT), show: (el) => upgrades.show(el, upgrades.viewOf(ACCOUNT)), born: (el) => upgrades.show(el, upgrades.newSaveView()) },
  { id: 'refund_confirm', bind: refund_confirm.bind, view: refund_confirm.viewOf(ACCOUNT), show: (el) => refund_confirm.show(el, refund_confirm.viewOf(ACCOUNT)), born: (el) => refund_confirm.show(el, refund_confirm.newSaveView()) },
  { id: 'store', bind: store.bind, view: store.viewOf(ACCOUNT), show: (el) => store.show(el, store.viewOf(ACCOUNT)), born: (el) => { const tab = store.tabOn(el); if (tab !== undefined) store.show(el, store.newSaveView(tab)); } },
  { id: 'buy_confirm', bind: buy_confirm.bind, view: buy_confirm.viewOf(ACCOUNT), show: (el) => buy_confirm.show(el, buy_confirm.viewOf(ACCOUNT)), born: (el) => { const over = buy_confirm.overOn(el); buy_confirm.show(el, buy_confirm.newSaveView(over, over === 'store' ? store.tabOn(buy_confirm.split(el).under) : undefined)); } },
  { id: 'outfitter', bind: outfitter.bind, view: outfitter.viewOf(ACCOUNT), show: (el) => outfitter.show(el, outfitter.viewOf(ACCOUNT)), born: (el, of) => { const tab = store.tabOn(el); if (tab !== undefined) outfitter.show(el, outfitter.newSaveView(tab), undefined, of.file); } },
  { id: 'stable', bind: stable.bind, view: stable.viewOf(ACCOUNT), show: (el) => stable.show(el, stable.viewOf(ACCOUNT)), born: (el) => stable.show(el, stable.newSaveView()) },
];
function bound(screen: Screen, of: Carried, view?: unknown): LayoutElement[] {
  const elements = structuredClone(of.file.elements);
  screen.bind(elements, { screen: screen.id, state: null, ui: freshRunUi(), file: { ...of.file, elements }, ...(view === undefined ? {} : { view }) } as BindContext);
  return elements;
}
/** The screens whose binders set the head's row by its ink, and the one that sets a price so (src/ui/binders/g2/row-ink.ts, row O2069). */
const HEADED: readonly string[] = ['world_map', 'store', 'stable', 'upgrades', 'buy_confirm', 'refund_confirm'];
const PRICED: readonly string[] = ['buy_confirm'];
/** The screens whose binders set their prompt clear of the head of the panel dimmed under it (src/ui/binders/g2/prompt-clear.ts; the lead's order of Dec 9, 2026, 4:11 AM MT). */
const CLEARED: readonly string[] = ['buy_confirm', 'refund_confirm'];
/** The screen whose binder lays the kit's bodies where its files lay a mount whole, and the one that lays the kit's head portraits (src/ui/binders/g2/portraits.ts; the lead's s2ap of Dec 10, 2026). */
const BODIED: readonly string[] = ['stable'];
const PORTRAITED: readonly string[] = ['buy_confirm'];

// The Store alone dresses the wells after the pointed rules. Both views here face forward;
// even without a banner the 100% sideways stock reserves the room a storage warning takes.
function dressedStore(elements: LayoutElement[], { file }: Carried, view: store.StoreView): void {
  const flat = view.tab === 'banners' || view.tab === 'card_frames';
  if (!flat && view.tab !== 'armour' && view.tab !== 'dyes' && view.tab !== 'horse_cloth') return;
  const stock = file.elements.find(el => el.name === store.STOCK)!.box!;
  const storage = file.shape === 'sideways_phone' && file.text_scale === 1 ? columnForm(file, 'storage', stock[2]) : null;
  const room = storage ? stock[3] - storage.gap - storage.banner.box![3] : undefined;
  function paint(well: LayoutElement, id: string, tag?: number[], cap?: number): void {
    if (flat) standHeraldry(well, id, 0, cap);
    else if (view.tab === 'armour') standDye(well, 'dye_default', id, 0, tag, cap);
    else if (view.tab === 'dyes') standDye(well, id, view.wornArmour, 0, tag, cap);
    else standDye(well, view.wornDye ?? 'dye_default', view.wornArmour, 0, tag, cap, { id, mount: view.wornMount ?? 'mount_destrier' });
  }
  const tiles = store.tilesOf(elements);
  if (flat) {
    // Independently recover the missing default well from the composed
    // inset. Keep every other row, the selection rim and the price lines.
    const list = elements.find(el => el.name === store.STOCK)!;
    const plate = list.children!.find(el => el.name === 'PLACEHOLDER ART')!;
    const first = tiles[0]!;
    const id = store.idOn(first)!;
    expect(id).toBe(view.tab === 'banners' ? 'banner_default' : 'card_frame_default');
    const [x, y, w, h] = plate.box!;
    const box = [x - first.box![0], y - first.box![1], w, h];
    first.children!.unshift({ name: id + ' picture', box, picture: id, fit: 'contain' });
    list.children = list.children!.filter(el => el !== plate);
  }
  for (const item of store.stockOf(view)) {
    const tile = tiles.find(t => store.idOn(t) === item.id)!;
    const well = tile.children!.find(k => k.picture !== undefined)!;
    const tag = tile.children!.find(k => k.name.endsWith(' tag'));
    paint(well, item.id, tag?.box, room === undefined ? undefined : room - tile.box![3] + well.box![3]);
  }
  // Keep the card's own preview box. One locked card has no preview at all.
  const preview = elements.find(el => el.name.startsWith(TURNED.art));
  if (preview) paint(preview, store.pickedOf(view)!.id);
  // A turned file with no front sibling still has its own well, not a purple label.
  const turned = elements.findIndex(el => el.name === TURNED.name);
  if (view.tab === 'armour' && turned >= 0) {
    const well = { name: TURNED.name, box: file.elements.find(el => el.name === TURNED.name)!.box! };
    paint(well, store.pickedOf(view)!.id);
    elements[turned] = well;
  }
}

/**
 * What a binder shows of a view: its own showing, the wallet's pill as wide as the gold shown (src/ui/binders/g2/wallet.ts; a screen with no wallet has none to fit),
 * and, on the screens that lay them, the head's row and the price set by their ink and the prompt set clear of the dimmed head.
 */
function showing(screen: Screen, of: Carried, lay: Screen['show'] = screen.show): LayoutElement[] {
  const elements = structuredClone(of.file.elements);
  const fit = walletRoom(elements, of.file);
  lay(elements, of);
  if (BODIED.includes(screen.id)) wearBodies(elements);
  if (PORTRAITED.includes(screen.id)) wearPortraits(elements);
  fit();
  if (HEADED.includes(screen.id)) layHead(elements, of.file);
  if (PRICED.includes(screen.id)) layPrice(elements, of.file);
  if (CLEARED.includes(screen.id)) layClear(elements, of.file);
  // Every binder of these lays the pointed rule from the kit, once, after its other hands (src/ui/binders/g2/pointed.ts; row O2373).
  layPointedRules(elements);
  if (screen.id === 'store') {
    const tab = store.tabOn(of.file.elements);
    const view = lay === screen.show ? store.viewOf(ACCOUNT) : tab === undefined ? undefined : store.newSaveView(tab);
    if (view) dressedStore(elements, of, view);
  }
  return elements;
}

describe('the view the road hands a binder of G2', () => {
  it('is read off the context, and is none where the road gave none', () => {
    const ctx = { screen: SCREENS[0]!.id, state: null, ui: freshRunUi(), file: carried(SCREENS[0]!.id)[0]!.file };
    expect(viewIn(ctx)).toBeUndefined();
    expect(viewIn({ ...ctx, view: ACCOUNT } as BindContext)).toBe(ACCOUNT);
  });

  // O208: the doors of Main, the found weapons revealed and the NEW things are keys of the save's own account
  // (src/app/save/account.ts), read off it like every other key of Kept; none is the app's to hand beside it.
  it('the save\'s own account is a Kept: its doors earned, its found weapons revealed and its things not yet seen are what Main and the Store show', () => {
    const born = newAccount(readSaveRules());
    expect([main_menu.viewOf(kept(born)).doors, store.viewOf(kept(born)).revealed, store.viewOf(kept(born)).fresh]).toEqual([born.doors, born.revealed, born.fresh]);
    const found = store.ITEMS.filter((i) => i.lock.kind === 'reveal').map((i) => i.id);
    expect(found.length).toBeGreaterThan([].length);
    const earned = kept({ ...born, doors: [...main_menu.EARNED], revealed: found, fresh: found });
    expect(main_menu.viewOf(earned).doors).toEqual([...main_menu.EARNED]);
    expect([store.viewOf(earned).revealed, store.viewOf(earned).fresh]).toEqual([found, found]);
    // The account's word stands, not the view's before: a new profile after an old one shows nothing of the old.
    expect([store.viewOf(kept(born), store.viewOf(earned)).revealed, store.viewOf(kept(born), store.viewOf(earned)).fresh]).toEqual([born.revealed, born.fresh]);
  });

  for (const screen of SCREENS) {
    it(`${screen.id}: a view given is the view shown, on every file; none given, ${screen.id === 'mount_won' ? 'the mount of the file, else the first a lord gives' : "the new save's"}`, () => {
      const files = carried(screen.id);
      expect(files.length).toBeGreaterThan([].length);
      let differs = [].length;
      for (const of of files) {
        const given = bound(screen, of, screen.view);
        expect(given, of.name).toEqual(showing(screen, of));
        // None given: the page is, whole, the showing of what the binder takes then (the new save's view; for mount_won the mount of the file).
        const none = bound(screen, of);
        expect(none, of.name).toEqual(showing(screen, of, screen.born));
        // The account of the fixture is not a new save: the view given is seen.
        if (JSON.stringify(given) !== JSON.stringify(none)) differs += [of].length;
      }
      expect(differs).toBeGreaterThan([].length);
    });
  }
});
