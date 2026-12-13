// MAIN SAYS THE RECORD OF THE OPEN LEVEL UNDER LEVEL SELECT (G2, Dec 11, 2026; the keeper's row O3220, marked for
// the first ten minutes; floor reader 3's failing test tests/app/main-longest-line.test.ts, 54b24adb, holds that
// the app draws it after a ride lost and after a ride ended, and none after a Clear).
//
// THE PLAN: game-plan/GAME-PLAN-text.md l.346, `menu.main.longest`, "Longest survived {clock}", "Best time on an
// uncleared level; left off until a run on that level has ended"; game-plan/SCREENS-menus.md l.497: "On the
// first-attempt Resume proof, the Level Select line keeps the land and level with no prior record. In the
// post-Abandon proof it repeats `Longest survived 04:30`"; l.191: "do not show a best time (LR14). Use the same
// words wherever the menu repeats a stage record".
//
// THE FAULT: no file the game carried of Main held the line and no binder named its key: a player who lost his
// first ride came back to a Main that said nothing of it.
//
// WHAT IS HELD HERE (the app's road is held by the floor reader's file): every moment of Main the game carries
// is carried once more with the line, in every window and at every Text size, and differs from it by that line
// alone; the line stands in LEVEL SELECT under the land's line; the binder takes the file with the line for a
// view that holds a record and the other for one that holds none; it writes the view's clock; and the view of an
// account holds the record of the level to win next, in the clock's ticks, and none of a level won or of another.
// Every expectation is read from the carried files, the words' table and the data: no word and no number of the
// game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { NOTICE_REMOVED } from '../../../src/packs/owned';
import { stepHz } from '../../../src/sim/contract/ticks';
import { clockText, each, kids } from '../../../src/ui/bind';
import type { BindContext } from '../../../src/ui/bind';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { EARNED, LEVEL_SELECT, RECORD, WITH_RECORD, bind, momentOf, show, viewOf, withRecord } from '../../../src/ui/binders/main_menu';
import type { MainView } from '../../../src/ui/binders/main_menu';
import { screens } from '../../../src/ui/binders/main_menu';
import { LANDS_KEPT, emptyKept, levelName, openLevel } from '../../../src/ui/binders/g2/account';
import type { Kept } from '../../../src/ui/binders/g2/account';
import { BANNERS } from '../../../src/ui/binders/g2/trouble';
import { controlId } from '../../../src/ui/compose';
import { words } from '../../../src/ui/words';
import { FAMILIES, TEXT_SIZES, carried, composedOf, contextOf, said, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const ALL = carried(SCREEN);
const TOLD = ALL.filter((f) => f.moment.endsWith(WITH_RECORD));
const CALM = ALL.filter((f) => !f.moment.endsWith(WITH_RECORD));
const NONE = [].length;
const ONE = [NONE].length;
/** The land's line of LEVEL SELECT, by its key in the data's text. */
const LAND_LINE = 'menu.main.land_line';
/** The receipt's key (tests/ui/binders/main-receipt.test.ts holds the receipt itself). */
const RECEIPT = 'menu.abandon.receipt';
/** A notice of the packs, by its key (tests/ui/binders/main-pack-notice.test.ts holds the notice itself). */
const NOTICE = NOTICE_REMOVED;
const [Y, H] = [NONE + 1, NONE + 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const HAIR = 1e-6;
const linesOf = (elements: LayoutElement[], key: string): LayoutElement[] => [...each(elements)].filter((el) => el.text_key === key);
const twinOf = (of: Carried): Carried | undefined => TOLD.find((f) => f.moment === withRecord(of.moment) && f.family === of.family && f.size === of.size);
/** A view of an account that holds nothing, and a record of a whole second more than none: a clock that reads other than the composer's own. */
const BARE: MainView = { gold: NONE, open: openLevel(emptyKept()), run: false, doors: [], tip: null, fresh: false };
const TICKS = stepHz() * EARNED.length;
/** Every view the road can hold of what a file is chosen by: a ride kept or none, read or not, each lock tip, a presentation owed, a new thing in the Store, each banner. */
const VIEWS: MainView[] = [undefined, ...BANNERS].flatMap((trouble) => [false, true].flatMap((run) => [false, true].flatMap((unread) => [null, ...EARNED].flatMap((tip) =>
  [false, true].flatMap((owed) => [false, true].map((fresh): MainView => ({
    ...BARE, run, tip, fresh, ...(trouble === undefined ? {} : { trouble }), ...(run && unread ? { unread: true as const } : {}),
    ...(owed ? { victory: { run_id: '', mount: '', land: '', ending: false } } : {}),
  })))))));
const siblingOf = (of: Carried) => (moment: string): LayoutFile | null => ALL.find((f) => f.moment === moment && f.family === of.family && f.size === of.size)?.file ?? null;
function boundWith(of: Carried, view: MainView): LayoutElement[] {
  const elements = structuredClone(of.file.elements);
  bind(elements, { ...contextOf(SCREEN, of, elements, view), sibling: siblingOf(of) } as BindContext);
  return elements;
}

describe('the record of the open level on Main (row O3220)', () => {
  it('every moment the game carries of Main is carried once more with the line, in every family and at every Text size, and no other file holds it', () => {
    expect(CALM.length).toBeGreaterThan(NONE);
    for (const of of CALM) {
      expect(linesOf(of.file.elements, RECORD), of.name).toHaveLength(NONE);
      expect(twinOf(of), of.name).toBeDefined();
    }
    for (const of of TOLD) {
      expect(linesOf(of.file.elements, RECORD), of.name).toHaveLength(ONE);
      expect(CALM.some((f) => withRecord(f.moment) === of.moment && f.family === of.family && f.size === of.size), of.name).toBe(true);
    }
    const moments = new Set(TOLD.map((f) => f.moment));
    expect(TOLD).toHaveLength(moments.size * FAMILIES.length * TEXT_SIZES.length);
  });

  it('the file with the line says every word of its moment and takes every press of it: the line is the one thing more', () => {
    // What a file tells a player (each word with its state) and what it takes from him (each control, live or
    // not). How the module lays the rest by the room a higher column leaves is its own (research/round7/compose/
    // screens/main_menu.py and pipeline/compose/moments/main_menu.py: the title's lettering in its lower form,
    // the column in a list that scrolls, the lock tip as the notice, and the Resume card without its row of
    // the build, which says no word: MEASURED Dec 11, 2026, in 7 files of the 504).
    const telling = (elements: LayoutElement[]): string[] => [...each(elements)].filter((el) => said(el) !== '').map((el) => JSON.stringify([said(el), el.state ?? null])).sort();
    const taking = (of: Carried): string[] => composedOf(of.file, of.file.elements).controls.map((control) => JSON.stringify([control.id, control.enabled])).sort();
    for (const of of CALM) {
      const told = twinOf(of)!;
      const line = linesOf(told.file.elements, RECORD)[NONE]!;
      const rest = structuredClone(told.file.elements);
      for (const el of each(rest)) if (el.children !== undefined) el.children = el.children.filter((kid) => kid.text_key !== RECORD);
      expect(telling(rest), told.name).toEqual(telling(of.file.elements));
      expect(telling(told.file.elements).length, told.name).toBe(telling(of.file.elements).length + ONE);
      expect(taking(told), told.name).toEqual(taking(of));
      // The line is LEVEL SELECT's own, under the land's line and inside the plate.
      const plate = [...each(told.file.elements)].find((el) => kids(el).includes(line))!;
      expect(plate, told.name).toBeDefined();
      const land = kids(plate).find((kid) => kid.text_key === LAND_LINE)!;
      expect(land, told.name).toBeDefined();
      expect(line.box![Y]!, told.name).toBeGreaterThanOrEqual(land.box![Y]! + land.box![H]! - HAIR);
      expect(line.box![Y]! + line.box![H]!, told.name).toBeLessThanOrEqual(plate.box![H]! + HAIR);
      expect([line.style, line.size, line.scales], told.name).toEqual([land.style, land.size, land.scales]);
      // The plate is higher by what the line needs, and never lower than its moment's.
      const calm = [...each(of.file.elements)].find((el) => kids(el).some((kid) => kid.text_key === LAND_LINE))!;
      expect(plate.box![H]!, told.name).toBeGreaterThan(calm.box![H]!);
    }
  });

  it('a view that holds a record is shown on the file with the line, whatever else it holds; one that holds none, or a window told to hold no such file, on the other', () => {
    const carriedMoments = new Set(ALL.map((f) => f.moment));
    let met = NONE;
    for (const view of VIEWS) {
      const calm = momentOf(view);
      if (!carriedMoments.has(calm)) continue;
      met += ONE;
      const told = momentOf({ ...view, longest: TICKS });
      expect(told, calm).not.toBe(calm);
      expect(told.endsWith(WITH_RECORD), calm).toBe(true);
      expect(carriedMoments.has(told), `${calm} ${told}`).toBe(true);
      expect(momentOf({ ...view, longest: TICKS }, [...carriedMoments]), calm).toBe(told);
      expect(momentOf({ ...view, longest: TICKS }, [...carriedMoments].filter((m) => m !== told)), calm).toBe(momentOf(view, [...carriedMoments].filter((m) => m !== told)));
    }
    expect(met).toBeGreaterThan(NONE);
    // While the packs' notice stands the record waits (the binder's pick: the notice is laid in what room a file leaves).
    for (const view of VIEWS) expect(momentOf({ ...view, longest: TICKS, notice: { key: NOTICE, vars: {} } }), momentOf(view)).toBe(momentOf(view));
    // Every file with the line is some view's.
    const reached = new Set<string>(VIEWS.map((view) => momentOf({ ...view, longest: TICKS }, [...carriedMoments])));
    for (const of of TOLD) expect(reached.has(of.moment), of.name).toBe(true);
  });

  it('the line reads the view\'s own record by the clock; a view of no record leaves a file as it is', () => {
    expect(clockText(TICKS)).not.toBe(clockText(NONE));
    for (const of of TOLD) {
      const out = structuredClone(of.file.elements);
      show(out, { ...BARE, longest: TICKS });
      expect(linesOf(out, RECORD).map(said), of.name).toEqual([words(RECORD, { clock: clockText(TICKS) })]);
      const none = structuredClone(of.file.elements);
      show(none, { ...BARE, longest: NONE });
      expect(linesOf(none, RECORD).map(said), of.name).toEqual([words(RECORD, { clock: clockText(NONE) })]);
    }
    for (const of of CALM) {
      const out = structuredClone(of.file.elements);
      show(out, { ...BARE, longest: TICKS });
      expect(linesOf(out, RECORD), of.name).toHaveLength(NONE);
    }
  });

  it('beside the receipt of an abandoned ride LEVEL SELECT keeps the line, on the face it wears with no ride kept', () => {
    const cards = TOLD.filter((f) => f.moment === momentOf({ ...BARE, run: true, longest: TICKS }));
    expect(cards).toHaveLength(FAMILIES.length * TEXT_SIZES.length);
    for (const of of cards) {
      const out = boundWith(of, { ...BARE, receipt: { key: RECEIPT, amount: ONE }, longest: TICKS });
      expect(linesOf(out, RECEIPT), of.name).toHaveLength(ONE);
      expect(linesOf(out, RECORD).map(said), of.name).toEqual([words(RECORD, { clock: clockText(TICKS) })]);
      const select = out.find((el) => el.role !== undefined && controlId(el, NONE) === LEVEL_SELECT)!;
      const bare = siblingOf(of)(momentOf({ ...BARE, longest: TICKS }))!.elements.find((el) => kids(el).some((kid) => kid.text_key === RECORD))!;
      expect([select.part, select.role], of.name).toEqual([bare.part, bare.role]);
      expect(kids(select).some((kid) => kid.text_key === RECORD), of.name).toBe(true);
    }
  });

  it('the view of an account holds the record of the level to win next, in the clock\'s ticks; none where no ride on it has ended, of another level, or of a level won', () => {
    const open = openLevel(emptyKept());
    const seconds = EARNED.length;
    const kept = (longest: Record<string, number>, clears: Kept['clears'] = {}): Kept => ({ ...emptyKept(), clears, records: { achievements: {}, longest } });
    expect(viewOf(emptyKept()).longest).toBeUndefined();
    expect(viewOf(kept({})).longest).toBeUndefined();
    // The save keeps seconds (src/app/settle.ts); the clock reads ticks.
    const view = viewOf(kept({ [levelName(open.land, open.level)]: seconds }));
    expect(view.longest).toBe(seconds * stepHz());
    expect(clockText(view.longest!)).toBe(clockText(seconds * stepHz()));
    // A level won: the next is the open one, and its record is none of the one before.
    const won = kept({ [levelName(open.land, open.level)]: seconds }, { [open.land]: [open.level] });
    expect(openLevel(won)).not.toEqual(open);
    expect(viewOf(won).longest).toBeUndefined();
    const next = openLevel(won);
    expect(viewOf(kept({ [levelName(open.land, open.level)]: seconds, [levelName(next.land, next.level)]: seconds + ONE }, { [open.land]: [open.level] })).longest).toBe((seconds + ONE) * stepHz());
    // Every level won: the last is named and is won, so no best time is said (LR14).
    const all = Object.fromEntries(LANDS_KEPT.map((land) => [land.code, land.levels.map((l) => l.level)]));
    const last = openLevel(kept({}, all));
    expect(viewOf(kept({ [levelName(last.land, last.level)]: seconds }, all)).longest).toBeUndefined();
  });
});
