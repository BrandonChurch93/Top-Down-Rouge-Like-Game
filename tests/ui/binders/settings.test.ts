// The Settings screen's rows: the rows read from the plan's table (src/ui/settings-rows.ts), the binder that
// lays a view's values on a group's list, and its reducer. Every expectation is read from the data, the plan's
// table or the layouts as carried; no word shown and no number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { planTable, settings, strings } from '../../../src/data/index';
import rules from '../../../src/data/ui/rules.json';
import carry from '../../../src/ui/layouts/CARRY.json';
import type { SettingName } from '../../../src/data/index';
import { each, find, kids } from '../../../src/ui/bind';
import type { BindContext } from '../../../src/ui/bind';
import { FLASH, NEEDS, SET, SHAKE, bind, choiceWords, isCalm, isDim, lessControl, moreControl, press, rowsOn, screens, settingControl, shakePairs, viewOf } from '../../../src/ui/binders/settings';
import type { SettingsView } from '../../../src/ui/binders/settings';
import { BINDERS } from '../../../src/ui/bound';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { layLinedWells } from '../../../src/ui/lined-well';
import { atShare, choiceAt, choiceValue, flagWords, onStep, settingRow, settingRows, shareOf } from '../../../src/ui/settings-rows';
import type { ChoiceRow, RangeRow, SettingRow } from '../../../src/ui/settings-rows';
import { words } from '../../../src/ui/words';
import { judge } from '../fit/measure';
import { carried, g2Patience, laid as built, pressable, ruled, said, unanswered, uncontrolled, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

/**
 * What a Settings binder that changes nothing else leaves of a file: the pointed rule laid (`ruled`) and then every
 * lined well by code laid as the kit's row (src/ui/lined-well.ts; tests/ui/binders/g2-lined-well.test.ts holds the
 * laying itself). The scaffold builder's lines, lent by G2 (Dec 9, 2026, 7:08 PM MT).
 */
const asLaid = (elements: LayoutElement[]): LayoutElement[] => { const copy = ruled(elements); layLinedWells(copy); return copy; };

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

type RowPart = LayoutElement & { on?: boolean; value?: number; at_start?: boolean; at_end?: boolean };
/** The end of a moment the build composed itself (pipeline/compose/README.md): not approved. */
const BUILT = '_not_approved';
/** The planning's files as carried, and the build's own where they are laid (the same set whether they are carried or not). */
const OURS = built('settings');
const FILES = [...carried('settings').filter((c) => !c.moment.endsWith(BUILT)), ...OURS];
/** The pairs of moments that hold the Screen shake row's two forms: the planning's, then the build's of the two controller moments. */
const PAIRS = shakePairs();
const FORCED_MOMENTS = new Set(PAIRS.map(([, forced]) => forced));
const ROWS = settingRows();
const [ON, OFF] = flagWords();
const DISABLED = 'disabled';
/** The key of the Save group's row the packs' pages lay (game-plan/PACKS.md section 7): a text key, not words. */
const RESTORE_ROW = 'menu.settings.restore';
const HALF = 1 / 2; // the middle of a slider: a place a press lands, not a number of the game
const sibling = (of: Carried) => (moment: string): LayoutFile | null => FILES.find((c) => c.moment === moment && c.family === of.family && c.size === of.size)?.file ?? null;
/** A file bound as the road binds it: a copy of its elements, the view given, its siblings at hand. */
function shown(of: Carried, view?: SettingsView, alone = false): LayoutElement[] {
  const elements = structuredClone(of.file.elements);
  bind(elements, { screen: screens[0], state: null, ui: freshRunUi(), file: { ...of.file, elements }, ...(alone ? {} : { sibling: sibling(of) }), ...(view ? { view } : {}) } as BindContext);
  return elements;
}
/**
 * A carried file's elements as the binder leaves what is no row's: its rules pointed and its wells lined, and
 * nothing else: a tip over a button stands as the file lays it and no line gives way to it (row O2999 as the lead
 * ruled it; tests/ui/binders/g2-tip-clear.test.ts holds it). A copy; the file stays.
 */
const left = (of: Carried): LayoutElement[] => asLaid(of.file.elements);
const part = (row: LayoutElement, role: string): RowPart | null => kids(row).find((k) => k.role === role) ?? null;
const rowOf = (elements: LayoutElement[], setting: string): LayoutElement | null => rowsOn(elements).find((r) => r.setting === setting)?.row ?? null;
const numberIn = (text: string): number => Number(/\d+(?:\.\d+)?/.exec(text)?.[0]);

/**
 * Whether Reduce Motion holds a row off its first choice as a view stands (`FLASH`; row O2936, the lead's ruling
 * fr7q of Dec 10, 2026, 8:51 PM MT: "ON takes no press while Reduce Motion is active").
 */
const holds = (view: SettingsView | undefined, setting: string): boolean => view !== undefined && setting === FLASH.setting && isCalm(view);
/** The value a row shows of a view: the view's own, but the choice after the first where Reduce Motion holds the row and the player's own is the first. */
function showing(view: SettingsView, setting: string): string | number | undefined {
  const plan = settingRow(setting)!, own = view.values[setting];
  if (plan.kind !== 'choice' || !holds(view, setting)) return own;
  const [first, second] = plan.choices;
  return own === choiceValue(first!) ? choiceValue(second!) : own;
}
/**
 * The value a row shows, read off its own parts; undefined where the row is forced and shows none of its own.
 * `view` is the view the row was bound with, where it was bound: a row Reduce Motion holds (`holds`) marks its
 * start one choice on, its first choice taking no press.
 */
function reading(row: LayoutElement, plan: SettingRow, view?: SettingsView): string | number | undefined {
  if (plan.kind === 'choice') {
    const toggle = part(row, 'toggle'), stepper = part(row, 'stepper');
    if (toggle !== null) {
      const choice = toggle.on === true ? ON : OFF;
      // The word beside the toggle says the same as the toggle.
      expect(kids(row).some((k) => k.text_key === choiceWords(plan, choice)!.key), plan.setting).toBe(true);
      return choiceValue(choice);
    }
    const at = plan.choices.findIndex((c) => { const w = choiceWords(plan, c)!; return w.key === stepper!.text_key && said({ ...stepper!, ...(w.vars ? { vars: w.vars } : {}) }) === said(stepper); });
    expect(at, plan.setting).toBeGreaterThanOrEqual(0);
    // The ends the file marks are the first and the last choice of the plan's order; a row held stands at its start one choice on.
    expect(stepper!.at_start === true, plan.setting).toBe(at <= Number(holds(view, plan.setting)));
    expect(stepper!.at_end === true, plan.setting).toBe(at === plan.choices.length - 1);
    return choiceValue(plan.choices[at]!);
  }
  if (plan.kind !== 'range') return undefined;
  const slider = part(row, 'slider')!;
  if (slider.state === DISABLED) return undefined;
  const value = numberIn(said(kids(row).find((k) => k.role === undefined && k !== kids(row)[0] && (k.text !== undefined || k.text_key !== undefined))!));
  // The slider stands at the share of the range its words say.
  expect(slider.value, plan.setting).toBe(shareOf(plan, value));
  return value;
}
/**
 * A file's elements as the binder leaves them of a view read off the file: the file's own, but where Reduce
 * Motion holds a row (`holds`) and the file shows it at the choice after its first, the arrow toward the first is
 * spent. The planning's forced moment draws that arrow live (the lead, Dec 12, 2026, 4:09 PM MT, row O2936: "THE
 * ARROW SPENT STANDS ... the carried rows of slider_forced_zero are not turned"): the one thing of a composed
 * file the binder does not show as composed. The copy given, changed.
 */
function spent(elements: LayoutElement[], view: SettingsView): LayoutElement[] {
  for (const { row, setting } of rowsOn(elements)) {
    const plan = settingRow(setting)!, stepper = part(row, 'stepper');
    if (plan.kind !== 'choice' || stepper === null || !holds(view, setting)) continue;
    const [, second] = plan.choices;
    if (reading(row, plan) === choiceValue(second!)) stepper.at_start = true;
  }
  return elements;
}
/** The view a composed file shows, read off the file itself. */
function viewOn(elements: LayoutElement[]): SettingsView {
  const values: Record<string, string | number> = {};
  let forced = false;
  for (const { row, setting } of rowsOn(elements)) {
    const plan = settingRow(setting)!;
    if (plan.kind === 'other') continue;
    const value = reading(row, plan);
    if (value === undefined) forced = true; else values[setting] = value;
  }
  return { ...viewOf(values), calm: forced };
}
/** The list the Screen shake row stands in. */
const listOn = (elements: LayoutElement[]): LayoutElement => find(elements, (el) => kids(el).some((r) => r === rowOf(elements, SHAKE.setting)))!;
const APP_OWN = new Set(['scroll', 'focus', 'control']);
/** That list without what the app owns of it: its place of scroll, the ring of focus and the plate under it. */
function listed(elements: LayoutElement[]): unknown {
  const list = structuredClone(listOn(elements));
  for (const row of kids(list)) delete row.part;
  return JSON.parse(JSON.stringify(list, (k, v: unknown) => (APP_OWN.has(k) ? undefined : v)));
}
/** A file that holds a setting's row, and the row's kind of control. */
const holder = (setting: string, role: string): Carried => FILES.find((c) => { const row = rowOf(c.file.elements, setting); return row !== null && part(row, role) !== null && row.state !== DISABLED; })!;

describe('the rows of the Settings, read from the plan', () => {
  it('holds every row of the plan\'s table, each with the default of the data and a label of the text', () => {
    const table = planTable('GAME-PLAN-settings').tables[0]!;
    expect(ROWS.length).toBe(table.rows.length);
    for (const row of ROWS) {
      expect(row.default, row.setting).toBe(settings[row.setting as SettingName].value);
      expect(`menu.settings.${row.setting}.label` in strings, row.setting).toBe(true);
      expect(table.rows.some((cells) => cells.some((c) => c.includes(row.setting)) && cells.includes(row.group)), row.setting).toBe(true);
    }
  });

  it('a range\'s default stands on a step inside its ends; a choice\'s default is one of its choices; a flag is on or off', () => {
    for (const row of ROWS) {
      if (row.kind === 'range') {
        expect(row.least, row.setting).toBeLessThan(row.most);
        expect(onStep(row, Number(row.default)), row.setting).toBe(row.default);
        expect(atShare(row, shareOf(row, Number(row.default))), row.setting).toBe(row.default);
        expect([atShare(row, [].length), atShare(row, [row].length)], row.setting).toEqual([row.least, row.most]);
      } else if (row.kind === 'choice') {
        expect(choiceAt(row, row.default), row.setting).toBeGreaterThanOrEqual(0);
        expect(new Set(row.choices).size, row.setting).toBe(row.choices.length);
        if (row.flag) expect(row.choices, row.setting).toEqual([ON, OFF]);
      }
    }
    // The rows that are neither: no list of the composed files holds a control of theirs.
    for (const row of ROWS.filter((r) => r.kind === 'other')) for (const c of FILES) { const el = rowOf(c.file.elements, row.setting); expect(el === null || (part(el, 'slider') === null && part(el, 'stepper') === null && part(el, 'toggle') === null), `${c.name} ${row.setting}`).toBe(true); }
  });

  it('every choice has its words in the text, one key a choice; a number the plan writes is in the words shown', () => {
    for (const row of ROWS.filter((r): r is ChoiceRow => r.kind === 'choice')) {
      const all = row.choices.map((c) => choiceWords(row, c));
      for (const [i, w] of all.entries()) {
        expect(w, `${row.setting} ${row.choices[i]}`).not.toBeNull();
        expect(w!.key in strings, w!.key).toBe(true);
        if (Number(row.choices[i]) > [].length) expect(words(w!.key, w!.vars), w!.key).toContain(row.choices[i]!);
      }
      expect(new Set(all.map((w) => words(w!.key, w!.vars))).size, row.setting).toBe(row.choices.length);
    }
  });
});

/** The rows whose composed sample is not the default of the data, by moment. A moment not named shows every default. */
const NOT_DEFAULT: Record<string, string[]> = {
  stepper_choice: ['damage_numbers', 'frame_cap'],
  slider_forced_zero: ['screen_shake_pct', 'flashing', 'reduce_motion'],
  // The build's forced lists of the two controller moments say what the planning's forced moment says.
  ...Object.fromEntries(SHAKE.under.map((m) => [`${m}${SHAKE.built}`, ['screen_shake_pct', 'flashing', 'reduce_motion']])),
  text_size_125: ['text_size_pct'],
  text_size_150: ['text_size_pct'],
  // Addendum 065, rule 6 (kit/addenda/065-on-a-computer-the-pointer-aims-the-forward-weapons-from-the-first-ride.md):
  // the data starts this row where the plan did not; the files composed before it show the plan's start.
  group_controls_computer: ['mouse_control_mode'],
  group_controls_keys_only_not_approved: ['mouse_control_mode'],
};

describe('the binder of the Settings\' rows', () => {
  it('is found by its file; every row of every composed file is the binder\'s showing of the values read off it', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    expect(FILES.length).toBeGreaterThan([].length);
    const held = new Set<string>();
    for (const c of FILES) {
      const view = viewOn(c.file.elements);
      expect(uncontrolled(shown(c, view)), c.name).toEqual(spent(left(c), view));
      for (const { setting } of rowsOn(c.file.elements)) held.add(setting);
    }
    // Every row of the plan's table but the hidden one stands in a composed file.
    expect(ROWS.filter((r) => !held.has(r.setting)).map((r) => r.kind)).toEqual(['other']);
  });

  it('a file that holds no row of a setting (the Save group) leaves the binder as it came, whatever the view', () => {
    // (But for a tip over a button, laid clear of the words under it: `left` above.)
    // The Save group's rows are laid before this binder: none is moved here. So it is with the packs' files
    // (the restore row's state laid by the packs' pages), which are held here wherever this folder carries them;
    // where they are carried by the packs alone (src/packs/layouts/settings) they are not this test's to read.
    const bare = FILES.filter((c) => rowsOn(c.file.elements).length === [].length);
    expect(bare.length).toBeGreaterThan([].length);
    const calm = viewOf({ [SHAKE.by]: ON }), other = viewOf({ [NEEDS.by]: NEEDS.choice });
    for (const c of bare) for (const view of [viewOf({}), calm, other, { ...viewOf({}), calm: true }]) {
      expect(shown(c, view), c.name).toEqual(left(c));
      expect(shown(c, view, true), c.name).toEqual(left(c));
    }
    // And the row's control is not this reducer's: a press on it is handed on by the app.
    expect(press(viewOf({}), RESTORE_ROW)).toBeNull();
    expect(DEAD[RESTORE_ROW]).toBeDefined();
  });

  it('bound with the data\'s defaults, a file says what it was composed to say, but for the rows named', () => {
    const differing: Record<string, Set<string>> = {};
    const cut = (elements: LayoutElement[], settings: string[]): LayoutElement[] => { for (const r of rowsOn(elements)) if (settings.includes(r.setting)) { delete r.row.children; delete r.row.state; } return elements; };
    for (const c of FILES) {
      const made = shown(c), mine = rowsOn(made), theirs = rowsOn(c.file.elements);
      expect(mine.map((r) => r.setting), c.name).toEqual(theirs.map((r) => r.setting));
      // The rows whose sample is not the default; each says the default once bound.
      const named = theirs.filter((r) => { const plan = settingRow(r.setting)!; return plan.kind !== 'other' && reading(r.row, plan) !== plan.default; }).map((r) => r.setting);
      for (const setting of named) (differing[c.moment] ??= new Set()).add(setting);
      for (const r of mine) { const plan = settingRow(r.setting)!; if (plan.kind !== 'other') expect(reading(r.row, plan), `${c.name} ${r.setting}`).toBe(plan.default); }
      // Nothing but those rows is changed. (The forced moment takes the plain moment's whole list: see Reduce Motion below.)
      if (!FORCED_MOMENTS.has(c.moment)) expect(cut(uncontrolled(made), named), c.name).toEqual(cut(left(c), named));
    }
    expect(Object.fromEntries(Object.entries(differing).map(([m, s]) => [m, [...s].sort()]))).toEqual(Object.fromEntries(Object.entries(NOT_DEFAULT).map(([m, s]) => [m, [...s].sort()])));
  });

  it('names each row\'s control by its setting: a toggle\'s row, a slider, a stepper\'s two arrows', () => {
    for (const c of FILES.filter((f) => f.size === '')) {
      const made = shown(c), live = pressable(c.file, made);
      for (const { row, setting } of rowsOn(made)) {
        const plan = settingRow(setting)!;
        if (plan.kind === 'other') continue;
        const ids = part(row, 'stepper') !== null ? [lessControl(setting), moreControl(setting)] : [settingControl(setting)];
        const own = part(row, 'toggle') !== null ? row : part(row, 'stepper') ?? part(row, 'slider')!;
        expect(own.control, `${c.name} ${setting}`).toBe(settingControl(setting));
        // A dim row takes no press; a row in sight does.
        if (isDim(viewOf({}), setting)) for (const id of ids) expect(live, `${c.name} ${id}`).not.toContain(id);
      }
    }
  });
});

