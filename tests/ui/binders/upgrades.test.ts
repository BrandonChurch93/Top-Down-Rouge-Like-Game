// The forge's binder: ranks, prices, the wallet, the row picked and its detail card, BUY and REFUND, from the
// plan's table of Permanent upgrades. Every expectation is read from the data or from the layouts as carried.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { planTable, pricePerRankWeights, settingNumber } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { BUILT, BUY, KINDS, MOMENT, NONE_BOUGHT, OWN, REFUND, ownOf, SINGLES, bind, endCell, formOf, isKind, isSingle, momentOf, newSaveView, priceOf, rankCap, rankPrice, rowControl, rowsOf, screens, show, singlePrice, spent, valueOf } from '../../../src/ui/binders/upgrades';
import type { ForgeView, Form } from '../../../src/ui/binders/upgrades';
import { NO_VALUE, count, each, find, kids, named } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { words } from '../../../src/ui/words';
import * as road from '../../../src/ui/binders/upgrades';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { OPENS } from '../../../src/ui/binders/g2/deeds';
import { forgeLaid, g2Patience, pressable, unanswered, G2_READS_FILES_MS } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const FAMILIES = ['computer', 'ipad', 'upright_phone', 'sideways_phone'] as const;
const TEXT_SIZES = ['', '_t125', '_t150'] as const;
const FOLDER = new URL('../../../src/ui/layouts/upgrades/', import.meta.url);
/** The planning's files: the build's own moments (BUILT in the name) are read apart, from where they are laid. */
const FILES = readdirSync(FOLDER).filter((f) => f.endsWith('.json') && !f.includes(BUILT));
const LAID = new URL('../../../pipeline/compose/layouts/upgrades/', import.meta.url);
const laid = (moment: string): { name: string; file: LayoutFile }[] => readdirSync(LAID).filter((f) => f.endsWith('.json') && NAME.exec(f)?.[1] === moment).map((name) => ({ name, file: JSON.parse(readFileSync(new URL(name, LAID), 'utf8')) as LayoutFile }));
const NAME = new RegExp(`^(.+)_(${FAMILIES.join('|')})(${TEXT_SIZES.filter((s) => s !== '').join('|')})?\\.json$`);
const MOMENTS = [...new Set(FILES.map((f) => NAME.exec(f)![1]!))];
const layout = (file: string): LayoutFile => JSON.parse(readFileSync(new URL(file, FOLDER), 'utf8')) as LayoutFile;
const every = (): { name: string; moment: string; file: LayoutFile }[] => FILES.map((name) => ({ name, moment: NAME.exec(name)![1]!, file: layout(name) }));
const filesOf = (moment: string): { name: string; file: LayoutFile }[] => every().filter((f) => f.moment === moment);
const said = (el: LayoutElement | null): string => (el === null ? '' : el.text_key !== undefined ? words(el.text_key, el.vars) : el.text ?? '');
const plain = (text: string): number => Number(text.replace(/,/g, ''));
const KEY = 'menu.upgrades.';
const filled = (row: LayoutElement): number => [...each(kids(row))].filter((p) => p.part === 'pips' && p.state?.includes('filled') === true).length;

/** The account a composed file shows, read off the file itself. */
function viewOn(elements: LayoutElement[]): ForgeView {
  const rows = rowsOf(elements);
  const ranks: Record<string, number> = {};
  for (const { row, id } of rows) if (isKind(id)) ranks[id] = filled(row);
  return {
    gold: plain(named(elements, 'wallet')!.text!),
    ranks,
    singles: rows.filter(({ row, id }) => isSingle(id) && endCell(row)?.text_key === `${KEY}owned`).map((r) => r.id),
    selected: rows.find((r) => r.row.state === 'selected')!.id,
  };
}
const shown = (file: LayoutFile, view: ForgeView): LayoutElement[] => { const elements = structuredClone(file.elements); show(elements, view); return elements; };
/** The elements without the controls the binder names (no composed file names one). */
const uncontrolled = (elements: LayoutElement[]): LayoutElement[] => { const copy = structuredClone(elements); for (const el of each(copy)) delete el.control; return copy; };
/** A tree without the composer's own measures and the app's ring: what is left is what a binder says. */
const BOXES = new Set(['box', 'scroll', 'content_h', 'size', 'focus']);
const sayings = (elements: LayoutElement[]): unknown => JSON.parse(JSON.stringify(elements, (k, v: unknown) => (BOXES.has(k) ? undefined : v)));

