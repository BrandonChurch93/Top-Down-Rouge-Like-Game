// THE LOCK LINE OF A LOCKED LEVEL NAMES THE LEVEL TO WIN (the lead's rulings of Dec 6, 2026, 2:12, 2:16 and 2:41
// AM MT as the data builder passed them on at 2:40 and 2:44 AM: the words of `menu.land.level_lock` change in the
// data from "Win the level before" to words with the blank `level` (game-plan/GAME-PLAN-text.md l.42), whose value
// is "THE LEVEL BEFORE THE LOCKED ONE in the same land (locked 5 shows 4), not the level picked"; "the binder may
// ride FIRST or WITH my row, never after").
// WHAT IS HELD HERE, on the twelve carried files of the moment and on every level of the first land:
// - a view of a locked level: the lock line's blank `level` holds the level before it in its land's own order;
// - a file laid with no view (the first ride's level, which the game never locks): the blank is filled all the
//   same, so no brace is left open (the data's own test of the new words, tests/data/word-overrides.test.ts on the
//   data builder's DV72, lays the files so);
// - the words as they stand today name no blank and are not changed by it.
// No level is typed: each is read from the data's own list.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { levels } from '../../src/data/index';
import { each } from '../../src/ui/bind';
import { BINDERS } from '../../src/ui/bound';
import { LOCK, momentOf, screens, show, shownLevel } from '../../src/ui/binders/land_view';
import type { LandView } from '../../src/ui/binders/land_view';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { fill, words } from '../../src/ui/words';
import { layoutsOf } from './fit/walk';

const SCREEN = screens[0];
/** The moment's name, by the binder's own word for a view of a locked level. */
const LAND = levels[0]!;
const ALL = LAND.levels.map((l) => l.level);
const [FIRST, ...LATER] = ALL;
const lockedView = (level: number): LandView => ({ gold: 0, land: LAND.code!, level, cleared: [] });
const MOMENT = momentOf(lockedView(LATER[0]!));
const FILES = layoutsOf(SCREEN).filter(({ name }) => name.startsWith(`${MOMENT}_`));
const locks = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => el.text_key === LOCK);
/** The blank's name (GAME-PLAN-text.md l.42) as words that hold it alone. */
const BLANK = '{level}';
const copyOf = (file: LayoutFile): LayoutElement[] => structuredClone(file.elements);

describe('the lock line of a locked level', () => {
  it('stands in every carried file of the moment, a file a family and Text size', () => {
    expect(MOMENT).toBe('level_locked');
    expect(FILES.length).toBeGreaterThan(0);
    for (const { name, file } of FILES) expect(locks(copyOf(file)).length, name).toBeGreaterThan(0);
  });

  it('a view of a locked level: the blank `level` holds the level before it in its land, on every file and every level after the first', () => {
    expect(LATER.length).toBeGreaterThan(0);
    for (const { name, file } of FILES) for (const level of LATER) {
      const elements = copyOf(file);
      show(elements, lockedView(level));
      const before = ALL[ALL.indexOf(level) - 1]!;
      for (const el of locks(elements)) {
        expect(el.vars?.['level'], `${name}, level ${level}`).toBe(before);
        expect(fill(BLANK, el.vars ?? {}), `${name}, level ${level}`).toBe(String(before));
      }
    }
  });

  it('a file laid with no view: the blank is filled with a level of the land, and no brace is left open', () => {
    const bind = BINDERS[SCREEN]!;
    const first = shownLevel();
    for (const { name, file } of FILES) {
      const copy: LayoutFile = { ...file, elements: copyOf(file) };
      bind(copy.elements, { screen: SCREEN, state: null, ui: {} as never, file: copy, sibling: () => null });
      for (const el of locks(copy.elements)) {
        expect(fill(BLANK, el.vars ?? {}), name).not.toContain('{');
        expect(LAND.levels.map((l) => l.level), name).toContain(el.vars?.['level']);
        // The first ride's level is the land's first: no level stands before it, and it is named itself.
        if (first.level === FIRST) expect(el.vars?.['level'], name).toBe(FIRST);
      }
    }
  });

  it('the words as they stand are whole with the blank filled: no brace in the line drawn', () => {
    for (const { name, file } of FILES) {
      const elements = copyOf(file);
      show(elements, lockedView(LATER[0]!));
      for (const el of locks(elements)) expect(words(LOCK, el.vars ?? {}), name).not.toMatch(/[{}]/);
    }
  });
});
