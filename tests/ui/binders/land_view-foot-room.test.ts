// WHAT STANDS LOWEST IN SIGHT IN THE LEVEL PANEL'S WINDOW KEEPS OVER START (OR THE LOCK LINE) THE ROOM THE PLAN
// LEAVES IT: THE PANEL'S OWN GAP, LESS WHAT THE WINDOW'S FOOT EDGE MAY GIVE. ROW O2218 OF work/OWED.md, ITS FIRST
// HALF (the keeper's line of Dec 10, 2026, 9:44 PM MT: "a measure, or a failing test in one new file under tests
// (no file of src), of the clock's room over START on the iPad at the larger Text sizes"; the second screens'
// helper's yes of 9:45 PM MT).
//
// THE FAULT AS ITS FINDER SAW IT (work/reports/screens_helper_2.md, the part "Text 150 seen once"): "on the iPad
// the clock 07:00 stands close over START in both", land 4 level 7 to win at Text 150.
//
// THE MEASURE: the panel as the screen first shows it, the list at its top. THE ROOM is what stands between the
// top of the fixed foot (START, or the lock line on a locked level) and the lowest ink in sight in the window
// over it: a text by its letters' ink, any other thing by its box, neither lower than the window's own foot.
// THE GAP is the panel's own, for the window and the Text size: `gap` of src/ui/binders/g2/level-panel.json (the
// planning's figure: what stands between the window and its fixed foot where no edge gives).
//
// WHAT IS HELD, AND NO MORE THAN THE PLAN (the lead's ruling of Dec 10, 2026, 10:39 PM MT, on this file as it
// first stood, which held the whole gap: "the plan itself lets the foot edge give up to 6 of the 8. A FAILING
// TEST HOLDS NO MORE THAN THE PLAN: narrow your measure to LR502 (4), the least room over START being the gap
// less what the edge may give there, and count again by window and Text size"). game-plan/LEAD-RULINGS.md l.661,
// LR502 (4): "Where the rows ask little more than their window, its edges give, 6 pt each at the most, then the
// rule rows ... and nothing scrolls. Where they scroll, the edges give, the gaps at the rules grow, up to twice
// ... then the list's end takes a tail of bare ground". WHAT THE EDGE MAY GIVE is read, not typed: the whole
// units of the gap's share `edge` of the same table (three quarters: 6 of the 8 on the phones and the iPad), as
// the binder takes it (src/ui/binders/g2/level-panel.ts, `give`). MY PICK for the computer, whose gap is 11 and
// of which LR502 (4) names no figure in its own unit: the same share of the table, 8 of the 11.
// HELD: the room is no less than the gap less that give, less what this reading of a letter's ink may miss.
// TOLD AND NOT HELD, in each window's line: how many panels stand closer than the whole gap, and the least room.
// A room that keeps the plan's least and still reads poor to the eye is a question for the planning side (the
// same ruling: "no test for that").
//
// WHAT IS READ, as tests/ui/binders/land_view-panel.test.ts reads it: every level of every land in its three
// states (to win, won, locked), and every level of the reveal schedule once more to win and won, each laid by
// the screen's own binder on the carried file its moment, window and Text size name.
//   1. THE CONTROL: every such panel is laid, has a fixed foot in sight and a thing in sight in its window;
//   2. THE CONTROL: the planning's own composed files of an open level, as they stand with no binder, are read
//      by the same measure, and each keeps the plan's least;
//   3. one test for each window at each Text size. THE ROW'S OWN are the iPad at the larger Text sizes; the
//      others stand BESIDE THE ROW, the same measure. Each line names the count of panels under the plan's
//      least, by the foot and by the kind of thing that stands lowest, the count under the whole gap, and the
//      least room with its land, level, state and thing.
// NOT HELD HERE: the list at its end; the bare room under the last row on the upright phone (the row's second
// half; tests/ui/binders/land_view-panel.test.ts, UPRIGHT).
// THE LETTERS' INK is the reading of tests/ui/binders/land_view-panel.test.ts (`inkOf`), copied: the highest
// stem over the baseline, the deepest hang of the last line's words; it may miss a unit either way (SLACK).
import { beforeAll, describe, expect, it, vi } from 'vitest';
import styles from '../../../src/data/ui/styles.json';
import { levels } from '../../../src/data/index';
import { REVEAL_SCHEDULE } from '../../../src/sim/cards/pool';
import { kids, named } from '../../../src/ui/bind';
import { levelName } from '../../../src/ui/binders/g2/account';
import rulesOf from '../../../src/ui/binders/g2/level-panel.json';
import { bind, momentOf, screens } from '../../../src/ui/binders/land_view';
import type { LandView } from '../../../src/ui/binders/land_view';
import ink from '../../../src/ui/face-ink.json';
import type { LayoutElement } from '../../../src/ui/layouts';
import { linesTold } from '../../../src/ui/line-break';
import { LINE_HEIGHT, needOf, widths } from '../../../src/ui/own-words';
import { ascentOf, baseUnder, capsOf, hangOf } from '../../../src/ui/strip-words';
import { sizeAt } from '../fit/measure';
import { FAMILIES, G2_READS_FILES_MS, TEXT_SIZES, boundOf, carried, said } from './g2-kit';
import type { Carried } from './g2-kit';

vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const FILES = carried(SCREEN);
const NONE = [].length;
const ONE = [SCREEN].length;
const TWO = ONE + ONE;
const [TOP, TALL] = [ONE, TWO + ONE];
/** What a sum of floats may lose. */
const HAIR = 1e-6;
/** What this reading of a letter's ink may miss either way: a unit (tests/ui/binders/land_view-panel.test.ts, SLACK). */
const SLACK = ONE;
/** The figures of a red are told to this many places. */
const PLACES = TWO;
const ROWS = 'level panel rows';
const FEET = ['START', 'lock line'];
/** The row's own: the window and the Text sizes its finder named. */
const ROW_WINDOW = 'ipad';
const FIRST_SIZE = '';
/** The moment of an open level that holds no weapon to find: the planning's own composed case (LR502 (1)). */
const OPEN = 'level_open';
/** The finder's own case: land 4, level 7 (work/reports/screens_helper_2.md, "Text 150 seen once"). */
const [FINDER_LAND, FINDER_LEVEL] = [TWO + TWO, TWO + TWO + TWO + ONE];

const RULES = rulesOf as unknown as { edge: number; shapes: Record<string, Record<string, { gap: number }>> };
const gapOf = (of: Carried): number => RULES.shapes[of.file.shape]![String(of.file.text_scale)]!.gap;
/** What the window's foot edge may give of the gap: the whole units of the table's share of it (src/ui/binders/g2/level-panel.ts, `give`; LR502 (4): "6 pt each at the most"). */
const giveOf = (of: Carried): number => Math.floor(gapOf(of) * RULES.edge + HAIR);
const FACE = ink as unknown as { rise: number; fall: number };
const WEIGHTS = (styles as unknown as { styles: Record<string, { weight: number }> }).styles;

type Boxed = LayoutElement & { box: number[] };
const topOf = (el: Boxed): number => el.box[TOP]!;
const footOf = (el: Boxed): number => el.box[TOP]! + el.box[TALL]!;
const isWords = (el: LayoutElement): boolean => el.text_key !== undefined || el.text !== undefined;
/** A Text size as a player reads it: the carried file with no mark is the first. */
const textOf = (size: string): string => (size === FIRST_SIZE ? 'the first Text size' : `Text size ${size.replace(/\D/g, '')}`);
/** A thing's kind: its name without the number of its row. */
const kindOf = (name: string): string => name.replace(/ \d+/, '');

/** The letters' ink of a text of the pane, from its first line's top to its last line's foot, down the pane (tests/ui/binders/land_view-panel.test.ts `inkOf`). */
function inkOf(el: Boxed, of: Carried): [number, number] {
  const size = sizeAt(el, of.file.shape, of.file.text_scale);
  const told = linesTold(el, of.file, said(el));
  const lines = told?.length ?? needOf(el, of.file)?.lines ?? el.lines ?? ONE;
  const line = size * (el.line_height ?? LINE_HEIGHT);
  const block = lines * line;
  const from = el.valign === 'top' ? NONE : el.valign === 'bottom' ? el.box[TALL]! - block : (el.box[TALL]! - block) / TWO;
  const base = topOf(el) + from + baseUnder(line, { rise: FACE.rise * size, fall: FACE.fall * size });
  const weight = WEIGHTS[el.style ?? '']?.weight ?? NONE;
  const up = ascentOf(size, weight) ?? capsOf(size, weight) ?? size;
  return [base - up, base + (lines - ONE) * line + (hangOf(told?.[lines - ONE] ?? said(el), size, weight) ?? NONE)];
}

