// The wallet's gold never shrinks (the lead's ruling of Dec 5, 2026, 3:38 PM MT; LEAD-RULINGS.md LR363: rows and
// text never shrink; game-plan/GAME-PLAN-text.md l.34: "never smaller type").
// THE FAULT: every carried file gives the wallet a pill as wide as its sample's gold (the pill of the sample 0,
// Main's with no ride saved among them, holds one digit), the binders laid the account's gold in it and moved
// no box, and the painter draws words wider than their room smaller (src/ui/paint.ts, `fit`): a wallet of more
// digits than its file's sample stood smaller than its coin.
// Held here, on each binder as the page calls it, in every carried file of Main, of the Store and of Upgrades
// (each moment, the four families, the three Text sizes), with a wallet of one digit up to the digits of the
// most a wallet keeps (the data's `wallet_gold_max`), as composed in the family's own window:
//   the words at the item's own size are not wider than the room the painter fits them in (the pill less its
//   padding, its coin and the gap: src/ui/beside.ts `wordsRoom`), so the painter's scale is 1;
//   the pill's right edge stands where the file has it;
//   the pill meets no word and no control it did not meet as composed, but for the two places named below.
// The file's own sample is held by the same sum first, so the sum is the page's. No number of the game is
// typed: the amounts are the test's own digits, the widest of the face, and the wallet's most is read by name.
// The same of the size and the edge is held on every binder of the second helper's that lays a wallet, with
// the view its road makes of an account that keeps the most a wallet keeps.
// THE UPRIGHT PHONE (the keeper's row O3360, the lead's kp90 of Dec 12, 2026: "RULING 62 IS DRAWN for the
// upright phone alone ...: where the title and the wallets pill do not hold one line, the pill takes a line of
// its own under the header"; research/round7/compose/look/upgrades/RULES.md l.103, ruling 62): a pill grown to
// the left met the header's title there, where the title is wider than what is left between Back and the pill
// (Upgrades from four digits of gold: the Store's and the Stable's titles are shorter). It is held with the
// rest now: on the upright phone the grown pill meets nothing it did not meet as composed.
// OWED, and held as an expected fail so the day it is cured is seen: a pill grown to the left meets
//   Main's lettering on the sideways phone, in the moments where a banner stands over a ride saved (the
//   lettering is the stand-in of a painting owed; the row waits on Main's painting with the look sample).
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { iconWidth, wordsRoom } from '../../../src/ui/beside';
import { count, each, named, setText } from '../../../src/ui/bind';
import type { Binder } from '../../../src/ui/bind';
import * as buy from '../../../src/ui/binders/buy_confirm';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { isWallet, walletRoom } from '../../../src/ui/binders/g2/wallet';
import * as land from '../../../src/ui/binders/land_view';
import * as loadout from '../../../src/ui/binders/loadout';
import * as main from '../../../src/ui/binders/main_menu';
import type { MainView } from '../../../src/ui/binders/main_menu';
import * as outfitter from '../../../src/ui/binders/outfitter';
import * as refund from '../../../src/ui/binders/refund_confirm';
import * as stable from '../../../src/ui/binders/stable';
import * as store from '../../../src/ui/binders/store';
import * as upgrades from '../../../src/ui/binders/upgrades';
import * as map from '../../../src/ui/binders/world_map';
import type { Item } from '../../../src/ui/compose';
import { COMMITTED } from '../../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { lineMeasure, over, widths, wordWidth } from '../../../src/ui/own-words';
import { screenFolders } from '../fit/walk';
import { FAMILIES, carried, composedOf, contextOf, forgeOn, storeOn } from './g2-kit';

type Word = Extract<Item, { kind: 'text' }>;
const DIGITS = '0123456789';
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const NEAR = 1e-6;
/**
 * One unit of the layout: the composing laid each pill by its own measure of the words, the page's tool lays it by
 * the table's and up to the next half (src/ui/own-words.ts, `fitPills`); the two differ by no more than this.
 */
