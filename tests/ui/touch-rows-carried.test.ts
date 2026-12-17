// THE ROWS OF TOUCH STAND TOGETHER IN THE CONTROLS GROUP OF SETTINGS (the lead's pr512 (2) of Dec 16, 2026, the
// cure of the two reds of tests/ui/binders/settings.test.ts over the row of addendum 064; by the third screens
// helper).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by touch and opens Settings, Controls. The list holds some
// of the rows the plan shows him while touch is present and lacks another: a setting of his own device that the
// game holds and obeys has no row he can turn (with addendum 064 laid in the plan's table and no form composed
// with it: Second thumb aim, which stays on with nothing to turn it off by).
//
// THE PLAN. game-plan/GAME-PLAN-settings.md, the master table's column "What it changes", of each row of the
// touch control: "Shown while touch is present, not by the device's shape (LR394)". The data carries the table
// with the rows the addenda lay into it (src/data/plan-tables/GAME-PLAN-settings.json; pipeline/addenda-rows.where.tsv).
//
// WHAT IS HELD HERE, on the carried files alone, as tests/ui/controls-without-controller-carried.test.ts holds
// the controller's rows: a Controls form that shows one row of touch shows each of them, in the order of the
// plan's table. Which form the app asks for a window is its builder's (src/app/core.ts, `settingsMoment`) and is
// not held here.
// WHERE TOUCH IS NOT PRESENT NOTHING MOVES (the lead's pr515 (1)(c)): a Controls form of a family without touch
// shows no row of touch. The families with touch are the window rule's own (src/ui/window-rule.ts, LR515).
// THE WORD OF A ROW IS THE DATA'S (floor reader 5's term of Dec 16, 2026, 3:44 PM MT). The composer names the
// label of a row by the word it knows for the row's key (research/round7/compose/screens/settings.py: the
// name of a row's label opens with its words). The word of addendum 064's row stands in no file of the plan:
// the composer is given it from the addendum (pipeline/compose/plan_root.py) and the game reads it from the
// data (src/data/text.json). So the name of the label of each row of touch opens with the data's word of its
// key: a composer handed another word, or none, fails here.
// A Controls form is a file of Settings whose tab of the Controls group is the selected one; a row is told by its
// label's text key (`menu.settings.<setting>.label`, as src/ui/binders/settings.ts reads it). The rows of touch
// are the plan's own. No setting, no family, no word and no number of the game is typed here. What is typed
// and whose it is: the table's id and its two column heads, and the words by which the plan's table marks a
// row of touch (game-plan/GAME-PLAN-settings.md, the master table); the form of a label's key and the key of
// the Controls tab (game-plan/GAME-PLAN-text.md); the state `selected` (research/round7/compose/SCHEMA.md).
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { planTable, strings } from '../../src/data/index';
import { TOUCH_FAMILIES } from '../../src/ui/window-rule';
import { everyElement, layoutsOf } from './fit/walk';

const SCREEN = 'settings';
/** The plan's master table of the settings (src/ui/settings-rows.ts reads it by the same id) and its two columns read here. */
const TABLE = 'L26';
const COLUMN = { setting: 'Setting name', changes: 'What it changes' } as const;
/** The plan's own words of a row that stands by touch (GAME-PLAN-settings.md, the rows of the touch control). */
const BY_TOUCH = 'Shown while touch is present';
/** How a row's label names its setting (src/ui/binders/settings.ts, `LABEL`). */
const LABEL = /^menu\.settings\.(\w+)\.label$/;
/** The tab of the Controls group, by its text key, and the state of the tab whose group is shown. */
const CONTROLS_TAB = 'menu.settings.group_controls';
const SELECTED = 'selected';

/** The settings the plan shows while touch is present, in the table's order. */
function touchRows(): string[] {
  const table = planTable('GAME-PLAN-settings').tables.find((t) => t.id === TABLE)!;
  const at = (name: string): number => table.header.indexOf(name);
  return table.rows.filter((cells) => (cells[at(COLUMN.changes)] ?? '').includes(BY_TOUCH)).map((cells) => (cells[at(COLUMN.setting)] ?? '').replace(/`/g, '').trim());
}

interface Row { setting: string; key: string; named: string }
interface Form { name: string; family: string; rows: Row[] }
const words = strings as unknown as Record<string, string | undefined>;
const byTouch = (family: string): boolean => (TOUCH_FAMILIES as readonly string[]).includes(family);
/** Every carried Controls form of Settings, with the rows its labels name, in the file's order. */
function controlsForms(): Form[] {
  const out: Form[] = [];
  for (const { name, file } of layoutsOf(SCREEN)) {
    const els = everyElement(file).map(({ el }) => el);
    if (!els.some((el) => el.text_key === CONTROLS_TAB && el.state === SELECTED)) continue;
    const rows: Row[] = [];
    for (const el of els) {
      const setting = LABEL.exec(el.text_key ?? '')?.[1];
      if (setting !== undefined) rows.push({ setting, key: el.text_key!, named: el.name });
    }
    out.push({ name, family: file.shape, rows });
  }
  return out;
}

describe('the rows of touch in the Controls group of Settings (addendum 064)', () => {
  it('the plan names rows that stand by touch, and a carried Controls form shows one', () => {
    const by = touchRows();
    expect(by.length).toBeGreaterThan([].length);
    expect(controlsForms().some((f) => f.rows.some((row) => by.includes(row.setting)))).toBe(true);
  });

  it('a carried Controls form that shows one row of touch shows each of them, in the plan\'s order', () => {
    const by = touchRows();
    const lacking: string[] = [];
    for (const form of controlsForms()) {
      const shown = form.rows.map((row) => row.setting).filter((row) => by.includes(row));
      if (shown.length === [].length) continue;
      const missed = by.filter((row) => !shown.includes(row));
      if (missed.length > [].length) lacking.push(`${form.name}: no row of ${missed.join(', ')}`);
      else if (shown.some((row, i) => row !== by[i])) lacking.push(`${form.name}: its rows of touch stand as ${shown.join(', ')}`);
    }
    expect(lacking).toEqual([]);
  });

  it('where touch is not present nothing moves: a Controls form of a family without touch shows no row of touch', () => {
    const by = touchRows();
    const without = controlsForms().filter((form) => !byTouch(form.family));
    expect(without.length).toBeGreaterThan([].length);
    expect(without.flatMap((form) => form.rows.filter((row) => by.includes(row.setting)).map((row) => `${form.name}: ${row.setting}`))).toEqual([]);
  });

  it('the label of each row of touch is named by the data\'s word of its key', () => {
    const by = touchRows();
    const other: string[] = [];
    const held: string[] = [];
    for (const form of controlsForms()) {
      for (const row of form.rows.filter((r) => by.includes(r.setting))) {
        const word = words[row.key];
        if (word === undefined || word === '' || !row.named.startsWith(word)) other.push(`${form.name}: ${row.key} is named "${row.named}", and the data's word is ${word === undefined ? 'none' : `"${word}"`}`);
        else held.push(row.key);
      }
    }
    expect(other).toEqual([]);
    expect(held).not.toEqual([]);
  });
});
