// The Settings screen's rows (game-plan/GAME-PLAN-settings.md l.26 to l.58; game-plan/SCREENS-menus.md,
// Settings): each row of a group's list shows the value the view holds of its setting. A row is found by
// its label's text key (`menu.settings.<setting>.label`), which every row of the composed files bears; what
// kind of row it is, its choices and its range are the plan's table (src/ui/settings-rows.ts). The tabs,
// Back and the Save group's rows are not this file's; the Save status row under a trouble of the save is laid
// by a helper of its own (src/ui/save-status-row.ts). See src/ui/bind.ts for a binder's shape.
// The view's `save` is that trouble, as the app tells it; none where the page saves.
import { strings } from '../../data/index';
import { bindHud, each, kids } from '../bind';
import type { BindContext, Binder } from '../bind';
import { STEPPER_ENDS } from '../compose';
import type { LayoutElement } from '../layouts';
import type { Step } from '../road';
import { atShare, choiceAt, choiceValue, flagWords, onStep, settingRow, settingRows, shareOf } from '../settings-rows';
import type { ChoiceRow, RangeRow, SettingRow } from '../settings-rows';
import { hasWords, words } from '../words';
import { layLinedWells } from '../lined-well';
import { layPointedRules } from '../pointed-rule';
import { laySaveStatus } from '../save-status-row';
import type { Banner } from './g2/trouble';
import { viewIn } from './g2/view';
import { DEVICE_PARTS, bindDeviceCaps, capHolders, deviceMoment } from '../device-caps';

export const screens = ['settings'] as const;

/** What the composed files say of a row beyond a LayoutElement's own fields: a toggle's side, a slider's share, a stepper's ends. */
type RowPart = LayoutElement & { on?: boolean; value?: number; at_start?: boolean; at_end?: boolean; free?: boolean };

/**
 * What the screen shows. `values` holds every setting of the plan's table. `calm` is what the device asks of
 * motion, which the app gives; the player's own on or off wins over it (GAME-PLAN-settings.md l.89).
 */
export interface SettingsView { values: Record<string, string | number>; calm: boolean; save?: Banner | undefined }
/** The deed a press asks: the one value set. */
export const SET = 'set';
const PREFIX = 'setting:';
export const settingControl = (setting: string): string => `${PREFIX}${setting}`;
const [LESS, MORE] = STEPPER_ENDS;
export const lessControl = (setting: string): string => `${PREFIX}${setting}:${LESS}`;
export const moreControl = (setting: string): string => `${PREFIX}${setting}:${MORE}`;

const LABEL = /^menu\.settings\.(\w+)\.label$/;
const CHOICE = 'menu.settings.choice.';
/**
 * The slider that Reduce Motion forces to none, the setting that asks it, and the two moments that hold its two
 * rows (GAME-PLAN-settings.md l.93, the table L93). `under` are the moments whose list is another list on a touch
 * shape (it stands over the key legend of a controller); the forced list of each is the moment the build composed
 * itself, named by `built` (pipeline/compose/moments/settings.py; not approved).
 */
export const SHAKE = {
  setting: 'screen_shake_pct', by: 'reduce_motion', forced: 'slider_forced_zero', plain: 'group_display', words: 'menu.settings.shake_reduced',
  under: ['focus_group_tab', 'focus_rail_and_row'], built: '_forced_zero_not_approved',
} as const;
/**
 * The moments that hold the Screen shake row's two forms, pair by pair: [the plain list's, the forced list's].
 * After the screen's own pairs, the pair of each for each device: a screen bound on the moment the data's builder
 * laid for a device (src/ui/device-caps.ts `screenElements`) takes its forced list from that device's moment of
 * the forced list (`deviceMoment` names both; a pair whose files are not carried is asked for and not found).
 * PICK J57 (game-plan/GAME-PLAN-settings.md l.254 and LR402 name the caps of a device and no pair of its moments): the devices' pairs stand after the screen's own. To undo: `own` alone.
 */