const UNIT = 1;
/** The header's things by their names in the carried files: the pill, the title, the rule under it, and the plate that holds them. */
const [PILL, TITLE, RULE, PLATE] = ['wallet', 'screen title', 'header rule', 'header plate'] as const;
const HEADER = [PILL, TITLE, RULE] as const;
/** The most a wallet keeps (src/app/save/numbers.ts reads it by this name). */
const MOST = settingNumber('wallet_gold_max');

/** The view a composed Main shows of what its binder lays, read off the file. */
function mainOn(elements: LayoutElement[]): MainView {
  const line = [...each(elements)].find((el) => el.text_key === 'menu.main.land_line')!.vars!;
  return {
    gold: MOST,
    open: { land: levels.find((l) => l.name === line['land'])!.code!, level: Number(line['level']) },
    run: false,
    doors: main.EARNED.filter((d) => [...each(elements)].find((el) => el.text_key === main.doorKey(d))?.state === undefined),
    tip: null,
  };
}
/** Each screen held: its binder, and the view its file shows with the wallet the test gives. */
const HELD: { screen: string; bind: Binder; view: (elements: LayoutElement[], gold: number) => unknown }[] = [
  { screen: main.screens[0]!, bind: main.bind, view: (elements, gold) => ({ ...mainOn(elements), gold }) },
  { screen: store.screens[0]!, bind: store.bind, view: (elements, gold) => ({ ...storeOn(elements), gold }) },
  { screen: upgrades.screens[0]!, bind: upgrades.bind, view: (elements, gold) => ({ ...forgeOn(elements), gold }) },
];

interface Placed { el: LayoutElement; box: [number, number, number, number]; ground: boolean }
/** Every element in sight with its box on the screen; `ground`: it stands on the screen's ground (a bleed), the stand-in of a painting owed. */
function placed(elements: LayoutElement[], left = 0, top = 0, ground = false, out: Placed[] = []): Placed[] {
  for (const el of elements) {
    if (el.hidden === true || el.box === undefined) continue;
    const box: Placed['box'] = [left + el.box[X]!, top + el.box[Y]!, el.box[W]!, el.box[H]!];
    out.push({ el, box, ground });
    placed(el.children ?? [], box[X], box[Y], ground || (el as { bleed?: boolean }).bleed === true, out);
  }
  return out;
}
const lapping = (a: Placed['box'], b: Placed['box']): boolean => a[X] < b[X] + b[W] - NEAR && b[X] < a[X] + a[W] - NEAR && a[Y] < b[Y] + b[H] - NEAR && b[Y] < a[Y] + a[H] - NEAR;
/** A word of the screen or a thing pressed: what a pill must not stand on. */
const told = (el: LayoutElement): boolean => el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined || el.role !== undefined;
/** The words and controls a wallet's pill meets, by their names. */
function met(elements: LayoutElement[]): { pill: string; on: string }[] {
  const all = placed(elements);
  const out: { pill: string; on: string }[] = [];
  for (const pill of all.filter((p) => isWallet(p.el))) for (const other of all) {
    if (other.ground || isWallet(other.el) || !told(other.el) || !lapping(pill.box, other.box)) continue;
    // What holds the pill is no neighbour of it.
    if (other.box[X] <= pill.box[X] + NEAR && other.box[X] + other.box[W] >= pill.box[X] + pill.box[W] - NEAR && other.box[Y] <= pill.box[Y] + NEAR && other.box[Y] + other.box[H] >= pill.box[Y] + pill.box[H] - NEAR) continue;
    out.push({ pill: pill.el.name, on: other.el.name });
  }
  return out;
}
/** The room the painter fits a composed word in, and the word's width at its own size. */
function fitOf(item: Word, style: string | undefined): { room: number; need: number } {
  const room = item.icon === undefined ? item.rect : wordsRoom(item.rect, { width: iconWidth(COMMITTED, item.icon.piece, item.icon.h), height: item.icon.h, gap: item.icon.gap, side: item.icon.side });
  return { room: room.width, need: lineMeasure(style)!(item.text, item.sizePx) };
}
const hook = { iconWidth: (piece: Parameters<typeof iconWidth>[1], h: number): number => iconWidth(COMMITTED, piece, h) };
const walletsOf = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => isWallet(el) && el.size !== undefined && el.hidden !== true);
/** The composed words of the wallets: the gold `said` beside its coin. */
const wordsOf = (file: LayoutFile, elements: LayoutElement[], said: string): Word[] =>
  composedOf(file, elements, hook).items.filter((item): item is Word => item.kind === 'text' && item.text === said && item.icon !== undefined);

