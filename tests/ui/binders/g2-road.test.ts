// The eight screens of G2 walked as the road walks them (src/ui/road.ts): a press gives a step, an `open`
// step's `with` is the opened screen's view, a deed changes the account (src/ui/binders/g2/change.ts), and
// the view after it is made again of the account. Every expectation is read from the data or the binders.
import { describe, expect, it, vi } from 'vitest';
import type { Deed, Step } from '../../../src/ui/road';
import * as buy from '../../../src/ui/binders/buy_confirm';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import type { Kept } from '../../../src/ui/binders/g2/account';
import { change } from '../../../src/ui/binders/g2/change';
import { DEED, INTO, OPENS } from '../../../src/ui/binders/g2/deeds';
import * as outfitter from '../../../src/ui/binders/outfitter';
import * as refund from '../../../src/ui/binders/refund_confirm';
import * as stable from '../../../src/ui/binders/stable';
import * as store from '../../../src/ui/binders/store';
import * as forge from '../../../src/ui/binders/upgrades';
import { STEPPER_ENDS } from '../../../src/ui/compose';
import { buildData, firstRideStart } from '../../../src/sim/contract/index';
import { G2_READS_FILES_MS } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

/** A step of a kind, or a failure that says which it was. */
function taken<V, K extends Step<V>['kind']>(step: Step<V> | null, kind: K): Extract<Step<V>, { kind: K }> {
  expect(step?.kind).toBe(kind);
  return step as Extract<Step<V>, { kind: K }>;
}
const done = (account: Kept, deed: Deed): Kept => { const after = change(account, deed); expect(after).not.toBeNull(); return after!; };
const forSale = (tab: string) => store.ITEMS.find((i) => i.tab === tab && i.lock.kind === 'none' && i.price !== null)!;
const NONE = emptyKept().gold;
/** The tab of the horse's cloths, as the Stable finds it (src/ui/binders/stable.ts). */
const CLOTH_TAB = store.ITEMS.find((i) => i.id.startsWith('horse_cloth'))!.tab;