export const shakePairs = (): (readonly [string, string])[] => {
  const own: (readonly [string, string])[] = [[SHAKE.plain, SHAKE.forced], ...SHAKE.under.map((m) => [m, `${m}${SHAKE.built}`] as const)];
  return [...own, ...(Object.keys(DEVICE_PARTS) as (keyof typeof DEVICE_PARTS)[]).flatMap((by) => own.map(([plain, forced]) => [deviceMoment(plain, by), deviceMoment(forced, by)] as const))];
};
/** The row that is dim unless another setting stands at one choice, and its reason line (GAME-PLAN-settings.md l.50, LR399). */
export const NEEDS = { setting: 'mouse_steer_hold_required', by: 'mouse_control_mode', choice: 'steer', reason: 'menu.settings.needs_steer' } as const;
const DISABLED = 'disabled';
/**
 * The choice row Reduce Motion holds at its second choice, and the setting that asks it (GAME-PLAN-settings.md
 * l.36: "Defaults to `reduced` under Reduce Motion unless set `off`"; l.96: "Defaults `flashing` to `reduced` (if
 * player had `on`; keeps `off` if player chose `off`)"). The lead's ruling fr7q of Dec 10, 2026, 8:51 PM MT (row
 * O2936), as tests/app/flashing-row-under-reduce-motion.test.ts quotes it: the row "shows the reduced value,
 * marked as the shakes row is marked; ON takes no press while Reduce Motion is active; OFF can always be chosen;
 * the saved choice returns when Reduce Motion ends." The places are the plan's own order of the row's choices
 * (src/ui/settings-rows.ts): the first is all of it, the second the reduced.
 * RULED (the lead, Dec 12, 2026, 4:09 PM MT): the made line of the mark fits in none of the Settings files, so the
 * row shows the plain word of the value in force (menu.settings.choice.reduced) with NO mark. PICKS that stand:
 * (c) the view's value stays the player's own throughout, so it returns by itself when Reduce Motion ends;
 * (d) stepping back from the last choice while Reduce Motion is active gives the second, his own from then on.
 * To undo: FLASH, calmHolds, shownAt and their uses in lay and press.
 */
export const FLASH = { setting: 'flashing', by: SHAKE.by } as const;

/** The view of a set of values: each setting the values lack stands at its default. */
export function viewOf(values: Record<string, string | number>, was?: SettingsView): SettingsView {
  const all: Record<string, string | number> = {};
  for (const row of settingRows()) all[row.setting] = values[row.setting] ?? row.default;
  return { values: all, calm: was?.calm ?? false };
}
const valueOf = (view: SettingsView, row: SettingRow): string | number => view.values[row.setting] ?? row.default;

/** Whether Reduce Motion is active: the player's on or off, else what the device asks (GAME-PLAN-settings.md l.89). */
export function isCalm(view: SettingsView): boolean {
  const [on, off] = flagWords(), asked = String(view.values[SHAKE.by] ?? '');
  return asked === on ? true : asked === off ? false : view.calm;
}
/** Whether a row takes no press as the view stands. */
export function isDim(view: SettingsView, setting: string): boolean {
  if (setting === SHAKE.setting) return isCalm(view);
  if (setting === NEEDS.setting) return String(view.values[NEEDS.by] ?? '') !== NEEDS.choice;
  return false;
}
/** Whether Reduce Motion holds a choice row off its first choice as the view stands (FLASH). */
const calmHolds = (view: SettingsView, plan: ChoiceRow): boolean => plan.setting === FLASH.setting && plan.choices.length > 1 && isCalm(view);
/** The place among its choices a choice row shows: the player's own, but the second where Reduce Motion holds the row and his own is the first. */
function shownAt(view: SettingsView, plan: ChoiceRow): number {
  const at = choiceAt(plan, valueOf(view, plan));
  return at === 0 && calmHolds(view, plan) ? 1 : at;
}
/**
 * The text key and blanks of a choice: `menu.settings.choice.<word>`; or the one key of the choices that ends
 * `_<word>` (text_100, fps_60, palette_default), the word as the plan writes it or as its number (delay_0);
 * or the one key whose words hold the blank `{<unit>}`, filled with the choice as the plan writes it.
 */