/** The names and boxes of a list and all it holds, and the height of its rows. */
const shape = (list: LayoutElement): unknown => [(list as LayoutElement & { content_h?: number }).content_h, [...each([list])].map((el) => [el.name, el.box])];
/** The lists with no composed forced row of Screen shake: none, since the build composed the forced list beside a touch device's key legend (`SHAKE.under`). */
const NO_FORCED_ROW: Record<string, string[]> = {};
/** The pair of moments whose list of a file's own kind (forced or plain) is the file's list, box for box: the first of the binder's order; null where none is. */
function pairOf(c: Carried): { plain: Carried; forced: Carried } | null {
  const row = rowOf(c.file.elements, SHAKE.setting)!;
  for (const [p, f] of PAIRS) {
    const at = (moment: string): Carried | undefined => FILES.find((x) => x.moment === moment && x.family === c.family && x.size === c.size);
    const plain = at(p), forced = at(f);
    if (plain === undefined || forced === undefined) continue;
    const kind = row.state === DISABLED ? forced : plain;
    if (JSON.stringify(shape(listOn(c.file.elements))) === JSON.stringify(shape(listOn(kind.file.elements)))) return { plain, forced };
  }
  return null;
}

/** Whether a row says the forced row's words. */
const saysForced = (row: LayoutElement): boolean => kids(row).some((k) => k.text_key === SHAKE.words);
/** The words of a slider's row that are its value. */
const valueWord = (row: LayoutElement): LayoutElement => kids(row).find((k) => k.role === undefined && k !== kids(row)[0] && (k.text !== undefined || k.text_key !== undefined))!;
/** The words of a row that do not fit their room, as the fit test judges them (tests/ui/fit/measure.ts). */
const misfits = (row: LayoutElement, file: LayoutFile): string[] => kids(row).filter((k) => k.style !== undefined && (k.text !== undefined || k.text_key !== undefined) && !judge(k, file, said(k)).fits).map((k) => k.name);
/** The Text sizes above the first, as the rules name them. */
const LARGER = (rules as unknown as { text_scales: number[] }).text_scales.slice([rules].length);
const top = (el: LayoutElement): number => el.box![[el].length]!;
const tall = (el: LayoutElement): number => el.box![el.box!.length - [el].length]!;