interface Reading {
  of: Carried; what: string;
  /** The fixed foot in sight, by its name; null where none is. */
  foot: string | null;
  /** What stands lowest in sight in the window, by its name and its words; null where nothing is in sight. */
  lowest: string | null; words: string; letters: boolean;
  room: number; gap: number;
  /** The least room the plan leaves: the gap less what the foot edge may give. */
  least: number;
}

/** The panel as laid, the list at its top: the room between its fixed foot and the lowest ink in sight over it. */
function readingOf(elements: LayoutElement[], of: Carried, what: string): Reading {
  const pane = named(elements, ROWS) as Boxed;
  const foot = FEET.map((name) => named(elements, name)).find((el) => el !== null && el.hidden !== true) as Boxed | undefined;
  const windowTall = pane.box[TALL]!;
  const seen = (kids(pane).filter((k) => k.box !== undefined && k.hidden !== true) as Boxed[]).filter((k) => k.box[TALL]! > NONE);
  const inked = seen.map((k) => { const [top, low] = isWords(k) ? inkOf(k, of) : [topOf(k), footOf(k)]; return { k, top, low: Math.min(low, windowTall) }; }).filter((x) => x.top < windowTall - HAIR);
  const lowest = inked.reduce<(typeof inked)[number] | null>((a, x) => (a === null || x.low > a.low ? x : a), null);
  const room = foot === undefined || lowest === null ? NaN : topOf(foot) - (topOf(pane) + lowest.low);
  return { of, what, foot: foot?.name ?? null, lowest: lowest?.k.name ?? null, words: lowest === null ? '' : said(lowest.k), letters: lowest !== null && isWords(lowest.k), room, gap: gapOf(of), least: gapOf(of) - giveOf(of) };
}
/** Whether a panel stands against the measure: closer than the plan's least, by more than the reading of letters may miss. */
const close = (r: Reading): boolean => r.room < r.least - (r.letters ? SLACK : NONE) - HAIR;
/** Told, not held: closer than the whole gap, by the same reading. */
const underGap = (r: Reading): boolean => r.room < r.gap - (r.letters ? SLACK : NONE) - HAIR;

type State = 'to win' | 'won' | 'locked';
const STATES: readonly State[] = ['to win', 'won', 'locked'];
/** The states a level stands in once its weapon is revealed (tests/ui/binders/land_view-panel.test.ts). */
const REVEALED_IN: readonly State[] = ['to win', 'won'];
/** The view of a level in a state: the levels before it won; itself too; none. */
function viewOf(land: string, all: number[], level: number, state: State): LandView {
  return { gold: NONE, land, level, cleared: state === 'locked' ? [] : all.filter((n) => (state === 'won' ? n <= level : n < level)) };
}

const READ: Reading[] = [];
const windowOf = (r: Reading): string => `${r.of.family}${r.of.size}`;
const WINDOWS = FAMILIES.flatMap((family) => TEXT_SIZES.map((size) => ({ family, size })));

/** The counts of a list of panels by a name of each, as words. */
function counted(list: Reading[], by: (r: Reading) => string): string {
  const n = new Map<string, number>();
  for (const r of list) n.set(by(r), (n.get(by(r)) ?? NONE) + ONE);
  return [...n].sort(([, a], [, b]) => b - a).map(([k, c]) => `${k} ${c}`).join(', ');
}