/** The one place where a grown pill meets what stands beside it (OWED: the head of this file): Main's lettering on the sideways phone. */
const OWED: readonly { family: (typeof FAMILIES)[number]; on: string }[] = [
  { family: FAMILIES.find((family) => family.startsWith('sideways'))!, on: 'lettering word' },
];
interface Walk { files: number; held: number; narrow: string[]; tally: Record<string, number>; moved: string[]; meets: { at: string; family: string; on: string; digits: number }[] }
let walked: Walk | null = null;
/** Every carried file of the three screens, bound with a wallet of each count of digits: read once, held by the three tests below. */
function walk(): Walk {
  if (walked !== null) return walked;
  const digitsMost = String(MOST).length;
  const out: Walk = { files: 0, held: 0, narrow: [], tally: {}, moved: [], meets: [] };
  for (const { screen, bind, view } of HELD) for (const of of carried(screen)) {
    const file = of.file;
    const sample = walletsOf(file.elements);
    if (sample.length === 0) continue;
    out.files += 1;
    // The file's own sample, by the same sum: the page draws it whole.
    const own = wordsOf(file, file.elements, sample[0]!.text!);
    expect(own.length, of.name).toBeGreaterThanOrEqual(sample.length);
    for (const item of own) { const { room, need } = fitOf(item, sample[0]!.style); expect(over(need, room), `${of.name}: the sample ${item.text}`).toBe(false); }
    const before = met(file.elements);
    // The widest digit of the wallet's face at this file's size: the wallet of each count of digits is made of it.
    const wide = [...DIGITS].sort((a, b) => wordWidth(sample[0]!, file, b)! - wordWidth(sample[0]!, file, a)!)[0]!;
    for (let digits = 1; digits <= digitsMost; digits++) {
      const gold = Math.min(MOST, Number(wide === DIGITS[0] ? DIGITS[1] + wide.repeat(digits - 1) : wide.repeat(digits)));
      const elements = structuredClone(file.elements);
      bind(elements, contextOf(screen, of, elements, view(file.elements, gold)));
      const laid = walletsOf(elements);
      expect(laid.length, of.name).toBe(sample.length);
      const at = `${screen}/${of.name}: ${count(gold)}`;
      laid.forEach((pill, i) => {
        expect(pill.text, at).toBe(count(gold));
        const was = sample[i]!.box!;
        if (Math.abs(pill.box![X]! + pill.box![W]! - was[X]! - was[W]!) > NEAR) out.moved.push(`${at}: the right edge at ${pill.box![X]! + pill.box![W]!}, composed at ${was[X]! + was[W]!}`);
      });
      const drawn = wordsOf(file, elements, count(gold));
      expect(drawn.length, at).toBeGreaterThanOrEqual(laid.length);
      for (const item of drawn) {
        out.held += 1;
        const { room, need } = fitOf(item, sample[0]!.style);
        if (over(need, room)) { out.narrow.push(`${at}: ${need.toFixed(1)} px of words in ${room.toFixed(1)} px (${(room / need).toFixed(2)} of its size)`); out.tally[`${screen} ${digits}`] = (out.tally[`${screen} ${digits}`] ?? 0) + 1; }
      }
      for (const pair of met(elements)) if (!before.some((b) => b.pill === pair.pill && b.on === pair.on)) out.meets.push({ at: `${at}: ${pair.pill} on ${pair.on}`, family: of.family, on: pair.on, digits });
    }
  }
  walked = out;
  return out;
}
const owed = (meet: Walk['meets'][number]): boolean => OWED.some((o) => o.family === meet.family && o.on === meet.on);

