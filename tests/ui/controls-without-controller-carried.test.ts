// Row O2919 (floor reader 7's finding of Dec 10, 2026; the lead's ruling as the row gives it: the forms of the
// Settings without the controller's rows are composed, so that the rows do not show with no controller attached).
// game-plan/GAME-PLAN-settings.md l.51 to l.54, of each of the four rows of the controller: "Shown while a
// controller is attached (LR394)". The app shows the Controls group by a composed form (src/app/core.ts,
// `settingsMoment`), so a player with no controller is shown the controller's rows wherever every form his
// window can take holds them.
//
// HELD HERE, on the carried files alone (which form the app asks is its builder's, held by
// tests/app/controller-rows-by-attached.test.ts): every family holds, at every Text size, a Controls form with
// no row of the controller; and whatever a Controls form shows beside the controller's rows, a form of the same
// family and Text size shows without them, so that taking the controller away takes nothing else away.
// A Controls form is a file of Settings whose tab of the Controls group is the selected one; a row is told by
// its label's text key (`menu.settings.<setting>.label`, as src/ui/binders/settings.ts reads it). The rows of
// the controller are the plan's own. No setting, no family and no number of the game is typed here.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { planTable } from '../../src/data/index';
import carry from '../../src/ui/layouts/CARRY.json';
import { everyElement, layoutsOf } from './fit/walk';

const SCREEN = 'settings';
/** The plan's master table of the settings (src/ui/settings-rows.ts reads it by the same id) and its two columns read here. */
const TABLE = 'L26';
const COLUMN = { setting: 'Setting name', changes: 'What it changes' } as const;
/** The plan's own words of a row that stands by the controller (GAME-PLAN-settings.md l.51 to l.54). */
const BY_CONTROLLER = 'Shown while a controller is attached';
/** How a row's label names its setting (src/ui/binders/settings.ts, `LABEL`). */
const LABEL = /^menu\.settings\.(\w+)\.label$/;
/** The tab of the Controls group, by its text key, and the state of the tab whose group is shown. */
const CONTROLS_TAB = 'menu.settings.group_controls';
const SELECTED = 'selected';

const shared = carry as unknown as { families: string[]; textSizes: number[] };
const [FIRST] = shared.textSizes;
/** The Text size a carried file is laid for, as the carry names its file: the first size has no tag. */
const TYPE = '.json';
const sizeOf = (name: string): number => shared.textSizes.find((size) => name.endsWith(`_t${size}${TYPE}`)) ?? FIRST!;

/** The settings the plan shows while a controller is attached. */
function controllerRows(): string[] {
  const table = planTable('GAME-PLAN-settings').tables.find((t) => t.id === TABLE)!;
  const at = (name: string): number => table.header.indexOf(name);
  return table.rows.filter((cells) => (cells[at(COLUMN.changes)] ?? '').includes(BY_CONTROLLER)).map((cells) => (cells[at(COLUMN.setting)] ?? '').replace(/`/g, '').trim());
}

interface Form { name: string; family: string; size: number; rows: string[] }
/** Every carried Controls form of Settings, with the settings its rows name, in the file's order. */
function controlsForms(): Form[] {
  const out: Form[] = [];
  for (const { name, file } of layoutsOf(SCREEN)) {
    const els = everyElement(file).map(({ el }) => el);
    if (!els.some((el) => el.text_key === CONTROLS_TAB && el.state === SELECTED)) continue;
    const rows = els.map((el) => LABEL.exec(el.text_key ?? '')?.[1]).filter((setting): setting is string => setting !== undefined);
    out.push({ name, family: file.shape, size: sizeOf(name), rows });
  }
  return out;
}

describe('the Controls group of Settings without the controller\'s rows (row O2919)', () => {
  it('the plan names rows that stand by the controller, and every family holds a carried Controls form at every Text size (stands today)', () => {
    expect(controllerRows().length).toBeGreaterThan(0);
    const forms = controlsForms();
    const none: string[] = [];
    for (const family of shared.families) for (const size of shared.textSizes) if (!forms.some((f) => f.family === family && f.size === size)) none.push(`${family}, Text ${size}`);
    expect(none).toEqual([]);
    // The rows of the controller are rows the carried files know: some form names each.
    for (const row of controllerRows()) expect(forms.some((f) => f.rows.includes(row)), row).toBe(true);
  });

  it('every family holds, at every Text size, a carried Controls form with no row of the controller', () => {
    const by = controllerRows(), forms = controlsForms();
    const lacking: string[] = [];
    for (const family of shared.families) for (const size of shared.textSizes) {
      const here = forms.filter((f) => f.family === family && f.size === size);
      if (!here.some((f) => !f.rows.some((row) => by.includes(row)))) lacking.push(`${family}, Text ${size}: each of its ${here.length} Controls forms holds a row of the controller (${here.map((f) => f.name).join(', ')})`);
    }
    expect(lacking).toEqual([]);
  });

  it('what a Controls form shows beside the controller\'s rows, a form of its family and Text size shows without them', () => {
    const by = controllerRows(), forms = controlsForms();
    const lost: string[] = [];
    for (const form of forms) {
      if (!form.rows.some((row) => by.includes(row))) continue;
      const rest = form.rows.filter((row) => !by.includes(row));
      const same = forms.some((f) => f.family === form.family && f.size === form.size && f.rows.length === rest.length && f.rows.every((row, i) => row === rest[i]));
      if (!same) lost.push(`${form.name}: no form of ${form.family} at Text ${form.size} holds its other rows alone (${rest.join(', ')})`);
    }
    expect(lost).toEqual([]);
  });
});