describe('Reduce Motion and the dim row', () => {
  it('at the larger Text sizes the forced row is taller: the list is the forced moment\'s whole list, no row on another, every word in its room', () => {
    const calm: SettingsView = { ...viewOf({}), calm: true };
    const value = settingRow(SHAKE.setting) as RangeRow;
    const plainView: SettingsView = { ...viewOf({ [SHAKE.by]: OFF, [SHAKE.setting]: value.least + value.step }), calm: true };
    const families = [...new Set(FILES.map((c) => c.family))];
    expect(LARGER.length).toBeGreaterThan([value].length);
    for (const scale of LARGER) {
      let taller = [].length;
      for (const family of families) for (const [plainMoment, forcedMoment] of PAIRS) {
        const at = (moment: string): Carried | undefined => FILES.find((c) => c.moment === moment && c.family === family && c.file.text_scale === scale);
        const plain = at(plainMoment), forced = at(forcedMoment), who = `${family} ${plainMoment} at ${scale}`;
        // The planning's pair stands in every family; the build's, where the list is another list (the touch shapes).
        if (plainMoment === SHAKE.plain) expect(plain !== undefined && forced !== undefined, who).toBe(true);
        if (plain === undefined || forced === undefined) continue;
        const rowsOf = (elements: LayoutElement[]): LayoutElement[] => kids(listOn(elements));
        const under = (rows: LayoutElement[]): LayoutElement => rows[rows.findIndex((r) => kids(r).some((k) => k.text_key === `menu.settings.${SHAKE.setting}.label`)) + [scale].length]!;
        const made = shown(plain, calm), back = shown(forced, plainView);
        // Reduce Motion going active on the plain moment: the composed forced list, box for box and at its height, read from the file.
        expect(shape(listOn(made)), who).toEqual(shape(listOn(forced.file.elements)));
        expect(listOn(made).box, who).toEqual(listOn(forced.file.elements).box);
        // And going inactive on the forced moment: the composed plain list.
        expect(shape(listOn(back)), who).toEqual(shape(listOn(plain.file.elements)));
        for (const [elements, file] of [[made, forced.file], [back, plain.file]] as const) {
          const rows = rowsOf(elements);
          // No row stands on the row under it.
          rows.forEach((row, i) => { if (i > [].length) expect(top(rows[i - [row].length]!) + tall(rows[i - [row].length]!), `${who} ${row.name}`).toBeLessThanOrEqual(top(row)); });
          // Every word of every row fits its room at this Text size.
          for (const row of rows) expect(misfits(row, file), `${who} ${row.name}`).toEqual([]);
        }
        const shake = rowOf(made, SHAKE.setting)!, was = rowOf(plain.file.elements, SHAKE.setting)!;
        expect(shake.state, who).toBe(DISABLED);
        expect(saysForced(shake), who).toBe(true);
        expect(shake.box, who).toEqual(rowOf(forced.file.elements, SHAKE.setting)!.box);
        // The forced row's words do not fit the plain row's value box at this size: the row cannot be the plain row with other words.
        expect(judge({ ...valueWord(was), text_key: SHAKE.words }, plain.file, words(SHAKE.words)).fits, who).toBe(false);
        if (tall(shake) > tall(was)) {
          taller += [family].length;
          // The one row alone would not do: the taller row in the plain list would stand on the row under it; in the list made the row under it stands clear.
          expect(top(was) + tall(shake), who).toBeGreaterThan(top(under(rowsOf(plain.file.elements))));
          expect(top(shake) + tall(shake), who).toBeLessThanOrEqual(top(under(rowsOf(made))));
          expect((listOn(made) as LayoutElement & { content_h?: number }).content_h, who).not.toBe((listOn(plain.file.elements) as LayoutElement & { content_h?: number }).content_h);
        }
        // Every other row says what the view holds (the Flashing row the choice Reduce Motion holds it at: `showing`).
        for (const r of rowsOn(made)) { const plan = settingRow(r.setting)!; if (r.setting !== SHAKE.setting && plan.kind !== 'other') expect(reading(r.row, plan, calm), `${who} ${r.setting}`).toBe(showing(calm, r.setting)); }
        expect(reading(rowOf(back, SHAKE.setting)!, value), who).toBe(value.least + value.step);
      }
      // At each larger size the forced row is taller in some window.
      expect(taller, String(scale)).toBeGreaterThan([].length);
    }
  });

  it('Reduce Motion active: the Screen shake row is the forced row of its sibling moment, and takes no press', () => {
    const calm: SettingsView = { ...viewOf({}), calm: true };
    expect(isCalm(calm)).toBe(true);
    // The player's own choice wins over the device's.
    expect(isCalm({ ...viewOf({ [SHAKE.by]: OFF }), calm: true })).toBe(false);
    expect(isCalm(viewOf({ [SHAKE.by]: ON }))).toBe(true);
    const value = settingRow(SHAKE.setting) as RangeRow;
    const plainView: SettingsView = { ...viewOf({ [SHAKE.by]: OFF, [SHAKE.setting]: value.least + value.step }), calm: true };
    let seen = [].length, taller = [].length, misfit = [].length;
    const fitting: string[] = [];
    const own: Record<string, Set<string>> = {};
    const under = new Set<string>();
    for (const c of FILES) {
      const row = rowOf(c.file.elements, SHAKE.setting);
      if (row === null) continue;
      const pair = pairOf(c);
      const made = shown(c, calm), back = shown(c, plainView);
      const shake = rowOf(made, SHAKE.setting)!;
      // Reduce Motion active: the row is dim, at none, says the forced words, and takes no press.
      expect(shake.state, c.name).toBe(DISABLED);
      expect(part(shake, 'slider')!.value, c.name).toBe(shareOf(value, value.least));
      if (c.size === '') for (const control of [settingControl, lessControl, moreControl]) expect(pressable(c.file, made), c.name).not.toContain(control(SHAKE.setting));
      // Every other row says what the view holds (the Flashing row the choice Reduce Motion holds it at: `showing`).
      for (const r of rowsOn(made)) { const plan = settingRow(r.setting)!; if (r.setting !== SHAKE.setting && plan.kind !== 'other') expect(reading(r.row, plan, calm), `${c.name} ${r.setting}`).toBe(showing(calm, r.setting)); }
      // The player's own off: the plain row, with the value.
      expect(rowOf(back, SHAKE.setting)!.state, c.name).toBeUndefined();
      expect(reading(rowOf(back, SHAKE.setting)!, value), c.name).toBe(value.least + value.step);
      // The list keeps its own place of scroll, and nothing outside the list is changed.
      for (const elements of [made, back]) {
        expect((listOn(elements) as LayoutElement & { scroll?: number }).scroll, c.name).toBe((listOn(c.file.elements) as LayoutElement & { scroll?: number }).scroll);
        expect(uncontrolled(elements).filter((el) => el.name !== listOn(elements).name), c.name).toEqual(asLaid(c.file.elements).filter((el) => el.name !== listOn(elements).name));
      }
      if (pair !== null) {
        const { plain, forced } = pair;
        // A list of the shape of its own kind's moment is the other moment's whole list, bound with the same view.
        expect(listed(made), c.name).toEqual(listed(shown(forced, calm)));
        expect(listed(back), c.name).toEqual(listed(shown(plain, plainView)));
        expect(uncontrolled(kids(shake)), c.name).toEqual(kids(rowOf(forced.file.elements, SHAKE.setting)!));
        expect(saysForced(shake), c.name).toBe(true);
        // Why the forced list was composed: the forced row's words do not fit the plain row's value box.
        if (!judge({ ...valueWord(rowOf(plain.file.elements, SHAKE.setting)!), text_key: SHAKE.words }, plain.file, words(SHAKE.words)).fits) misfit += [c].length; else fitting.push(c.name);
        // Why the whole list and not the one row: at a larger Text size the forced row is taller than the plain one.
        if (JSON.stringify(rowOf(forced.file.elements, SHAKE.setting)!.box) !== JSON.stringify(rowOf(plain.file.elements, SHAKE.setting)!.box)) taller += [c].length;
        if (plain.moment !== SHAKE.plain) under.add(`${plain.moment} ${c.family}`);
      } else {
        // A list of its own shape has no composed forced row: the plain row is dimmed where it stands, at none, in its own form.
        (own[c.moment] ??= new Set()).add(c.family);
        expect(shape(listOn(made)), c.name).toEqual(shape(listOn(c.file.elements)));
        expect(saysForced(shake), c.name).toBe(false);
        expect(numberIn(said(valueWord(shake))), c.name).toBe(value.least);
      }
      // With no sibling at hand no list is taken: the plain row is dimmed where it stands, the forced row stays the file's.
      const alone = shown(c, row.state === DISABLED ? plainView : calm, true);
      expect(shape(listOn(alone)), c.name).toEqual(shape(listOn(c.file.elements)));
      expect(rowOf(alone, SHAKE.setting)!.state, c.name).toBe(DISABLED);
      expect(saysForced(rowOf(alone, SHAKE.setting)!), c.name).toBe(row.state === DISABLED);
      // Every word of the row as it is shown fits its room, at the file's own Text size.
      for (const elements of [made, back, alone]) expect(misfits(rowOf(elements, SHAKE.setting)!, c.file), c.name).toEqual([]);
      seen += [c].length;
    }
    expect(seen).toBeGreaterThan([].length);
    expect(taller).toBeGreaterThan([].length);
    // No list of the row is left without a composed forced row.
    expect(Object.fromEntries(Object.entries(own).map(([m, f]) => [m, [...f].sort()]))).toEqual(NO_FORCED_ROW);
    // The lists the build composed the forced row for: the list of a controller moment, in each family that has touch.
    expect(under.size).toBeGreaterThan([].length);
    for (const c of OURS.filter((o) => FORCED_MOMENTS.has(o.moment))) expect([...under].some((u) => u.endsWith(` ${c.family}`)), c.name).toBe(true);
    // MEASURED: on no list, at no Text size, do the forced row's words fit the plain row's value box.
    expect(misfit).toBeGreaterThan([].length);
    expect(fitting).toEqual([]);
    for (const control of [settingControl, lessControl, moreControl]) expect(press(calm, control(SHAKE.setting), HALF)).toBeNull();
  }, g2Patience('shakeForcedRow'));

  it('the row that needs another setting is dim with its reason until that setting stands at its choice; nothing in the list moves', () => {
    const boxes = (elements: LayoutElement[]): unknown[] => [...each(elements)].map((el) => el.box);
    const free = viewOf({ [NEEDS.by]: NEEDS.choice });
    expect((settingRow(NEEDS.by) as ChoiceRow).choices).toContain(NEEDS.choice);
    expect(isDim(viewOf({}), NEEDS.setting)).toBe(true);
    expect(press(viewOf({}), settingControl(NEEDS.setting))).toBeNull();
    expect(press(free, settingControl(NEEDS.setting))?.kind).toBe('deed');
    let seen = [].length;
    for (const c of FILES) {
      const row = rowOf(c.file.elements, NEEDS.setting);
      if (row === null) continue;
      const dim = shown(c), live = shown(c, free);
      expect(rowOf(dim, NEEDS.setting)!.state, c.name).toBe(DISABLED);
      expect(find(dim, (el) => el.text_key === NEEDS.reason)!.hidden, c.name).toBeUndefined();
      expect(rowOf(live, NEEDS.setting)!.state, c.name).toBeUndefined();
      expect(part(rowOf(live, NEEDS.setting)!, 'toggle')!.state, c.name).toBeUndefined();
      expect(find(live, (el) => el.text_key === NEEDS.reason)!.hidden, c.name).toBe(true);
      expect(boxes(live), c.name).toEqual(boxes(ruled(c.file.elements)));
      if (c.size === '') {
        expect(pressable(c.file, dim), c.name).not.toContain(settingControl(NEEDS.setting));
        expect(pressable(c.file, live), c.name).toContain(settingControl(NEEDS.setting));
      }
      seen += [c].length;
    }
    expect(seen).toBeGreaterThan([].length);
  });
});

