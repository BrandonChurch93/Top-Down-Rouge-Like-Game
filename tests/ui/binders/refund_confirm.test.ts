// Refund confirm's binder: the amount that comes back is all the gold spent at the forge, the forge stands
// under the dim as its own binder shows it. Every expectation is read from the data or from the layouts as carried.
import { describe, expect, it, vi } from 'vitest';
import { CANCEL, CONFIRM, bind, momentOf, newSaveView, screens, show } from '../../../src/ui/binders/refund_confirm';
import type { RefundView } from '../../../src/ui/binders/refund_confirm';
import { KINDS, SINGLES, newSaveView as newForge, rankCap, show as showForge, spent } from '../../../src/ui/binders/upgrades';
import { NO_VALUE, count, each, find, named } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement } from '../../../src/ui/layouts';
import { words } from '../../../src/ui/words';
import { carried, forgeOn, said, stackLaid, uncontrolled, G2_READS_FILES_MS } from './g2-kit';
import * as road from '../../../src/ui/binders/refund_confirm';
import { emptyKept, keptOf } from '../../../src/ui/binders/g2/account';
import { DEED } from '../../../src/ui/binders/g2/deeds';
import { saveA } from '../../../src/ui/binders/fixtures/account';
import { pressable, unanswered } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const FILES = carried('refund_confirm');
const KEY = 'menu.upgrades.';
const dimAt = (elements: LayoutElement[]): number => elements.findIndex((el) => (el as LayoutElement & { dim?: boolean }).dim === true);
const viewOn = (elements: LayoutElement[]): RefundView => ({
  forge: forgeOn(elements),
  savedRun: find(elements, (el) => el.text_key === `${KEY}refund_saved`) !== null,
});
const shown = (elements: LayoutElement[], view: RefundView): LayoutElement[] => { const copy = structuredClone(elements); show(copy, view); return copy; };
const lines = (elements: LayoutElement[]): string[] => [...each(elements)].filter((el) => el.hidden !== true).map(said).filter((l) => l !== '');
/** The wallet drawn again over the dim, where a file holds one. */
const walletOver = (elements: LayoutElement[]): LayoutElement | null => find(elements.slice(dimAt(elements)), (el) => el.name.startsWith('wallet'));

describe('the binder of Refund confirm', () => {
  it('is found by its file; every composed file is the binder\'s showing of the account read off it', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    expect(FILES.length).toBeGreaterThan([].length);
    for (const { name, moment, file } of FILES) {
      const view = viewOn(file.elements);
      expect(momentOf(view), name).toBe(moment);
      const elements = shown(file.elements, view);
      // Every box is the file's but that of a price under its pips (tests/ui/binders/g2-kit.ts `stackLaid`).
      expect(uncontrolled(elements), name).toEqual(stackLaid(file.elements));
      // The amount is all the gold spent at the forge the file shows under the dim (exact-rules I8).
      expect(lines(elements), name).toContain(words(`${KEY}refund_body`, { amount: count(spent(view.forge)) }));
      expect(spent(view.forge)).toBeGreaterThan(0);
    }
  });

  it('the forge under the dim is the forge\'s own showing; the prompt stands over it with its two buttons', () => {
    for (const { name, file } of FILES) {
      const view = viewOn(file.elements);
      const elements = shown(file.elements, view);
      const at = dimAt(elements);
      expect(at, name).toBeGreaterThan(0);
      const under = structuredClone(file.elements.slice(0, at));
      showForge(under, view.forge);
      expect(elements.slice(0, at)).toEqual(under);
      const over = elements.slice(at);
      expect(find(over, (el) => el.role === 'primary')!.control).toBe(CONFIRM);
      expect(find(over, (el) => el.role === 'secondary')!.text_key).toBe(CANCEL);
      expect(said(named(elements, 'wallet'))).toBe(count(view.forge.gold!));
      if (walletOver(elements) !== null) expect(said(walletOver(elements))).toBe(count(view.forge.gold!));
    }
  });

  it('any account: the amount is its spending, the saved run\'s line stands only with a saved run', () => {
    const cap = rankCap();
    const forges = [
      { gold: 0, ranks: { [KINDS[0]!.id]: 1 }, singles: [], selected: KINDS[0]!.id },
      { gold: 0, ranks: Object.fromEntries(KINDS.map((k) => [k.id, cap])), singles: [...SINGLES], selected: SINGLES[0]! },
      { gold: null, ranks: {}, singles: [SINGLES[0]!], selected: KINDS[0]!.id },
    ];
    for (const { name, file } of FILES) {
      const composed = find(file.elements, (el) => el.text_key === `${KEY}refund_saved`) !== null;
      for (const forge of forges) {
        for (const savedRun of [false, true]) {
          const elements = shown(file.elements, { forge, savedRun });
          const all = lines(elements);
          expect(all, name).toContain(words(`${KEY}refund_body`, { amount: count(spent(forge)) }));
          expect(all.includes(words(`${KEY}refund_saved`))).toBe(savedRun && composed);
          for (const wallet of [named(elements, 'wallet'), walletOver(elements)]) if (wallet !== null) expect(said(wallet)).toBe(forge.gold === null ? NO_VALUE : count(forge.gold));
        }
      }
    }
  });

  it('a view shown on the other moment\'s file says what its own moment says, but for the line the file lacks', () => {
    for (const from of FILES) {
      for (const to of FILES.filter((f) => f.family === from.family && f.size === from.size && f.moment !== from.moment)) {
        const view = viewOn(to.file.elements);
        const got = lines(shown(from.file.elements, view)), want = lines(to.file.elements);
        const saved = words(`${KEY}refund_saved`);
        // The wallet over the dim is not on every file (the sideways phone at 150% holds none): told in the report.
        const gold = count(view.forge.gold!);
        expect(got.filter((l) => l !== saved && l !== gold)).toEqual(want.filter((l) => l !== saved && l !== gold));
      }
    }
  });

  it('a new save: nothing to give back; leaves the file untouched, and a screen opened from outside as its file stands', () => {
    expect(newSaveView()).toEqual({ forge: newForge(), savedRun: false });
    expect(spent(newSaveView().forge)).toBe(0);
    const file = FILES[0]!.file;
    const before = JSON.stringify(file);
    expect(bound('refund_confirm', file, null, freshRunUi(), true)).not.toBe(file);
    expect(JSON.stringify(file)).toBe(before);
    expect(bound('refund_confirm', file, null, freshRunUi(), false)).toBe(file);
  });
});