/** Each binder of the second helper's that lays a wallet, and the view its road makes of an account for a file. */
const account = { ...emptyKept(), gold: MOST };
const LAY: { screen: string; bind: Binder; view: (elements: LayoutElement[]) => unknown }[] = [
  { screen: main.screens[0]!, bind: main.bind, view: () => main.viewOf(account) },
  { screen: store.screens[0]!, bind: store.bind, view: () => store.viewOf(account) },
  { screen: upgrades.screens[0]!, bind: upgrades.bind, view: () => upgrades.viewOf(account) },
  { screen: buy.screens[0]!, bind: buy.bind, view: (elements) => buy.viewOf(account, buy.newSaveView(buy.overOn(elements))) },
  { screen: refund.screens[0]!, bind: refund.bind, view: () => refund.viewOf(account) },
  { screen: map.screens[0]!, bind: map.bind, view: () => map.viewOf(account) },
  { screen: land.screens[0]!, bind: land.bind, view: () => land.viewOf(account) },
  { screen: loadout.screens[0]!, bind: loadout.bind, view: () => loadout.viewOf(account) },
  { screen: stable.screens[0]!, bind: stable.bind, view: () => stable.viewOf(account) },
  { screen: outfitter.screens[0]!, bind: outfitter.bind, view: () => outfitter.viewOf(account) },
];