export function choiceWords(row: ChoiceRow, choice: string): { key: string; vars?: Record<string, string> } | null {
  if (hasWords(`${CHOICE}${choice}`)) return { key: `${CHOICE}${choice}` };
  const keys = Object.keys(strings).filter((k) => k.startsWith(CHOICE));
  for (const tail of [choice, String(Number(choice))]) {
    const ending = keys.filter((k) => k.endsWith(`_${tail}`));
    if (ending.length === 1) return { key: ending[0]! };
  }
  const blank = keys.filter((k) => (strings as Record<string, string>)[k]!.includes(`{${row.unit}}`));
  return blank.length === 1 ? { key: blank[0]!, vars: { [row.unit]: choice } } : null;
}

/** The words an element shows as the file has it. */
const shownOn = (el: LayoutElement): string => (el.text_key !== undefined ? words(el.text_key, el.vars) : el.text ?? '');
/** The words of a slider's value in the form the file writes its sample in ("80%", "0.14"): the sample, with its number the value's, to the step's decimals. */
const rangeWords = (row: RangeRow, value: number, sample: LayoutElement): string => shownOn(sample).replace(/\d+(?:\.\d+)?/, onStep(row, value).toFixed(row.decimals));

const settingOf = (el: LayoutElement): string | null => LABEL.exec(el.text_key ?? '')?.[1] ?? null;
/** The rows of a file's lists: each element that holds a setting's label, by its setting. */
export function rowsOn(elements: LayoutElement[]): { row: LayoutElement; setting: string }[] {
  const out: { row: LayoutElement; setting: string }[] = [];
  for (const el of each(elements)) for (const k of kids(el)) { const setting = settingOf(k); if (setting !== null) out.push({ row: el, setting }); }
  return out;
}
const part = (row: LayoutElement, role: string): RowPart | null => kids(row).find((k) => k.role === role) ?? null;
/** The words of a row that are not its label: a toggle's word, a slider's value. */
const wordOf = (row: LayoutElement): RowPart | null => kids(row).find((k) => k.role === undefined && settingOf(k) === null && (k.text_key !== undefined || k.text !== undefined)) ?? null;
const flag = (el: RowPart, name: 'at_start' | 'at_end', on: boolean): void => { if (on) el[name] = true; else delete el[name]; };
const dim = (el: LayoutElement | null, on: boolean): void => { if (el === null) return; if (on) el.state = DISABLED; else if (el.state === DISABLED) delete el.state; };

/** Lay one row's value on it. */
function lay(row: LayoutElement, plan: SettingRow, view: SettingsView): void {
  const value = valueOf(view, plan), off = isDim(view, plan.setting);
  if (plan.kind === 'choice') {
    const at = shownAt(view, plan), said = at < 0 ? null : choiceWords(plan, plan.choices[at]!);
    const toggle = part(row, 'toggle'), stepper = part(row, 'stepper');
    if (toggle !== null) {
      toggle.on = at === 0;
      const word = wordOf(row);
      if (word !== null && said !== null) word.text_key = said.key;
      row.control = settingControl(plan.setting);
      dim(row, off); dim(toggle, off);
    } else if (stepper !== null) {
      if (said !== null) { stepper.text_key = said.key; if (said.vars) stepper.vars = said.vars; else delete stepper.vars; }
      // A value shown that is not the player's own (FLASH) is said by the plain word of the value in force, with NO mark (the lead, Dec 12, 4:09 PM MT): the key's words alone.
      // The first choice takes no press while Reduce Motion holds the row: the arrow toward it is spent from the second on.
      flag(stepper, 'at_start', at === 0 || (at === 1 && calmHolds(view, plan)));
      flag(stepper, 'at_end', at === plan.choices.length - 1);
      stepper.control = settingControl(plan.setting);
    }
  } else if (plan.kind === 'range') {
    const slider = part(row, 'slider'), word = wordOf(row);
    if (slider === null) return;
    slider.control = settingControl(plan.setting);
    const forcedForm = word?.text_key === SHAKE.words;
    // The forced row says its own words and stands at none: it is the file's, whole. So is a forced row no sibling could change for the plain one.
    if (forcedForm) return;
    // Every composed list of the row has its forced list (see shakeList), so this is met only where no sibling is at
    // hand: a file bound by hand, or the page before the sibling's file has come (src/ui/bind.ts: the screen is laid
    // again when it has). PICK (GAME-PLAN-settings.md l.93: "Slider shows `0 (Reduce Motion)`"; the lead's ruling of
    // Dec 3, 2026, 1:37 AM MT on a thing with no composed form): there the plain row is dim and at none, its value in
    // the row's own form. The forced row's words are not laid on it: MEASURED, they do not fit the plain row's value
    // box (tests/ui/binders/settings.test.ts).
    if (off) { dim(row, true); dim(slider, true); }
    const at = off ? plan.least : Number(value);
    slider.value = shareOf(plan, at);
    // A value the sample already says stays the sample's own element, key and all.
    if (word !== null) { const said = rangeWords(plan, at, word); if (said !== shownOn(word)) { delete word.text_key; delete word.vars; word.text = said; word.free = true; } }
  }
}