describe('the road walked over the screens of G2', () => {
  it('the Store: a tab, a tile, BUY, the prompt, the purchase; the Store again says Owned and the wallet has paid', () => {
    for (const tab of [store.FOUND_TAB!, store.LORD_TAB!]) {
      const item = forSale(tab);
      const account: Kept = { ...emptyKept(), gold: item.price! };
      let view = store.viewOf(account);
      view = taken(store.press(view, store.tabControl(tab)), 'stay').view;
      view = taken(store.press(view, store.tileControl(item.id)), 'stay').view;
      const opened = taken(store.press(view, store.BUY), 'open');
      expect(opened.screen).toBe(OPENS.buy);
      const prompt = buy.viewOf(account, opened.with as buy.BuyView);
      expect(buy.thingOf(prompt)).toBe(item.id);
      // CANCEL: back, and nothing is asked of the account.
      expect(taken(buy.press(prompt, buy.CANCEL), 'back').view).toEqual(prompt);
      const deed = taken(buy.press(prompt, buy.CONFIRM), 'deed');
      expect(deed.then).toBe('back');
      const after = done(account, deed.deed);
      expect(after.gold).toBe(NONE);
      expect([...after.unlocks.weapons, ...after.unlocks.cosmetics]).toEqual([item.id]);
      const again = store.viewOf(after, opened.view);
      expect(again.tab).toBe(tab);
      expect(store.pickedOf(again)!.id).toBe(item.id);
      expect(store.formOf(again)).toBe('owned');
      expect(store.press(again, store.BUY)).toBeNull();
      // The same purchase asked again is refused: the wallet does not pay.
      expect(change(after, deed.deed)).toBeNull();
    }
  });

  it('the forge: a rank bought rank by rank to its cap, a single purchase, then REFUND gives back every coin', () => {
    const kind = forge.KINDS[0]!.id, single = forge.SINGLES[0]!;
    const all = forge.spent({ ...forge.newSaveView(), ranks: { [kind]: forge.rankCap() }, singles: [single] });
    let account: Kept = { ...emptyKept(), gold: all };
    let view = forge.viewOf(account);
    for (const id of [...Array.from({ length: forge.rankCap() }, () => kind), single]) {
      view = taken(forge.press(view, forge.rowControl(id)), 'stay').view;
      const opened = taken(forge.press(view, forge.BUY), 'open');
      expect(opened.screen).toBe(OPENS.buy);
      const deed = taken(buy.press(buy.viewOf(account, opened.with as buy.BuyView), buy.CONFIRM), 'deed');
      expect(deed.deed).toMatchObject({ type: DEED.buy, thing: id, into: id === single ? INTO.single : INTO.rank });
      account = done(account, deed.deed);
      view = forge.viewOf(account, opened.view);
    }
    expect(account.gold).toBe(NONE);
    expect(account.ranks).toEqual({ [kind]: forge.rankCap() });
    expect(account.purchases).toEqual([single]);
    // Maxed and owned: nothing more to buy of either row.
    for (const id of [kind, single]) expect(forge.press({ ...view, selected: id }, forge.BUY)).toBeNull();
    const opened = taken(forge.press(view, forge.REFUND), 'open');
    expect(opened.screen).toBe(OPENS.refund);
    // The app says a ride is saved by the account's `run`; the prompt then holds its line.
    expect(refund.momentOf(refund.viewOf({ ...account, run: {} }, opened.with as refund.RefundView))).not.toBe(refund.momentOf(refund.viewOf(account, opened.with as refund.RefundView)));
    const prompt = refund.viewOf(account, opened.with as refund.RefundView);
    const deed = taken(refund.press(prompt, refund.CONFIRM), 'deed');
    expect(deed.then).toBe('back');
    account = done(account, deed.deed);
    expect(account.gold).toBe(all);
    expect(account.ranks).toEqual({});
    expect(account.purchases).toEqual([]);
    view = forge.viewOf(account, opened.view);
    expect(forge.spent(view)).toBe(NONE);
    expect(forge.press(view, forge.REFUND)).toBeNull();
  });

  it('the Outfitter: a look bought in the Store is worn by EQUIP, and EQUIP is gone', () => {
    for (const tab of outfitter.LOOK_TABS) {
      const item = store.ITEMS.find((i) => i.tab === tab && i.lock.kind === 'none')!;
      const account: Kept = { ...emptyKept(), unlocks: { weapons: [], mounts: [], cosmetics: [item.id] } };
      let view = outfitter.viewOf(account);
      view = taken(outfitter.press(view, store.tabControl(tab)), 'stay').view;
      view = taken(outfitter.press(view, outfitter.lookControl(item.id)), 'stay').view;
      expect(outfitter.formOf(view)).toBe('owned');
      const deed = taken(outfitter.press(view, outfitter.EQUIP), 'deed');
      expect(deed.then).toBe('stay');
      const after = done(account, deed.deed);
      expect(after.look).toEqual({ [store.kindOf(tab)!]: item.id });
      const again = outfitter.viewOf(after, deed.view);
      expect(outfitter.wornOf(again, tab)!.id).toBe(item.id);
      expect(outfitter.formOf(again)).toBe('worn');
      expect(outfitter.press(again, outfitter.EQUIP)).toBeNull();
    }
  });

  it('the Stable: a mount held is ridden by EQUIP, with the first ride\'s starter where no loadout is kept; the cloth\'s arrows walk the cloths owned and stop at the ends', () => {
    const held = stable.MOUNTS.find((m) => m.land !== null)!;
    const cloths = store.ITEMS.filter((i) => i.tab === CLOTH_TAB && i.lock.kind === 'none').map((i) => i.id);
    let account: Kept = { ...emptyKept(), unlocks: { weapons: [], mounts: [held.id], cosmetics: cloths } };
    let view = stable.viewOf(account);
    view = taken(stable.press(view, stable.mountControl(held.id)), 'stay').view;
    expect(stable.formOf(view)).toBe('won');
    const equip = taken(stable.press(view, stable.EQUIP), 'deed');
    account = done(account, equip.deed);
    expect(account.loadout).toEqual({ starter: firstRideStart(buildData()).loadout.starter, mount: held.id });
    view = stable.viewOf(account, equip.view);
    expect(stable.riddenOf(view)!.id).toBe(held.id);
    expect(stable.formOf(view)).toBe('equipped');
    expect(stable.press(view, stable.EQUIP)).toBeNull();
    // A starter already kept stays.
    expect(done({ ...account, loadout: { starter: held.id, mount: held.id } }, equip.deed).loadout!.starter).toBe(held.id);
    const [less, more] = STEPPER_ENDS.map((end) => `${stable.CLOTH}:${end}`) as [string, string];
    const may = stable.clothsOf(view), first = stable.clothOf(view);
    const worn: (string | undefined)[] = [first];
    // The arrows stop at the ends, as the composed stepper is marked: each way is walked until the arrow stays.
    for (const arrow of [more, less]) {
      for (let step = stable.press(view, arrow); step !== null && step.kind === 'deed'; step = stable.press(view, arrow)) {
        account = done(account, step.deed);
        view = stable.viewOf(account, step.view);
        worn.push(stable.clothOf(view));
        expect(worn.length).toBeLessThanOrEqual(may.length + may.length);
      }
      expect(stable.clothOf(view)).toBe(arrow === more ? may.at(-1) : may[[].length]);
    }
    // Every cloth owned was worn, and the way back ends on the first of them.
    expect(new Set(worn)).toEqual(new Set(may));
    expect(view.picked).toBe(held.id);
  });

  it('a deed of no name, or one that lacks a field, is refused', () => {
    const account = emptyKept();
    expect(change(account, { type: 'menu.common.cancel' })).toBeNull();
    for (const type of Object.values(DEED)) expect(change(account, { type }), type).toBeNull();
    expect(change(account, { type: DEED.buy, thing: forge.KINDS[0]!.id, price: NONE, into: INTO.rank })).toBeNull();
  });
});
