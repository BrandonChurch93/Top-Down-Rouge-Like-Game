// THE RECEIPT OF AN ABANDONED RIDE ON MAIN (G2, Dec 9, 2026; the lead's s2n: "the receipt line on Main: your
// picks, build them", and his sa20 (2) by G's mail of 2:55 PM MT: "no line where nothing was kept; at 0 gold
// Main shows no receipt").
//
// THE PLAN: game-plan/GAME-PLAN-text.md, the key `menu.abandon.receipt` ("Main menu after Confirm from Resume");
// game-plan/SCREENS-menus.md l.483 ("On Confirm, show [the line]. The wallet is [...], Resume disappears") and
// l.579 ("Confirm from Resume goes to Main with the receipt"); game-plan/LEAD-RULINGS.md LR385: the line "stands
// in the room the Resume card has just left, so nothing else moves, and stays until the player leaves Main. It
// is not a passing notice: it is the receipt of a thing the player just chose, and it covers nothing."
//
// THE FAULT: Main's view held no receipt and its binder laid none: after ABANDON a player came to a Main that
// said nothing of the gold kept.
//
// Every expectation is read from the carried files, the words' table and the fixture's saved ride: no word and
// no number of the game is typed here.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { count, each, named } from '../../../src/ui/bind';
import type { BindContext } from '../../../src/ui/bind';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { EARNED, LEVEL_SELECT, STORE, UPGRADES, WITH_RECORD, bind, doorKey, momentOf, press, screens, viewOf } from '../../../src/ui/binders/main_menu';
import type { MainView } from '../../../src/ui/binders/main_menu';
import { emptyKept, openLevel } from '../../../src/ui/binders/g2/account';
import { saveA } from '../../../src/ui/binders/fixtures/account';
import { BANNERS } from '../../../src/ui/binders/g2/trouble';
import type { Banner } from '../../../src/ui/binders/g2/trouble';
import { words } from '../../../src/ui/words';
import { carried, composedOf, contextOf, plain, said, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
/** The files that say the record of the open level are read apart, each with a view that holds one: tests/ui/binders/g2-main-longest.test.ts. */
const FILES = carried(SCREEN).filter((f) => !f.moment.endsWith(WITH_RECORD));
const NONE = [].length;
/**
 * The receipts' keys. The first: game-plan/GAME-PLAN-text.md, the table of the Abandon prompt. The second: the
 * line of a ride ended by End the run (exact rules l.113: "Main menu with terminal receipt"), a marked pick of
 * the words in src/data/text.json (the data builder's; the keeper's row O2351, Dec 11, 2026). Laying it on the
 * view is the app's (src/app/core.ts, the route `endRun`, not this builder's): what is held here is that Main's
 * binder shows a receipt of either key whole, in the same room, in every carried file.
 */
const KEYS = ['menu.abandon.receipt', 'menu.end_run.receipt'] as const;
/** The Resume card's name in every file that holds one (tests/ui/binders/main_menu.test.ts reads it so too). */
const CARD = 'Resume card';
/** The gold the fixture's saved ride keeps when it is abandoned (SCREENS-menus.md l.483, the Abandon proof). */
const KEPT = saveA().run!.kept;
const [X, Y, W, H] = [NONE, NONE + 1, NONE + 2, NONE + 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const HAIR = 1e-6;

type Receipted = MainView & { receipt?: { key: string; amount: number } };
const PLAIN: Receipted = { gold: NONE, open: openLevel(emptyKept()), run: false, doors: [], tip: null };

/** Another moment's file of the same family and Text size, as the page hands it to a binder. */
const siblingOf = (of: Carried) => (moment: string): LayoutFile | null => FILES.find((f) => f.moment === moment && f.family === of.family && f.size === of.size)?.file ?? null;
/** A carried file bound with a view, its siblings at hand. */
function boundWith(of: Carried, view: MainView): LayoutElement[] {
  const elements = structuredClone(of.file.elements);
  bind(elements, { ...contextOf(SCREEN, of, elements, view), sibling: siblingOf(of) } as BindContext);
  return elements;
}
/** The files that hold the Resume card, each with the trouble its banner tells (none where it holds no banner). */
const CARDS = FILES.filter((f) => named(f.file.elements, CARD) !== null);
const troubleOf = (of: Carried): Banner | undefined => BANNERS.find((b) => momentOf({ ...PLAIN, run: true, trouble: b }) === of.moment && momentOf({ ...PLAIN, run: true }) !== of.moment);
const keyed = (elements: LayoutElement[], key: string): LayoutElement[] => [...each(elements)].filter((el) => el.text_key === key);
/** The element of the first rank that holds an element. */
const holderOf = (elements: LayoutElement[], el: LayoutElement): LayoutElement | undefined => elements.find((top) => [...each([top])].includes(el));
const inside = (box: number[], room: number[]): boolean =>
  box[X]! >= room[X]! - HAIR && box[Y]! >= room[Y]! - HAIR && box[X]! + box[W]! <= room[X]! + room[W]! + HAIR && box[Y]! + box[H]! <= room[Y]! + room[H]! + HAIR;

/** What the composer says of a drawn word (src/ui/compose.ts `Item`, the kind `text`): its room, its size, the lines it is told, and the share of its size where it is drawn smaller. */
interface Drawn { rect: { height: number }; sizePx: number; lineHeight: number; told?: readonly string[] | null; fit?: number }

describe.each(KEYS)('the receipt of a ride left on Main, %s', (KEY) => {
  /** A Main with no ride kept, with the wallet a file shows (so the wallet's pill is the file's own). */
  const viewOn = (of: Carried, amount: number | null, trouble?: Banner): Receipted => ({
    gold: plain(named(of.file.elements, 'wallet')!.text!), open: openLevel(emptyKept()), run: false, doors: [], tip: null,
    ...(trouble === undefined ? {} : { trouble }), ...(amount === null ? {} : { receipt: { key: KEY, amount } }),
  });
  const WITH: Receipted = { ...PLAIN, receipt: { key: KEY, amount: KEPT } };
  /** A receipt of nothing kept: none is shown (the lead's sa20 (2)). */
  const EMPTY: Receipted = { ...PLAIN, receipt: { key: KEY, amount: NONE } };

  beforeAll(async () => { await widths(); });

  it('stands on the file that holds the Resume card, under every banner and under none', () => {
    expect(CARDS.length).toBeGreaterThan(NONE);
    for (const trouble of [undefined, ...BANNERS]) {
      const more = trouble === undefined ? {} : { trouble };
      expect(momentOf({ ...WITH, ...more }), String(trouble)).toBe(momentOf({ ...PLAIN, ...more, run: true }));
      // Nothing kept: no receipt, and the Main of no ride.
      expect(momentOf({ ...EMPTY, ...more }), String(trouble)).toBe(momentOf({ ...PLAIN, ...more }));
    }
  });

  it('stands in the room the Resume card left, and nothing else moves', () => {
    const wrong: string[] = [];
    for (const of of CARDS) {
      // The card, or what holds it and its lines where it is dead (the read-only Main's file).
      const card = holderOf(of.file.elements, named(of.file.elements, CARD)!)!;
      const bound = boundWith(of, viewOn(of, KEPT, troubleOf(of)));
      const lines = keyed(bound, KEY);
      if (named(bound, CARD) !== null) wrong.push(`${of.name}: the Resume card still stands`);
      if (lines.length !== NONE + 1) { wrong.push(`${of.name}: ${lines.length} lines of the receipt`); continue; }
      if (said(lines[NONE]!) !== words(KEY, { amount: count(KEPT) })) wrong.push(`${of.name}: says ${said(lines[NONE]!)}`);
      const plate = holderOf(bound, lines[NONE]!)!;
      if (plate.box === undefined || !inside(plate.box, card.box!)) wrong.push(`${of.name}: the line's plate ${String(plate.box)} is not in the card's room ${String(card.box)}`);
      // Nothing else moves: every other element of the first rank keeps its name and its box, in its order.
      const rest = (elements: LayoutElement[], but: LayoutElement): string[] => elements.filter((el) => el !== but).map((el) => `${el.name} ${String(el.box)}`);
      const [was, now] = [rest(of.file.elements, card), rest(bound, plate)];
      if (JSON.stringify(was) !== JSON.stringify(now)) wrong.push(`${of.name}: another element moved`);
    }
    expect(wrong).toEqual([]);
  });

  it('is drawn whole at its size in every window and at every Text size: no smaller letter, no line out of its plate', () => {
    const wrong: string[] = [];
    for (const of of CARDS) {
      const bound = boundWith(of, viewOn(of, KEPT, troubleOf(of)));
      const line = keyed(bound, KEY)[NONE];
      if (line === undefined) { wrong.push(`${of.name}: no line`); continue; }
      const text = words(KEY, { amount: count(KEPT) });
      const items = composedOf(of.file, bound).items.filter((item) => item.kind === 'text' && item.text === text);
      if (items.length !== NONE + 1) { wrong.push(`${of.name}: drawn ${items.length} times`); continue; }
      const item = items[NONE]! as unknown as Drawn;
      const lines = item.told === undefined || item.told === null ? NONE + 1 : item.told.length;
      if (item.fit !== undefined) wrong.push(`${of.name}: drawn smaller, ${String(item.fit)} of its size`);
      if (lines > (line.lines ?? NONE + 1)) wrong.push(`${of.name}: ${lines} lines where its box holds ${String(line.lines)}`);
      if (lines * item.sizePx * item.lineHeight > item.rect.height + HAIR) wrong.push(`${of.name}: ${lines} lines of ${item.sizePx * item.lineHeight} px in ${item.rect.height} px`);
    }
    expect(wrong).toEqual([]);
  });

  it('is not laid where nothing was kept, and not beside a ride kept', () => {
    for (const of of CARDS) {
      // A ride kept: the card stands as composed and no receipt beside it.
      const kept = boundWith(of, { ...viewOn(of, KEPT, troubleOf(of)), run: true });
      expect(named(kept, CARD), of.name).not.toBeNull();
      expect(keyed(kept, KEY), of.name).toEqual([]);
    }
    for (const of of FILES) expect(keyed(boundWith(of, viewOn(of, NONE)), KEY), of.name).toEqual([]);
  });

  it('LEVEL SELECT wears beside the receipt what it wears on a Main with no ride, in its place', () => {
    const wrong: string[] = [];
    const select = (elements: LayoutElement[]): LayoutElement | undefined => elements.find((el) => keyed([el], `menu.main.${LEVEL_SELECT}`).length > NONE);
    for (const of of CARDS) {
      const trouble = troubleOf(of);
      const bare = siblingOf(of)(momentOf({ ...PLAIN, ...(trouble === undefined ? {} : { trouble }) }));
      const [mine, model, was] = [select(boundWith(of, viewOn(of, KEPT, trouble))), bare === null ? undefined : select(bare.elements), select(of.file.elements)];
      if (mine === undefined || model === undefined || was === undefined) { wrong.push(`${of.name}: no LEVEL SELECT`); continue; }
      if (mine.part !== model.part || mine.role !== model.role || mine.state !== model.state) wrong.push(`${of.name}: ${String(mine.part)}, not ${String(model.part)}`);
      if (String(mine.box) !== String(was.box)) wrong.push(`${of.name}: LEVEL SELECT moved`);
    }
    expect(wrong).toEqual([]);
  });

  it('stays until the player leaves Main: a step that opens another screen drops it, a step that stays keeps it', () => {
    const view: MainView = { ...WITH, doors: [EARNED[NONE]!] };
    const held = (v: MainView): unknown => (v as Receipted).receipt;
    for (const control of [LEVEL_SELECT, UPGRADES, STORE, doorKey(EARNED[NONE]!)]) {
      const step = press(view, control);
      expect(step?.kind, control).toBe('open');
      expect(held(step!.view), control).toBeUndefined();
    }
    // A locked door opens its lock tip and stays; Back closes the tip and stays: the receipt stands through both.
    const locked = doorKey(EARNED.find((d) => !view.doors.includes(d))!);
    const tipped = press(view, locked);
    expect(tipped?.kind).toBe('stay');
    expect(held(tipped!.view)).toEqual(WITH.receipt);
    const back = press(tipped!.view, 'back');
    expect(back?.kind).toBe('stay');
    expect(held(back!.view)).toEqual(WITH.receipt);
  });

  it('is carried by the view of the account while Main stands, and never where nothing was kept', () => {
    const account = { ...emptyKept(), gold: KEPT };
    expect((viewOf(account, WITH) as Receipted).receipt).toEqual(WITH.receipt);
    expect((viewOf(account) as Receipted).receipt).toBeUndefined();
    expect((viewOf(account, EMPTY) as Receipted).receipt).toBeUndefined();
  });
});