/** The live controls of the Settings that are not a row's: the frame's, each with why this reducer leaves it. */
const DEAD: Record<string, string> = {
  back: 'the road\'s',
  pause: 'the run\'s, under the panel',
  'menu.settings.group_sound': 'a tab: the frame\'s',
  'menu.settings.group_display': 'a tab: the frame\'s',
  'menu.settings.group_danger': 'a tab: the frame\'s',
  'menu.settings.group_controls': 'a tab: the frame\'s',
  'menu.settings.group_gameplay': 'a tab: the frame\'s',
  'menu.settings.group_save': 'a tab: the frame\'s',
  'menu.settings.export': 'the Save group: the frame\'s',
  'menu.settings.import': 'the Save group: the frame\'s',
  'menu.settings.delete': 'the Save group: the frame\'s',
  'menu.settings.credits': 'the Save group: the frame\'s',
  [RESTORE_ROW]: 'the Save group: the frame\'s, by the packs\' pages',
  'menu.save.export_btn': 'the Save group: the frame\'s',
  'menu.save.retry': 'the Save group: the frame\'s',
  'menu.save.take_over': 'the Save group: the frame\'s',
  'menu.settings.key_bindings.label': 'the tapped row that opens the key view: no composed screen of it; the frame\'s',
};

describe('the road of the Settings\' rows', () => {
  /** The step of a press, which is a deed that sets the one value and stays. */
  function set(view: SettingsView, control: string, along?: number): SettingsView {
    const step = press(view, control, along);
    expect(step?.kind, control).toBe('deed');
    if (step?.kind !== 'deed') throw new Error(control);
    expect(step.then).toBe('stay');
    const setting = step.deed['setting'] as string;
    expect(step.deed).toEqual({ type: SET, setting, value: step.view.values[setting] });
    // The one value changes, and no other.
    expect({ ...step.view, values: { ...step.view.values, [setting]: view.values[setting] } }).toEqual(view);
    expect(step.view.values[setting]).not.toBe(view.values[setting]);
    // The view made again of the values after the deed is the step's.
    expect(viewOf(step.view.values, view)).toEqual(step.view);
    return step.view;
  }
  /** What every row of a file reads, bound with a view. */
  const readings = (of: Carried, view: SettingsView): Record<string, string | number | undefined> => Object.fromEntries(rowsOn(shown(of, view)).filter((r) => settingRow(r.setting)!.kind !== 'other').map((r) => [r.setting, reading(r.row, settingRow(r.setting)!, view)]));
  /** The row shows the view's value, and every other row what it showed. */
  function shows(of: Carried, was: SettingsView, now: SettingsView, setting: string): void {
    const before = readings(of, was), after = readings(of, now);
    expect(after[setting], `${of.name} ${setting}`).toBe(showing(now, setting));
    // Reduce Motion is the one setting that changes another row: the Screen shake row it forces, and the Flashing row it holds (`FLASH`).
    const forces = setting === SHAKE.by ? { [SHAKE.setting]: before[SHAKE.setting], [FLASH.setting]: before[FLASH.setting] } : {};
    expect({ ...after, ...forces, [setting]: before[setting] }, `${of.name} ${setting}`).toEqual(before);
  }

  it('a toggle\'s row turns it, and turns it back', () => {
    const flags = ROWS.filter((r): r is ChoiceRow => r.kind === 'choice' && r.flag);
    expect(flags.length).toBeGreaterThan([].length);
    for (const row of flags) {
      const of = holder(row.setting, 'toggle') ?? FILES.find((c) => rowOf(c.file.elements, row.setting) !== null)!;
      const first = row.setting === NEEDS.setting ? viewOf({ [NEEDS.by]: NEEDS.choice }) : viewOf({});
      const turned = set(first, settingControl(row.setting));
      expect(turned.values[row.setting]).toBe(row.choices.find((c) => c !== first.values[row.setting]));
      shows(of, first, turned, row.setting);
      expect(set(turned, settingControl(row.setting))).toEqual(first);
      // A toggle has no arrows to miss: its row is the one touch thing.
      expect(part(rowOf(of.file.elements, row.setting)!, 'toggle'), row.setting).not.toBeNull();
    }
  });

  it('a stepper\'s arrows walk its choices in the plan\'s order and stop at its two ends', () => {
    const steppers = ROWS.filter((r): r is ChoiceRow => r.kind === 'choice' && !r.flag);
    expect(steppers.length).toBeGreaterThan([].length);
    for (const row of steppers) {
      const of = holder(row.setting, 'stepper');
      let view = viewOf({ [row.setting]: choiceValue(row.choices[0]!) });
      expect(press(view, lessControl(row.setting)), row.setting).toBeNull();
      // The plate between the arrows takes no press.
      expect(press(view, settingControl(row.setting)), row.setting).toBeNull();
      for (const choice of row.choices.slice([row].length)) {
        const next = set(view, moreControl(row.setting));
        expect(next.values[row.setting], row.setting).toBe(choiceValue(choice));
        shows(of, view, next, row.setting);
        view = next;
      }
      expect(press(view, moreControl(row.setting)), row.setting).toBeNull();
      for (const choice of row.choices.slice().reverse().slice([row].length)) {
        view = set(view, lessControl(row.setting));
        expect(view.values[row.setting], row.setting).toBe(choiceValue(choice));
      }
      expect(press(view, lessControl(row.setting)), row.setting).toBeNull();
    }
  });

  // Row O2936 (the lead's ruling fr7q of Dec 10, 2026, 8:51 PM MT: the row "shows the reduced value ...; ON takes no
  // press while Reduce Motion is active; OFF can always be chosen; the saved choice returns when Reduce Motion ends";
  // and of Dec 12, 2026, 4:09 PM MT: "the row shows the plain word of the value in force ... with NO mark"; "THE
  // ARROW SPENT STANDS"). tests/app/flashing-row-under-reduce-motion.test.ts (floor reader 7's) holds it on the
  // page; this holds the binder and its reducer in every composed file that has the row.
  it('Reduce Motion active: the Flashing row shows the choice after its first by its plain word, the arrow toward the first spent; the view keeps the player\'s own', () => {
    const plan = settingRow(FLASH.setting) as ChoiceRow;
    expect(FLASH.by).toBe(SHAKE.by);
    expect(plan.kind).toBe('choice');
    const [first, second] = plan.choices, last = plan.choices[plan.choices.length - [plan].length]!;
    expect(new Set([first, second, last]).size).toBe(plan.choices.length);
    const own = viewOf({ [FLASH.setting]: choiceValue(first!) });
    const calm: SettingsView = { ...own, calm: true }, word = choiceWords(plan, second!)!;
    expect(isCalm(calm)).toBe(true);
    let seen = [].length;
    for (const c of FILES) {
      if (rowOf(c.file.elements, FLASH.setting) === null) continue;
      const made = shown(c, calm), stepper = part(rowOf(made, FLASH.setting)!, 'stepper')!;
      // The value in force, with its start one choice on (`reading`), said by the choice's own key and no words beside it: no mark.
      expect(reading(rowOf(made, FLASH.setting)!, plan, calm), c.name).toBe(choiceValue(second!));
      expect([stepper.text_key, stepper.text], c.name).toEqual([word.key, undefined]);
      expect(stepper.at_start, c.name).toBe(true);
      // The step toward the first choice takes no press on the composed screen; the step toward the last does.
      if (c.size === '') {
        expect(pressable(c.file, made), c.name).not.toContain(lessControl(FLASH.setting));
        expect(pressable(c.file, made), c.name).toContain(moreControl(FLASH.setting));
      }
      // Not active: the same file says the player's own, the first, as a row does.
      expect(reading(rowOf(shown(c, own), FLASH.setting)!, plan, own), c.name).toBe(choiceValue(first!));
      // The player's own off of Reduce Motion wins over the device: the row is not held.
      const free: SettingsView = { ...viewOf({ [FLASH.setting]: choiceValue(first!), [FLASH.by]: OFF }), calm: true };
      expect(reading(rowOf(shown(c, free), FLASH.setting)!, plan, free), c.name).toBe(choiceValue(first!));
      seen += [c].length;
    }
    expect(seen).toBeGreaterThan([].length);
    // The reducer: no press toward the first; the plate between the arrows takes none; the last can be chosen.
    expect(press(calm, lessControl(FLASH.setting))).toBeNull();
    expect(press(calm, settingControl(FLASH.setting))).toBeNull();
    const none = set(calm, moreControl(FLASH.setting));
    expect(none.values[FLASH.setting]).toBe(choiceValue(last));
    expect(press(none, moreControl(FLASH.setting))).toBeNull();
    // Back from the last while Reduce Motion is active: the choice after the first, the player's own from then on, and no further.
    const back = set(none, lessControl(FLASH.setting));
    expect(back.values[FLASH.setting]).toBe(choiceValue(second!));
    expect(press(back, lessControl(FLASH.setting))).toBeNull();
    // The view keeps the player's own first choice while the row shows the second: it returns by itself when Reduce Motion ends.
    expect(calm.values[FLASH.setting]).toBe(choiceValue(first!));
    expect(showing(calm, FLASH.setting)).toBe(choiceValue(second!));
    expect(showing({ ...calm, calm: false }, FLASH.setting)).toBe(choiceValue(first!));
    // Not active, the first choice takes a press again from the second.
    expect(set({ ...back, calm: false }, lessControl(FLASH.setting)).values[FLASH.setting]).toBe(choiceValue(first!));
  });

  it('a slider takes the value where a press lands, steps by its step, and stops at its two ends', () => {
    const sliders = ROWS.filter((r): r is RangeRow => r.kind === 'range');
    expect(sliders.length).toBeGreaterThan([].length);
    for (const row of sliders) {
      const of = holder(row.setting, 'slider');
      const start = viewOf({ [row.setting]: atShare(row, HALF) });
      // A press with no place along the slider sets nothing; a press where the slider stands sets nothing.
      expect(press(start, settingControl(row.setting)), row.setting).toBeNull();
      expect(press(start, settingControl(row.setting), HALF), row.setting).toBeNull();
      const least = set(start, settingControl(row.setting), [].length);
      expect(least.values[row.setting], row.setting).toBe(row.least);
      shows(of, start, least, row.setting);
      expect(press(least, lessControl(row.setting)), row.setting).toBeNull();
      let view = least, steps = [].length;
      while (view.values[row.setting] !== row.most) {
        const next = set(view, moreControl(row.setting));
        expect(Number(next.values[row.setting]), row.setting).toBeCloseTo(Number(view.values[row.setting]) + row.step, row.decimals);
        shows(of, view, next, row.setting);
        view = next;
        steps += [row].length;
      }
      expect(steps, row.setting).toBe(Math.round((row.most - row.least) / row.step));
      expect(press(view, moreControl(row.setting)), row.setting).toBeNull();
      expect(set(least, settingControl(row.setting), [row].length)).toEqual(view);
      expect(set(view, lessControl(row.setting)).values[row.setting], row.setting).toBe(onStep(row, row.most - row.step));
    }
  });

  it('every live control of every composed moment is a row\'s, taken by the reducer or at its end, or is named DEAD', () => {
    for (const c of FILES.filter((f) => f.size === '')) {
      const view = viewOn(c.file.elements), live = pressable(c.file, shown(c, view));
      const left = unanswered(live, (id) => press(view, id, HALF) ?? press(view, id, [].length), DEAD);
      // What is left is a stepper's arrow at the end its value stands at, or a slider with one place... none.
      for (const id of left) {
        const row = ROWS.find((r) => id === lessControl(r.setting) || id === moreControl(r.setting));
        expect(row?.kind, `${c.name} ${id}`).toBe('choice');
        const at = choiceAt(row as ChoiceRow, view.values[row!.setting]!);
        expect(id, `${c.name} ${id}`).toBe(at === 0 ? lessControl(row!.setting) : moreControl(row!.setting));
        expect([0, (row as ChoiceRow).choices.length - 1], `${c.name} ${id}`).toContain(at);
      }
    }
    // No control of another screen is this reducer's.
    for (const id of Object.keys(DEAD)) expect(press(viewOf({}), id), id).toBeNull();
  });
});