/** The list a setting's row stands in. */
const listOf = (elements: LayoutElement[], setting: string): LayoutElement | null => {
  for (const el of each(elements)) if (kids(el).some((row) => kids(row).some((k) => settingOf(k) === setting))) return el;
  return null;
};
/** What a list bears beyond a LayoutElement's own fields: the height of all its rows, and where the app has scrolled it. */
type ListPart = LayoutElement & { content_h?: number };
/** What a row bears of the app's focus ring. */
type Ringed = LayoutElement & { focus?: boolean };

/** Whether two lists are one shape: the same elements in the same boxes, and the same height of rows. */
const sameShape = (a: ListPart, b: ListPart): boolean => a.content_h === b.content_h && JSON.stringify([...each([a])].map((el) => [el.name, el.box])) === JSON.stringify([...each([b])].map((el) => [el.name, el.box]));

/**
 * The Screen shake row as Reduce Motion asks it. The forced row is not the plain row with other words: its
 * boxes differ, and at the larger Text sizes its words wrap, the row is taller and every row under it stands
 * lower. So the list takes the rows, the box and the height of the moment that holds the row wanted (the
 * same family and Text size), and keeps its own place of scroll and its own ring of focus; the values are
 * laid on those rows after. It does so only where the list is, box for box, the list of a moment of its own
 * kind: the pairs of `shakePairs` are tried in their order (the list beside a touch device's key legend is the
 * list of the two controller moments, whose forced lists the build composed). With no sibling given (a test
 * that binds a file by hand) nothing is known of either; there `lay` dims the row it has, at none.
 */
function shakeList(elements: LayoutElement[], view: SettingsView, ctx: BindContext): void {
  const list: ListPart | null = listOf(elements, SHAKE.setting);
  const row = list === null ? null : kids(list).find((r) => kids(r).some((k) => settingOf(k) === SHAKE.setting)) ?? null;
  const want = isCalm(view);
  if (list === null || row === null || (row.state === DISABLED) === want) return;
  const listIn = (moment: string): ListPart | null => { const file = ctx.sibling?.(moment) ?? null; return file === null ? null : listOf(file.elements, SHAKE.setting); };
  let from: ListPart | null = null;
  for (const [plain, forced] of shakePairs()) {
    const own = listIn(want ? plain : forced), other = listIn(want ? forced : plain);
    if (own !== null && other !== null && other.name === list.name && sameShape(list, own)) { from = other; break; }
  }
  if (from === null) return;
  const ring = new Map(rowsOn([list]).map((r) => [r.setting, r.row as Ringed]));
  list.children = structuredClone(kids(from));
  if (from.box !== undefined) list.box = [...from.box];
  if (from.content_h !== undefined) list.content_h = from.content_h; else delete list.content_h;
  for (const { row: made, setting } of rowsOn([list])) {
    const was = ring.get(setting), now = made as Ringed;
    if (was?.focus !== undefined) now.focus = was.focus; else delete now.focus;
    if (was?.part !== undefined) now.part = was.part; else delete now.part;
  }
}