/** The controls a composed moment leaves live that the reducer does not take, each with its reason: none (the forge under the dim takes no press). */
const DEAD: Readonly<Record<string, string>> = {};

describe('the road of Refund confirm', () => {
  it('every control a composed moment leaves live is taken by press, or is named dead with its reason', () => {
    for (const { name, file } of FILES) {
      const view = viewOn(file.elements);
      const controls = pressable(file, shown(file.elements, view));
      expect([...controls].sort(), name).toEqual([CANCEL, CONFIRM].sort());
      expect(unanswered(controls, (id) => road.press(view, id), DEAD), name).toEqual([]);
    }
  });
  it('CANCEL returns to the forge; REFUND asks for all the gold spent and returns; another control is not taken', () => {
    const view: RefundView = { forge: { ...newForge(), ranks: { [KINDS[0]!.id]: rankCap() }, singles: [SINGLES[0]!] }, savedRun: true };
    expect(road.press(view, CANCEL)).toEqual({ kind: 'back', view });
    expect(road.press(view, CONFIRM)).toEqual({ kind: 'deed', view, deed: { type: DEED.refund, gold: spent(view.forge) }, then: 'back' });
    expect(spent(view.forge)).toBeGreaterThan([].length);
    expect(road.press(view, 'menu.upgrades.refund')).toBeNull();
  });
  it('the view of an account: the forge of the account; a ride saved as the app says it, else as the view before held it', () => {
    const empty = emptyKept();
    expect(road.viewOf(empty)).toEqual({ forge: { ...newForge(), gold: empty.gold }, savedRun: false });
    const account = { ...empty, ranks: { [KINDS[0]!.id]: rankCap() } };
    const was: RefundView = { forge: { ...newForge(), selected: SINGLES[0]! }, savedRun: true };
    expect(road.viewOf(account, was)).toEqual({ forge: { gold: account.gold, ranks: account.ranks, singles: [], selected: SINGLES[0]! }, savedRun: true });
    expect(road.viewOf({ ...account, run: null }, was).savedRun).toBe(false);
    expect(road.viewOf({ ...account, run: {} }).savedRun).toBe(true);
    // The fixed account of the fixtures (Save A) holds a saved run.
    expect(road.viewOf(keptOf(saveA())).savedRun).toBe(saveA().run !== null);
  });
});