describe('the Controls group the build composed for the row that opens the key view (not approved)', () => {
  /** The row's key, as the DEAD list names it: the one row of the Controls group that is no setting's control. */
  const OPENS = Object.keys(DEAD).find((id) => id.endsWith('.label'))!;
  const holds = (c: Carried): boolean => find(c.file.elements, (el) => el.text_key === OPENS) !== null;
  const controls = (c: Carried): boolean => rowsOn(c.file.elements).some((r) => settingRow(r.setting)!.group === settingRow(NEEDS.setting)!.group);
  const PHONES = [...new Set(FILES.filter((c) => controls(c) && !c.moment.endsWith(BUILT)).map((c) => c.family))].filter((family) => !FILES.some((c) => c.family === family && !c.moment.endsWith(BUILT) && holds(c)));

  it('no file of the planning shows the row on a phone; a built Controls group shows it on each, at every Text size, beside the rows of what is attached', () => {
    expect(OPENS in strings).toBe(true);
    expect(PHONES.length).toBeGreaterThan([].length);
    const ours = OURS.filter((c) => controls(c) && !FILES.some((o) => !o.moment.endsWith(BUILT) && o.family === c.family && o.size === c.size && JSON.stringify(o.file) === JSON.stringify(c.file)));
    // THE GUARD of the line above (the lead's pr532; not approved). The list leaves out a built form the carry laid, byte for byte,
    // under a name of the planning's: there it is the planning's moment of this group (FILES), and tests/ui/touch-rows-carried.test.ts
    // holds it. CARRY.json, which the line above does not read, is asked: the forms left out are the built forms of this group whose
    // moment it names in place of a planning's (`inPlace`), each of them and no other.
    const placed: string[] = Object.values(carry.inPlace.settings);
    expect(OURS.filter((c) => controls(c) && !ours.includes(c)).map((c) => c.name)).toEqual(OURS.filter((c) => controls(c) && placed.includes(c.moment)).map((c) => c.name));
    expect(ours.length).toBeGreaterThan([].length);
    // THE COUNT of the list (the lead's pr542 (6); row O4455; not approved). The guard above asks CARRY.json, and CARRY.json, the
    // carry's own list and the bytes all follow a pair: were a moment of this group named in place and laid, each of them agrees
    // and the list is shorter in silence. So the count is read from the build's own forms by the row itself: the list holds as
    // many forms as the build composed with the row for this group, less those that lie, byte for byte, under a name of the
    // planning's whose moment bears the row itself in a window that is still the planning's own bytes (the planning shows it there).
    const bears = OURS.filter((c) => controls(c) && holds(c));
    const planShows = bears.filter((c) => FILES.some((o) => !o.moment.endsWith(BUILT) && o.family === c.family && o.size === c.size && JSON.stringify(o.file) === JSON.stringify(c.file) && FILES.some((p) => !p.moment.endsWith(BUILT) && p.moment === o.moment && holds(p) && !OURS.some((b) => JSON.stringify(b.file) === JSON.stringify(p.file)))));
    expect(ours.length).toBe(bears.length - planShows.length);
    for (const c of ours) expect(holds(c), c.name).toBe(true);
    for (const family of PHONES) for (const size of new Set(FILES.map((c) => c.size))) {
      const here = ours.filter((c) => c.family === family && c.size === size);
      // Two lists: one with the rows a keyboard adds to touch, one with the controller's rows too.
      expect(new Set(here.map((c) => rowsOn(c.file.elements).length)).size, `${family} ${size}`).toBe([family, size].length);
      for (const c of here) {
        // Every row the planning's touch list of this family holds stands in the built one, in its order, before the row.
        const touch = FILES.filter((o) => !o.moment.endsWith(BUILT) && controls(o) && o.family === family && o.size === size);
        const mine = rowsOn(c.file.elements).map((r) => r.setting);
        const set = mine.filter((setting) => settingRow(setting)!.kind !== 'other');
        expect(touch.some((o) => JSON.stringify(rowsOn(o.file.elements).map((r) => r.setting)) === JSON.stringify(set)), c.name).toBe(true);
        // The row that opens the key view is the last, after them.
        expect(mine.slice(set.length).length, c.name).toBe([c].length);
      }
    }
  });

  it('the row takes a press where it stands in sight, and the press is not this reducer\'s', () => {
    const live = OURS.filter((c) => controls(c) && c.size === '' && pressable(c.file, shown(c)).includes(OPENS));
    expect(live.length).toBeGreaterThan([].length);
    expect(press(viewOf({}), OPENS)).toBeNull();
  });
});