const bindRows: Binder = (elements, ctx) => {
  // Over a paused ride the Save group's file carries the HUD under its dim (the computer, the iPad, the upright
  // phone): it says the ride's own readings, by the HUD's own hand, as under Pause (the sample keeper's measure
  // of Dec 10, 2026; tests/ui/binders/settings-hud.test.ts). A file that holds no HUD is not touched by it.
  if (ctx.state !== null) bindHud(elements, ctx.state);
  const view = viewIn<SettingsView>(ctx) ?? viewOf({});
  shakeList(elements, view, ctx);
  for (const { row, setting } of rowsOn(elements)) {
    const plan = settingRow(setting);
    if (plan === null || plan.kind === 'other') continue;
    lay(row, plan, view);
  }
  // PICK (game-plan/GAME-PLAN-settings.md l.50, LR399: the row is "dimmed with" its reason line and "nothing in the
  // list moves when the mode changes"; what the line does while the row is live is not said): the reason line
  // shows while the row is dim and is left out while it is live; its place stays empty.
  for (const el of each(elements)) if (el.text_key === NEEDS.reason) { if (isDim(view, NEEDS.setting)) delete el.hidden; else el.hidden = true; }
};
/**
 * THE POINTED RULE (the look sample's lines chest 281 and defeat 98; src/ui/pointed-rule.ts): after the tree is
 * laid, every rule of it that stands in for the kit's pointed divider is the kit's three parts, in its own box.
 * PICK (rule 24; the list names the line on the chest and on Defeat, and names none for the heads of Pause, its
 * prompts and Settings, which hold the same rule by code): every screen G2 binds lays it alike, so that a head's
 * rule is one look from the Pause to the Defeat of one ride.
 * THE LINED WELL (the look sample's line settings 172; src/ui/lined-well.ts): every well by code of the tree is the kit's row, in its own box.
 */
export const bind: Binder = (elements, ctx) => {
  // THE LEGEND'S CAPS ARE THE DEVICE'S USED LAST (floor reader 7's fault 47, row O3150; src/ui/device-caps.ts): the keys' as the plain list lays them, a controller's as the list under its focus does.
  bindDeviceCaps(capHolders(elements), ctx, { keys: SHAKE.plain, pad: SHAKE.under[0] });
  bindRows(elements, ctx);
  laySaveStatus(elements, viewIn<SettingsView>(ctx)?.save, ctx);
  layPointedRules(elements);
  layLinedWells(elements);
};

/** The setting and the end a control names; null where it is not a row's. */
function named(control: string): { plan: SettingRow; end: string | null } | null {
  if (!control.startsWith(PREFIX)) return null;
  const [setting, end] = control.slice(PREFIX.length).split(':');
  const plan = settingRow(setting ?? '');
  return plan === null || (end !== undefined && end !== LESS && end !== MORE) ? null : { plan, end: end ?? null };
}

/**
 * A press on a row. A toggle's row turns it; a stepper's or a slider's `:less` and `:more` step it; a press on
 * a slider sets it where the press landed (`along`, from its left end to its right, none to all). Each asks
 * the one value set, and the screen stays. Null where the row is dim, or the value would not change.
 * PICK (game-plan/GAME-PLAN-settings.md l.26 to l.58 names no way round; the composed files mark a stepper's
 * first and last choice, `at_start` and `at_end`): a stepper and a slider stop at their ends.
 * A row Reduce Motion holds (FLASH) steps from the place it shows, and its first choice takes no press meanwhile.
 */
export function press(view: SettingsView, control: string, along?: number): Step<SettingsView> | null {
  const hit = named(control);
  if (hit === null || hit.plan.kind === 'other' || isDim(view, hit.plan.setting)) return null;
  const { plan, end } = hit, now = valueOf(view, plan);
  let next: string | number | null = null;
  if (plan.kind === 'choice') {
    const at = shownAt(view, plan), least = calmHolds(view, plan) ? 1 : 0;
    const to = plan.flag && end === null ? (at === 0 ? 1 : 0) : end === LESS ? at - 1 : end === MORE ? at + 1 : -1;
    if (at >= 0 && to >= least && to < plan.choices.length) next = choiceValue(plan.choices[to]!);
  } else {
    const at = onStep(plan, Number(now));
    next = end === LESS ? onStep(plan, at - plan.step) : end === MORE ? onStep(plan, at + plan.step) : along === undefined ? null : atShare(plan, along);
    if (next === at) next = null;
  }
  if (next === null) return null;
  return { kind: 'deed', view: { ...view, values: { ...view.values, [plan.setting]: next } }, deed: { type: SET, setting: plan.setting, value: next }, then: 'stay' };
}