describe('the wallet: the gold in its pill', () => {
  beforeAll(async () => { await widths(); });

  it('a wallet of one digit up to the digits of the most a wallet keeps is drawn at the size of its row, in every carried file of Main, of the Store and of Upgrades, and the pill\'s right edge stands', () => {
    const { files, held, narrow, tally, moved } = walk();
    console.log(`wallets: ${files} files, ${held} wallets composed, ${narrow.length} narrower than their words${narrow.length > 0 ? ` (by screen and digits: ${Object.entries(tally).map(([k, n]) => `${k}: ${n}`).join(', ')}); the first: ${narrow.slice(0, 3).join(' | ')}` : ''}; ${moved.length} with the right edge moved`);
    expect(files).toBeGreaterThan(0);
    expect(held).toBeGreaterThan(files);
    expect(moved).toEqual([]);
    expect(narrow).toEqual([]);
  });
  it('the grown pill meets no word and no control it did not meet as composed, but for Main\'s lettering on the sideways phone', () => {
    const { meets } = walk();
    const [known, other] = [meets.filter(owed), meets.filter((meet) => !owed(meet))];
    const least: Record<string, number> = {};
    for (const meet of known) { const k = `${meet.at.split('/')[0]} ${meet.family} ${meet.on}`; least[k] = Math.min(least[k] ?? meet.digits, meet.digits); }
    console.log(`wallets: ${meets.length} meet a word or a control: ${known.length} in the one place owed (the fewest digits: ${Object.entries(least).map(([k, n]) => `${k}: ${n}`).join(', ')}), ${other.length} elsewhere${other.length > 0 ? `; the first: ${other.slice(0, 4).map((meet) => meet.at).join(' | ')}` : ''}`);
    if (other.length > 0) { const first: Record<string, number> = {}; for (const meet of other) { const k = `${meet.at.split('/')[0]} ${meet.family} ${meet.on}`; first[k] = Math.min(first[k] ?? meet.digits, meet.digits); } console.log(`wallets: met elsewhere from the fewest digits: ${Object.entries(first).map(([k, n]) => `${k}: ${n}`).join(', ')}`); }
    expect(other.map((meet) => meet.at)).toEqual([]);
  });
  // OWED (the head of this file): the day the place is cured this turns, and the test above takes its place.
  it.fails('OWED: the grown pill meets no word and no control at all', () => {
    expect(walk().meets.map((meet) => meet.at)).toEqual([]);
  });
  it('each binder of the second helper\'s that lays a wallet draws the most a wallet keeps at the size of its row, the right edge where the file has it, in every carried file of its screen', () => {
    const tally: Record<string, number> = {};
    const narrow: string[] = [], moved: string[] = [];
    for (const { screen, bind, view } of LAY) {
      const families = new Set<string>();
      for (const of of carried(screen)) {
        const file = of.file;
        const sample = walletsOf(file.elements);
        if (sample.length === 0) continue;
        const elements = structuredClone(file.elements);
        bind(elements, contextOf(screen, of, elements, view(file.elements)));
        const laid = walletsOf(elements);
        expect(laid.length, `${screen}/${of.name}`).toBe(sample.length);
        laid.forEach((pill, i) => {
          expect(pill.text, `${screen}/${of.name}`).toBe(count(MOST));
          const was = sample[i]!.box!;
          if (Math.abs(pill.box![X]! + pill.box![W]! - was[X]! - was[W]!) > NEAR) moved.push(`${screen}/${of.name}`);
        });
        const drawn = wordsOf(file, elements, count(MOST));
        expect(drawn.length, `${screen}/${of.name}`).toBeGreaterThanOrEqual(laid.length);
        for (const item of drawn) {
          const { room, need } = fitOf(item, sample[0]!.style);
          if (over(need, room)) narrow.push(`${screen}/${of.name}: ${need.toFixed(1)} px of words in ${room.toFixed(1)} px`);
          tally[screen] = (tally[screen] ?? 0) + 1;
          families.add(of.family);
        }
      }
      expect([...families].sort(), screen).toEqual([...FAMILIES].sort());
    }
    console.log(`wallets of the most a wallet keeps, by screen: ${Object.entries(tally).map(([k, n]) => `${k}: ${n}`).join(', ')}; ${narrow.length} narrower than their words; ${moved.length} with the right edge moved`);
    expect(moved).toEqual([]);
    expect(narrow).toEqual([]);
  });
  it('on the upright phone the header laid for another moment\'s gold is that moment\'s header as composed, to the unit by which the composing\'s measure of the words and the page\'s differ: the pill, the title and the rule under it, in every screen whose header holds the three on one line', () => {
    const UPRIGHT = FAMILIES.find((family) => family.startsWith('upright'))!;
    const boxes = (elements: LayoutElement[]): number[] => HEADER.flatMap((name) => { const el = named(elements, name)!; return [...el.box!, ...(el.children ?? []).flatMap((part) => part.box ?? [])]; });
    let pairs = 0, same = 0, most = 0;
    const screens = new Set<string>(), differ: string[] = [];
    for (const screen of screenFolders()) {
      const files = carried(screen).filter((f) => f.family === UPRIGHT && HEADER.every((name) => named(f.file.elements, name) !== null) && named(f.file.elements, PLATE) !== null);
      for (const a of files) for (const b of files) {
        const [mine, theirs] = [named(a.file.elements, TITLE)!, named(b.file.elements, TITLE)!];
        const [gold, other] = [named(a.file.elements, PILL)!.text!, named(b.file.elements, PILL)!.text!];
        // Another moment at the same Text size, with another gold and the same title at the same size: the header alone differs.
        if (a === b || a.size !== b.size || gold === other || mine.size !== theirs.size || mine.box![W] !== theirs.box![W] || mine.text_key !== theirs.text_key) continue;
        if (JSON.stringify(named(a.file.elements, PLATE)!.box) !== JSON.stringify(named(b.file.elements, PLATE)!.box)) continue;
        const elements = structuredClone(a.file.elements);
        const fit = walletRoom(elements, a.file);
        for (const pill of walletsOf(elements)) setText(pill, other);
        fit();
        pairs += 1;
        screens.add(screen);
        const [got, want] = [boxes(elements), boxes(b.file.elements)];
        expect(got.length, `${screen}/${a.name}`).toBe(want.length);
        const far = Math.max(...got.map((n, i) => Math.abs(n - want[i]!)));
        most = Math.max(most, far);
        if (far < NEAR) same += 1;
        if (far > UNIT + NEAR) differ.push(`${screen}/${a.name} with ${other} of ${b.name}: ${JSON.stringify(got)} for ${JSON.stringify(want)}`);
      }
    }
    console.log(`headers of the upright phone: ${pairs} pairs of moments in ${screens.size} screens (${[...screens].join(', ')}): ${same} box for box, the farthest ${most} of a unit off, ${differ.length} farther than a unit${differ.length > 0 ? `; the first: ${differ.slice(0, 3).join(' | ')}` : ''}`);
    expect(pairs).toBeGreaterThan(0);
    expect(same).toBeGreaterThan(0);
    expect(differ).toEqual([]);
  });
});