describe('the level panel as the screen first shows it: what stands lowest in sight keeps the panel\'s own gap over START or the lock line', () => {
  beforeAll(async () => {
    await widths();
    for (const land of levels) {
      const all = land.levels.map((l) => l.level);
      for (const level of all) {
        const lent = REVEAL_SCHEDULE.find((r) => String(r.level) === levelName(land.code!, level));
        for (const state of STATES) {
          const views: [LandView, string][] = [[viewOf(land.code!, all, level, state), '']];
          if (lent !== undefined && REVEALED_IN.includes(state)) views.push([{ ...viewOf(land.code!, all, level, state), revealed: [String(lent.weapon)] }, `, ${lent.weapon} revealed`]);
          for (const [view, more] of views) {
            // A land's first level is never locked: the view of no level won shows it to win.
            if (state === 'locked' && momentOf(view) !== 'level_locked') continue;
            for (const of of FILES.filter((x) => x.moment === momentOf(view))) READ.push(readingOf(boundOf(bind, SCREEN, of, view), of, `${land.code} level ${level} ${state}${more}`));
          }
        }
      }
    }
  }, G2_READS_FILES_MS);

  it('THE CONTROL: every level in each state it can stand in is laid on a file of each window at each Text size, with a fixed foot in sight and a thing in sight in its window', () => {
    const all = levels.reduce((sum, land) => sum + land.levels.length, NONE);
    expect(new Set(READ.map(windowOf)).size).toBe(WINDOWS.length);
    expect(READ.length).toBe((all * STATES.length - levels.length + REVEAL_SCHEDULE.length * REVEALED_IN.length) * WINDOWS.length);
    expect(READ.filter((r) => r.foot === null || r.lowest === null || !Number.isFinite(r.room)).map((r) => `${r.of.name}, ${r.what}`)).toEqual([]);
    expect(READ.every((r) => r.gap > SLACK)).toBe(true);
  });

  it('THE CONTROL: the planning\'s own composed files of an open level, read as they stand with no binder, keep the plan\'s least over START', () => {
    const composed = FILES.filter((x) => x.moment === OPEN).map((of) => readingOf(of.file.elements, of, 'as composed'));
    expect(new Set(composed.map(windowOf)).size).toBe(WINDOWS.length);
    expect(composed.filter((r) => r.foot === null || r.lowest === null || !Number.isFinite(r.room)).map((r) => r.of.name)).toEqual([]);
    for (const r of composed) console.log(`as composed, ${r.of.name}: "${r.lowest}"${r.words === '' ? '' : ` (${r.words})`} stands ${r.room.toFixed(PLACES)} over ${r.foot}; the gap ${r.gap}, the plan's least ${r.least}`);
    // The finder's own case beside the composed file nearest it: land 4 level 7 to win on the iPad at the largest Text size.
    const largest = TEXT_SIZES[TEXT_SIZES.length - ONE]!;
    const finder = READ.filter((r) => r.of.family === ROW_WINDOW && r.of.size === largest && r.what.startsWith(`${levels[FINDER_LAND - ONE]!.code} level ${FINDER_LEVEL} to win`));
    for (const r of finder) console.log(`the finder's case, ${r.of.name}, ${r.what}: "${r.lowest}"${r.words === '' ? '' : ` (${r.words})`} stands ${r.room.toFixed(PLACES)} over ${r.foot}; the gap ${r.gap}, the plan's least ${r.least}`);
    expect(finder.length).toBeGreaterThan(NONE);
    expect(composed.filter(close).map((r) => r.of.name)).toEqual([]);
  });

  for (const w of WINDOWS) {
    const whose = w.family === ROW_WINDOW && w.size !== FIRST_SIZE ? 'THE ROW\'S OWN' : 'BESIDE THE ROW';
    it(`${whose}: ${w.family} at ${textOf(w.size)}: nothing in sight stands closer over START or the lock line than the plan leaves it (the panel's gap less what the foot edge may give)`, () => {
      const mine = READ.filter((r) => r.of.family === w.family && r.of.size === w.size);
      const off = mine.filter(close);
      const least = mine.reduce((a, r) => (r.room < a.room ? r : a));
      const line = `${w.family} at ${textOf(w.size)}: ${off.length} of ${mine.length} panels closer than the plan's least of ${least.least} (the gap ${least.gap} less the edge's ${least.gap - least.least})`
        + (off.length === NONE ? '' : ` (by the foot: ${counted(off, (r) => r.foot!)}; by what stands lowest: ${counted(off, (r) => kindOf(r.lowest!))})`)
        + `; closer than the whole gap, told and not held: ${mine.filter(underGap).length}`
        + `; the least room ${least.room.toFixed(PLACES)}: ${least.of.name}, ${least.what}, "${least.lowest}"${least.words === '' ? '' : ` (${least.words})`} over ${least.foot}`;
      console.log(line);
      expect(off.length, line).toBe(NONE);
    });
  }
});
