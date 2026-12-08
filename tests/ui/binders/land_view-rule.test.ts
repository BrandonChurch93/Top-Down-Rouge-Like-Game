// THE LAND RULE'S NAME ON THE LEVEL PANEL (the mapper's row O1867 of Dec 7, 2026, 11:23 PM MT: "the binder of
// the land view does not read the land rule's name, one line of yours"). The plan's table of featured events
// (GAME-PLAN-systems.md, kept in src/data/plan-tables/) gives levels of every land but the first the lesson of
// the land's rule; its words hold a blank (the text's key of the rule's event). The binder showed no event
// there, by its marked pick (2), because no view of the data gave the rule's name. The view came with T56
// (views.landRuleNames, reader landRuleNameKey): the blank is filled with the name of the land's rule.
// WHAT IS READ: the plan's table, the view, the text, and every carried file of the Land view. No level, land,
// name or word is typed here.
import { describe, expect, it, vi } from 'vitest';
import { landRuleNameKey, levels, planTable, strings, views } from '../../../src/data/index';
import { buildData } from '../../../src/sim/contract/index';
import { featuredKey, screens, show } from '../../../src/ui/binders/land_view';
import type { LandView } from '../../../src/ui/binders/land_view';
import type { LayoutElement } from '../../../src/ui/layouts';
import { named } from '../../../src/ui/bind';
import { words } from '../../../src/ui/words';
import { judge } from '../fit/measure';
import { G2_READS_FILES_MS, carried, said } from './g2-kit';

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

const viewOf = (code: string, level: number): LandView => ({ gold: NONE, land: code, level, cleared: levelsOf(code).map((l) => l.level).filter((n) => n < level) });
function shown(elements: LayoutElement[], code: string, level: number): LayoutElement[] {
  const made = structuredClone(elements);
  show(made, viewOf(code, level));
  return made;
}

describe('the land rule\'s name on the level panel', () => {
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
    for (const code of VIEW.order) for (const lv of levelsOf(code)) if (!lessonsOf(code).includes(lv)) expect(featuredKey(lv), `${code} level ${lv.level}`).not.toBe(EVENT);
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

  it('the event with the longest name holds in its box, in every window, at every Text size', () => {
    const misses: string[] = [];
    for (const of of FILES) {
      if (named(of.file.elements, 'featured event') === null) continue;
      for (const code of VIEW.order) {
        const lv = lessonsOf(code)[NONE]!;
        const el = named(shown(of.file.elements, code, lv.level), 'featured event');
        if (el === null || el.hidden === true) { misses.push(`${of.name}, ${code}: no event shown`); continue; }
        const judged = judge(el, of.file, said(el));
        if (!judged.fits) misses.push(`${of.name}, ${code}: ${said(el)} (over ${judged.overX} wide, ${judged.overY} high)`);
      }
    }
    expect(misses, `${misses.length} events do not hold in their box`).toEqual([]);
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
