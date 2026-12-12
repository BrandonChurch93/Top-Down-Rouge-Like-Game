// THE LAND RULE'S NAME ON THE LEVEL PANEL (the mapper's row O1867 of Dec 7, 2026, 11:23 PM MT: "the binder of
// the land view does not read the land rule's name, one line of yours"). The plan's table of featured events
// (GAME-PLAN-systems.md, kept in src/data/plan-tables/) gives levels of every land but the first the lesson of
// the land's rule; its words hold a blank (the text's key of the rule's event). The binder showed no event
// there, by its marked pick (2), because no view of the data gave the rule's name. The view came with T56
// (views.landRuleNames, reader landRuleNameKey): the blank is filled with the name of the land's rule.
// WHAT IS READ: the plan's table, the view, the text, and every carried file of the Land view. No level, land,
// name or word is typed here.
// THE ROOM: the plan gives the event one line of its widest room (GAME-PLAN-text.md, the row of the key); the
// file marks the event `own_words` (the lead's ruling of Dec 2, 2026, 2:57 AM MT, for P2C-194: such a text
// "takes the lines of its own words"). Where the window gives less room the event takes its lines by that rule
// (src/ui/own-words.ts): what stands under it moves down and the pane scrolls by its rows' new end.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { landRuleNameKey, levels, planTable, strings, views } from '../../../src/data/index';
import { buildData } from '../../../src/sim/contract/index';
import { bind, featuredKey, screens, show } from '../../../src/ui/binders/land_view';
import type { LandView } from '../../../src/ui/binders/land_view';
import type { LayoutElement } from '../../../src/ui/layouts';
import { kids, named } from '../../../src/ui/bind';
import { needOf, widths } from '../../../src/ui/own-words';
import { words } from '../../../src/ui/words';
import { judge } from '../fit/measure';
import { layPointedRules } from '../../../src/ui/pointed-rule';
import { G2_READS_FILES_MS, boundOf, carried, g2Patience, said, rulesClosed } from './g2-kit';
import type { Carried } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const FILES = carried(SCREEN);
const NONE = [].length;
const ONE = [SCREEN].length;
const VIEW = views.landRuleNames;
const BLANK = `{${VIEW.blank}}`;
/** The keys of the panel's events whose words hold the blank of the rule's name. */
const HOLDERS = Object.keys(strings).filter((k) => k.startsWith('menu.land.event_') && words(k).includes(BLANK));
const EVENT = HOLDERS[NONE]!;
const DATA = buildData();
const TABLE = planTable('GAME-PLAN-systems').tables.find((t) => t.header.some((h) => h.startsWith('Featured event')))!;
const CELL = TABLE.header.findIndex((h) => h.startsWith('Featured event'));
/** What the row of a level says before its bracket. */
const mainOf = (level: number): string => String(TABLE.rows.find((r) => Number(r[NONE]) === level)![CELL]).split('(')[NONE]!;
/** The words of the event as the table's rows begin with them: up to the mark before the blank. */
const HEAD = words(EVENT).split(/[:{]/)[NONE]!.trim().toLowerCase();

type Level = ReturnType<typeof DATA.level>;
const levelsOf = (code: string): Level[] => levels.find((l) => l.code === code)!.levels.map((row) => DATA.level(`${code}.${row.level}` as Parameters<typeof DATA.level>[0]));
/** The levels of a land whose row begins with the rule's event. */
const lessonsOf = (code: string): Level[] => levelsOf(code).filter((lv) => mainOf(lv.level).toLowerCase().startsWith(HEAD));
const isLesson = (code: string, lv: Level): boolean => lessonsOf(code).some((l) => l.level === lv.level);

const viewOf = (code: string, level: number): LandView => ({ gold: NONE, land: code, level, cleared: levelsOf(code).map((l) => l.level).filter((n) => n < level) });
function shown(elements: LayoutElement[], code: string, level: number): LayoutElement[] {
  const made = structuredClone(elements);
  show(made, viewOf(code, level));
  // The binder lays the pointed rule from the kit after its own hand (src/ui/binders/g2/pointed.ts; row O2373).
  layPointedRules(made);
  return made;
}
/** The same as the page lays it: the binder with the file, so that the event takes the lines of its own words. */
const paged = (of: Carried, code: string, level: number): LayoutElement[] => boundOf(bind, SCREEN, of, viewOf(code, level));
type Pane = LayoutElement & { box: number[]; content_h?: number };
/** The pane the event stands in: the box that holds it. */
const paneOf = (elements: LayoutElement[]): Pane => {
  const find = (els: LayoutElement[]): LayoutElement | null => { for (const el of els) { if (kids(el).some((k) => k.name === 'featured event')) return el; const in_ = find(kids(el)); if (in_ !== null) return in_; } return null; };
  return find(elements) as Pane;
};
const [LEFT, TOP, WIDE, TALL] = [NONE, ONE, ONE + ONE, ONE + ONE + ONE];
const footOf = (el: LayoutElement): number => el.box![TOP]! + el.box![TALL]!;

/** A box of the pane that is no boss row and begins over the first of them, as the file composed it. */
const isBossRow = (el: LayoutElement): boolean => /^boss \d+/.test(el.name);
const overBosses = (pane: Pane, el: LayoutElement): boolean => el.box !== undefined && !isBossRow(el) && el.box[TOP]! < Math.min(...kids(pane).filter((k) => isBossRow(k) && k.box !== undefined).map((k) => k.box![TOP]!));

/**
 * How far a pane's rows stand higher where its found weapon's row does not stand (a level that holds no weapon
 * to find shows none and its room closes: tests/ui/binders/land_view-found.test.ts holds the rule): from where
 * the first box under the row's rule stood to where the row began. Nothing where the row stands or the pane
 * holds none. Read off a pane as `show` leaves it: the row hidden, its room not yet closed.
 */
const isFound = (el: LayoutElement): boolean => /^found weapon /.test(el.name);
function closedOver(pane: Pane): number {
  const row = kids(pane).filter((k) => isFound(k) && k.box !== undefined);
  if (row.length === NONE || row.some((k) => k.hidden !== true)) return NONE;
  const [top, foot] = [Math.min(...row.map((k) => k.box![TOP]!)), Math.max(...row.map(footOf))];
  const rule = kids(pane).filter((k) => k.name === 'block rule' && k.box![TOP]! >= foot).sort((x, y) => x.box![TOP]! - y.box![TOP]!)[NONE]!;
  return Math.min(...kids(pane).filter((k) => k.box !== undefined && k.hidden !== true && k !== rule && k.box[TOP]! >= footOf(rule)).map((k) => k.box![TOP]!)) - top;
}

describe('the land rule\'s name on the level panel', () => {
  // The table of widths is a chunk of its own (src/ui/own-words.ts): nothing is measured until it has come.
  beforeAll(async () => { await widths(); });

  it('reads one event of the text that holds the blank of the rule\'s name, lands that have a name and a land that has none, and rows of the plan that begin with the event', () => {
    expect(HOLDERS.length).toBe(ONE);
    expect(VIEW.order.length).toBeGreaterThan(NONE);
    expect(VIEW.without.length).toBeGreaterThan(NONE);
    for (const code of VIEW.order) expect(lessonsOf(code).length, code).toBeGreaterThan(NONE);
    expect(FILES.length).toBeGreaterThan(NONE);
  });

  it('on a level whose row begins with the rule\'s event, a land that has a rule shows the event; a land that has none never shows it', () => {
    const fails: string[] = [];
    for (const code of VIEW.order) for (const lv of lessonsOf(code)) if (featuredKey(lv) !== EVENT) fails.push(`${code} level ${lv.level}: ${String(featuredKey(lv))}`);
    expect(fails, `${fails.length} levels of a land with a rule do not show the rule's event`).toEqual([]);
    for (const code of VIEW.without) for (const lv of levelsOf(code)) expect(featuredKey(lv), `${code} level ${lv.level}`).not.toBe(EVENT);
    // The other levels of a land with a rule do not show it.
    for (const code of VIEW.order) for (const lv of levelsOf(code)) if (!isLesson(code, lv)) expect(featuredKey(lv), `${code} level ${lv.level}`).not.toBe(EVENT);
  });

  it('the panel says the event with the name of the land\'s own rule and leaves no blank open, in every file that shows a featured event', () => {
    const fails: string[] = [];
    let seen = NONE;
    for (const of of FILES) {
      if (named(of.file.elements, 'featured event') === null) continue;
      for (const code of VIEW.order) {
        const name = words(landRuleNameKey(code)!);
        for (const lv of lessonsOf(code)) {
          const el = named(shown(of.file.elements, code, lv.level), 'featured event');
          const what = `${of.name}, ${code} level ${lv.level}`;
          seen += ONE;
          if (el === null || el.hidden === true) { fails.push(`${what}: no event shown`); continue; }
          const text = said(el);
          if (text !== words(EVENT, { [VIEW.blank]: name }) || text.includes('{') || !text.includes(name)) fails.push(`${what}: ${text}`);
        }
      }
    }
    expect(seen).toBeGreaterThan(NONE);
    expect(fails.length, `${fails.length} of ${seen} panels do not name the land's rule; the first: ${fails[NONE]}`).toBe(NONE);
  });

  it('as the page lays it, the event with every rule\'s name holds in its box in every window at every Text size: it takes the lines of its own words, and what stands between it and the bosses moves down by what it grew', () => {
    const misses: string[] = [];
    let [grown, closed] = [NONE, NONE];
    let seen = NONE;
    for (const of of FILES) {
      if (named(of.file.elements, 'featured event') === null) continue;
      for (const code of VIEW.order) {
        for (const lv of lessonsOf(code)) {
          const what = `${of.name}, ${code} level ${lv.level}`;
          const plain = shown(of.file.elements, code, lv.level);
          const made = paged(of, code, lv.level);
          const el = named(made, 'featured event');
          seen += ONE;
          if (el === null || el.hidden === true) { misses.push(`${what}: no event shown`); continue; }
          const judged = judge(el, of.file, said(el));
          if (!judged.fits) { misses.push(`${what}: ${said(el)} (over ${judged.overX} wide, ${judged.overY} high)`); continue; }
          const need = needOf(el, of.file)!;
          expect(el.lines ?? ONE, `${what}: its lines`).toBe(need.lines);
          const was = named(plain, 'featured event')!;
          const by = el.box![TALL]! - was.box![TALL]!;
          expect(by, `${what}: it only grows`).toBeGreaterThanOrEqual(NONE);
          if (by > NONE) grown += ONE;
          // Its own place is kept; every box of the pane between it and the bosses stands that much lower, what
          // stands over it where it was. The boss rows and all under them are composed to the level's own names:
          // their places and the pane's end are held by tests/ui/binders/land_view-rows.test.ts. The height of a
          // rule row and the window's are the plan's rules of the panel (./land_view-panel.test.ts; the lead's
          // order of Dec 8, 2026, 10:03 AM MT): both panes are read with their rule rows closed (g2-kit.ts
          // `rulesClosed`), which closes the room of a found weapon's row that does not stand as well.
          const [pane, paneWas] = [rulesClosed(paneOf(made)), rulesClosed(paneOf(plain))];
          if (closedOver(paneOf(plain)) > NONE) closed += ONE;
          const [now, then] = [named(kids(pane), 'featured event')!, named(kids(paneWas), 'featured event')!];
          expect(now.box!.slice(NONE, TALL), what).toEqual(then.box!.slice(NONE, TALL));
          kids(pane).forEach((k, at) => {
            const before = kids(paneWas)[at]!;
            if (k === now || k.box === undefined || k.hidden === true || !overBosses(paneWas, before)) return;
            const under = before.box![TOP]! >= footOf(then);
            expect(k.box[TOP], `${what}: ${k.name}`).toBeCloseTo(before.box![TOP]! + (under ? by : NONE));
            expect(k.box[TALL], `${what}: ${k.name}`).toBeCloseTo(before.box![TALL]!);
          });
          expect([pane.box[LEFT], pane.box[WIDE]], `${what}: the pane's own place across`).toEqual([paneWas.box[LEFT], paneWas.box[WIDE]]);
        }
      }
    }
    expect(seen).toBeGreaterThan(NONE);
    expect(misses, `${misses.length} of ${seen} events do not hold in their box`).toEqual([]);
    // The rule is met: some window gives the event less room than its words take on one line.
    expect(grown).toBeGreaterThan(NONE);
    expect(grown).toBeLessThan(seen);
    // Some panel holds a found weapon's row its level does not show, and some holds none.
    expect(closed).toBeGreaterThan(NONE);
    expect(closed).toBeLessThan(seen);
  }, g2Patience('landRuleNames'));

  it('as the page lays it, a level that shows another event stands down to its bosses as it stood without the rule of own words: its event and all over the bosses keep their boxes', () => {
    // A level that shows no event shows no block of it, and the boss rows are composed to the level's own names:
    // both are held by tests/ui/binders/land_view-rows.test.ts.
    let seen = NONE;
    for (const of of FILES) {
      if (named(of.file.elements, 'featured event') === null) continue;
      for (const land of levels) {
        const code = land.code!;
        for (const lv of levelsOf(code)) {
          if (featuredKey(lv) === EVENT || featuredKey(lv) === null) continue;
          seen += ONE;
          // Both with their rule rows closed (g2-kit.ts `rulesClosed`: the rule rows are the plan's rules of the
          // panel, ./land_view-panel.test.ts), which closes the room of a found weapon's row that does not stand.
          const [pane, paneWas] = [rulesClosed(paneOf(paged(of, code, lv.level))), rulesClosed(paneOf(shown(of.file.elements, code, lv.level)))];
          // What the page shows over the bosses.
          const kept = kids(paneWas).map((k, at) => overBosses(paneWas, k) && kids(pane)[at]!.hidden !== true);
          const over = (p: Pane, up: (k: LayoutElement) => number): unknown => JSON.parse(JSON.stringify(kids(p).filter((_k, at) => kept[at]).map((k) => ({ ...k, box: k.box!.map((n, i) => (i === TOP ? n - up(k) : n)) }))));
          expect(over(pane, () => NONE), `${of.name}, ${code} level ${lv.level}`).toEqual(over(paneWas, () => NONE));
        }
      }
    }
    expect(seen).toBeGreaterThan(NONE);
  });

  it('a level that shows another event, or none, is left as it was: no blank is laid on it', () => {
    for (const of of FILES) {
      if (named(of.file.elements, 'featured event') === null) continue;
      for (const land of levels) {
        const code = land.code!;
        for (const lv of levelsOf(code)) {
          const key = featuredKey(lv);
          if (key === EVENT) continue;
          const el = named(shown(of.file.elements, code, lv.level), 'featured event')!;
          if (key === null) expect(el.hidden, `${of.name}, ${code} level ${lv.level}`).toBe(true);
          else { expect(el.text_key).toBe(key); expect(el.vars).toBeUndefined(); expect(said(el)).toBe(words(key)); }
        }
      }
    }
  });
});