describe('the binder of Upgrades', () => {
  it('is found by its file; the kinds, the singles and the prices are the plan\'s own', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    const table = planTable('BALANCE').tables.find((t) => t.header.includes('Base price'))!;
    const prices = table.header.findIndex((h) => h.startsWith('Rank 1'));
    const all = table.header.findIndex((h) => h.startsWith('All'));
    const weights = pricePerRankWeights();
    expect(weights.length).toBe(rankCap());
    expect(KINDS.length).toBeGreaterThan([].length);
    let whole = 0;
    for (const kind of KINDS) {
      const row = table.rows.find((r) => r[0]!.includes(`\`${kind.id}\``))!;
      expect(settingNumber(kind.id as SettingName)).toBeGreaterThan(0);
      expect(weights.map((_, i) => rankPrice(kind.id, i + 1))).toEqual(row[prices]!.split('/').map(plain));
      const full: ForgeView = { gold: null, ranks: { [kind.id]: rankCap() }, singles: [], selected: kind.id };
      expect(spent(full)).toBe(plain(row[all]!));
      expect(priceOf(full, kind.id)).toBeNull();
      whole += spent(full);
    }
    // The table's last row is the price of all the ranks of all the kinds.
    expect(whole).toBe(plain(table.rows.find((r) => !r[0]!.includes('`'))![all]!));
    expect(SINGLES.length).toBeGreaterThan([].length);
    for (const id of SINGLES) expect(singlePrice(id)).toBe(settingNumber(id as SettingName));
    expect(spent({ gold: null, ranks: {}, singles: SINGLES, selected: SINGLES[0]! })).toBe(SINGLES.reduce((sum, id) => sum + singlePrice(id), 0));
  });

  it('every composed file shows the kinds and the singles in the plan\'s order, each by its own words', () => {
    for (const { file } of every()) {
      expect(rowsOf(file.elements).map((r) => r.id)).toEqual([...KINDS.map((k) => k.id), ...SINGLES]);
    }
  });

  it('every composed moment is what the binder shows of the account read off its own file', () => {
    for (const { name, moment, file } of every()) {
      const view = viewOn(file.elements);
      const elements = shown(file, view);
      // Every box is the file's but that of a price under its pips, and but the places of the ranked rows of a
      // list the file lays two ways, each laid with its name over (A CLAUSE TURNED, pr238, by the lead's ruling
      // kp146, row O2143: tests/ui/binders/g2-kit.ts `forgeLaid`; before: `stackLaid`, the stack alone).
      expect(uncontrolled(elements), name).toEqual(forgeLaid(file.elements));
      expect([...each(file.elements)].some((el) => el.control !== undefined)).toBe(false);
      // What is pressed: each row picks its kind or single, BUY buys, REFUND asks.
      expect(rowsOf(elements).map((r) => r.row.control)).toEqual([...KINDS.map((k) => k.id), ...SINGLES].map(rowControl));
      expect(find(elements, (el) => el.role === 'primary')!.control).toBe(BUY);
      expect(find(elements, (el) => el.role === 'secondary')!.text_key).toBe(REFUND);
      // The file's own figures are the data's: the price on each row, the detail's values, the price on BUY.
      for (const { row, id } of rowsOf(elements)) {
        const price = priceOf(view, id);
        expect(said(endCell(row)), `${name} ${id}`).toBe(price !== null ? count(price) : isKind(id) ? words(`${KEY}rank_count`, { rank: rankCap() }) : words(`${KEY}owned`));
      }
      expect(MOMENT[formOf(view)], name).toBe(MOMENT[formOf(viewOn(layout(name.replace(moment, momentOf(view))).elements))]);
    }
  });

  it('a rank the wallet pays with nothing bought: the moment whose dead REFUND says why; with anything bought, or another form, the form\'s own', () => {
    const isReason = (el: LayoutElement): boolean => el.text_key === `${KEY}refund_none`;
    const files = filesOf(NONE_BOUGHT);
    expect(files.length).toBeGreaterThan([].length);
    expect(files.some((f) => find(f.file.elements, isReason) !== null)).toBe(true);
    for (const form of Object.keys(MOMENT) as Form[]) for (const { name, file } of filesOf(MOMENT[form])) expect(find(file.elements, isReason), name).toBeNull();
    for (const { name, file } of files) {
      const view = viewOn(file.elements);
      expect(spent(view), name).toBe([].length);
      expect(formOf(view), name).toBe('buy');
      expect(momentOf(view), name).toBe(NONE_BOUGHT);
      const out = shown(file, view);
      expect(find(out, (el) => el.role === 'secondary')!.state, name).toBeDefined();
      for (const el of each(out)) if (isReason(el)) expect(el.hidden, name).not.toBe(true);
      // Anything bought: the reason goes, REFUND lives, and the view asks for its form's own moment.
      const kind = KINDS[[].length]!.id;
      const bought: ForgeView = { ...view, ranks: { ...view.ranks, [kind]: [kind].length } };
      expect(momentOf({ ...bought, selected: kind, gold: priceOf(bought, kind)! })).toBe(MOMENT.buy);
      const after = shown(file, bought);
      expect(find(after, (el) => el.role === 'secondary')!.state, name).toBeUndefined();
      for (const el of each(after)) if (isReason(el)) expect(el.hidden, name).toBe(true);
    }
  });

  it('the build\'s own moments (not approved): each is laid in every window, shows the state it is named for, and is named only where the screen holds it', () => {
    const held = Object.values(OWN);
    for (const moment of held) {
      expect(moment.endsWith(BUILT)).toBe(true);
      expect(MOMENTS).not.toContain(moment);
      const files = laid(moment);
      expect(files.map((f) => f.name).sort(), moment).toEqual(FAMILIES.flatMap((family) => TEXT_SIZES.map((size) => `${moment}_${family}${size}.json`)).sort());
      for (const { name, file } of files) {
        const view = viewOn(file.elements);
        expect(ownOf(view), name).toBe(moment);
        expect(momentOf(view, held), name).toBe(moment);
        // Where the screen does not hold it, the planning's moment of the form.
        expect(MOMENTS, name).toContain(momentOf(view));
        expect(momentOf(view, held.filter((m) => m !== moment)), name).toBe(momentOf(view));
        // The binder leaves the file saying what it was composed to say.
        const out = shown(file, view);
        // (A CLAUSE TURNED, pr238, by the lead's ruling kp146, row O2143: the file as `forgeLaid` lays it; before: the file as it is.)
        expect(sayings(uncontrolled(out)), name).toEqual(sayings(uncontrolled(forgeLaid(file.elements))));
        const buy = find(out, (el) => el.role === 'primary'), refund = find(out, (el) => el.role === 'secondary')!;
        const none = spent(view) === [].length;
        expect(refund.state === undefined, name).toBe(!none);
        for (const el of each(out)) if (el.text_key === `${KEY}refund_none`) expect(el.hidden, name).not.toBe(true);
        if (moment === OWN.owned) {
          // Owned: no plate to buy on, the word Owned in its place.
          expect(priceOf(view, view.selected), name).toBeNull();
          expect(buy, name).toBeNull();
          expect([...each(out)].some((el) => el.text_key === `${KEY}owned` && !rowsOf(out).some((r) => [...each(kids(r.row))].includes(el))), name).toBe(true);
          expect(road.press(view, BUY), name).toBeNull();
        } else {
          expect(none, name).toBe(true);
          expect(buy!.state, name).toBeDefined();
          expect(formOf(view), name).toBe(moment === OWN.single ? 'single' : 'short');
        }
      }
    }
    // The reason of the dead REFUND stands in some window of each of the two moments of nothing bought.
    for (const moment of [OWN.single, OWN.short]) expect(laid(moment).some((f) => find(f.file.elements, (el) => el.text_key === `${KEY}refund_none`) !== null), moment).toBe(true);
    // No other state asks for one of them.
    for (const { name, file } of every()) { const view = viewOn(file.elements); if (ownOf(view) === null) expect(momentOf(view, held), name).toBe(momentOf(view)); }
  });

  it('the moment of each form of the detail card shows that form: a rank the wallet pays, one it cannot, a maxed kind, a single', () => {
    for (const form of Object.keys(MOMENT) as Form[]) {
      for (const { name, file } of filesOf(MOMENT[form])) {
        const view = viewOn(file.elements);
        expect(formOf(view), name).toBe(form);
        expect(momentOf(view)).toBe(MOMENT[form]);
        const buy = find(file.elements, (el) => el.role === 'primary')!;
        const price = priceOf(view, view.selected);
        expect(buy.state === undefined, name).toBe(form === 'buy');
        const why = named(file.elements, 'why BUY is dead');
        if (form === 'buy') expect(why).toBeNull();
        else if (form === 'maxed') expect(said(why)).toBe(words(`${KEY}maxed`));
        else expect(said(why)).toBe(words(`${KEY}short`, { amount: count(price! - view.gold!) }));
      }
    }
  });

  it('an account shown on another moment\'s file of its form says what that account\'s own moment says', () => {
    const pairs: [string, string][] = [];
    for (const a of MOMENTS) for (const b of MOMENTS) if (a !== b) pairs.push([a, b]);
    let held = 0;
    for (const [a, b] of pairs) {
      for (const from of filesOf(a)) {
        const toName = from.name.replace(a, b);
        if (!FILES.includes(toName)) continue;
        const to = layout(toName);
        const view = viewOn(to.elements);
        const names = (els: LayoutElement[]): string[] => [...each(els)].map((el) => el.name.replace(/ (price|count|state)$/, ''));
        // Only where the two files hold the same pieces: the binder says words, it adds no piece.
        if (JSON.stringify(names(from.file.elements)) !== JSON.stringify(names(to.elements))) continue;
        // (A CLAUSE TURNED, pr238, by the lead's ruling kp146, row O2143: the other file as `forgeLaid` lays it; before: as it is.)
        expect(sayings(uncontrolled(shown(from.file, view))), `${from.name} as ${toName}`).toEqual(sayings(forgeLaid(to.elements)));
        held++;
      }
    }
    expect(held).toBeGreaterThan(MOMENTS.length);
  }, g2Patience('accountOnAnotherFile'));

  it('any account on any file: the rows, the wallet and REFUND are the account\'s, whatever the file\'s form', () => {
    const cap = rankCap();
    const accounts: ForgeView[] = [
      newSaveView(),
      { gold: 0, ranks: {}, singles: [], selected: SINGLES[0]! },
      { gold: singlePrice(SINGLES[0]!), ranks: Object.fromEntries(KINDS.map((k, i) => [k.id, i % (cap + 1)])), singles: [SINGLES[SINGLES.length - 1]!], selected: SINGLES[0]! },
      { gold: rankPrice(KINDS[0]!.id, cap) - 1, ranks: Object.fromEntries(KINDS.map((k) => [k.id, cap - 1])), singles: [...SINGLES], selected: KINDS[0]!.id },
      { gold: 0, ranks: Object.fromEntries(KINDS.map((k) => [k.id, cap])), singles: [...SINGLES], selected: KINDS[KINDS.length - 1]!.id },
    ];
    for (const { name, file } of every()) {
      for (const view of accounts) {
        const elements = shown(file, view);
        expect(said(named(elements, 'wallet'))).toBe(view.gold === null ? NO_VALUE : count(view.gold));
        const rows = rowsOf(elements);
        for (const { row, id } of rows) {
          const price = priceOf(view, id);
          if (isKind(id)) expect(filled(row), `${name} ${id}`).toBe(view.ranks[id] ?? 0);
          expect(said(endCell(row))).toBe(price !== null ? count(price) : isKind(id) ? words(`${KEY}rank_count`, { rank: cap }) : words(`${KEY}owned`));
          expect(row.state === 'selected').toBe(id === view.selected);
        }
        expect(said(named(elements, 'detail name'))).toBe(words(`${KEY}${view.selected}`));
        const refund = find(elements, (el) => el.text_key === `${KEY}refund`)!;
        expect(refund.state === undefined).toBe(spent(view) > 0);
        const buy = find(elements, (el) => el.role === 'primary')!;
        const price = priceOf(view, view.selected);
        expect(buy.state === undefined, name).toBe(price !== null && view.gold !== null && view.gold >= price);
        // Shown twice, the same.
        const again = structuredClone(elements);
        show(again, view);
        expect(again).toEqual(elements);
      }
    }
  });

  it('the detail of a kind says its rank and what it gives now and next by the kind\'s own words', () => {
    for (const { name, file } of filesOf(MOMENT.buy)) {
      for (const kind of KINDS) {
        for (let rank = 0; rank < rankCap(); rank++) {
          const price = rankPrice(kind.id, rank + 1);
          const elements = shown(file, { gold: price, ranks: { [kind.id]: rank }, singles: [], selected: kind.id });
          const lines = [...each(elements)].map(said);
          expect(lines, name).toContain(words(`${KEY}rank`, { rank }));
          for (const r of [rank, rank + 1]) { const v = valueOf(kind.id, r); expect(lines).toContain(words(v.key, v.vars)); }
          expect(lines).toContain(words('menu.store.price', { price: count(price) }));
          expect(find(elements, (el) => el.role === 'primary')!.state).toBeUndefined();
        }
      }
    }
  });

  it('leaves the file untouched, and a screen opened from outside as its file stands', () => {
    const file = layout(FILES[0]!);
    const before = JSON.stringify(file);
    expect(bound('upgrades', file, null, freshRunUi(), true)).not.toBe(file);
    expect(JSON.stringify(file)).toBe(before);
    expect(bound('upgrades', file, null, freshRunUi(), false)).toBe(file);
  });
});

/** The controls a composed moment leaves live that the reducer does not take, each with its reason. */
const DEAD: Readonly<Record<string, string>> = {
  back: 'the Back arrow goes to the reducer first (src/ui/road.ts); nothing is open on this screen to close, so the reducer answers null and the road returns to the opener',
};

describe('the road of Upgrades', () => {
  const kind = KINDS[0]!.id, single = SINGLES[0]!;
  it('every control a composed moment leaves live is taken by press, or is named dead with its reason', () => {
    for (const { name, file } of every()) {
      const view = viewOn(file.elements);
      const controls = pressable(file, shown(file, view));
      expect(controls.length, name).toBeGreaterThan([].length);
      expect(unanswered(controls, (id) => road.press(view, id), DEAD), name).toEqual([]);
    }
  });
  it('a row picks its kind or its single purchase; a control of another screen is not taken', () => {
    const view = newSaveView();
    for (const id of [...KINDS.map((k) => k.id), ...SINGLES]) expect(road.press(view, rowControl(id))).toEqual({ kind: 'stay', view: { ...view, selected: id } });
    expect(road.press(view, 'menu.common.cancel')).toBeNull();
    expect(road.press(view, 'back')).toBeNull();
  });
  it('BUY opens the purchase prompt over the forge with the prompt\'s view; short of gold, maxed or owned it takes no press', () => {
    const price = priceOf(newSaveView(), kind)!;
    const rich: ForgeView = { ...newSaveView(), gold: price, selected: kind };
    expect(road.press(rich, BUY)).toEqual({ kind: 'open', view: rich, screen: OPENS.buy, with: { over: 'upgrades', forge: rich } });
    expect(road.press({ ...rich, gold: price - [kind].length }, BUY)).toBeNull();
    expect(road.press({ ...rich, gold: null }, BUY)).toBeNull();
    expect(road.press({ ...rich, ranks: { [kind]: rankCap() } }, BUY)).toBeNull();
    const one: ForgeView = { ...rich, gold: singlePrice(single), selected: single };
    expect(road.press(one, BUY)?.kind).toBe('open');
    expect(road.press({ ...one, singles: [single] }, BUY)).toBeNull();
  });
  it('REFUND opens the refund prompt with its view; with nothing bought it takes no press', () => {
    const view: ForgeView = { ...newSaveView(), gold: [].length, ranks: { [kind]: rankCap() } };
    expect(road.press(view, REFUND)).toEqual({ kind: 'open', view, screen: OPENS.refund, with: { forge: view, savedRun: false } });
    expect(road.press({ ...view, ranks: {}, singles: [single] }, REFUND)?.kind).toBe('open');
    expect(road.press(newSaveView(), REFUND)).toBeNull();
  });
  it('the view of an account: its wallet, its ranks and its single purchases; the row picked kept', () => {
    const empty = emptyKept();
    expect(road.viewOf(empty)).toEqual({ ...newSaveView(), gold: empty.gold });
    const account = { ...empty, gold: rankCap(), ranks: { [kind]: rankCap() }, purchases: [single] };
    expect(road.viewOf(account, { ...newSaveView(), selected: single })).toEqual({ gold: account.gold, ranks: account.ranks, singles: [single], selected: single });
    expect(spent(road.viewOf(account))).toBe(spent({ ...newSaveView(), ranks: account.ranks, singles: [single] }));
  });
});
